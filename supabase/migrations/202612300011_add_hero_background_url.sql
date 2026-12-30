-- Migration: Add background_url column to hero_content for Cloudinary Hero background

alter table public.hero_content
  add column if not exists background_url text not null default '/setup.jpg';

notify pgrst, 'reload schema';

