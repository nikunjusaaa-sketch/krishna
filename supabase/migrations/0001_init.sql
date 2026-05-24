-- AI Krishna — initial schema.
--
-- Auth: Supabase auth (anonymous sign-ins enabled in dashboard).
-- RLS: every row is scoped to auth.uid(). The Edge Function calls Supabase
-- with the user's bearer JWT so policies apply uniformly to function and app.
--
-- Tables:
--   profile        one-row-per-user soul portrait (sparse, all optional)
--   sessions       one row per chat thread
--   messages       persisted user + krishna messages
--   safety_flags   crisis events (write-only from server, audit trail)

create extension if not exists "pgcrypto";

-- ---- profile ---------------------------------------------------------------

create table if not exists public.profile (
  user_id            uuid primary key references auth.users(id) on delete cascade,
  name               text,
  childhood_name     text,           -- micro-moment field — written later by /converse
  language           text,           -- 'hi' | 'en' | 'hinglish' | other
  mode_pref          text,           -- 'voice' | 'text'
  birth_date         date,
  birth_time         time,
  birth_place        text,
  current_city       text,
  memory_consent     text default 'later'::text,  -- 'yes' | 'no' | 'later'
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;$$;

drop trigger if exists profile_touch on public.profile;
create trigger profile_touch
before update on public.profile
for each row execute function public.touch_updated_at();

alter table public.profile enable row level security;

drop policy if exists profile_self_select on public.profile;
create policy profile_self_select on public.profile
  for select using (auth.uid() = user_id);

drop policy if exists profile_self_insert on public.profile;
create policy profile_self_insert on public.profile
  for insert with check (auth.uid() = user_id);

drop policy if exists profile_self_update on public.profile;
create policy profile_self_update on public.profile
  for update using (auth.uid() = user_id);

drop policy if exists profile_self_delete on public.profile;
create policy profile_self_delete on public.profile
  for delete using (auth.uid() = user_id);

-- ---- sessions --------------------------------------------------------------

create table if not exists public.sessions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  started_at      timestamptz not null default now(),
  ended_at        timestamptz,
  active_roop     text,
  mode            text not null default 'text',  -- 'voice' | 'text'
  summary         text                            -- last_session_summary, written later
);

create index if not exists sessions_user_started_idx
  on public.sessions(user_id, started_at desc);

alter table public.sessions enable row level security;

drop policy if exists sessions_self_select on public.sessions;
create policy sessions_self_select on public.sessions
  for select using (auth.uid() = user_id);
drop policy if exists sessions_self_insert on public.sessions;
create policy sessions_self_insert on public.sessions
  for insert with check (auth.uid() = user_id);
drop policy if exists sessions_self_update on public.sessions;
create policy sessions_self_update on public.sessions
  for update using (auth.uid() = user_id);
drop policy if exists sessions_self_delete on public.sessions;
create policy sessions_self_delete on public.sessions
  for delete using (auth.uid() = user_id);

-- ---- messages --------------------------------------------------------------

create table if not exists public.messages (
  id              uuid primary key default gen_random_uuid(),
  session_id      uuid not null references public.sessions(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,
  role            text not null check (role in ('user', 'krishna')),
  text            text not null,
  roop            text,                         -- the roop active when this message landed
  crisis          boolean not null default false,
  created_at      timestamptz not null default now()
);

create index if not exists messages_session_created_idx
  on public.messages(session_id, created_at);
create index if not exists messages_user_created_idx
  on public.messages(user_id, created_at desc);

alter table public.messages enable row level security;

drop policy if exists messages_self_select on public.messages;
create policy messages_self_select on public.messages
  for select using (auth.uid() = user_id);
drop policy if exists messages_self_insert on public.messages;
create policy messages_self_insert on public.messages
  for insert with check (auth.uid() = user_id);
drop policy if exists messages_self_delete on public.messages;
create policy messages_self_delete on public.messages
  for delete using (auth.uid() = user_id);

-- ---- safety_flags ----------------------------------------------------------
-- Audit trail of crisis events. Written by the Edge Function; the app reads
-- only its own rows. Trained reviewers query via service role.

create table if not exists public.safety_flags (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  session_id      uuid references public.sessions(id) on delete cascade,
  message_excerpt text,
  detected_at     timestamptz not null default now(),
  acknowledged    boolean not null default false
);

create index if not exists safety_flags_user_idx
  on public.safety_flags(user_id, detected_at desc);

alter table public.safety_flags enable row level security;

-- A user can SEE their own flags (so a future settings screen can show "we
-- noticed a heavy moment — here are some resources") but cannot insert,
-- delete, or update them. Server (service-role bypass) writes them.
drop policy if exists safety_flags_self_select on public.safety_flags;
create policy safety_flags_self_select on public.safety_flags
  for select using (auth.uid() = user_id);
