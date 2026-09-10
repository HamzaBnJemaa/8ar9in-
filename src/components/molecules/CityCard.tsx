"use client";

import Link from "next/link";
import { City } from "@/types";
import { useCityStats } from "@/hooks/useCityStats";
import { FLOOD_OPTIONS, RAIN_OPTIONS, ELECTRICITY_OPTIONS, WATER_OPTIONS } from "@/lib/categories";

function labelFor(options: { value: string; label: string }[], value: string | null) {
  return options.find((o) => o.value === value)?.label ?? "—";
}

const FLOOD_TONE_BG: Record<string, string> = {
  "8ro9na": "bg-danger",
  rodbelek: "bg-caution",
  cheya7_kayes: "bg-safe",
};

// Short "since X" phrasing for the card footer, so it can sit next to
// "dernière réclamation" without doubling up "il y a" ("... depuis il y a
// 2h" reads wrong).
function since(iso: string | null): string {
  if (!iso) return null as unknown as string;
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "quelques instants";
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}j`;
}

export function CityCard({ city }: { city: City }) {
  const { stats } = useCityStats(city.slug);

  const floodLeading = stats?.flood.leading ?? null;
  const floodLabel = FLOOD_OPTIONS.find((o) => o.value === floodLeading)?.label;
  const badgeBg = floodLeading ? FLOOD_TONE_BG[floodLeading] : "bg-storm-fog";
  const lastVoteAt = stats?.flood.lastVoteAt ?? null;

  return (
    <Link
      href={`/city/${city.slug}`}
      className="block overflow-hidden rounded-3xl border border-storm-border bg-storm-surface shadow-card"
    >
      <div className="border-b border-storm-border bg-storm-raised/60 px-5 pb-6 pt-5">
        <h3 className="mb-4 font-display text-2xl font-black lowercase text-white">
          {city.name}
        </h3>
        <dl className="space-y-1.5 font-body text-sm text-storm-mist">
          <div className="flex gap-1.5">
            <dt className="font-semibold text-storm-fog">mtar :</dt>
            <dd>{stats?.rain.hasRecentData ? labelFor(RAIN_OPTIONS, stats.rain.leading) : "—"}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="font-semibold text-storm-fog">kayasset :</dt>
            <dd>{stats?.flood.hasRecentData ? labelFor(FLOOD_OPTIONS, stats.flood.leading) : "—"}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="font-semibold text-storm-fog">dhaw :</dt>
            <dd>
              {stats?.electricity.hasRecentData
                ? labelFor(ELECTRICITY_OPTIONS, stats.electricity.leading)
                : "—"}
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="font-semibold text-storm-fog">sabela :</dt>
            <dd>
              {stats?.water.hasRecentData ? labelFor(WATER_OPTIONS, stats.water.leading) : "—"}
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex items-center justify-between gap-3 bg-storm-surface px-5 py-4">
        <p className="font-body text-xs font-bold leading-snug text-white">
          {lastVoteAt ? (
            <>dernière réclamation depuis {since(lastVoteAt)}</>
          ) : (
            "aucune réclamation"
          )}
        </p>
        <span
          className={`shrink-0 rounded-full px-3.5 py-1.5 font-body text-xs font-bold text-white ${badgeBg}`}
        >
          {floodLabel ?? "aucune donnée"}
        </span>
      </div>
    </Link>
  );
}
