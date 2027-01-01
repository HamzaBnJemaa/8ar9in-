"use client";

import { useState } from "react";
import Link from "next/link";
import { Region } from "@/types";
import { RegionLiveSummary } from "@/hooks/useLiveOverview";
import {
  TUNISIA_MAP_HEIGHT,
  TUNISIA_MAP_VIEWBOX,
  TUNISIA_MAP_WIDTH,
  TUNISIA_REGION_CENTROIDS,
  TUNISIA_REGION_SHAPES,
  TUNISIA_SHARED_ARIANA_MANOUBA_PATH,
} from "@/lib/tunisiaPaths";
import { useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";

export function TunisiaMap({
  regions,
  regionSummaries,
}: {
  regions: Region[];
  regionSummaries: Record<string, RegionLiveSummary>;
}) {
  const { locale, t } = useLanguage();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const hoveredRegion = regions.find((r) => r.slug === hoveredSlug) ?? null;
  const hoveredSummary = hoveredRegion ? regionSummaries[hoveredRegion.slug] : undefined;

  function statusStyle(slug: string) {
    const worst = regionSummaries[slug]?.worstFlood;
    if (worst === "danger") {
      return {
        dot: "#f43f5e",
        tint: "rgba(244, 63, 94, 0.42)",
        hoverTint: "rgba(244, 63, 94, 0.58)",
        stroke: "#fda4af",
        ring: "rgba(244, 63, 94, 0.4)",
        label: t("mapLegendDanger"),
      };
    }
    if (worst === "caution") {
      return {
        dot: "#f59e0b",
        tint: "rgba(245, 158, 11, 0.38)",
        hoverTint: "rgba(245, 158, 11, 0.55)",
        stroke: "#fcd34d",
        ring: "rgba(245, 158, 11, 0.38)",
        label: t("mapLegendCaution"),
      };
    }
    if (worst === "safe") {
      return {
        dot: "#34d399",
        tint: "rgba(52, 211, 153, 0.34)",
        hoverTint: "rgba(52, 211, 153, 0.5)",
        stroke: "#6ee7b7",
        ring: "rgba(52, 211, 153, 0.32)",
        label: t("mapLegendSafe"),
      };
    }
    return {
      dot: "#97d6ec",
      tint: "rgba(151, 214, 236, 0)",
      hoverTint: "rgba(151, 214, 236, 0.28)",
      stroke: "#97d6ec",
      ring: "rgba(151, 214, 236, 0.25)",
      label: t("mapLegendNone"),
    };
  }

  // Color for the shared Ariana/Manouba polygon picks the higher-severity status of the two.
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

  const sharedActive = hoveredSlug === "ariana" || hoveredSlug === "manouba";
  const sharedStatus = statusStyle(worstSharedSlug());

  return (
    <section className="rounded-3xl border border-white/[0.09] bg-gradient-to-br from-storm-surface/75 to-storm-bg/70 p-4 backdrop-blur-sm sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-body text-[10px] font-bold uppercase tracking-[0.16em] text-electric">
            {t("mapTitle")}
          </p>
          <p className="mt-0.5 font-body text-xs text-storm-mist">{t("mapHint")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-[10px] text-storm-mist">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-safe" />
            {t("mapLegendSafe")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-caution" />
            {t("mapLegendCaution")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-danger" />
            {t("mapLegendDanger")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-electric-soft" />
            {t("mapLegendNone")}
          </span>
        </div>
      </div>

      <div className="grid items-center gap-5 md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[270px_minmax(0,1fr)]">
        <div className="relative mx-auto w-full max-w-[240px] lg:max-w-[270px]">
          <svg
            viewBox={TUNISIA_MAP_VIEWBOX}
            className="h-auto w-full drop-shadow-[0_14px_30px_rgba(0,0,0,0.5)]"
            role="img"
            aria-label={t("mapTitle")}
          >
            {/* Base illustrated map */}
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
              strokeWidth={sharedActive ? 4 : 0}
              strokeLinejoin="round"
              className="pointer-events-none transition-all duration-150"
            />

            {/* Clickable & hoverable governorate polygons aligned exactly to tunisie.png */}
            {Object.entries(TUNISIA_REGION_SHAPES).map(([slug, d]) => {
              const region = regions.find((r) => r.slug === slug);
              if (!region) return null;
              const style = statusStyle(slug);
              const active = hoveredSlug === slug;

              return (
                <Link
                  key={slug}
                  href={`/region/${slug}`}
                  onMouseEnter={() => setHoveredSlug(slug)}
                  onMouseLeave={() => setHoveredSlug((prev) => (prev === slug ? null : prev))}
                  onFocus={() => setHoveredSlug(slug)}
                  onBlur={() => setHoveredSlug((prev) => (prev === slug ? null : prev))}
                  aria-label={`${localizePlaceName(region.name, locale)} — ${style.label}`}
                  className="focus:outline-none"
                >
                  <path
                    d={d}
                    fill={active ? style.hoverTint : style.tint}
                    stroke={active ? style.stroke : "transparent"}
                    strokeWidth={active ? 4 : 0}
                    strokeLinejoin="round"
                    className="cursor-pointer transition-all duration-150"
                  />
                </Link>
              );
            })}

            {/* Interactive status dots on all 24 governorate centroids (including Ariana & Manouba) */}
            {regions.map((region) => {
              const point = TUNISIA_REGION_CENTROIDS[region.slug];
              if (!point) return null;
              const style = statusStyle(region.slug);
              const summary = regionSummaries[region.slug];
              const hasAlert = (summary?.alertCount ?? 0) > 0;
              const hasData = (summary?.activeCities ?? 0) > 0;
              const active = hoveredSlug === region.slug;

              return (
                <Link
                  key={`dot-${region.slug}`}
                  href={`/region/${region.slug}`}
                  onMouseEnter={() => setHoveredSlug(region.slug)}
                  onMouseLeave={() => setHoveredSlug((prev) => (prev === region.slug ? null : prev))}
                  onFocus={() => setHoveredSlug(region.slug)}
                  onBlur={() => setHoveredSlug((prev) => (prev === region.slug ? null : prev))}
                  aria-label={`${localizePlaceName(region.name, locale)} — ${style.label}`}
                  className="focus:outline-none"
                >
                  {hasAlert && (
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={active ? 30 : 24}
                      fill={style.ring}
                      className="animate-pulse"
                    />
                  )}
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={active ? 14 : hasData ? 11 : 7}
                    fill={style.dot}
                    stroke="#091628"
                    strokeWidth={active ? 4 : 3}
                    className="cursor-pointer transition-all duration-150"
                    opacity={active || hasData ? 1 : 0.72}
                  />
                </Link>
              );
            })}
          </svg>
        </div>

        <div className="min-w-0 space-y-3">
          {hoveredRegion && (
            <div className="rounded-2xl border border-electric/30 bg-storm-bg/65 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-lg font-black text-white">
                  {localizePlaceName(hoveredRegion.name, locale)}
                </p>
                <span className="inline-flex items-center gap-1.5 font-body text-[11px] font-semibold text-storm-mist">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: statusStyle(hoveredRegion.slug).dot }}
                  />
                  {statusStyle(hoveredRegion.slug).label}
                </span>
              </div>
              <p className="mt-1.5 font-body text-xs text-storm-mist">
                {hoveredRegion.cities.length} {t("zones")} · {hoveredSummary?.activeCities ?? 0}{" "}
                {t((hoveredSummary?.activeCities ?? 0) === 1 ? "reportedOne" : "reportedMany")}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            {regions.map((region) => {
              const style = statusStyle(region.slug);
              const active = hoveredSlug === region.slug;
              const hasData = (regionSummaries[region.slug]?.activeCities ?? 0) > 0;
              return (
                <Link
                  key={region.slug}
                  href={`/region/${region.slug}`}
                  onMouseEnter={() => setHoveredSlug(region.slug)}
                  onMouseLeave={() => setHoveredSlug((prev) => (prev === region.slug ? null : prev))}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-body text-[11px] font-medium transition ${
                    active
                      ? "border-electric/50 bg-electric/15 text-white"
                      : "border-white/[0.08] bg-storm-bg/45 text-storm-mist hover:border-electric/35 hover:text-white"
                  }`}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: style.dot, opacity: hasData || active ? 1 : 0.65 }}
                  />
                  <span>{localizePlaceName(region.name, locale)}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
