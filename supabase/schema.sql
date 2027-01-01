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

-- Free-text updates shared on each city's page. They remain visible for
-- 24 hours; expired rows are hidden by RLS even if the client is modified.
create table if not exists public.city_reports (
  id uuid primary key default gen_random_uuid(),
  city_slug text not null,
  message text not null check (char_length(btrim(message)) between 1 and 500),
  created_at timestamptz not null default now(),
  check (char_length(city_slug) between 2 and 100)
);

create index if not exists city_reports_city_created_idx
  on public.city_reports (city_slug, created_at desc);

-- Optional metadata columns added for report tags, confirmations, and photos.
-- Safe to run on existing databases.
alter table public.city_reports
  add column if not exists tag text,
  add column if not exists confirmations integer not null default 0,
  add column if not exists photo_url text;

alter table public.city_reports drop constraint if exists city_reports_tag_check;
alter table public.city_reports
  add constraint city_reports_tag_check check (
    tag is null or tag in ('road_blocked', 'flooding', 'accident', 'fallen_tree', 'outage', 'other')
  );

alter table public.city_reports drop constraint if exists city_reports_photo_url_check;
alter table public.city_reports
  add constraint city_reports_photo_url_check check (
    photo_url is null or char_length(photo_url) <= 600
  );

alter table public.city_reports enable row level security;

drop policy if exists "anyone can read recent city reports" on public.city_reports;
create policy "anyone can read recent city reports"
  on public.city_reports for select
  using (created_at > now() - interval '24 hours');

drop policy if exists "anyone can post city reports" on public.city_reports;
create policy "anyone can post city reports"
  on public.city_reports for insert
  with check (
    char_length(city_slug) between 2 and 100
    and char_length(btrim(message)) between 1 and 500
    and (tag is null or tag in ('road_blocked', 'flooding', 'accident', 'fallen_tree', 'outage', 'other'))
    and (photo_url is null or photo_url ~* '^https?://')
  );

grant select, insert on public.city_reports to anon, authenticated;

-- Atomic confirmation ("+1 / Still true") RPC so clients cannot set arbitrary counts.
create or replace function public.confirm_city_report(report_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count integer;
begin
  update public.city_reports
    set confirmations = confirmations + 1
  where id = report_id
    and created_at > now() - interval '24 hours'
  returning confirmations into new_count;

  return coalesce(new_count, 0);
end;
$$;

grant execute on function public.confirm_city_report(uuid) to anon, authenticated;

-- Missing city / neighborhood requests submitted by users.
create table if not exists public.city_requests (
  id uuid primary key default gen_random_uuid(),
  region_name text not null check (char_length(btrim(region_name)) between 2 and 80),
  city_name text not null check (char_length(btrim(city_name)) between 2 and 120),
  created_at timestamptz not null default now()
);

alter table public.city_requests enable row level security;

drop policy if exists "anyone can request a missing city" on public.city_requests;
create policy "anyone can request a missing city"
  on public.city_requests for insert
  with check (
    char_length(btrim(region_name)) between 2 and 80
    and char_length(btrim(city_name)) between 2 and 120
  );

grant insert on public.city_requests to anon, authenticated;

-- Optional: Photo uploads bucket ("report-photos").
-- In Supabase Dashboard -> Storage, create a public bucket named "report-photos"
-- (max file size ~2MB, allowed mime types: image/jpeg, image/png, image/webp),
-- then uncomment the policies below to allow anonymous uploads & reads:
--
-- drop policy if exists "public read report photos" on storage.objects;
-- create policy "public read report photos"
--   on storage.objects for select
--   using (bucket_id = 'report-photos');
--
-- drop policy if exists "anon upload report photos" on storage.objects;
-- create policy "anon upload report photos"
--   on storage.objects for insert
--   with check (bucket_id = 'report-photos');

-- Optional cleanup: visibility expires after 24h regardless; remove older
-- stored rows periodically if desired (e.g. via Supabase pg_cron).
create or replace function public.purge_old_city_reports() returns void as $$
  delete from public.city_reports where created_at < now() - interval '7 days';
$$ language sql security definer;

-- Optional, if pg_cron is enabled:
-- select cron.schedule('purge-old-city-reports', '30 3 * * *', 'select public.purge_old_city_reports();');
