-- Migration: Create dedicated navbar_content table for dynamic Navbar CMS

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

notify pgrst, 'reload schema';

