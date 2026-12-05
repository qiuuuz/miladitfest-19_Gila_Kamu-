-- BlocoreX MVP Database Schema (Proposal §7.2 & §7.3)
-- 6 Core Tables: users (profiles), categories, communities, events, join_requests, reports
-- Target Region: Kota Pekanbaru, Riau (SDG 11 - Sustainable Cities and Communities)

create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  phone text,
  avatar_url text,
  role text not null default 'member' check (role in ('visitor', 'member', 'community_admin', 'organizer', 'moderator', 'admin', 'developer')),
  district text,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  icon_name text not null default 'Users',
  accent_hex text not null default '#0B63F6',
  tint_hex text not null default '#EFF6FF',
  created_at timestamptz not null default now()
);

create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null,
  description text not null,
  vision text not null default '',
  missions jsonb not null default '[]'::jsonb,
  category_id uuid not null references public.categories(id) on delete restrict,
  tags text[] not null default '{}',
  district text not null,
  address text not null default '',
  lat double precision not null default 0.51,
  lng double precision not null default 101.45,
  founded_date date,
  member_count integer not null default 1 check (member_count >= 0),
  is_active boolean not null default true,
  status text not null default 'pending' check (status in ('pending', 'approved', 'revision', 'suspended')),
  review_note text,
  cover_url text,
  gallery_urls text[] not null default '{}',
  contact_phone text not null default '',
  contact_email text not null default '',
  socials jsonb not null default '{}'::jsonb,
  organizer_id uuid not null references public.users(id) on delete cascade,
  schedule_summary text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  community_id uuid not null references public.communities(id) on delete cascade,
  title text not null,
  description text not null,
  event_type text not null default 'Workshop' check (event_type in ('Seminar', 'Workshop', 'Aksi Sosial', 'Kompetisi', 'Acara Budaya', 'Lainnya')),
  event_date date not null,
  time_range text not null,
  district text not null,
  venue text not null,
  mode text not null default 'Luring' check (mode in ('Luring', 'Daring', 'Hibrida')),
  capacity integer not null default 100 check (capacity > 0),
  registered_count integer not null default 0 check (registered_count >= 0),
  status text not null default 'available' check (status in ('available', 'upcoming', 'ended')),
  cover_url text,
  registration_info text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.join_requests (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  applicant_name text not null,
  contact text not null,
  reason text not null,
  consent_accepted boolean not null default true check (consent_accepted = true),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  organizer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('community', 'event')),
  target_id uuid not null,
  target_name text not null,
  reporter_name text not null,
  reporter_contact text not null,
  reason text not null,
  details text not null default '',
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.communities enable row level security;
alter table public.events enable row level security;
alter table public.join_requests enable row level security;
alter table public.reports enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role in ('admin', 'moderator', 'developer')
  );
$$;

create policy "categories_public_read" on public.categories
  for select using (true);
create policy "categories_admin_all" on public.categories
  for all using (public.is_admin());

create policy "communities_public_read_approved" on public.communities
  for select using (status = 'approved' or organizer_id = auth.uid() or public.is_admin());
create policy "communities_organizer_insert" on public.communities
  for insert with check (auth.uid() = organizer_id);
create policy "communities_organizer_update" on public.communities
  for update using (auth.uid() = organizer_id or public.is_admin());

create policy "events_public_read" on public.events
  for select using (true);
create policy "events_organizer_manage" on public.events
  for all using (
    exists (
      select 1 from public.communities c
      where c.id = events.community_id and (c.organizer_id = auth.uid() or public.is_admin())
    )
  );

create policy "join_requests_insert" on public.join_requests
  for insert with check (consent_accepted = true);
create policy "join_requests_select" on public.join_requests
  for select using (
    user_id = auth.uid()
    or exists (
      select 1 from public.communities c
      where c.id = join_requests.community_id and c.organizer_id = auth.uid()
    )
    or public.is_admin()
  );
create policy "join_requests_organizer_update" on public.join_requests
  for update using (
    exists (
      select 1 from public.communities c
      where c.id = join_requests.community_id and c.organizer_id = auth.uid()
    )
    or public.is_admin()
  );

create policy "reports_public_insert" on public.reports
  for insert with check (true);
create policy "reports_admin_manage" on public.reports
  for all using (public.is_admin());
