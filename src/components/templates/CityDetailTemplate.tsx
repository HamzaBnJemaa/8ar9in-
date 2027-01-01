"use client";

import Link from "next/link";
import { City } from "@/types";
import { useCityStats } from "@/hooks/useCityStats";
import { VotePanel } from "@/components/organisms/VotePanel";
import { RainOverlay } from "@/components/atoms/RainOverlay";
import { ArrowLeftIcon, DropletIcon, WaveIcon, BoltIcon, TapIcon, PinIcon } from "@/components/atoms/Icons";
import { CATEGORY_META } from "@/lib/categories";
import { Badge } from "@/components/atoms/Badge";
import { Footer } from "@/components/atoms/Footer";
import { CityReportPanel } from "@/components/organisms/CityReportPanel";
import { categoryCopy, LanguageSwitcher, optionCopy, useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";

export function CityDetailTemplate({ city }: { city: City }) {
  const { stats, refetch } = useCityStats(city.slug);
  const { locale, t } = useLanguage();

  const floodLeading = stats?.flood.leading;
  const floodTone =
    floodLeading === "8ro9na" ? "danger" : floodLeading === "rodbelek" ? "caution" : "safe";
  const floodOption = CATEGORY_META.flood.options.find((o) => o.value === floodLeading);
  const floodLabel = floodOption
    ? optionCopy(floodOption.value, floodOption.label, floodOption.sublabel, locale).label
    : t("noFloodReport");

  return (
    <div className="min-h-screen bg-storm-gradient pb-16">
      <header className="relative overflow-hidden bg-header-gradient px-5 pb-7 pt-6 sm:px-8">
        <RainOverlay intensity="light" className="opacity-50" />
        <div className="relative mx-auto max-w-3xl xl:max-w-7xl">
          <div className="mb-6 flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 font-body text-xs font-medium text-storm-mist transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
            >
              <ArrowLeftIcon className={`h-4 w-4 ${locale === "ar" ? "rotate-180" : ""}`} />
              {t("allCities")}
            </Link>
            <LanguageSwitcher />
          </div>

          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-storm-mist">
                <PinIcon className="h-4 w-4" />
                <span className="font-body text-xs">{localizePlaceName(city.region, locale)}</span>
              </div>
              <h1 className="font-display text-4xl font-black tracking-tight text-white sm:text-5xl">{localizePlaceName(city.name, locale)}</h1>
            </div>
            {stats?.flood.hasRecentData ? (
              <Badge label={floodLabel} tone={floodTone} />
            ) : (
              <Badge label={t("noFloodReport")} tone="info" />
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pt-6 sm:px-8 xl:max-w-7xl">
        <p className="mb-4 font-body text-xs leading-relaxed text-storm-mist xl:max-w-4xl">
          {t("declarationInstructions")}
        </p>

        <div className="space-y-4 xl:grid xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:items-start xl:gap-5 xl:space-y-0">
          <CityReportPanel citySlug={city.slug} cityName={localizePlaceName(city.name, locale)} />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
        <VotePanel
          icon={<WaveIcon className="h-5 w-5" />}
          title={categoryCopy("flood", locale)[0]}
          subtitle={categoryCopy("flood", locale)[1]}
          citySlug={city.slug}
          category="flood"
          options={CATEGORY_META.flood.options}
          stats={stats?.flood}
          onVoted={refetch}
        />

        <VotePanel
          icon={<DropletIcon className="h-5 w-5" />}
          title={categoryCopy("rain", locale)[0]}
          subtitle={categoryCopy("rain", locale)[1]}
          citySlug={city.slug}
          category="rain"
          options={CATEGORY_META.rain.options}
          stats={stats?.rain}
          onVoted={refetch}
        />

        <VotePanel
          icon={<BoltIcon className="h-5 w-5" />}
          title={categoryCopy("electricity", locale)[0]}
          subtitle={categoryCopy("electricity", locale)[1]}
          citySlug={city.slug}
          category="electricity"
          options={CATEGORY_META.electricity.options}
          stats={stats?.electricity}
          onVoted={refetch}
        />

        <VotePanel
          icon={<TapIcon className="h-5 w-5" />}
          title={categoryCopy("water", locale)[0]}
          subtitle={categoryCopy("water", locale)[1]}
          citySlug={city.slug}
          category="water"
          options={CATEGORY_META.water.options}
          stats={stats?.water}
          onVoted={refetch}
        />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
