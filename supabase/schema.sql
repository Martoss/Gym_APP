-- Tréningový denník – schéma pre Supabase
-- Spusti celý súbor v Supabase: SQL Editor → New query → Run.

create extension if not exists "pgcrypto";

-- Kto smie appku používať (e-maily účtov v Supabase Auth)
create table if not exists public.allowed_emails (
  email text primary key
);

create or replace function public.is_member()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.allowed_emails
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create table if not exists public.people (
  name  text primary key,
  color text not null default '#878da4',
  created_at timestamptz not null default now()
);

create table if not exists public.workouts (
  id          uuid primary key default gen_random_uuid(),
  date        date not null,
  who         text[] not null default '{}',
  type        text not null default 'Silový',
  minutes     integer not null default 60 check (minutes between 0 and 600),
  intensity   text not null default 'Stredná',
  exercises   jsonb not null default '[]'::jsonb,   -- [{ "n": "Drep", "s": "4", "r": "8", "kg": "60" }]
  paid_by     text,
  paid_amount numeric(10,2),
  note        text not null default '',
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists workouts_date_idx on public.workouts (date);

create table if not exists public.measures (
  id         uuid primary key default gen_random_uuid(),
  date       date not null,
  who        text not null,
  weight     numeric(5,1),
  waist      numeric(5,1),
  hips       numeric(5,1),
  chest      numeric(5,1),
  biceps     numeric(5,1),
  thigh      numeric(5,1),
  fat        numeric(4,1),
  note       text not null default '',
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists measures_date_idx on public.measures (date);

create table if not exists public.plans (
  id         text primary key default 'main',
  data       jsonb not null,          -- { title, intro, days:[{name,focus,type,minutes,ex:[{n,s,r,tip}]}], rules:[...] }
  updated_at timestamptz not null default now()
);

-- updated_at automaticky
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists workouts_touch on public.workouts;
create trigger workouts_touch before update on public.workouts for each row execute function public.touch_updated_at();
drop trigger if exists measures_touch on public.measures;
create trigger measures_touch before update on public.measures for each row execute function public.touch_updated_at();
drop trigger if exists plans_touch on public.plans;
create trigger plans_touch before update on public.plans for each row execute function public.touch_updated_at();

-- Row Level Security: čítať a zapisovať môžu len členovia partie
alter table public.allowed_emails enable row level security;
alter table public.people   enable row level security;
alter table public.workouts enable row level security;
alter table public.measures enable row level security;
alter table public.plans    enable row level security;

do $$
declare t text;
begin
  foreach t in array array['people','workouts','measures','plans'] loop
    execute format('drop policy if exists "members all" on public.%I', t);
    execute format('create policy "members all" on public.%I for all to authenticated using (public.is_member()) with check (public.is_member())', t);
  end loop;
end $$;

drop policy if exists "members read list" on public.allowed_emails;
create policy "members read list" on public.allowed_emails for select to authenticated using (public.is_member());

-- Realtime (živá synchronizácia medzi telefónmi)
do $$
begin
  begin alter publication supabase_realtime add table public.workouts; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.measures; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.plans;    exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.people;   exception when duplicate_object then null; end;
end $$;
