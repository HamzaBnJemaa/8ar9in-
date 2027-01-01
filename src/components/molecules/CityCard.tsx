"use client";

import Link from "next/link";
import { City } from "@/types";
import { useCityStats } from "@/hooks/useCityStats";
import { FLOOD_OPTIONS, RAIN_OPTIONS, ELECTRICITY_OPTIONS, WATER_OPTIONS } from "@/lib/categories";
import { toneToClasses } from "@/lib/categories";

function timeSince(iso: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "à l’instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  return `il y a ${Math.floor(hours / 24)} j`;
}

function StatusTile({ label, value, tone }: { label: string; value: string | null; tone?: "safe" | "caution" | "danger" | "info" }) {
  const colors = tone ? toneToClasses(tone) : null;
  return (
    <div className="min-w-0 rounded-xl border border-white/[0.06] bg-storm-bg/25 px-3 py-2.5">
      <dt className="font-body text-[9px] font-bold uppercase tracking-[0.12em] text-storm-fog">{label}</dt>
      <dd className={`mt-1 truncate font-body text-xs font-semibold ${colors?.text ?? "text-storm-fog"}`}>
        {value ?? "Pas de donnée"}
      </dd>
    </div>
  );
}

export function CityCard({ city }: { city: City }) {
  const { stats } = useCityStats(city.slug);

  const rainOption = RAIN_OPTIONS.find((option) => option.value === stats?.rain.leading);
  const floodOption = FLOOD_OPTIONS.find((option) => option.value === stats?.flood.leading);
  const electricityOption = ELECTRICITY_OPTIONS.find((option) => option.value === stats?.electricity.leading);
  const waterOption = WATER_OPTIONS.find((option) => option.value === stats?.water.leading);
  const lastVoteAt = [
    stats?.rain.lastVoteAt,
    stats?.flood.lastVoteAt,
    stats?.electricity.lastVoteAt,
    stats?.water.lastVoteAt,
  ].reduce<string | null>((latest, current) => {
    if (!current) return latest;
    return !latest || new Date(current).getTime() > new Date(latest).getTime() ? current : latest;
  }, null);
  const totalReports = stats
    ? stats.rain.total + stats.flood.total + stats.electricity.total + stats.water.total
    : 0;
  const floodColors = floodOption ? toneToClasses(floodOption.tone) : null;

  return (
    <Link
      href={`/city/${city.slug}`}
      className="group block overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-storm-surface to-storm-bg/80 shadow-card transition duration-200 hover:-translate-y-1 hover:border-electric/35 hover:shadow-[0_18px_40px_rgba(3,12,26,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
    >
      <div className="p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="rounded-full border border-electric/15 bg-electric/[0.07] px-2.5 py-1 font-body text-[10px] font-semibold text-electric-soft">
            {city.region}
          </span>
          <span aria-hidden="true" className="text-lg leading-none text-storm-fog transition group-hover:translate-x-1 group-hover:text-electric">→</span>
        </div>
        <h3 className="mb-4 min-h-8 font-display text-xl font-black leading-tight tracking-tight text-white sm:text-2xl">
          {city.name}
        </h3>
        <dl className="grid grid-cols-2 gap-2">
          <StatusTile label="Mtar" value={stats?.rain.hasRecentData ? rainOption?.label ?? null : null} tone={rainOption?.tone} />
          <StatusTile label="Kayasset" value={stats?.flood.hasRecentData ? floodOption?.label ?? null : null} tone={floodOption?.tone} />
          <StatusTile label="Dhaw" value={stats?.electricity.hasRecentData ? electricityOption?.label ?? null : null} tone={electricityOption?.tone} />
          <StatusTile label="Sabela" value={stats?.water.hasRecentData ? waterOption?.label ?? null : null} tone={waterOption?.tone} />
        </dl>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] bg-black/10 px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <p className="font-body text-[11px] font-semibold text-white">
            {totalReports} signalement{totalReports === 1 ? "" : "s"} · 24h
          </p>
          <p className="mt-0.5 font-body text-[10px] text-storm-fog">
            {lastVoteAt ? `Mis à jour ${timeSince(lastVoteAt)}` : "En attente d’un premier signalement"}
          </p>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-1 font-body text-[10px] font-bold ${floodColors ? `${floodColors.bg} ${floodColors.border} ${floodColors.text}` : "border-white/[0.08] bg-white/[0.04] text-storm-mist"}`}>
          {floodOption?.label ?? "Sans donnée"}
        </span>
      </div>
    </Link>
  );
}
