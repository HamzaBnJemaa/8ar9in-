"use client";

import Link from "next/link";
import { City } from "@/types";
import { useCityStats } from "@/hooks/useCityStats";
import { FLOOD_OPTIONS, RAIN_OPTIONS, ELECTRICITY_OPTIONS, WATER_OPTIONS, toneToClasses } from "@/lib/categories";
import { optionCopy, useLanguage } from "@/lib/i18n";
import { timeAgo } from "@/lib/stats";
import { localizePlaceName } from "@/lib/placeNames";

function StatusTile({ label, value, tone, noData }: { label: string; value: string | null; tone?: "safe" | "caution" | "danger" | "info"; noData: string }) {
  const colors = tone ? toneToClasses(tone) : null;
  return (
    <div className="min-w-0 rounded-xl border border-white/[0.06] bg-storm-bg/25 px-3 py-2.5">
      <dt className="font-body text-[9px] font-bold uppercase tracking-[0.12em] text-storm-fog">{label}</dt>
      <dd className={`mt-1 truncate font-body text-xs font-semibold ${colors?.text ?? "text-storm-fog"}`}>
        {value ?? noData}
      </dd>
    </div>
  );
}

export function CityCard({ city }: { city: City }) {
  const { stats } = useCityStats(city.slug);
  const { locale, t } = useLanguage();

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
  const rainCopy = rainOption ? optionCopy(rainOption.value, rainOption.label, rainOption.sublabel, locale) : null;
  const floodCopy = floodOption ? optionCopy(floodOption.value, floodOption.label, floodOption.sublabel, locale) : null;
  const electricityCopy = electricityOption ? optionCopy(electricityOption.value, electricityOption.label, electricityOption.sublabel, locale) : null;
  const waterCopy = waterOption ? optionCopy(waterOption.value, waterOption.label, waterOption.sublabel, locale) : null;

  return (
    <Link
      href={`/city/${city.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-storm-surface to-storm-bg/80 transition duration-200 hover:-translate-y-1 hover:border-electric/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
    >
      <div className="flex-1 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="max-w-[78%] truncate whitespace-nowrap rounded-full border border-electric/15 bg-electric/[0.07] px-2.5 py-1 font-body text-[10px] font-semibold text-electric-soft">
            {localizePlaceName(city.region, locale)}
          </span>
          <span aria-hidden="true" className={`text-lg leading-none text-storm-fog transition group-hover:text-electric ${locale === "ar" ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"}`}>
            {locale === "ar" ? "←" : "→"}
          </span>
        </div>
        <h3 className="mb-4 line-clamp-2 h-14 font-display text-xl font-black leading-tight tracking-tight text-white sm:text-2xl">
          {localizePlaceName(city.name, locale)}
        </h3>
        <dl className="grid grid-cols-2 gap-2">
          <StatusTile label={t("rainStatus")} value={stats?.rain.hasRecentData ? rainCopy?.label ?? null : null} tone={rainOption?.tone} noData={t("noData")} />
          <StatusTile label={t("floodStatus")} value={stats?.flood.hasRecentData ? floodCopy?.label ?? null : null} tone={floodOption?.tone} noData={t("noData")} />
          <StatusTile label={t("powerStatus")} value={stats?.electricity.hasRecentData ? electricityCopy?.label ?? null : null} tone={electricityOption?.tone} noData={t("noData")} />
          <StatusTile label={t("waterStatus")} value={stats?.water.hasRecentData ? waterCopy?.label ?? null : null} tone={waterOption?.tone} noData={t("noData")} />
        </dl>
      </div>

      <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-t border-white/[0.07] bg-black/10 px-4 sm:px-5">
        <div className="min-w-0 flex-1">
          <p className="truncate font-body text-[11px] font-semibold text-white">
            {t(totalReports === 1 ? "voteOne" : "voteMany", { count: totalReports })}
          </p>
          <p className="mt-0.5 line-clamp-2 font-body text-[10px] leading-tight text-storm-fog">
            {lastVoteAt ? t("updated", { time: timeAgo(lastVoteAt, locale) }) : t("waitingReport")}
          </p>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-1 font-body text-[10px] font-bold ${floodColors ? `${floodColors.bg} ${floodColors.border} ${floodColors.text}` : "border-white/[0.08] bg-white/[0.04] text-storm-mist"}`}>
          {floodCopy?.label ?? t("noFloodData")}
        </span>
      </div>
    </Link>
  );
}
