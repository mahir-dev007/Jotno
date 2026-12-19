import { isSupabaseConfigured, supabase } from './supabase';

const QUEUE_KEY = 'mj_pending_sync_queue_v1';
const CACHE_PREFIX = 'mj_local_cache_v1_';

interface QueuedOp {
  id: string;
  table: 'profiles' | 'mental_health_screenings' | 'chat_messages' | 'self_care_logs';
  op: 'insert' | 'upsert';
  payload: Record<string, unknown>;
  createdAt: string;
}

function readQueue(): QueuedOp[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueuedOp[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(items: QueuedOp[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(items.slice(-200)));
  } catch {
    // ignore quota errors
  }
}

function enqueue(op: Omit<QueuedOp, 'id' | 'createdAt'>): void {
  const q = readQueue();
  q.push({
    ...op,
    id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  });
  writeQueue(q);
}

export function readLocalCache<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocalCache(key: string, value: unknown): void {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

async function getSupabaseUserId(): Promise<string | null> {
  if (!supabase || !isSupabaseConfigured) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.user?.id || null;
  } catch {
    return null;
  }
}

export async function syncSupabaseSignUp(params: {
  email: string;
  password: string;
  fullName: string;
  role: string;
  phone?: string;
  bloodType?: string;
  address?: string;
  dob?: string;
}): Promise<void> {
  if (!supabase || !isSupabaseConfigured) return;
  try {
    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        data: {
          full_name: params.fullName,
          role: params.role,
          phone: params.phone || '',
          blood_type: params.bloodType || '',
          address: params.address || '',
          dob: params.dob || '',
        },
      },
    });
    if (!error && data.user) {
      await syncProfileToSupabase({
        full_name: params.fullName,
        role: params.role,
        phone: params.phone,
        blood_type: params.bloodType,
        address: params.address,
        dob: params.dob,
      });
    }
  } catch {
    // Graceful fallback: local/Express auth remains active
  }
}

export async function syncSupabaseSignIn(email: string, password: string): Promise<void> {
  if (!supabase || !isSupabaseConfigured) return;
  try {
    await supabase.auth.signInWithPassword({ email, password });
    await flushPendingSyncQueue();
  } catch {
    // Graceful fallback
  }
}

export async function syncSupabaseSignOut(): Promise<void> {
  if (!supabase || !isSupabaseConfigured) return;
  try {
    await supabase.auth.signOut();
  } catch {
    // ignore
  }
}

export async function syncProfileToSupabase(profile: Record<string, unknown>): Promise<void> {
  writeLocalCache('profile', profile);
  const uid = await getSupabaseUserId();
  if (!supabase || !uid) {
    if (isSupabaseConfigured) enqueue({ table: 'profiles', op: 'upsert', payload: profile });
    return;
  }
  const { error } = await supabase.from('profiles').upsert({
    id: uid,
    full_name: String(profile.full_name || ''),
    role: String(profile.role || 'mother'),
    username: profile.username ? String(profile.username) : null,
    phone: profile.phone ? String(profile.phone) : null,
    blood_type: profile.blood_type ? String(profile.blood_type) : null,
    address: profile.address ? String(profile.address) : null,
    dob: profile.dob ? String(profile.dob) : null,
    avatar_url: profile.avatar_url ? String(profile.avatar_url) : null,
    preferred_lang: profile.preferred_lang === 'bn' ? 'bn' : 'en',
  });
  if (error) enqueue({ table: 'profiles', op: 'upsert', payload: profile });
}

export async function syncScreeningToSupabase(params: {
  screeningType?: string;
  phq9Answers: number[];
  phq9Score: number;
  severity: string;
  category: 'lower' | 'moderate' | 'high';
  selfHarmFlag: boolean;
  functionalDifficulty?: string | null;
  sections?: Record<string, unknown>;
}): Promise<void> {
  const cached = readLocalCache<Array<Record<string, unknown>>>('screenings', []);
  cached.unshift({ ...params, created_at: new Date().toISOString() });
  writeLocalCache('screenings', cached.slice(0, 20));

  const payload = {
    screening_type: params.screeningType || 'phq9_matrijo_v1',
    answers_json: {
      phq9Answers: params.phq9Answers,
      functionalDifficulty: params.functionalDifficulty || null,
      sections: params.sections || {},
    },
    phq9_score: params.phq9Score,
    severity: params.severity,
    category: params.category,
    self_harm_flag: params.selfHarmFlag,
  };
  const uid = await getSupabaseUserId();
  if (!supabase || !uid) {
    if (isSupabaseConfigured) enqueue({ table: 'mental_health_screenings', op: 'insert', payload });
    return;
  }
  const { error } = await supabase.from('mental_health_screenings').insert({ user_id: uid, ...payload });
  if (error) enqueue({ table: 'mental_health_screenings', op: 'insert', payload });
}

export async function syncChatMessageToSupabase(params: {
  role: 'mother' | 'father';
  sender: 'user' | 'ai';
  content: string;
  crisisFlagged?: boolean;
}): Promise<void> {
  const key = `chat_${params.role}`;
  const cached = readLocalCache<Array<Record<string, unknown>>>(key, []);
  cached.push({
    id: `loc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    sender: params.sender,
    content: params.content,
    crisis_flagged: params.crisisFlagged ? 1 : 0,
    created_at: new Date().toISOString(),
  });
  writeLocalCache(key, cached.slice(-80));

  const payload = {
    role: params.role,
    sender: params.sender,
    content: params.content,
    crisis_flagged: Boolean(params.crisisFlagged),
  };
  const uid = await getSupabaseUserId();
  if (!supabase || !uid) {
    if (isSupabaseConfigured) enqueue({ table: 'chat_messages', op: 'insert', payload });
    return;
  }
  const { error } = await supabase.from('chat_messages').insert({ user_id: uid, ...payload });
  if (error) enqueue({ table: 'chat_messages', op: 'insert', payload });
}

export async function fetchSupabaseChatHistory(role: 'mother' | 'father') {
  const uid = await getSupabaseUserId();
  if (supabase && uid) {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('id, sender, content, crisis_flagged, created_at')
      .eq('user_id', uid)
      .eq('role', role)
      .order('created_at', { ascending: true })
      .limit(80);
    if (!error && data && data.length > 0) {
      const normalized = data.map((m) => ({
        id: String(m.id),
        sender: m.sender as 'user' | 'ai',
        content: String(m.content),
        crisis_flagged: m.crisis_flagged ? 1 : 0,
      }));
      writeLocalCache(`chat_${role}`, normalized);
      return normalized;
    }
  }
  return readLocalCache<Array<{ id: string; sender: 'user' | 'ai'; content: string; crisis_flagged?: number }>>(
    `chat_${role}`,
    []
  );
}

export async function syncSelfCareToSupabase(
  activityType: string,
  payload: Record<string, unknown>
): Promise<void> {
  const key = `selfcare_${activityType}`;
  writeLocalCache(key, { ...payload, completed_at: new Date().toISOString() });

  const row = { activity_type: activityType, payload_json: payload };
  const uid = await getSupabaseUserId();
  if (!supabase || !uid) {
    if (isSupabaseConfigured) enqueue({ table: 'self_care_logs', op: 'insert', payload: row });
    return;
  }
  const { error } = await supabase.from('self_care_logs').insert({ user_id: uid, ...row });
  if (error) enqueue({ table: 'self_care_logs', op: 'insert', payload: row });
}

export async function flushPendingSyncQueue(): Promise<number> {
  const uid = await getSupabaseUserId();
  if (!supabase || !uid) return 0;

  const queue = readQueue();
  if (queue.length === 0) return 0;

  const remaining: QueuedOp[] = [];
  let flushed = 0;

  for (const item of queue) {
    try {
      const res =
        item.op === 'upsert'
          ? await supabase.from(item.table).upsert({ id: uid, ...item.payload })
          : await supabase.from(item.table).insert({ user_id: uid, ...item.payload });
      if (res.error) remaining.push(item);
      else flushed += 1;
    } catch {
      remaining.push(item);
    }
  }

  writeQueue(remaining);
  return flushed;
}

// Auto-flush offline queue whenever browser regains connectivity
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    flushPendingSyncQueue().catch(() => {});
  });
}
