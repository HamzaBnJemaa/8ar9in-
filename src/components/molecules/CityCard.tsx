"use client";

import Link from "next/link";
import { City, CityLiveSummary } from "@/types";
import { useCityStats } from "@/hooks/useCityStats";
import { useFavorites } from "@/hooks/useFavorites";
import { FLOOD_OPTIONS, RAIN_OPTIONS, ELECTRICITY_OPTIONS, WATER_OPTIONS, toneToClasses } from "@/lib/categories";
import { optionCopy, useLanguage } from "@/lib/i18n";
import { timeAgo } from "@/lib/stats";
import { localizePlaceName } from "@/lib/placeNames";
import { StarIcon } from "@/components/atoms/Icons";

function StatusTile({
  label,
  value,
  tone,
  noData,
}: {
  label: string;
  value: string | null;
  tone?: "safe" | "caution" | "danger" | "info";
  noData: string;
}) {
  const colors = tone ? toneToClasses(tone) : null;
  const activeColors = value ? colors : null;
  return (
    <div
      className={`min-w-0 rounded-xl border px-3 py-2 sm:py-2.5 ${
        activeColors
          ? `${activeColors.border} bg-storm-bg/35`
          : "border-white/[0.06] bg-storm-bg/25"
      }`}
    >
      <dt className="truncate font-body text-[9px] font-bold uppercase tracking-[0.12em] text-storm-fog">
        {label}
      </dt>
      <dd
        className={`mt-0.5 truncate font-body text-xs font-semibold sm:mt-1 ${
          activeColors ? activeColors.text : "text-storm-fog"
        }`}
      >
        {value ?? noData}
      </dd>
    </div>
  );
}

export function CityCard({
  city,
  summary,
  skipFetch = false,
}: {
  city: City;
  summary?: CityLiveSummary | null;
  skipFetch?: boolean;
}) {
  const { stats } = useCityStats(skipFetch ? null : city.slug);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { locale, t } = useLanguage();
  const pinned = isFavorite(city.slug);

  const rainLeading = skipFetch ? summary?.rainLeading ?? null : stats?.rain.hasRecentData ? stats.rain.leading : null;
  const floodLeading = skipFetch ? summary?.floodLeading ?? null : stats?.flood.hasRecentData ? stats.flood.leading : null;
  const electricityLeading = skipFetch
    ? summary?.electricityLeading ?? null
    : stats?.electricity.hasRecentData
      ? stats.electricity.leading
      : null;
  const waterLeading = skipFetch ? summary?.waterLeading ?? null : stats?.water.hasRecentData ? stats.water.leading : null;

  const rainOption = RAIN_OPTIONS.find((option) => option.value === rainLeading);
  const floodOption = FLOOD_OPTIONS.find((option) => option.value === floodLeading);
  const electricityOption = ELECTRICITY_OPTIONS.find((option) => option.value === electricityLeading);
  const waterOption = WATER_OPTIONS.find((option) => option.value === waterLeading);

  const lastVoteAt = skipFetch
    ? summary?.lastVoteAt ?? null
    : [
        stats?.rain.lastVoteAt,
        stats?.flood.lastVoteAt,
        stats?.electricity.lastVoteAt,
        stats?.water.lastVoteAt,
      ].reduce<string | null>((latest, current) => {
        if (!current) return latest;
        return !latest || new Date(current).getTime() > new Date(latest).getTime() ? current : latest;
      }, null);

  const totalReports = skipFetch
    ? summary?.totalVotes ?? 0
    : stats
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
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-storm-surface to-storm-bg/80 transition duration-200 hover:-translate-y-1 hover:border-electric/35 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
    >
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
          <span className="max-w-[68%] truncate whitespace-nowrap rounded-full border border-electric/15 bg-electric/[0.07] px-2.5 py-1 font-body text-[10px] font-semibold text-electric-soft">
            {localizePlaceName(city.region, locale)}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                toggleFavorite(city.slug);
              }}
              aria-label={pinned ? t("unpinCity") : t("pinCity")}
              aria-pressed={pinned}
              className={`grid h-7 w-7 place-items-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric ${
                pinned
                  ? "border-caution/40 bg-caution/15 text-caution"
                  : "border-white/[0.08] bg-white/[0.03] text-storm-fog hover:border-caution/30 hover:text-caution"
              }`}
            >
              <StarIcon className="h-3.5 w-3.5" filled={pinned} />
            </button>
            <span
              aria-hidden="true"
              className={`shrink-0 text-lg leading-none text-storm-fog transition group-hover:text-electric ${
                locale === "ar" ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"
              }`}
            >
              {locale === "ar" ? "←" : "→"}
            </span>
          </div>
        </div>
        <h3 className="mb-3.5 line-clamp-2 font-display text-xl font-black leading-tight tracking-tight text-white sm:mb-4 sm:min-h-[3.5rem] sm:text-2xl">
          {localizePlaceName(city.name, locale)}
        </h3>
        <dl className="mt-auto grid grid-cols-2 gap-2">
          <StatusTile label={t("rainStatus")} value={rainCopy?.label ?? null} tone={rainOption?.tone} noData={t("noData")} />
          <StatusTile label={t("floodStatus")} value={floodCopy?.label ?? null} tone={floodOption?.tone} noData={t("noData")} />
          <StatusTile label={t("powerStatus")} value={electricityCopy?.label ?? null} tone={electricityOption?.tone} noData={t("noData")} />
          <StatusTile label={t("waterStatus")} value={waterCopy?.label ?? null} tone={waterOption?.tone} noData={t("noData")} />
        </dl>
      </div>

      <div className="flex min-h-[3.75rem] shrink-0 items-center justify-between gap-3 border-t border-white/[0.07] bg-black/10 px-4 py-2.5 sm:min-h-[4rem] sm:px-5 sm:py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-body text-[11px] font-semibold text-white">
            {t(totalReports === 1 ? "voteOne" : "voteMany", { count: totalReports })}
          </p>
          <p className="mt-0.5 truncate font-body text-[10px] leading-tight text-storm-fog">
            {lastVoteAt ? t("updated", { time: timeAgo(lastVoteAt, locale) }) : t("waitingReport")}
          </p>
        </div>
        <span
          className={`shrink-0 whitespace-nowrap font-body text-[10px] font-bold ${
            floodColors ? floodColors.text : "text-storm-mist"
          }`}
        >
          {floodCopy ? floodCopy.label : t("noFloodData")}
        </span>
      </div>
    </Link>
  );
}
