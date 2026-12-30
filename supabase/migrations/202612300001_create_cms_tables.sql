-- Migration: Create dedicated hero_content table + site_content table for CMS

create table if not exists public.hero_content (
  id text primary key default 'main',
  credit text not null default '',
  title_prefix text not null,
  title_line2 text not null,
  title_highlight text not null,
  description text not null,
  primary_cta_label text not null,
  secondary_cta_label text not null,
  rec_label text not null,
  camera_info text not null,
  updated_at timestamptz not null default now()
);

alter table public.hero_content enable row level security;

drop policy if exists "Allow public read of hero_content" on public.hero_content;
create policy "Allow public read of hero_content"
  on public.hero_content
  for select
  using (true);

drop policy if exists "Allow write of hero_content" on public.hero_content;
create policy "Allow write of hero_content"
  on public.hero_content
  for all
  using (true)
  with check (true);

-- Seed default Hero row if not already present
insert into public.hero_content (
  id,
  credit,
  title_prefix,
  title_line2,
  title_highlight,
  description,
  primary_cta_label,
  secondary_cta_label,
  rec_label,
  camera_info
) values (
  'main',
  'Video editor & cinematographer',
  'Stories told',
  'in',
  'frames.',
  'I cut promotional reels and event films, from fashion shoots and café openings to nights at the racetrack.',
  '▶ Watch KartX',
  'View Work',
  'REC',
  '4K · 24FPS · ISO 800 · f/1.8'
) on conflict (id) do nothing;

-- Table for all other portfolio CMS sections
create table if not exists public.site_content (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

drop policy if exists "Allow public read of site_content" on public.site_content;
create policy "Allow public read of site_content"
  on public.site_content
  for select
  using (true);

drop policy if exists "Allow authenticated or anon write of site_content" on public.site_content;
create policy "Allow authenticated or anon write of site_content"
  on public.site_content
  for all
  using (true)
  with check (true);

-- Reload PostgREST schema cache immediately
notify pgrst, 'reload schema';

