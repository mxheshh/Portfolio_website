-- Migration: Ensure sort_order column and index on promotion_films for numbered ordering

alter table public.promotion_films
  add column if not exists sort_order integer not null default 0;

create index if not exists idx_promotion_films_sort_order
  on public.promotion_films (sort_order asc, updated_at desc);

notify pgrst, 'reload schema';

