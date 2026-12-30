-- Migration: Create aftermovies_content + aftermovies_films tables with grid_row & sort_order

create table if not exists public.aftermovies_content (
  id text primary key default 'main',
  eyebrow text not null,
  heading text not null,
  description text not null,
  updated_at timestamptz not null default now()
);

alter table public.aftermovies_content enable row level security;

drop policy if exists "Allow public read of aftermovies_content" on public.aftermovies_content;
create policy "Allow public read of aftermovies_content"
  on public.aftermovies_content
  for select
  using (true);

drop policy if exists "Allow write of aftermovies_content" on public.aftermovies_content;
create policy "Allow write of aftermovies_content"
  on public.aftermovies_content
  for all
  using (true)
  with check (true);

insert into public.aftermovies_content (
  id,
  eyebrow,
  heading,
  description
) values (
  'main',
  '02 / 02',
  'After Movies',
  'Race nights, campus festivals and opening days.'
) on conflict (id) do nothing;

create table if not exists public.aftermovies_films (
  id text primary key,
  title text not null,
  meta text not null,
  video_url text not null,
  preview_url text,
  poster_url text,
  grid_row integer not null default 2,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.aftermovies_films enable row level security;

drop policy if exists "Allow public read of aftermovies_films" on public.aftermovies_films;
create policy "Allow public read of aftermovies_films"
  on public.aftermovies_films
  for select
  using (true);

drop policy if exists "Allow write of aftermovies_films" on public.aftermovies_films;
create policy "Allow write of aftermovies_films"
  on public.aftermovies_films
  for all
  using (true)
  with check (true);

create index if not exists idx_aftermovies_films_order
  on public.aftermovies_films (grid_row asc, sort_order asc, updated_at desc);

insert into public.aftermovies_films (
  id,
  title,
  meta,
  video_url,
  preview_url,
  poster_url,
  grid_row,
  sort_order
) values
  ('honda', 'Honda After Movie', 'BigWing · Stay Ride', '/films/honda.mp4', '/previews/honda.mp4', '/posters/honda.jpg', 1, 0),
  ('kartx', 'KartX', 'Motorsport', '/films/kartx.mp4', '/previews/kartx.mp4', '/posters/kartx.jpg', 1, 1),
  ('umang', 'Umang 2026', 'Campus festival', '/films/umang.mp4', '/previews/umang.mp4', '/posters/umang.jpg', 2, 0),
  ('niverve', 'Niverve Sports Fest 2024', 'Sports', '/films/niverve.mp4', '/previews/niverve.mp4', '/posters/niverve.jpg', 2, 1),
  ('cafe-mushroom', 'Café Mushroom 2.0', 'Opening day', '/films/cafe-mushroom.mp4', '/previews/cafe-mushroom.mp4', '/posters/cafe-mushroom.jpg', 2, 2),
  ('vibgyor', 'VIBGYOR MUN 16', 'Model United Nations', '/films/vibgyor.mp4', '/previews/vibgyor.mp4', '/posters/vibgyor.jpg', 3, 0),
  ('rim-bts', 'RIM', 'Behind the scenes', '/films/rim-bts.mp4', '/previews/rim-bts.mp4', '/posters/rim-bts.jpg', 3, 1),
  ('pune-metro', 'Pune Metro', 'City events', '/films/pune-metro.mp4', '/previews/pune-metro.mp4', '/posters/pune-metro.jpg', 3, 2),
  ('ieee', 'IEEE 2026', 'Conference', '/films/ieee.mp4', '/previews/ieee.mp4', '/posters/ieee.jpg', 4, 0),
  ('ventura', 'Ventura', 'Campus event', '/films/ventura.mp4', '/previews/ventura.mp4', '/posters/ventura.jpg', 4, 1)
on conflict (id) do nothing;

notify pgrst, 'reload schema';

