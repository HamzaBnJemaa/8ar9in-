"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Region } from "@/types";
import { useLiveOverview } from "@/hooks/useLiveOverview";
import { CityCard } from "@/components/molecules/CityCard";
import { ArrowLeftIcon } from "@/components/atoms/Icons";
import { RainOverlay } from "@/components/atoms/RainOverlay";
import { Footer } from "@/components/atoms/Footer";
import { LanguageSwitcher, useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";

type FilterKey = "all" | "with_data" | "flooded" | "power_out" | "water_out";
type SortKey = "default" | "reports" | "recent" | "severity";

function floodRank(value: string | null | undefined): number {
  if (value === "8ro9na") return 3;
  if (value === "rodbelek") return 2;
  if (value === "cheya7_kayes") return 1;
  return 0;
}

export function RegionTemplate({ region }: { region: Region }) {
  const { locale, t } = useLanguage();
  const { summaries } = useLiveOverview(region.slug);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [sort, setSort] = useState<SortKey>("default");

  const visibleCities = useMemo(() => {
    const filtered = region.cities.filter((city) => {
      const s = summaries[city.slug];
      if (filter === "with_data") return (s?.totalVotes ?? 0) > 0;
      if (filter === "flooded") return s?.floodLeading === "8ro9na" || s?.floodLeading === "rodbelek";
      if (filter === "power_out") return s?.electricityLeading === "maye5demch";
      if (filter === "water_out") return s?.waterLeading === "mayemchich";
      return true;
    });

    if (sort === "default") return filtered;

    return [...filtered].sort((a, b) => {
      const sa = summaries[a.slug];
      const sb = summaries[b.slug];
      if (sort === "reports") {
        return (sb?.totalVotes ?? 0) - (sa?.totalVotes ?? 0);
      }
      if (sort === "recent") {
        const ta = sa?.lastVoteAt ? new Date(sa.lastVoteAt).getTime() : 0;
        const tb = sb?.lastVoteAt ? new Date(sb.lastVoteAt).getTime() : 0;
        return tb - ta;
      }
      const rankA =
        floodRank(sa?.floodLeading) * 10 +
        (sa?.electricityLeading === "maye5demch" ? 4 : 0) +
        (sa?.waterLeading === "mayemchich" ? 3 : 0);
      const rankB =
        floodRank(sb?.floodLeading) * 10 +
        (sb?.electricityLeading === "maye5demch" ? 4 : 0) +
        (sb?.waterLeading === "mayemchich" ? 3 : 0);
      return rankB - rankA || (sb?.totalVotes ?? 0) - (sa?.totalVotes ?? 0);
    });
  }, [region.cities, summaries, filter, sort]);

  const filterPills: { key: FilterKey; label: string }[] = [
    { key: "all", label: t("filterAll") },
    { key: "with_data", label: t("filterWithData") },
    { key: "flooded", label: t("filterFlooded") },
    { key: "power_out", label: t("filterPowerOut") },
    { key: "water_out", label: t("filterWaterOut") },
  ];

  return (
    <div className="min-h-screen bg-storm-gradient pb-16">
      <header className="relative overflow-hidden border-b border-white/[0.06] bg-header-gradient px-4 pb-5 pt-5 sm:px-8 sm:pb-7 sm:pt-6">
        <RainOverlay intensity="light" className="opacity-50" />
        <div className="relative mx-auto max-w-5xl xl:max-w-7xl">
          <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
            <Link
              href="/"
              className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 font-body text-xs font-medium text-storm-mist transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
            >
              <ArrowLeftIcon className={`h-4 w-4 ${locale === "ar" ? "rotate-180" : ""}`} />
              <span>{t("allGovernorates")}</span>
            </Link>
            <LanguageSwitcher />
          </div>
          <h1 className="break-words font-display text-2xl font-black tracking-tight text-white sm:text-3xl lg:text-4xl">
            {localizePlaceName(region.name, locale)}
          </h1>
          <p className="mt-1 font-body text-xs text-storm-mist">
            {t("followedCities", { count: region.cities.length })}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-5 sm:px-8 sm:pt-6 xl:max-w-7xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="storm-scroll flex gap-1.5 overflow-x-auto pb-1">
            {filterPills.map((pill) => {
              const active = filter === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setFilter(pill.key)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full border px-3 py-1.5 font-body text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric ${
                    active
                      ? "border-electric/45 bg-electric/15 text-electric-soft"
                      : "border-white/[0.09] bg-white/[0.03] text-storm-mist hover:border-white/20 hover:text-white"
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <label className="inline-flex shrink-0 items-center gap-2 font-body text-[11px] text-storm-mist">
            <span>{t("sortLabel")}</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-full border border-white/[0.1] bg-storm-surface/80 px-3 py-1.5 font-body text-[11px] font-semibold text-white outline-none focus:border-electric"
            >
              <option value="default" className="bg-storm-bg text-white">{t("sortDefault")}</option>
              <option value="reports" className="bg-storm-bg text-white">{t("sortReports")}</option>
              <option value="recent" className="bg-storm-bg text-white">{t("sortRecent")}</option>
              <option value="severity" className="bg-storm-bg text-white">{t("sortSeverity")}</option>
            </select>
          </label>
        </div>

        {visibleCities.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/[0.14] bg-storm-surface/40 px-5 py-10 text-center">
            <p className="font-body text-sm text-storm-mist">{t("noFilterMatches")}</p>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="mt-3 rounded-full border border-electric/35 bg-electric/10 px-4 py-1.5 font-body text-xs font-semibold text-electric-soft transition hover:bg-electric/20"
            >
              {t("filterAll")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {visibleCities.map((city) => (
              <CityCard key={city.slug} city={city} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
