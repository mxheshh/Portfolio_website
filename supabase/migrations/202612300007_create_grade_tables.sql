-- Migration: Create grade_content + grade_images tables (up to 6 images with active selection)

create table if not exists public.grade_content (
  id text primary key default 'main',
  eyebrow text not null,
  heading_prefix text not null,
  heading_highlight text not null,
  muted_label text not null,
  final_label text not null,
  note text not null,
  active_image_id text not null default 'umang',
  updated_at timestamptz not null default now()
);

alter table public.grade_content enable row level security;

drop policy if exists "Allow public read of grade_content" on public.grade_content;
create policy "Allow public read of grade_content"
  on public.grade_content
  for select
  using (true);

drop policy if exists "Allow write of grade_content" on public.grade_content;
create policy "Allow write of grade_content"
  on public.grade_content
  for all
  using (true)
  with check (true);

insert into public.grade_content (
  id,
  eyebrow,
  heading_prefix,
  heading_highlight,
  muted_label,
  final_label,
  note,
  active_image_id
) values (
  'main',
  'Colour',
  'From flat to',
  'film.',
  'MUTED',
  'FINAL',
  'Drag to compare a simulated flat look with the final colours of Umang 2026.',
  'umang'
) on conflict (id) do nothing;

create table if not exists public.grade_images (
  id text primary key,
  title text not null,
  image_url text not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.grade_images enable row level security;

drop policy if exists "Allow public read of grade_images" on public.grade_images;
create policy "Allow public read of grade_images"
  on public.grade_images
  for select
  using (true);

drop policy if exists "Allow write of grade_images" on public.grade_images;
create policy "Allow write of grade_images"
  on public.grade_images
  for all
  using (true)
  with check (true);

insert into public.grade_images (
  id,
  title,
  image_url,
  sort_order
) values (
  'umang',
  'Umang 2026',
  '/posters/umang.jpg',
  0
) on conflict (id) do nothing;

notify pgrst, 'reload schema';

