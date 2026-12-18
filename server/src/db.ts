import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { Pool } from 'pg';

const CONNECTION_STRING = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
const IS_POSTGRES = Boolean(CONNECTION_STRING);

let pgPool: Pool | null = null;
let sqliteDb: DatabaseSync | null = null;

const JOTNO_TABLES = new Set([
  'users',
  'partner_links',
  'screenings',
  'mood_entries',
  'hydration_logs',
  'sleep_logs',
  'hobby_entries',
  'counselling_entitlements',
  'community_posts',
  'community_likes',
  'community_comments',
  'chat_messages',
  'father_checklists',
  'father_course_progress',
  'doctor_profiles',
  'appointments',
  'patient_authorizations',
  'clinical_records',
  'notifications',
  'access_logs',
  'password_resets',
  'user_consents',
  'safety_plans',
  'baby_care_logs',
  'breathing_sessions',
  'encouragement_notes',
  'rest_shifts',
  'doctor_availability',
  'moderation_reports',
  'couple_games',
]);

if (IS_POSTGRES) {
  pgPool = new Pool({
    connectionString: CONNECTION_STRING,
    max: process.env.VERCEL ? 5 : 10,
    idleTimeoutMillis: 15_000,
    connectionTimeoutMillis: 10_000,
    ssl: { rejectUnauthorized: false },
  });
} else {
  const DATA_DIR = process.env.VERCEL
    ? path.join(os.tmpdir(), 'matri-jotno-data')
    : path.resolve(process.cwd(), 'data');
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const dbPath = path.join(DATA_DIR, 'matri-jotno.db');
  sqliteDb = new DatabaseSync(dbPath);
  sqliteDb.exec('PRAGMA foreign_keys = ON;');
  sqliteDb.exec('PRAGMA journal_mode = WAL;');
}

export function getDbMode(): 'postgres' | 'sqlite' {
  return IS_POSTGRES ? 'postgres' : 'sqlite';
}

function translateSqlForPg(sql: string): string {
  // 1. Replace datetime('now', '-7 days') and datetime('now')
  let out = sql
    .replace(/datetime\(\s*'now'\s*,\s*'-(\d+)\s+days?'\s*\)/gi, "(NOW() - INTERVAL '$1 days')")
    .replace(/datetime\(\s*'now'\s*\)/gi, 'NOW()');

  // 2. Qualify known table names after FROM / JOIN / INTO / UPDATE
  out = out.replace(
    /\b(FROM|JOIN|INTO|UPDATE)\s+([a-z_][a-z0-9_]*)\b/gi,
    (match, keyword: string, tbl: string) => {
      if (JOTNO_TABLES.has(tbl.toLowerCase())) {
        return `${keyword} jotno.${tbl.toLowerCase()}`;
      }
      return match;
    }
  );

  // 3. Replace ? placeholders with $1, $2, ... outside single-quoted string literals
  let idx = 0;
  let inString = false;
  let result = '';
  for (let i = 0; i < out.length; i++) {
    const ch = out[i];
    if (ch === "'") {
      if (inString && out[i + 1] === "'") {
        result += "''";
        i++;
        continue;
      }
      inString = !inString;
      result += ch;
    } else if (ch === '?' && !inString) {
      idx += 1;
      result += `$${idx}`;
    } else {
      result += ch;
    }
  }
  return result;
}

function normalizeRow(row: Record<string, unknown> | undefined): Record<string, unknown> | undefined {
  if (!row) return undefined;
  const normalized: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (v instanceof Date) {
      normalized[k] = v.toISOString();
    } else {
      normalized[k] = v;
    }
  }
  return normalized;
}

function toSqliteParam(p: unknown): SQLInputValue {
  if (p === undefined || p === null) return null;
  if (typeof p === 'boolean') return p ? 1 : 0;
  if (typeof p === 'number' || typeof p === 'string' || typeof p === 'bigint') return p;
  if (p instanceof Uint8Array) return p;
  return String(p);
}

export async function dbGet<T = Record<string, unknown>>(
  sql: string,
  ...params: unknown[]
): Promise<T | undefined> {
  if (IS_POSTGRES && pgPool) {
    const pgSql = translateSqlForPg(sql);
    const res = await pgPool.query(pgSql, params);
    return normalizeRow(res.rows[0] as Record<string, unknown> | undefined) as T | undefined;
  }
  const row = sqliteDb!
    .prepare(sql)
    .get(...params.map(toSqliteParam)) as Record<string, unknown> | undefined;
  return row as T | undefined;
}

export async function dbAll<T = Record<string, unknown>>(
  sql: string,
  ...params: unknown[]
): Promise<T[]> {
  if (IS_POSTGRES && pgPool) {
    const pgSql = translateSqlForPg(sql);
    const res = await pgPool.query(pgSql, params);
    return res.rows.map((r) => normalizeRow(r as Record<string, unknown>)!) as T[];
  }
  return sqliteDb!
    .prepare(sql)
    .all(...params.map(toSqliteParam)) as T[];
}

export async function dbRun(
  sql: string,
  ...params: unknown[]
): Promise<{ changes: number }> {
  if (IS_POSTGRES && pgPool) {
    const pgSql = translateSqlForPg(sql);
    const res = await pgPool.query(pgSql, params);
    return { changes: Number(res.rowCount || 0) };
  }
  const res = sqliteDb!.prepare(sql).run(...params.map(toSqliteParam));
  return { changes: Number(res.changes || 0) };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}

export function generateAppRef(): string {
  return `JOT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export function generateLinkCode(): string {
  return `MJ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export function initDatabase(): void {
  if (IS_POSTGRES) {
    // Postgres schema is managed via Supabase migrations (jotno.* tables).
    return;
  }

  sqliteDb!.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL CHECK (role IN ('mother', 'father', 'doctor', 'admin')),
      full_name TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      dob TEXT,
      age INTEGER,
      phone TEXT,
      address TEXT,
      email TEXT UNIQUE NOT NULL,
      blood_type TEXT,
      avatar_url TEXT,
      password_hash TEXT NOT NULL,
      preferred_lang TEXT NOT NULL DEFAULT 'en',
      theme_accent TEXT NOT NULL DEFAULT 'lavender',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS partner_links (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      father_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      link_code TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'linked', 'revoked')),
      share_current_mood INTEGER NOT NULL DEFAULT 1,
      share_weekly_progress INTEGER NOT NULL DEFAULT 1,
      share_concern_alerts INTEGER NOT NULL DEFAULT 1,
      share_screening_report INTEGER NOT NULL DEFAULT 0,
      share_appointments INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS screenings (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      answers_json TEXT NOT NULL,
      internal_score INTEGER NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('lower', 'moderate', 'high')),
      self_harm_flag INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS mood_entries (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mood TEXT NOT NULL,
      intensity INTEGER NOT NULL DEFAULT 3,
      note TEXT,
      log_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS hydration_logs (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      log_date TEXT NOT NULL,
      sessions_json TEXT NOT NULL,
      total_ml INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(mother_id, log_date)
    );

    CREATE TABLE IF NOT EXISTS sleep_logs (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      log_date TEXT NOT NULL,
      bedtime TEXT NOT NULL,
      wake_time TEXT NOT NULL,
      woke_up_night INTEGER NOT NULL DEFAULT 0,
      duration_minutes INTEGER NOT NULL,
      quality TEXT NOT NULL,
      wake_feeling TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS hobby_entries (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      hobby_type TEXT NOT NULL CHECK (hobby_type IN ('journaling', 'drawing', 'reading', 'knitting')),
      title TEXT NOT NULL,
      content TEXT,
      drawing_data_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS counselling_entitlements (
      mother_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      free_sessions_remaining INTEGER NOT NULL DEFAULT 2,
      replacements_remaining INTEGER NOT NULL DEFAULT 2,
      assigned_counsellor TEXT,
      waitlist_joined INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS community_posts (
      id TEXT PRIMARY KEY,
      circle TEXT NOT NULL CHECK (circle IN ('mother', 'father')),
      author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      is_anonymous INTEGER NOT NULL DEFAULT 0,
      category TEXT NOT NULL DEFAULT 'general',
      badge TEXT,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS community_likes (
      post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      PRIMARY KEY (post_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS community_comments (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
      author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      is_anonymous INTEGER NOT NULL DEFAULT 0,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('mother', 'father')),
      sender TEXT NOT NULL CHECK (sender IN ('user', 'ai')),
      content TEXT NOT NULL,
      crisis_flagged INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS father_checklists (
      id TEXT PRIMARY KEY,
      father_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      log_date TEXT NOT NULL,
      items_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(father_id, log_date)
    );

    CREATE TABLE IF NOT EXISTS father_course_progress (
      father_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 1,
      quiz_passed INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (father_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS doctor_profiles (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      specialization TEXT NOT NULL,
      is_bmdc_registered INTEGER NOT NULL DEFAULT 1,
      registration_number TEXT,
      years_experience INTEGER NOT NULL DEFAULT 0,
      workplace TEXT,
      qualifications TEXT,
      consultation_mode TEXT NOT NULL DEFAULT 'Online / In-person',
      fee_bdt INTEGER NOT NULL DEFAULT 1200,
      bio TEXT,
      docs_json TEXT NOT NULL DEFAULT '[]',
      verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
      application_ref TEXT UNIQUE NOT NULL,
      review_notes TEXT,
      reviewed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      doctor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      scheduled_date TEXT NOT NULL,
      scheduled_time TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'Online',
      notes TEXT,
      terms_accepted INTEGER NOT NULL DEFAULT 0,
      payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
      payment_ref TEXT,
      fee_bdt INTEGER NOT NULL DEFAULT 1200,
      status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'confirmed', 'completed', 'cancelled')),
      doctor_notified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS patient_authorizations (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      doctor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      allow_screening INTEGER NOT NULL DEFAULT 1,
      allow_mood_history INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
      granted_at TEXT NOT NULL DEFAULT (datetime('now')),
      revoked_at TEXT,
      UNIQUE(mother_id, doctor_id)
    );

    CREATE TABLE IF NOT EXISTS clinical_records (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      doctor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      record_type TEXT NOT NULL CHECK (record_type IN ('diagnosis', 'prescription', 'consultation_note', 'feedback', 'follow_up')),
      title TEXT NOT NULL,
      details_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS access_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT,
      actor_role TEXT,
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS user_consents (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      policy_version TEXT NOT NULL,
      accepted_non_diagnostic INTEGER NOT NULL DEFAULT 1,
      accepted_privacy INTEGER NOT NULL DEFAULT 1,
      accepted_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS safety_plans (
      mother_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      trusted_contacts_json TEXT NOT NULL DEFAULT '[]',
      calming_steps_json TEXT NOT NULL DEFAULT '[]',
      warning_signs TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS baby_care_logs (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      log_type TEXT NOT NULL CHECK (log_type IN ('breastfeed', 'bottle', 'pump', 'diaper', 'nap')),
      duration_mins INTEGER,
      note TEXT,
      logged_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS breathing_sessions (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      pattern TEXT NOT NULL,
      cycles_completed INTEGER NOT NULL DEFAULT 3,
      completed_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS encouragement_notes (
      id TEXT PRIMARY KEY,
      father_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      seen INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS rest_shifts (
      id TEXT PRIMARY KEY,
      father_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      shift_date TEXT NOT NULL,
      title TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      duration_hours REAL NOT NULL DEFAULT 2,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS doctor_availability (
      doctor_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      available_days_json TEXT NOT NULL DEFAULT '["Sun","Mon","Tue","Wed","Thu"]',
      time_slots_json TEXT NOT NULL DEFAULT '["10:00 AM","11:00 AM","03:00 PM","05:30 PM","08:00 PM"]',
      accepting_new_patients INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS moderation_reports (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
      reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'dismissed', 'post_removed')),
      resolved_by TEXT,
      resolution_note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      resolved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS couple_games (
      id TEXT PRIMARY KEY,
      link_id TEXT NOT NULL REFERENCES partner_links(id) ON DELETE CASCADE,
      game_type TEXT NOT NULL CHECK (game_type IN ('tictactoe', 'trivia', 'story')),
      state_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'finished')),
      turn_role TEXT NOT NULL DEFAULT 'mother' CHECK (turn_role IN ('mother', 'father')),
      mother_score INTEGER NOT NULL DEFAULT 0,
      father_score INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(link_id, game_type)
    );
  `);

  // Safe migration for any pre-existing local SQLite database without avatar_url
  try {
    sqliteDb!.exec('ALTER TABLE users ADD COLUMN avatar_url TEXT;');
  } catch {
    // Column already exists
  }
}
