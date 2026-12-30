-- Migration: Create contact_content + contact_images tables (up to 6 background images)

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

