"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CityLiveSummary, Region } from "@/types";
import { RegionLiveSummary } from "@/hooks/useLiveOverview";
import {
  TUNISIA_MAP_HEIGHT,
  TUNISIA_MAP_VIEWBOX,
  TUNISIA_MAP_WIDTH,
  TUNISIA_REGION_CENTROIDS,
  TUNISIA_REGION_SHAPES,
  TUNISIA_SHARED_ARIANA_MANOUBA_PATH,
} from "@/lib/tunisiaPaths";
import { getCityBySlug } from "@/lib/cities";
import { useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";
import { AlertIcon } from "@/components/atoms/Icons";

export function TunisiaMap({
  regions,
  regionSummaries,
  summaries,
}: {
  regions: Region[];
  regionSummaries: Record<string, RegionLiveSummary>;
  summaries: Record<string, CityLiveSummary>;
}) {
  const { locale, t } = useLanguage();

  // Pick a meaningful initial region (first with alerts/activity, else Tunis) so the spotlight card is never empty.
  const defaultSlug = useMemo(() => {
    const withAlert = regions.find((r) => (regionSummaries[r.slug]?.alertCount ?? 0) > 0);
    if (withAlert) return withAlert.slug;
    const withData = regions.find((r) => (regionSummaries[r.slug]?.activeCities ?? 0) > 0);
    if (withData) return withData.slug;
    return regions[0]?.slug ?? "tunis";
  }, [regions, regionSummaries]);

  const [focusedSlug, setFocusedSlug] = useState<string | null>(null);
  const activeSlug = focusedSlug ?? defaultSlug;
  const activeRegion = regions.find((r) => r.slug === activeSlug) ?? regions[0];
  const activeSummary = activeRegion ? regionSummaries[activeRegion.slug] : undefined;

  const topActiveCities = useMemo(() => {
    if (!activeRegion) return [];
    return Object.values(summaries)
      .filter((s) => s.regionSlug === activeRegion.slug && s.totalVotes > 0)
      .sort((a, b) => b.totalVotes - a.totalVotes)
      .slice(0, 4);
  }, [activeRegion, summaries]);

  function statusStyle(slug: string) {
    const worst = regionSummaries[slug]?.worstFlood;
    if (worst === "danger") {
      return {
        dot: "#f43f5e",
        textClass: "text-danger",
        badgeClass: "border-danger/35 bg-danger/12 text-danger",
        tint: "rgba(244, 63, 94, 0.42)",
        hoverTint: "rgba(244, 63, 94, 0.6)",
        stroke: "#fda4af",
        ring: "rgba(244, 63, 94, 0.42)",
        label: t("mapLegendDanger"),
      };
    }
    if (worst === "caution") {
      return {
        dot: "#f59e0b",
        textClass: "text-caution",
        badgeClass: "border-caution/35 bg-caution/12 text-caution",
        tint: "rgba(245, 158, 11, 0.36)",
        hoverTint: "rgba(245, 158, 11, 0.56)",
        stroke: "#fcd34d",
        ring: "rgba(245, 158, 11, 0.4)",
        label: t("mapLegendCaution"),
      };
    }
    if (worst === "safe") {
      return {
        dot: "#34d399",
        textClass: "text-safe",
        badgeClass: "border-safe/35 bg-safe/12 text-safe",
        tint: "rgba(52, 211, 153, 0.34)",
        hoverTint: "rgba(52, 211, 153, 0.52)",
        stroke: "#6ee7b7",
        ring: "rgba(52, 211, 153, 0.34)",
        label: t("mapLegendSafe"),
      };
    }
    return {
      dot: "#7dd3fc",
      textClass: "text-electric-soft",
      badgeClass: "border-electric/25 bg-electric/10 text-electric-soft",
      tint: "rgba(125, 211, 252, 0)",
      hoverTint: "rgba(125, 211, 252, 0.28)",
      stroke: "#bae6fd",
      ring: "rgba(125, 211, 252, 0.28)",
      label: t("mapLegendNone"),
    };
  }

  function worstSharedSlug(): string {
    const rank = (slug: string) => {
      const worst = regionSummaries[slug]?.worstFlood;
      if (worst === "danger") return 3;
      if (worst === "caution") return 2;
      if (worst === "safe") return 1;
      return 0;
    };
    return rank("ariana") >= rank("manouba") ? "ariana" : "manouba";
  }

  const sharedActive = activeSlug === "ariana" || activeSlug === "manouba";
  const sharedStatus = statusStyle(worstSharedSlug());
  const activeStyle = statusStyle(activeSlug);

  return (
    <section className="overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-storm-surface/80 via-storm-surface/55 to-storm-bg/80 p-4 shadow-card backdrop-blur-sm sm:p-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
        <div>
          <p className="font-body text-[10px] font-bold uppercase tracking-[0.16em] text-electric">
            {t("mapTitle")}
          </p>
          <p className="mt-1 font-body text-xs text-storm-mist">{t("mapHint")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/[0.08] bg-storm-bg/50 px-3 py-1.5 font-body text-[10px] font-medium text-storm-mist">
          <span className="inline-flex items-center gap-1.5 px-1.5">
            <span className="h-2 w-2 rounded-full bg-safe" />
            {t("mapLegendSafe")}
          </span>
          <span className="inline-flex items-center gap-1.5 px-1.5">
            <span className="h-2 w-2 rounded-full bg-caution" />
            {t("mapLegendCaution")}
          </span>
          <span className="inline-flex items-center gap-1.5 px-1.5">
            <span className="h-2 w-2 rounded-full bg-danger" />
            {t("mapLegendDanger")}
          </span>
          <span className="inline-flex items-center gap-1.5 px-1.5">
            <span className="h-2 w-2 rounded-full bg-electric-soft" />
            {t("mapLegendNone")}
          </span>
        </div>
      </div>

      {/* Main balanced 2-column layout */}
      <div className="grid items-stretch gap-5 md:grid-cols-[260px_minmax(0,1fr)] lg:grid-cols-[290px_minmax(0,1fr)]">
        {/* Framed map container with subtle radial storm glow */}
        <div className="relative flex items-center justify-center overflow-hidden rounded-2xl border border-white/[0.07] bg-storm-bg/45 p-4 sm:p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.14),transparent_65%)]"
          />
          <svg
            viewBox={TUNISIA_MAP_VIEWBOX}
            className="relative h-auto w-full max-w-[235px] drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)] lg:max-w-[250px]"
            role="img"
            aria-label={t("mapTitle")}
          >
            <image
              href="/tunisie.png"
              x="0"
              y="0"
              width={TUNISIA_MAP_WIDTH}
              height={TUNISIA_MAP_HEIGHT}
              preserveAspectRatio="none"
            />

            {/* Shared Ariana / Manouba region highlight */}
            <path
              d={TUNISIA_SHARED_ARIANA_MANOUBA_PATH}
              fill={sharedActive ? sharedStatus.hoverTint : sharedStatus.tint}
              stroke={sharedActive ? sharedStatus.stroke : "transparent"}
              strokeWidth={sharedActive ? 4.5 : 0}
              strokeLinejoin="round"
              className="pointer-events-none transition-all duration-200"
            />

            {/* Exact clickable polygons */}
            {Object.entries(TUNISIA_REGION_SHAPES).map(([slug, d]) => {
              const region = regions.find((r) => r.slug === slug);
              if (!region) return null;
              const style = statusStyle(slug);
              const active = activeSlug === slug;

              return (
                <Link
                  key={slug}
                  href={`/region/${slug}`}
                  onMouseEnter={() => setFocusedSlug(slug)}
                  onFocus={() => setFocusedSlug(slug)}
                  aria-label={`${localizePlaceName(region.name, locale)} — ${style.label}`}
                  className="focus:outline-none"
                >
                  <path
                    d={d}
                    fill={active ? style.hoverTint : style.tint}
                    stroke={active ? style.stroke : "transparent"}
                    strokeWidth={active ? 4.5 : 0}
                    strokeLinejoin="round"
                    className="cursor-pointer transition-all duration-200"
                  />
                </Link>
              );
            })}

            {/* Interactive status dots on all 24 governorate centroids */}
            {regions.map((region) => {
              const point = TUNISIA_REGION_CENTROIDS[region.slug];
              if (!point) return null;
              const style = statusStyle(region.slug);
              const summary = regionSummaries[region.slug];
              const hasAlert = (summary?.alertCount ?? 0) > 0;
              const hasData = (summary?.activeCities ?? 0) > 0;
              const active = activeSlug === region.slug;

              return (
                <Link
                  key={`dot-${region.slug}`}
                  href={`/region/${region.slug}`}
                  onMouseEnter={() => setFocusedSlug(region.slug)}
                  onFocus={() => setFocusedSlug(region.slug)}
                  aria-label={`${localizePlaceName(region.name, locale)} — ${style.label}`}
                  className="focus:outline-none"
                >
                  {hasAlert && (
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={active ? 32 : 24}
                      fill={style.ring}
                      className="animate-pulse"
                    />
                  )}
                  {active && !hasAlert && (
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={24}
                      fill={style.ring}
                    />
                  )}
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={active ? 14 : hasData ? 11 : 7.5}
                    fill={style.dot}
                    stroke="#091628"
                    strokeWidth={active ? 4.5 : 3}
                    className="cursor-pointer transition-all duration-200"
                    opacity={active || hasData ? 1 : 0.78}
                  />
                </Link>
              );
            })}
          </svg>
        </div>

        {/* Right column: Stable spotlight card + balanced governorate grid */}
        <div className="flex min-w-0 flex-col justify-between gap-4">
          {activeRegion && (
            <div className="rounded-2xl border border-white/[0.1] bg-gradient-to-br from-storm-bg/85 to-storm-surface/40 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl font-black tracking-tight text-white sm:text-2xl">
                      {localizePlaceName(activeRegion.name, locale)}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-body text-[10.5px] font-bold ${activeStyle.badgeClass}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: activeStyle.dot }}
                      />
                      {activeStyle.label}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/region/${activeRegion.slug}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-electric px-3.5 py-1.5 font-body text-[11px] font-bold text-storm-bg transition hover:bg-electric-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
                >
                  <span>{t("mapOpenRegion")}</span>
                  <span aria-hidden="true">{locale === "ar" ? "←" : "→"}</span>
                </Link>
              </div>

              {/* 3 compact stats */}
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2">
                  <p className="font-body text-[9.5px] font-semibold uppercase tracking-[0.08em] text-storm-fog">
                    {t("zones")}
                  </p>
                  <p className="mt-0.5 font-display text-lg font-black tabular-nums text-white">
                    {activeRegion.cities.length}
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2">
                  <p className="font-body text-[9.5px] font-semibold uppercase tracking-[0.08em] text-storm-fog">
                    {t("mapActiveZones")}
                  </p>
                  <p className="mt-0.5 font-display text-lg font-black tabular-nums text-electric-soft">
                    {activeSummary?.activeCities ?? 0}
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2">
                  <p className="font-body text-[9.5px] font-semibold uppercase tracking-[0.08em] text-storm-fog">
                    {t("mapAlertsLabel")}
                  </p>
                  <p
                    className={`mt-0.5 flex items-center gap-1 font-display text-lg font-black tabular-nums ${
                      (activeSummary?.alertCount ?? 0) > 0 ? "text-danger" : "text-storm-mist"
                    }`}
                  >
                    {(activeSummary?.alertCount ?? 0) > 0 && <AlertIcon className="h-3.5 w-3.5" />}
                    <span>{activeSummary?.alertCount ?? 0}</span>
                  </p>
                </div>
              </div>

              {/* Active cities preview */}
              <div className="mt-3.5 border-t border-white/[0.06] pt-3">
                {topActiveCities.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="me-1 font-body text-[10px] font-semibold text-storm-fog">
                      {t("mapTopZones")}:
                    </span>
                    {topActiveCities.map((item) => {
                      const city = getCityBySlug(item.citySlug);
                      if (!city) return null;
                      const dotColor =
                        item.floodLeading === "8ro9na"
                          ? "bg-danger"
                          : item.floodLeading === "rodbelek"
                            ? "bg-caution"
                            : item.floodLeading === "cheya7_kayes"
                              ? "bg-safe"
                              : "bg-electric-soft";
                      return (
                        <Link
                          key={item.citySlug}
                          href={`/city/${item.citySlug}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.09] bg-storm-bg/65 px-2.5 py-1 font-body text-[10.5px] font-medium text-white transition hover:border-electric/45 hover:text-electric-soft"
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                          <span>{localizePlaceName(city.name, locale)}</span>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <p className="font-body text-[11px] text-storm-fog">{t("mapNoActiveYet")}</p>
                )}
              </div>
            </div>
          )}

          {/* Clean aligned governorate grid */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
            {regions.map((region) => {
              const style = statusStyle(region.slug);
              const active = activeSlug === region.slug;
              const activeCount = regionSummaries[region.slug]?.activeCities ?? 0;
              return (
                <Link
                  key={region.slug}
                  href={`/region/${region.slug}`}
                  onMouseEnter={() => setFocusedSlug(region.slug)}
                  onFocus={() => setFocusedSlug(region.slug)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 font-body text-[11px] transition ${
                    active
                      ? "border-electric/55 bg-electric/[0.13] font-bold text-white shadow-[0_0_0_1px_rgba(56,189,248,0.18)]"
                      : "border-white/[0.07] bg-storm-bg/40 font-medium text-storm-mist hover:border-white/[0.18] hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: style.dot,
                        opacity: activeCount > 0 || active ? 1 : 0.65,
                      }}
                    />
                    <span className="truncate">{localizePlaceName(region.name, locale)}</span>
                  </span>
                  {activeCount > 0 && (
                    <span className={`shrink-0 font-body text-[10px] font-bold tabular-nums ${style.textClass}`}>
                      {activeCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
