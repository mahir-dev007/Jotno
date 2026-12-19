-- ============================================================================
-- Jotno / Matri-Jotno (মাতৃ যত্ন) — Aethermind Hackathon Supabase Schema
-- PostgreSQL + Row Level Security (RLS) for reliable, zero-loss data sync
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. User Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'mother' check (role in ('mother', 'father', 'doctor', 'admin')),
  username text,
  phone text,
  blood_type text,
  address text,
  dob text,
  avatar_url text,
  preferred_lang text not null default 'en' check (preferred_lang in ('en', 'bn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatically maintain updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Automatically create a profile row when a new Supabase Auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role, phone, blood_type, address, dob)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    case
      when new.raw_user_meta_data->>'role' in ('mother', 'father')
        then new.raw_user_meta_data->>'role'
      else 'mother'
    end,
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'blood_type',
    new.raw_user_meta_data->>'address',
    new.raw_user_meta_data->>'dob'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 2. PHQ-9 & Maternal Mental Health Screenings (Public-Domain PHQ-9 + Sections B-G)
create table if not exists public.mental_health_screenings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  screening_type text not null default 'phq9_matrijo_v1',
  answers_json jsonb not null,
  phq9_score integer not null check (phq9_score >= 0 and phq9_score <= 27),
  severity text not null default 'minimal' check (severity in ('minimal', 'mild', 'moderate', 'moderately_severe', 'severe')),
  category text not null default 'lower' check (category in ('lower', 'moderate', 'high')),
  self_harm_flag boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_mh_screenings_user_created on public.mental_health_screenings (user_id, created_at desc);

-- 3. Jotno AI Chat Messages (Strictly Private to Owner)
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'mother' check (role in ('mother', 'father')),
  sender text not null check (sender in ('user', 'ai')),
  content text not null,
  crisis_flagged boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_user_created on public.chat_messages (user_id, created_at asc);

-- 4. Self-Care & Wellness Check-In Logs (Hydration, Sleep, Breathing, Mood, Rest Shifts, Checklist)
create table if not exists public.self_care_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_type text not null,
  payload_json jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default now()
);

create index if not exists idx_self_care_user_completed on public.self_care_logs (user_id, completed_at desc);

-- ============================================================================
-- Row Level Security (RLS) Policies — Strict Per-User Data Isolation
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.mental_health_screenings enable row level security;
alter table public.chat_messages enable row level security;
alter table public.self_care_logs enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Maternal Mental Health Screenings policies
drop policy if exists "Users can view own screenings" on public.mental_health_screenings;
create policy "Users can view own screenings"
  on public.mental_health_screenings for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own screenings" on public.mental_health_screenings;
create policy "Users can insert own screenings"
  on public.mental_health_screenings for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own screenings" on public.mental_health_screenings;
create policy "Users can delete own screenings"
  on public.mental_health_screenings for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Chat Messages policies (Strictly confidential — never exposed to partners or admins)
drop policy if exists "Users can view own chat messages" on public.chat_messages;
create policy "Users can view own chat messages"
  on public.chat_messages for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own chat messages" on public.chat_messages;
create policy "Users can insert own chat messages"
  on public.chat_messages for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own chat messages" on public.chat_messages;
create policy "Users can delete own chat messages"
  on public.chat_messages for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Self-Care Logs policies
drop policy if exists "Users can view own self-care logs" on public.self_care_logs;
create policy "Users can view own self-care logs"
  on public.self_care_logs for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own self-care logs" on public.self_care_logs;
create policy "Users can insert own self-care logs"
  on public.self_care_logs for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own self-care logs" on public.self_care_logs;
create policy "Users can delete own self-care logs"
  on public.self_care_logs for delete
  to authenticated
  using ((select auth.uid()) = user_id);
