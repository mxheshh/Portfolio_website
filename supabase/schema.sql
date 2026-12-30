-- Full CMS schema (also available as migration in supabase/migrations/202612300001_create_cms_tables.sql)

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
  background_url text not null default '/setup.jpg',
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

create table if not exists public.navbar_content (
  id text primary key default 'main',
  brand_prefix text not null,
  brand_suffix text not null,
  hire_label text not null,
  whatsapp_url text not null,
  links jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.navbar_content enable row level security;

drop policy if exists "Allow public read of navbar_content" on public.navbar_content;
create policy "Allow public read of navbar_content"
  on public.navbar_content
  for select
  using (true);

drop policy if exists "Allow write of navbar_content" on public.navbar_content;
create policy "Allow write of navbar_content"
  on public.navbar_content
  for all
  using (true)
  with check (true);

insert into public.navbar_content (
  id,
  brand_prefix,
  brand_suffix,
  hire_label,
  whatsapp_url,
  links
) values (
  'main',
  'Maheshh',
  'K',
  'Available — Hire me',
  'https://wa.me/919370863774?text=Hi%20Maheshh%2C%20I%20saw%20your%20portfolio%20and%20want%20to%20discuss%20a%20project.',
  '[
    {"label": "Promotion", "href": "#promotion"},
    {"label": "After Movies", "href": "#aftermovies"},
    {"label": "Colour", "href": "#grade"},
    {"label": "About", "href": "#about"},
    {"label": "Contact", "href": "#contact"}
  ]'::jsonb
) on conflict (id) do nothing;

create table if not exists public.stats_content (
  id text primary key default 'main',
  items jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.stats_content enable row level security;

drop policy if exists "Allow public read of stats_content" on public.stats_content;
create policy "Allow public read of stats_content"
  on public.stats_content
  for select
  using (true);

drop policy if exists "Allow write of stats_content" on public.stats_content;
create policy "Allow write of stats_content"
  on public.stats_content
  for all
  using (true)
  with check (true);

insert into public.stats_content (
  id,
  items
) values (
  'main',
  '[
    {"count": 120, "suffix": "+", "label": "Projects delivered"},
    {"count": 5, "suffix": "+", "label": "Years editing"},
    {"count": 60, "suffix": "+", "label": "Happy clients"},
    {"count": 2, "suffix": "M+", "label": "Views generated"}
  ]'::jsonb
) on conflict (id) do nothing;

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

create index if not exists idx_promotion_films_sort_order
  on public.promotion_films (sort_order asc, updated_at desc);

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

create table if not exists public.about_content (
  id text primary key default 'main',
  eyebrow text not null,
  heading_prefix text not null,
  heading_highlight text not null,
  paragraph1 text not null,
  paragraph2 text not null,
  photo_url text not null default '/my-photo.jpg',
  tools jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.about_content enable row level security;

drop policy if exists "Allow public read of about_content" on public.about_content;
create policy "Allow public read of about_content"
  on public.about_content
  for select
  using (true);

drop policy if exists "Allow write of about_content" on public.about_content;
create policy "Allow write of about_content"
  on public.about_content
  for all
  using (true)
  with check (true);

insert into public.about_content (
  id,
  eyebrow,
  heading_prefix,
  heading_highlight,
  paragraph1,
  paragraph2,
  photo_url,
  tools
) values (
  'main',
  'ABOUT ME',
  'Hi, I’m',
  'Maheshh K.',
  'I''m a full-time video editor and cinematographer. I help brands, event organisers and creators turn raw footage into films people watch till the very end.',
  'My whole workflow lives in Adobe Creative Cloud — editing in Premiere Pro, motion graphics in After Effects, colour in Lumetri, sound in Audition — so every project goes from timeline to final export with one consistent look.',
  '/my-photo.jpg',
  '[
    "Adobe Premiere Pro",
    "Adobe After Effects",
    "Adobe Photoshop",
    "Adobe Audition",
    "Adobe Lightroom",
    "Adobe Media Encoder",
    "Lumetri Color",
    "Sound Design"
  ]'::jsonb
) on conflict (id) do nothing;

create table if not exists public.process_content (
  id text primary key default 'main',
  eyebrow text not null,
  heading text not null,
  steps jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.process_content enable row level security;

drop policy if exists "Allow public read of process_content" on public.process_content;
create policy "Allow public read of process_content"
  on public.process_content
  for select
  using (true);

drop policy if exists "Allow write of process_content" on public.process_content;
create policy "Allow write of process_content"
  on public.process_content
  for all
  using (true)
  with check (true);

insert into public.process_content (
  id,
  eyebrow,
  heading,
  steps
) values (
  'main',
  'How I work',
  'The Process',
  '[
    {"num": "01", "title": "Brief", "description": "We talk about your goal, audience and the feeling the film should leave."},
    {"num": "02", "title": "Shoot", "description": "Planned shot list, cinematic lighting and camera movement on the day."},
    {"num": "03", "title": "Edit", "description": "Story-first cut, music, sound design, motion graphics and colour."},
    {"num": "04", "title": "Deliver", "description": "Final files for YouTube, Reels, ads and big screen - on time."}
  ]'::jsonb
) on conflict (id) do nothing;

create table if not exists public.contact_content (
  id text primary key default 'main',
  eyebrow text not null,
  heading_line1 text not null,
  heading_line2_prefix text not null,
  heading_highlight text not null,
  email text not null,
  instagram_label text not null,
  instagram_url text not null,
  whatsapp_label text not null,
  whatsapp_url text not null,
  active_image_id text not null default 'stage-lights',
  updated_at timestamptz not null default now()
);

alter table public.contact_content enable row level security;

drop policy if exists "Allow public read of contact_content" on public.contact_content;
create policy "Allow public read of contact_content"
  on public.contact_content
  for select
  using (true);

drop policy if exists "Allow write of contact_content" on public.contact_content;
create policy "Allow write of contact_content"
  on public.contact_content
  for all
  using (true)
  with check (true);

insert into public.contact_content (
  id,
  eyebrow,
  heading_line1,
  heading_line2_prefix,
  heading_highlight,
  email,
  instagram_label,
  instagram_url,
  whatsapp_label,
  whatsapp_url,
  active_image_id
) values (
  'main',
  'Available for projects',
  'Let''s make',
  'something',
  'cinematic.',
  'mxheshhk@gmail.com',
  'Instagram · @mxheshh_k11',
  'https://www.instagram.com/mxheshh_k11/',
  'WhatsApp · +91 93708 63774',
  'https://wa.me/919370863774',
  'stage-lights'
) on conflict (id) do nothing;

create table if not exists public.contact_images (
  id text primary key,
  title text not null,
  image_url text not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.contact_images enable row level security;

drop policy if exists "Allow public read of contact_images" on public.contact_images;
create policy "Allow public read of contact_images"
  on public.contact_images
  for select
  using (true);

drop policy if exists "Allow write of contact_images" on public.contact_images;
create policy "Allow write of contact_images"
  on public.contact_images
  for all
  using (true)
  with check (true);

insert into public.contact_images (
  id,
  title,
  image_url,
  sort_order
) values
  ('stage-lights', 'Stage Lights', '/posters/stage-lights.jpg', 0),
  ('rim-bts', 'RIM Behind the Scenes', '/posters/rim-bts.jpg', 1)
on conflict (id) do nothing;

notify pgrst, 'reload schema';
