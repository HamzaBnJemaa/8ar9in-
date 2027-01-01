-- 8ar9in — Supabase schema
-- Safe to run top-to-bottom even if tables already exist (idempotent).

create extension if not exists "pgcrypto";

-- One row per submitted report. No accounts, no login — anonymous by
-- design. A random per-vote edit_token is kept in the browser's
-- localStorage so only the creator can update their own vote after the
-- 1-hour server-enforced cooldown via update_my_vote().
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  city_slug text not null,
  category text not null check (category in ('rain', 'flood', 'electricity', 'water')),
  value text not null,
  edit_token text,
  created_at timestamptz not null default now()
);

-- Add edit_token column for databases created before this hardening update.
alter table public.votes
  add column if not exists edit_token text;

-- Enforce that each category only ever gets a value that belongs to it.
alter table public.votes drop constraint if exists votes_value_matches_category;
alter table public.votes
  add constraint votes_value_matches_category check (
    (category = 'rain' and value in ('matsobech', 'tsob_chwya', 'kes7a'))
    or (category = 'flood' and value in ('cheya7_kayes', 'rodbelek', '8ro9na'))
    or (category = 'electricity' and value in ('yekhdem', 'maye5demch'))
    or (category = 'water' and value in ('yemchi', 'mayemchich'))
  );

alter table public.votes drop constraint if exists votes_category_check;
alter table public.votes
  add constraint votes_category_check check (category in ('rain', 'flood', 'electricity', 'water'));

create index if not exists votes_city_category_idx on public.votes (city_slug, category);
create index if not exists votes_created_at_idx on public.votes (created_at desc);

-- Row Level Security: public read + insert; updates go strictly through
-- the update_my_vote() RPC below so nobody can overwrite arbitrary rows.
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
    and (edit_token is null or char_length(edit_token) between 16 and 128)
  );

-- Remove previous wide-open update policy; updates are enforced by RPC.
drop policy if exists "anyone can update their own vote" on public.votes;

-- Hardened vote update RPC: checks matching edit_token, valid value for
-- category, and enforces the 1-hour cooldown server-side.
create or replace function public.update_my_vote(
  vote_id uuid,
  new_value text,
  token text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  row_cat text;
  row_token text;
  row_created timestamptz;
begin
  if token is null or char_length(token) < 16 then
    return false;
  end if;

  select category, edit_token, created_at
    into row_cat, row_token, row_created
  from public.votes
  where id = vote_id;

  if not found then
    return false;
  end if;

  if row_token is null or row_token <> token then
    return false;
  end if;

  if row_created > now() - interval '1 hour' then
    return false;
  end if;

  if not (
    (row_cat = 'rain' and new_value in ('matsobech', 'tsob_chwya', 'kes7a'))
    or (row_cat = 'flood' and new_value in ('cheya7_kayes', 'rodbelek', '8ro9na'))
    or (row_cat = 'electricity' and new_value in ('yekhdem', 'maye5demch'))
    or (row_cat = 'water' and new_value in ('yemchi', 'mayemchich'))
  ) then
    return false;
  end if;

  update public.votes
    set value = new_value,
        created_at = now()
  where id = vote_id;

  return true;
end;
$$;

grant execute on function public.update_my_vote(uuid, text, text) to anon, authenticated;

-- Fast 24h aggregated summary RPC with NO row limit ceiling.
-- Returns one lightweight row per active city (optional region_prefix filter).
create or replace function public.get_city_summaries_24h(region_prefix text default null)
returns table (
  city_slug text,
  total_votes integer,
  last_vote_at timestamptz,
  rain_leading text,
  flood_leading text,
  electricity_leading text,
  water_leading text
)
language sql
stable
security definer
set search_path = public
as $$
  with recent as (
    select v.city_slug, v.category, v.value, v.created_at
    from public.votes v
    where v.created_at > now() - interval '24 hours'
      and (region_prefix is null or v.city_slug like region_prefix || '--%')
  ),
  ranked as (
    select
      city_slug,
      category,
      value,
      count(*) as cnt,
      max(created_at) as latest,
      row_number() over (
        partition by city_slug, category
        order by count(*) desc, max(created_at) desc
      ) as rn
    from recent
    group by city_slug, category, value
  ),
  totals as (
    select
      city_slug,
      count(*)::integer as total_votes,
      max(created_at) as last_vote_at
    from recent
    group by city_slug
  )
  select
    t.city_slug,
    t.total_votes,
    t.last_vote_at,
    max(case when r.category = 'rain' and r.rn = 1 then r.value end) as rain_leading,
    max(case when r.category = 'flood' and r.rn = 1 then r.value end) as flood_leading,
    max(case when r.category = 'electricity' and r.rn = 1 then r.value end) as electricity_leading,
    max(case when r.category = 'water' and r.rn = 1 then r.value end) as water_leading
  from totals t
  left join ranked r on r.city_slug = t.city_slug
  group by t.city_slug, t.total_votes, t.last_vote_at;
$$;

grant execute on function public.get_city_summaries_24h(text) to anon, authenticated;

-- Convenience view: only reports from the last 24h.
create or replace view public.votes_last_24h as
  select id, city_slug, category, value, created_at from public.votes
  where created_at > now() - interval '24 hours';

create or replace function public.purge_old_votes() returns void as $$
  delete from public.votes where created_at < now() - interval '7 days';
$$ language sql security definer;

-- Free-text updates shared on each city's page (visible for 24 hours).
create table if not exists public.city_reports (
  id uuid primary key default gen_random_uuid(),
  city_slug text not null,
  message text not null check (char_length(btrim(message)) between 1 and 500),
  created_at timestamptz not null default now(),
  check (char_length(city_slug) between 2 and 100)
);

create index if not exists city_reports_city_created_idx
  on public.city_reports (city_slug, created_at desc);

-- Optional metadata columns added for report tags and confirmations.
alter table public.city_reports
  add column if not exists tag text,
  add column if not exists confirmations integer not null default 0;

alter table public.city_reports drop constraint if exists city_reports_tag_check;
alter table public.city_reports
  add constraint city_reports_tag_check check (
    tag is null or tag in ('road_blocked', 'flooding', 'accident', 'fallen_tree', 'outage', 'other')
  );

-- Lightweight server-side spam guard: block exact duplicate messages in the
-- same city within 2 minutes and normalize surrounding whitespace.
create or replace function public.prevent_city_report_spam()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.message := btrim(new.message);

  if exists (
    select 1
    from public.city_reports r
    where r.city_slug = new.city_slug
      and lower(btrim(r.message)) = lower(new.message)
      and r.created_at > now() - interval '2 minutes'
  ) then
    raise exception 'duplicate_report' using errcode = '23505';
  end if;

  return new;
end;
$$;

drop trigger if exists city_reports_spam_guard on public.city_reports;
create trigger city_reports_spam_guard
  before insert on public.city_reports
  for each row
  execute function public.prevent_city_report_spam();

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

-- Optional backup log for missing city / neighborhood requests.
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

create or replace function public.purge_old_city_reports() returns void as $$
  delete from public.city_reports where created_at < now() - interval '7 days';
$$ language sql security definer;
