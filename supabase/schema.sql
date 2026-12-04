-- Run this SQL once inside your Supabase Project -> SQL Editor

create table if not exists public.sellgym_users (
  email text primary key,
  password_hash text not null,
  name text not null,
  role text not null default 'Solo Founder / Freelancer',
  referral_code text,
  referred_by text,
  xp integer not null default 0,
  weekly_xp integer not null default 0,
  league text not null default 'Bronze',
  hearts integer not null default 5,
  streak integer not null default 1,
  streak_freezes integer not null default 0,
  pipeline_revenue integer not null default 0,
  pro_interested boolean not null default false,
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sellgym_analytics (
  id bigserial primary key,
  event text not null,
  email text,
  lesson_id text,
  level_number integer,
  stars integer,
  outcome text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_sellgym_analytics_event on public.sellgym_analytics (event);
create index if not exists idx_sellgym_analytics_email on public.sellgym_analytics (email);
create index if not exists idx_sellgym_users_weekly_xp on public.sellgym_users (weekly_xp desc);

-- Enable Row Level Security (server uses sb_secret key which bypasses RLS safely; public anon cannot scrape)
alter table public.sellgym_users enable row level security;
alter table public.sellgym_analytics enable row level security;
