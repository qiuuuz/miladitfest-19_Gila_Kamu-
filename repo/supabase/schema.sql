-- ============================================================================
-- BlocoreX — Supabase PostgreSQL Schema & Realtime Setup
-- Kota Pekanbaru Community Discovery & Event Registration Platform (SDG 11)
-- Jalankan seluruh isi file ini di Supabase -> SQL Editor -> New Query -> Run
-- ============================================================================

-- 1. Profiles (Pengguna: Anggota, Admin Komunitas, Moderator, Admin, Developer)
create table if not exists public.profiles (
  id text primary key,
  name text not null,
  email text unique not null,
  phone text,
  avatar_url text,
  auth_provider text not null default 'email' check (auth_provider in ('email', 'google')),
  role text not null default 'member' check (role in ('visitor', 'member', 'organizer', 'community_admin', 'moderator', 'admin', 'developer')),
  district text default 'Pekanbaru Kota',
  created_at timestamptz not null default now()
);

-- 2. Categories (8 Bidang Minat Komunitas)
create table if not exists public.categories (
  id text primary key,
  slug text unique not null,
  name text not null,
  description text not null,
  icon_name text not null default 'Users',
  accent_hex text not null default '#0B63F6',
  tint_hex text not null default '#EFF6FF'
);

-- 3. Communities (Profil Komunitas + Lokasi Peta + Dokumen Wajib Pitch Deck/MoU/Proposal)
create table if not exists public.communities (
  id text primary key,
  slug text unique not null,
  name text not null,
  tagline text not null,
  description text not null,
  vision text not null default '',
  missions jsonb not null default '[]'::jsonb,
  category_id text references public.categories(id) on delete set null,
  category_slug text not null,
  category_name text not null,
  tags jsonb not null default '[]'::jsonb,
  district text not null,
  address text not null default '',
  lat double precision not null default 0.5071,
  lng double precision not null default 101.4478,
  founded_date text not null default '2026-01-01',
  founded_year integer not null default 2026,
  member_count integer not null default 1,
  is_active boolean not null default true,
  status text not null default 'pending' check (status in ('pending', 'approved', 'revision', 'suspended')),
  review_note text,
  cover_url text not null default '',
  gallery_urls jsonb not null default '[]'::jsonb,
  contact_phone text not null default '',
  contact_email text not null default '',
  socials jsonb not null default '{}'::jsonb,
  verification_docs jsonb not null default '{}'::jsonb,
  organizer_id text not null,
  organizer_name text not null,
  schedule_summary text not null default '',
  created_at timestamptz not null default now()
);

-- 4. Events (Event Gratis & Berbayar + Peta Luring + Platform Daring)
create table if not exists public.events (
  id text primary key,
  slug text unique not null,
  community_id text not null references public.communities(id) on delete cascade,
  community_slug text not null,
  community_name text not null,
  title text not null,
  description text not null,
  event_type text not null default 'Workshop',
  date text not null,
  time_range text not null,
  district text not null,
  venue text not null,
  lat double precision,
  lng double precision,
  mode text not null default 'Luring' check (mode in ('Luring', 'Daring', 'Hibrida')),
  online_platform text,
  online_url text,
  capacity integer not null default 100 check (capacity > 0),
  registered_count integer not null default 0 check (registered_count >= 0),
  price integer not null default 0 check (price >= 0),
  status text not null default 'available' check (status in ('available', 'upcoming', 'ended')),
  cover_url text not null default '',
  registration_info text not null default '',
  created_at timestamptz not null default now()
);

-- 5. Event Registrations (1 Akun = 1 Peserta per Event + Status Pembayaran QRIS/VA)
create table if not exists public.event_registrations (
  id text primary key,
  event_id text not null references public.events(id) on delete cascade,
  event_slug text not null,
  event_title text not null,
  community_id text not null references public.communities(id) on delete cascade,
  community_slug text not null,
  community_name text not null,
  user_id text not null,
  participant_name text not null,
  contact text not null,
  notes text,
  consent_accepted boolean not null default true,
  status text not null default 'confirmed' check (status in ('pending', 'confirmed', 'cancelled')),
  payment_status text not null default 'free' check (payment_status in ('free', 'paid')),
  payment_method text not null default 'free' check (payment_method in ('free', 'qris', 'va_bca', 'va_bri', 'va_bsi')),
  paid_amount integer not null default 0 check (paid_amount >= 0),
  invoice_code text,
  organizer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint unique_active_participant_per_event unique (event_id, user_id)
);

-- 6. Content Reports (Laporan Kendala Informasi)
create table if not exists public.reports (
  id text primary key,
  target_type text not null check (target_type in ('community', 'event')),
  target_id text not null,
  target_name text not null,
  reporter_name text not null,
  reporter_contact text not null,
  reason text not null,
  details text not null default '',
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

-- 7. Realtime Activity Logs
create table if not exists public.realtime_logs (
  id text primary key,
  kind text not null,
  message text not null,
  actor_role text not null,
  timestamp timestamptz not null default now()
);

-- Indexes untuk performa query cepat
create index if not exists idx_communities_status on public.communities(status);
create index if not exists idx_communities_district on public.communities(district);
create index if not exists idx_events_community on public.events(community_id);
create index if not exists idx_events_date on public.events(date);
create index if not exists idx_event_regs_event on public.event_registrations(event_id);
create index if not exists idx_event_regs_user on public.event_registrations(user_id);

-- Aktifkan Row Level Security (RLS) dengan policy siap pakai untuk MVP / Demo
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.communities enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.reports enable row level security;
alter table public.realtime_logs enable row level security;

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles',
    'categories',
    'communities',
    'events',
    'event_registrations',
    'reports',
    'realtime_logs'
  ]
  loop
    execute format('drop policy if exists "public_read_%s" on public.%I', tbl, tbl);
    execute format('create policy "public_read_%s" on public.%I for select using (true)', tbl, tbl);
    execute format('drop policy if exists "public_write_%s" on public.%I', tbl, tbl);
    execute format('create policy "public_write_%s" on public.%I for all using (true) with check (true)', tbl, tbl);
  end loop;
end $$;

-- Aktifkan Supabase Realtime pada tabel utama
do $$
begin
  alter publication supabase_realtime add table public.categories;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.communities;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.events;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.event_registrations;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.reports;
exception when duplicate_object then null;
end $$;
