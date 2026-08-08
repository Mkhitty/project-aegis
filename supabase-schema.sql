-- Supabase database schema for Project Aegis

create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key,
  email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table profiles enable row level security;

-- Profile access policies for authenticated users.
-- Users may select and update their own profile, and may insert a profile row for their own auth.uid().
drop policy if exists "profiles_select" on profiles;
create policy "profiles_select"
  on profiles
  for select
  using (auth.uid() = id);

drop policy if exists "profiles_update" on profiles;
create policy "profiles_update"
  on profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "profiles_insert_own" on profiles;
create policy "profiles_insert_own"
  on profiles
  for insert
  to authenticated
  with check (id = (select auth.uid()));

create table if not exists trading_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  pair text not null,
  bias text not null,
  confidence integer not null,
  narrative text not null,
  checklist jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) not null,
  session_id uuid references trading_sessions(id) on delete set null,
  pair text not null,
  direction text not null,
  entry numeric not null,
  stop_loss numeric not null,
  take_profit numeric not null,
  risk numeric not null,
  outcome text not null,
  notes text,
  before_entry_path text,
  during_trade_path text,
  after_exit_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_trades_user_id on trades(user_id);
create index if not exists idx_trades_session_id on trades(session_id);
create index if not exists idx_trades_created_at on trades(created_at desc);
create index if not exists idx_trading_sessions_user_id on trading_sessions(user_id);
create index if not exists idx_trading_sessions_updated_at on trading_sessions(updated_at desc);

alter table trading_sessions enable row level security;
drop policy if exists "Users can manage own sessions" on trading_sessions;
create policy "Users can manage own sessions"
  on trading_sessions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

alter table trades enable row level security;
drop policy if exists "Users can manage own trades" on trades;
create policy "Users can manage own trades"
  on trades
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Storage bucket policy for trade screenshots.
-- Create the storage bucket named trade-screenshots in Supabase Storage before applying these policies.
drop policy if exists "Users can manage their own screenshot objects" on storage.objects;
create policy "Users can manage their own screenshot objects"
  on storage.objects
  for all
  using (
    bucket_id = 'trade-screenshots' and
    auth.role() = 'authenticated' and
    auth.uid() = split_part(name, '/', 1)
  )
  with check (
    bucket_id = 'trade-screenshots' and
    auth.role() = 'authenticated' and
    auth.uid() = split_part(name, '/', 1)
  );
