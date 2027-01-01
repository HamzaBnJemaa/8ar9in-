# 8ar9in

Poll-style, live flooding / rain / power status for Tunisian cities — reported
by people on the ground, no login, no signup. Dark-blue storm theme, French
UI with Tunisian-derja poll labels, built on Next.js (App Router) + Supabase,
atomic component structure.

## Stack

- **Next.js 14** (App Router, TypeScript)
- **Tailwind CSS** — custom "storm" design tokens (colors, radii, animation)
- **Fonts**: **Montserrat** across the whole app — heavy weights (`font-black`/`font-bold`) for primary/big text, regular/medium for body and small text
- **Supabase** — Postgres table + Row Level Security for anonymous polling,
  Realtime subscriptions so percentages update live across everyone's screen
- **Atomic structure** — `atoms/ → molecules/ → organisms/ → templates/`

## Setup

1. **Create a Supabase project** (free tier is enough) at supabase.com.
2. Open the SQL editor and run everything in `supabase/schema.sql` — it's
  idempotent, safe to run even if the tables already exist. Creates the
  `votes` and `city_reports` tables, RLS policies, and a `votes_last_24h` view.
3. Copy `.env.local.example` to `.env.local` and fill in your project's URL
   and **publishable** key (Project Settings → API — use the Publishable
   key, never the Secret key, in this client-facing env var).
4. Install and run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## How reporting works

- Tapping a poll option (rain / flooding / power) inserts one row into
  `votes` — no accounts, just `city_slug`, `category`, `value`, `created_at`.
- **A report can be edited.** For the first hour after submitting, the same
  browser can't change it (soft lock, tracked in `localStorage`). After that
  hour, tapping a different option **updates** that same row (refreshing its
  timestamp) instead of creating a duplicate. If nobody touches it, it just
  ages out of the 24h window on its own — nothing to clean up.
- Percentages are computed **only from votes in the last 24 hours**
  (`src/lib/stats.ts` → `aggregate()`). Zero votes in a city's window → the
  UI shows "aucune donnée" instead of carrying yesterday's numbers forward.
- A city card's badge is whichever flood option currently has the most
  votes (`leading` in `VoteCounts`).
- `useCityStats.ts` subscribes to Supabase Realtime, so percentages move
  live for anyone with that city page open when someone else reports.
- Each city page also has a free-text info feed. Messages are shared with
  everyone, update live, and are only readable for 24 hours after posting;
  expired entries are hidden even if a page stays open. The SQL schema grants
  anonymous users read/insert access, so rerun `supabase/schema.sql` in your
  Supabase SQL editor to enable this feature.

## Browsing

The dashboard leads with a **governorate grid** (24 cards) — picking one
opens `/region/[slug]` with that governorate's cities as cards. Typing in
the search bar switches to a flat, cross-governorate city search instead.

## Cities

`src/lib/cities.ts` holds **485 municipalities, neighborhoods, and key routes** across all 24 Tunisian governorates — including the 350 official Tunisian municipalities plus major Tunis, Ariana, Ben Arous, Sousse, Sfax, and regional neighborhoods.

## Features

- **Live alerts strip** on the home page surfacing cities with active flood (`8ro9na`/`Rodbelek`) or outage (`Maye5demch`/`Mayemchich`) reports in the last 24h
- **Interactive Tunisia map** showing all 24 governorates colored by live flood status
- **Pinned favorite cities** persisted in `localStorage`
- **Accent- & variant-insensitive search**, **nearest-city geolocation**, and **filter/sort controls** inside every governorate page
- **Open-Meteo live weather overlay** (temperature, rainfall, wind speed) on city pages
- **24h evolution timeline** chart + vote confidence indicators (`Faible`, `Moyen`, `Fiable`)
- **Enhanced community reports** with optional tags, "+1 Confirmé" upvotes (via `confirm_city_report` RPC), optional compressed photo uploads (requires public Supabase Storage bucket `report-photos`), honeypot field, and 30s client cooldown
- **WhatsApp-ready Share button** & downloadable PNG status card on every city page
- **Collapsible emergency numbers bar** (`198`, `197`, `190`, STEG, SONEDE)
- **Missing city/neighborhood request modal** writing to `city_requests`
- **Installable PWA** (`public/manifest.json` + `public/sw.js`)
- **Realtime `INSERT` & `UPDATE` subscriptions** for live updates across tabs

> Note: Rerun `supabase/schema.sql` in your Supabase SQL editor to enable report tags, confirmations (`confirm_city_report` RPC), photo URLs, and `city_requests`. Photo uploads also require creating a public `report-photos` Storage bucket and enabling its policies (commented in `supabase/schema.sql`). The app gracefully falls back if those migrations haven't been run yet.

## The four poll categories

| Category | Tunisian labels | Meaning |
|---|---|---|
| Rain (`Mtar`) | `Matsobech` / `Tsob chwya` / `Kes7a` | not raining / light drizzle / pouring hard |
| Flooding (`Kifech kayasset?`) | `Cheya7 kayes` / `Rodbelek` / `8ro9na` | streets fine / rising, watch out / fully flooded |
| Power (`Dhaw — électricité`) | `Ye5dem` / `Maye5demch` | power's on / power's out |
| Tap water (`Me sabela`) | `Yemchi` / `Mayemchich` | tap water works / tap water is out |

Labels, French descriptions, and titles/subtitles all live in
`src/lib/categories.ts` — one place to edit copy; every component reads
from it (`CATEGORY_META`) rather than duplicating strings.

**If you already ran the schema before the `water` category existed**,
rerun `supabase/schema.sql` in full — it's idempotent and will add the new
category and its check constraint without touching existing data.

## Deploying (Firebase Hosting)

The app is a static export — `next.config.mjs` sets `output: "export"` —
because every route is already fully pre-rendered
(`generateStaticParams` covers all 485 cities/neighborhoods + 24 governorates) and all
the Supabase calls happen client-side after the page loads. No server or
Cloud Function is needed, so plain Firebase Hosting is enough.

1. Install the CLI once, if you don't have it: `npm install -g firebase-tools`
2. `firebase login`
3. From the project root: `firebase init hosting`
   - Select **Use an existing project** and pick your Firebase project
     (create one at console.firebase.google.com first if you haven't)
   - Public directory: type `out`
   - Configure as a single-page app: **No** (every route is a real static
     page, not client-side-only routing)
   - Set up automatic builds with GitHub: optional, say no for a manual
     first deploy
   - If it asks to overwrite `out/index.html`: say **No** (you haven't
     built yet — that file doesn't exist)
   - A `firebase.json` already exists in this project pointing at `out/`
     with clean URLs on; the init wizard may ask to overwrite it — either
     answer works since they match, but keeping the existing one is fine
4. Build and deploy:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```
5. The CLI prints your live URL (`https://<project-id>.web.app`).

**Env vars**: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
get baked into the static files at build time — set them in `.env.local`
*before* running `npm run build`, not after. If you change either value,
rebuild and redeploy.

**Redeploying after future changes**: just repeat step 4
(`npm run build && firebase deploy --only hosting`) — no need to redo
`firebase init`.

## Project structure

```
src/
  app/                  routes: /, /region/[slug], /city/[slug]
  components/
    atoms/               Logo, Badge, GaugeBar, RainOverlay, Icons
    molecules/            VoteOption, StatRow, CityCard, SearchBar
    organisms/           GovernorateGrid, VotePanel, DashboardHeader, Splash
    templates/           DashboardTemplate, RegionTemplate, CityDetailTemplate
  hooks/                useCityStats, useVote, useOverallStats
  lib/                  supabaseClient, cities data, categories, stats math
  types/                shared TypeScript types
supabase/
  schema.sql            idempotent — safe to rerun any time
```

