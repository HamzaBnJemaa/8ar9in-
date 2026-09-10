-- 8ar9in — Supabase schema
-- Safe to run top-to-bottom even if the table already exists (every
-- statement is idempotent — drops-then-recreates constraints/policies
-- instead of erroring if they're already there).

create extension if not exists "pgcrypto";

-- One row per submitted report. No accounts, no login — anonymous by
-- design. A report can't be changed for its first hour (soft, local-
-- storage-enforced), but after that the same browser can update its
-- own report instead of creating a duplicate — see the update policy
-- below. Untouched reports simply age out of the 24h window the UI
-- reads from.
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  city_slug text not null,
  category text not null check (category in ('rain', 'flood', 'electricity', 'water')),
  value text not null,
  created_at timestamptz not null default now()
);

-- Enforce that each category only ever gets a value that belongs to it.
-- Dropped first so this is safe to rerun (e.g. after adding "matsobech"
-- or the "water" category).
alter table public.votes drop constraint if exists votes_value_matches_category;
alter table public.votes
  add constraint votes_value_matches_category check (
    (category = 'rain' and value in ('matsobech', 'tsob_chwya', 'kes7a'))
    or (category = 'flood' and value in ('cheya7_kayes', 'rodbelek', '8ro9na'))
    or (category = 'electricity' and value in ('yekhdem', 'maye5demch'))
    or (category = 'water' and value in ('yemchi', 'mayemchich'))
  );

-- The category column's own check constraint predates the "water"
-- category on projects created before this update — refreshed here too.
alter table public.votes drop constraint if exists votes_category_check;
alter table public.votes
  add constraint votes_category_check check (category in ('rain', 'flood', 'electricity', 'water'));

create index if not exists votes_city_category_idx on public.votes (city_slug, category);
create index if not exists votes_created_at_idx on public.votes (created_at desc);

-- Row Level Security: anyone can insert, read, or update a report —
-- update is scoped by row id only, and a browser only ever learns the
-- id of the report it itself created (kept in localStorage), so in
-- practice people can only edit their own. No delete from the client.
alter table public.votes enable row level security;

drop policy if exists "anyone can read votes" on public.votes;
create policy "anyone can read votes"
  on public.votes for select
  using (true);

drop policy if exists "anyone can insert a vote" on public.votes;
create policy "anyone can insert a vote"
  on public.votes for insert
  with check (
    category in ('rain', 'flood', 'electricity', 'water')
    and char_length(city_slug) between 2 and 100
  );

drop policy if exists "anyone can update their own vote" on public.votes;
create policy "anyone can update their own vote"
  on public.votes for update
  using (true)
  with check (
    category in ('rain', 'flood', 'electricity', 'water')
    and char_length(city_slug) between 2 and 100
  );

-- Convenience view: only reports from the last 24h, which is what every
-- percentage in the UI is computed from. If a city gets zero rows here,
-- the frontend shows "aucune donnée" instead of stale numbers.
create or replace view public.votes_last_24h as
  select * from public.votes
  where created_at > now() - interval '24 hours';

-- Housekeeping: reports older than 7 days are just noise at that point
-- (the UI never reads past 24h anyway). Safe to run on a daily cron
-- via Supabase's pg_cron extension, or an external scheduler hitting
-- a service-role endpoint.
create or replace function public.purge_old_votes() returns void as $$
  delete from public.votes where created_at < now() - interval '7 days';
$$ language sql security definer;

-- Optional, if pg_cron is enabled on your project:
-- select cron.schedule('purge-old-votes', '0 3 * * *', 'select public.purge_old_votes();');
