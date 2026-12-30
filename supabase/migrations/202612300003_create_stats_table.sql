-- Migration: Create dedicated stats_content table for dynamic Stats CMS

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

notify pgrst, 'reload schema';

