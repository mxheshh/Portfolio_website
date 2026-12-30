-- Migration: Create process_content table for dynamic Process steps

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

notify pgrst, 'reload schema';

