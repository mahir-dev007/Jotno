import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let warned = false;
if (!isSupabaseConfigured && typeof window !== 'undefined' && !warned) {
  warned = true;
  console.warn(
    '[Jotno] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set yet. Running in graceful local/API demo mode with localStorage persistence. Add your Supabase keys to client/.env.local (or Vercel Environment Variables) to enable cloud sync.'
  );
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'jotno_supabase_auth_v1',
      },
    })
  : null;
