-- Migration: Create about_content table for dynamic About Me CMS & Cloudinary portrait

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

notify pgrst, 'reload schema';

