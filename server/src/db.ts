import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'matri-jotno-data')
  : path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const DB_PATH = path.join(DATA_DIR, 'matri-jotno.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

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
  db.exec(`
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

    -- Legal & Compliance: Informed Consent & Non-Diagnostic Terms Ledger
    CREATE TABLE IF NOT EXISTS user_consents (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      policy_version TEXT NOT NULL,
      accepted_non_diagnostic INTEGER NOT NULL DEFAULT 1,
      accepted_privacy INTEGER NOT NULL DEFAULT 1,
      accepted_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Mother: Personal Safety Plan & Trusted Support Circle (non-medical crisis preparedness)
    CREATE TABLE IF NOT EXISTS safety_plans (
      mother_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      trusted_contacts_json TEXT NOT NULL DEFAULT '[]',
      calming_steps_json TEXT NOT NULL DEFAULT '[]',
      warning_signs TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Mother: Gentle Newborn Care Convenience Log (feeds & diapers, strictly non-diagnostic)
    CREATE TABLE IF NOT EXISTS baby_care_logs (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      log_type TEXT NOT NULL CHECK (log_type IN ('breastfeed', 'bottle', 'pump', 'diaper', 'nap')),
      duration_mins INTEGER,
      note TEXT,
      logged_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Mother: Breathing Exercise Sessions
    CREATE TABLE IF NOT EXISTS breathing_sessions (
      id TEXT PRIMARY KEY,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      pattern TEXT NOT NULL,
      cycles_completed INTEGER NOT NULL DEFAULT 3,
      completed_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Father -> Mother: One-Way Kindness & Encouragement Notes (zero surveillance!)
    CREATE TABLE IF NOT EXISTS encouragement_notes (
      id TEXT PRIMARY KEY,
      father_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mother_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      seen INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Father: Night-Shift & Protected Rest Planner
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

    -- Doctor: Customizable Consultation Availability Slots
    CREATE TABLE IF NOT EXISTS doctor_availability (
      doctor_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      available_days_json TEXT NOT NULL DEFAULT '["Sun","Mon","Tue","Wed","Thu"]',
      time_slots_json TEXT NOT NULL DEFAULT '["10:00 AM","11:00 AM","03:00 PM","05:30 PM","08:00 PM"]',
      accepting_new_patients INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Community Safety & Moderation Reports (prevents unsafe peer medical advice)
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
  `);

  seedInitialData();
  seedEnhancementDefaults();
}

function seedEnhancementDefaults(): void {
  // Ensure existing demo accounts have helpful sample records for the new tools
  const motherId = 'usr_mother_aysha';
  const fatherId = 'usr_father_arif';
  const hasMother = db.prepare('SELECT id FROM users WHERE id = ?').get(motherId);
  if (!hasMother) return;

  const hasSafety = db.prepare('SELECT mother_id FROM safety_plans WHERE mother_id = ?').get(motherId);
  if (!hasSafety) {
    db.prepare(`
      INSERT INTO safety_plans (mother_id, trusted_contacts_json, calming_steps_json, warning_signs)
      VALUES (?, ?, ?, ?)
    `).run(
      motherId,
      JSON.stringify([
        { name: 'Arif (Partner)', phone: '+8801711223355', relation: 'Partner' },
        { name: 'Amma (Mother)', phone: '+8801711000011', relation: 'Family' },
      ]),
      JSON.stringify([
        'Drink a cool glass of water and sit by an open window',
        'Do 3 slow cycles of 4-4-6 breathing in Relax & Breathe',
        'Call or text Arif or Amma to hold the baby for 20 minutes',
      ]),
      'Feeling overwhelmed for several hours, racing thoughts, or unable to rest even when baby sleeps.'
    );
  }

  const hasNote = db.prepare('SELECT COUNT(*) as c FROM encouragement_notes WHERE mother_id = ?').get(motherId) as { c: number };
  if (hasNote.c === 0) {
    db.prepare(`
      INSERT INTO encouragement_notes (id, father_id, mother_id, message)
      VALUES (?, ?, ?, ?)
    `).run(
      'enc_demo_1',
      fatherId,
      motherId,
      'You are doing an incredible job, Aysha. Take 30 quiet minutes for yourself this evening—I have baby duty covered! 💜'
    );
  }

  const hasShift = db.prepare('SELECT COUNT(*) as c FROM rest_shifts WHERE father_id = ?').get(fatherId) as { c: number };
  if (hasShift.c === 0) {
    const today = new Date().toISOString().slice(0, 10);
    db.prepare(`
      INSERT INTO rest_shifts (id, father_id, shift_date, title, start_time, end_time, duration_hours, completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run('shf_demo_1', fatherId, today, 'Evening Protected Rest Window', '21:00', '00:00', 3, 0);
  }

  // Ensure all doctors have an availability row
  const docs = db.prepare("SELECT user_id FROM doctor_profiles").all() as Array<{ user_id: string }>;
  for (const d of docs) {
    db.prepare(`
      INSERT OR IGNORE INTO doctor_availability (doctor_id) VALUES (?)
    `).run(d.user_id);
  }

  // Record baseline informed consent for seeded demo users
  const users = db.prepare('SELECT id FROM users').all() as Array<{ id: string }>;
  for (const u of users) {
    const exists = db.prepare('SELECT id FROM user_consents WHERE user_id = ? LIMIT 1').get(u.id);
    if (!exists) {
      db.prepare(`
        INSERT INTO user_consents (id, user_id, policy_version, accepted_non_diagnostic, accepted_privacy)
        VALUES (?, ?, '2026.1-MJ', 1, 1)
      `).run(generateId('cns'), u.id);
    }
  }
}

function getDateOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function seedInitialData(): void {
  const existing = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (existing.count > 0) return;

  const demoPass = hashPassword('JotnoDemo24!');

  const motherId = 'usr_mother_aysha';
  const fatherId = 'usr_father_arif';
  const doc1Id = 'usr_doc_ayesha';
  const doc2Id = 'usr_doc_nadia';
  const doc3Id = 'usr_doc_samira';
  const docPendingId = 'usr_doc_pending';
  const adminId = 'usr_admin_mj';

  const insertUser = db.prepare(`
    INSERT INTO users (id, role, full_name, username, dob, age, phone, address, email, blood_type, password_hash, preferred_lang)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertUser.run(
    motherId, 'mother', 'Aysha Rahman', 'aysha', '1997-04-12', 29, '+8801711223344',
    'Dhanmondi, Dhaka', 'aysha@matrijotno.app', 'O+', demoPass, 'en'
  );
  insertUser.run(
    fatherId, 'father', 'Arif Rahman', 'arif', '1994-09-21', 32, '+8801711223355',
    'Dhanmondi, Dhaka', 'arif@matrijotno.app', 'B+', demoPass, 'en'
  );
  insertUser.run(
    doc1Id, 'doctor', 'Dr. Ayesha Rahman', 'dr_ayesha', '1985-03-10', 41, '+8801812000101',
    'Banani, Dhaka', 'dr.ayesha@matrijotno.app', 'A+', demoPass, 'en'
  );
  insertUser.run(
    doc2Id, 'doctor', 'Dr. Nadia Karim', 'dr_nadia', '1987-07-18', 39, '+8801812000102',
    'Gulshan, Dhaka', 'dr.nadia@matrijotno.app', 'B+', demoPass, 'en'
  );
  insertUser.run(
    doc3Id, 'doctor', 'Dr. Samira Hassan', 'dr_samira', '1989-11-05', 37, '+8801812000103',
    'Uttara, Dhaka', 'dr.samira@matrijotno.app', 'O+', demoPass, 'en'
  );
  insertUser.run(
    docPendingId, 'doctor', 'Dr. Farhana Kabir', 'dr_farhana', '1990-01-22', 36, '+8801911000999',
    'Mirpur, Dhaka', 'jotno.doctor.demo@gmail.com', 'AB+', demoPass, 'en'
  );
  insertUser.run(
    adminId, 'admin', 'Matri-Jotno Clinical Admin', 'mj_admin', null, null, '+8801700000001',
    'Dhaka, Bangladesh', 'admin@matrijotno.app', null, demoPass, 'en'
  );

  // Counselling entitlement for mother
  db.prepare(`
    INSERT INTO counselling_entitlements (mother_id, free_sessions_remaining, replacements_remaining, assigned_counsellor)
    VALUES (?, 2, 2, NULL)
  `).run(motherId);

  // Partner link (mother-controlled consent defaults)
  db.prepare(`
    INSERT INTO partner_links (id, mother_id, father_id, link_code, status, share_current_mood, share_weekly_progress, share_concern_alerts, share_screening_report, share_appointments)
    VALUES (?, ?, ?, ?, 'linked', 1, 1, 1, 0, 0)
  `).run('lnk_aysha_arif', motherId, fatherId, 'MJ-AYSHA1');

  // Doctor profiles (3 approved + 1 pending matching Figma screenshots!)
  const insertDoc = db.prepare(`
    INSERT INTO doctor_profiles (
      user_id, specialization, is_bmdc_registered, registration_number, years_experience,
      workplace, qualifications, consultation_mode, fee_bdt, bio, docs_json, verification_status, application_ref, reviewed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertDoc.run(
    doc1Id, 'Consultant Psychiatrist', 1, 'BMDC-A-48219', 12,
    'Dhaka Maternal Wellness Clinic', 'MBBS, FCPS (Psychiatry)', 'Online / In-person', 1500,
    'Specialises in perinatal and postpartum mood support with compassionate, family-sensitive care.',
    JSON.stringify([
      { label: 'BMDC Registration Certificate', fileName: 'bmdc-ayesha-rahman.pdf' },
      { label: 'Professional Degree Certificate', fileName: 'fcps-psychiatry.pdf' },
    ]),
    'approved', 'JOT-AYE8192A', new Date().toISOString()
  );
  insertDoc.run(
    doc2Id, 'Psychiatrist', 1, 'BMDC-A-51042', 9,
    'National Institute of Mental Health, Dhaka', 'MBBS, MD (Psychiatry)', 'Online / In-person', 1200,
    'Experienced in postpartum anxiety, sleep disruption, and maternal emotional recovery.',
    JSON.stringify([
      { label: 'BMDC Registration Certificate', fileName: 'bmdc-nadia-karim.pdf' },
      { label: 'Professional Degree Certificate', fileName: 'md-psychiatry.pdf' },
    ]),
    'approved', 'JOT-NAD5104B', new Date().toISOString()
  );
  insertDoc.run(
    doc3Id, 'Mental Health Specialist', 1, 'BMDC-A-55910', 7,
    'Square Hospital Mental Health Unit', 'MBBS, MCPS (Psychiatry)', 'Online / In-person', 1000,
    'Supports new mothers through trauma-informed counselling and gentle follow-up plans.',
    JSON.stringify([
      { label: 'BMDC Registration Certificate', fileName: 'bmdc-samira-hassan.pdf' },
      { label: 'Professional Degree Certificate', fileName: 'mcps-psychiatry.pdf' },
    ]),
    'approved', 'JOT-SAM5591C', new Date().toISOString()
  );
  insertDoc.run(
    docPendingId, 'Clinical Psychologist', 1, 'BMDC-A-61204', 5,
    'BSMMU Perinatal Support Unit', 'MBBS, MPhil (Clinical Psychology)', 'Online / In-person', 1000,
    'Applicant awaiting admin credential verification.',
    JSON.stringify([
      { label: 'BMDC Registration Certificate', fileName: 'sample-bmdc.pdf' },
      { label: 'Professional Degree Certificate', fileName: 'sample-degree.pdf' },
      { label: 'Workplace / Hospital Identification', fileName: 'sample-workplace-id.pdf' },
    ]),
    'pending', 'JOT-6E0D2BD4', null
  );

  // Sample mood history for Aysha (last 5 days)
  const insertMood = db.prepare(`
    INSERT INTO mood_entries (id, mother_id, mood, intensity, note, log_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertMood.run('mood_1', motherId, 'happy', 5, 'Enjoyed a peaceful morning with baby.', getDateOffset(4));
  insertMood.run('mood_2', motherId, 'calm', 4, 'Managed a short afternoon nap.', getDateOffset(3));
  insertMood.run('mood_3', motherId, 'neutral', 3, 'A little tired after night feeds.', getDateOffset(2));
  insertMood.run('mood_4', motherId, 'anxious', 2, 'Felt overwhelmed in the evening.', getDateOffset(1));
  insertMood.run('mood_5', motherId, 'tired', 3, 'Feeling tired today after early wake-up.', getDateOffset(0));

  // Sample sleep logs
  const insertSleep = db.prepare(`
    INSERT INTO sleep_logs (id, mother_id, log_date, bedtime, wake_time, woke_up_night, duration_minutes, quality, wake_feeling)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertSleep.run('slp_1', motherId, getDateOffset(3), '23:00', '06:30', 1, 450, 'Good', 'Relaxed');
  insertSleep.run('slp_2', motherId, getDateOffset(2), '23:30', '06:00', 1, 390, 'Fair', 'A little tired');
  insertSleep.run('slp_3', motherId, getDateOffset(1), '22:45', '06:45', 0, 480, 'Very Good', 'Refreshed');

  // Sample Screening for Aysha (so Dr. Ayesha can review when authorized)
  db.prepare(`
    INSERT INTO screenings (id, mother_id, answers_json, internal_score, category, self_harm_flag)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    'scr_aysha_1',
    motherId,
    JSON.stringify([1, 1, 1, 2, 1, 0, 1, 1, 1, 1]),
    10,
    'moderate',
    0
  );

  // Authorized doctor relationship + sample confirmed paid appointment + clinical record
  db.prepare(`
    INSERT INTO patient_authorizations (id, mother_id, doctor_id, allow_screening, allow_mood_history, status)
    VALUES (?, ?, ?, 1, 1, 'active')
  `).run('auth_aysha_drayesha', motherId, doc1Id);

  db.prepare(`
    INSERT INTO appointments (id, mother_id, doctor_id, scheduled_date, scheduled_time, mode, notes, terms_accepted, payment_status, payment_ref, fee_bdt, status, doctor_notified)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, 'paid', ?, 1500, 'confirmed', 1)
  `).run(
    'apt_demo_1', motherId, doc1Id, getDateOffset(-2), '11:00 AM', 'Online',
    'Follow-up check-in regarding postpartum sleep and anxiety.', 'PAY-MJ-94021'
  );

  db.prepare(`
    INSERT INTO clinical_records (id, mother_id, doctor_id, record_type, title, details_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    'rec_demo_1', motherId, doc1Id, 'consultation_note', 'Initial Postpartum Support Consultation',
    JSON.stringify({
      summary: 'Mother reports intermittent fatigue and evening worry. Strong family willingness to help.',
      recommendations: 'Protected 4-hour uninterrupted sleep block with partner assistance; gentle daily hydration and mindfulness.',
      followUpDate: getDateOffset(-14),
    })
  );

  // Sample Father daily checklist (2/5 completed matching Figma!)
  db.prepare(`
    INSERT INTO father_checklists (id, father_id, log_date, items_json)
    VALUES (?, ?, ?, ?)
  `).run(
    'chk_arif_today',
    fatherId,
    getDateOffset(0),
    JSON.stringify([
      { id: 'feeding', label: "Help with the baby's feeding", done: true },
      { id: 'listen', label: 'Listen to her without judgment', done: true },
      { id: 'rest', label: 'Give her time to rest', done: false },
      { id: 'household', label: 'Help with household responsibilities', done: false },
      { id: 'quality', label: 'Spend quality time together', done: false },
    ])
  );

  // Sample Community Posts (matching Figma copy!)
  const insertPost = db.prepare(`
    INSERT INTO community_posts (id, circle, author_id, is_anonymous, category, badge, content, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
  `);
  insertPost.run(
    'post_m_1', 'mother', motherId, 1, 'recovery', 'Recovery milestone',
    'Today, for the first time in a while, I made myself tea and sat on the balcony for 10 minutes. It felt like a small but important win.',
    '-2 hours'
  );
  insertPost.run(
    'post_m_2', 'mother', motherId, 0, 'questions', null,
    'Any realistic tips for resting while the baby naps?',
    '-5 hours'
  );
  insertPost.run(
    'post_f_1', 'father', fatherId, 1, 'questions', null,
    'What practical support has helped your partner most when she feels exhausted?',
    '-2 hours'
  );
  insertPost.run(
    'post_f_2', 'father', fatherId, 0, 'recovery', null,
    'Listening without trying to fix everything—and taking one night feeding—made a real difference for us.',
    '-1 day'
  );

  // Sample notifications (privacy-safe wording per Section 11)
  const insertNotif = db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, body)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertNotif.run('ntf_1', motherId, 'appointment', 'Appointment Confirmed', 'Your upcoming Matri-Jotno consultation is confirmed.');
  insertNotif.run('ntf_2', fatherId, 'weekly_update', 'Weekly Positive Update', 'Your partner has been engaging with her self-care activities this week.');
  insertNotif.run('ntf_3', doc1Id, 'appointment', 'Confirmed Paid Appointment', 'You have a confirmed consultation scheduled in your Doctor Portal.');
}
