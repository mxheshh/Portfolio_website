-- Migration: Create promotion_content + promotion_films tables (with Cloudinary asset URL columns)

create table if not exists public.promotion_content (
  id text primary key default 'main',
  eyebrow text not null,
  heading text not null,
  description text not null,
  updated_at timestamptz not null default now()
);

alter table public.promotion_content enable row level security;

drop policy if exists "Allow public read of promotion_content" on public.promotion_content;
create policy "Allow public read of promotion_content"
  on public.promotion_content
  for select
  using (true);

drop policy if exists "Allow write of promotion_content" on public.promotion_content;
create policy "Allow write of promotion_content"
  on public.promotion_content
  for all
  using (true)
  with check (true);

insert into public.promotion_content (
  id,
  eyebrow,
  heading,
  description
) values (
  'main',
  '01 / 02',
  'Promotion',
  'Vertical reels for fashion, food and tech brands.'
) on conflict (id) do nothing;

create table if not exists public.promotion_films (
  id text primary key,
  title text not null,
  meta text not null,
  video_url text not null,
  preview_url text,
  poster_url text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.promotion_films enable row level security;

drop policy if exists "Allow public read of promotion_films" on public.promotion_films;
create policy "Allow public read of promotion_films"
  on public.promotion_films
  for select
  using (true);

drop policy if exists "Allow write of promotion_films" on public.promotion_films;
create policy "Allow write of promotion_films"
  on public.promotion_films
  for all
  using (true)
  with check (true);

insert into public.promotion_films (
  id,
  title,
  meta,
  video_url,
  preview_url,
  poster_url,
  sort_order
) values
  ('tvs', 'KartX × TVS', 'Motorsport', '/films/tvs.mp4', '/previews/tvs.mp4', '/posters/tvs.jpg', 0),
  ('style-union', 'Style Union', 'Final cut', '/films/style-union.mp4', '/previews/style-union.mp4', '/posters/style-union.jpg', 1),
  ('vivo', 'vivo', 'Mobile tech', '/films/vivo.mp4', '/previews/vivo.mp4', '/posters/vivo.jpg', 2),
  ('caffeine', 'Caffeine Addict', 'Café', '/films/caffeine.mp4', '/previews/caffeine.mp4', '/posters/caffeine.jpg', 3),
  ('style-union-draft', 'Style Union', 'Final draft', '/films/style-union-draft.mp4', '/previews/style-union-draft.mp4', '/posters/style-union-draft.jpg', 4)
on conflict (id) do nothing;

notify pgrst, 'reload schema';
