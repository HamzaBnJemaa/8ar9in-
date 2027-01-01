"use client";

import Link from "next/link";
import { City } from "@/types";
import { useCityStats } from "@/hooks/useCityStats";
import { useFavorites } from "@/hooks/useFavorites";
import { useWeather } from "@/hooks/useWeather";
import { VotePanel } from "@/components/organisms/VotePanel";
import { StatusTimeline } from "@/components/organisms/StatusTimeline";
import { EmergencyBar } from "@/components/organisms/EmergencyBar";
import { ShareCityButtons } from "@/components/molecules/ShareCityButtons";
import { RainOverlay } from "@/components/atoms/RainOverlay";
import {
  ArrowLeftIcon,
  DropletIcon,
  WaveIcon,
  BoltIcon,
  TapIcon,
  PinIcon,
  ChevronDownIcon,
  StarIcon,
  CloudSunIcon,
} from "@/components/atoms/Icons";
import { CATEGORY_META } from "@/lib/categories";
import { Badge } from "@/components/atoms/Badge";
import { Footer } from "@/components/atoms/Footer";
import { CityReportPanel } from "@/components/organisms/CityReportPanel";
import { categoryCopy, LanguageSwitcher, optionCopy, useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";
import { timeAgo } from "@/lib/stats";

export function CityDetailTemplate({ city }: { city: City }) {
  const { stats, rawRows, refetch } = useCityStats(city.slug);
  const { isFavorite, toggleFavorite } = useFavorites();
  const weather = useWeather(city);
  const { locale, t } = useLanguage();
  const pinned = isFavorite(city.slug);

  const floodLeading = stats?.flood.leading;
  const floodTone =
    floodLeading === "8ro9na" ? "danger" : floodLeading === "rodbelek" ? "caution" : "safe";
  const floodOption = CATEGORY_META.flood.options.find((o) => o.value === floodLeading);
  const floodCopy = floodOption
    ? optionCopy(floodOption.value, floodOption.label, floodOption.sublabel, locale)
    : null;

  const totalVotes = stats
    ? stats.flood.total + stats.rain.total + stats.electricity.total + stats.water.total
    : 0;
  const lastVoteAt = [
    stats?.flood.lastVoteAt,
    stats?.rain.lastVoteAt,
    stats?.electricity.lastVoteAt,
    stats?.water.lastVoteAt,
  ].reduce<string | null>((latest, current) => {
    if (!current) return latest;
    return !latest || new Date(current).getTime() > new Date(latest).getTime() ? current : latest;
  }, null);

  const rainLeading = stats?.rain.hasRecentData ? stats.rain.leading : null;
  const rainIntensity =
    rainLeading === "kes7a" || (weather?.rain ?? 0) >= 2
      ? "heavy"
      : rainLeading === "tsob_chwya" || (weather?.rain ?? 0) > 0
        ? "medium"
        : "light";

  return (
    <div className="relative min-h-screen bg-storm-gradient pb-16">
      <RainOverlay
        intensity={rainIntensity}
        className={rainIntensity === "heavy" ? "opacity-75" : rainIntensity === "medium" ? "opacity-60" : "opacity-50"}
      />
      <div className="relative z-10">
        <header className="relative overflow-hidden border-b border-white/[0.06] bg-header-gradient px-4 pb-6 pt-5 sm:px-8 sm:pb-7 sm:pt-6">
          <div className="relative mx-auto max-w-5xl xl:max-w-7xl">
          <div className="mb-5 flex items-center justify-between gap-3 sm:mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 font-body text-xs font-medium text-storm-mist transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
            >
              <ArrowLeftIcon className={`h-4 w-4 ${locale === "ar" ? "rotate-180" : ""}`} />
              {t("allCities")}
            </Link>
            <LanguageSwitcher />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Link
                  href={`/region/${city.regionSlug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-body text-[11px] font-medium text-storm-mist transition hover:border-electric/30 hover:text-electric-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
                >
                  <PinIcon className="h-3.5 w-3.5" />
                  <span>{localizePlaceName(city.region, locale)}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleFavorite(city.slug)}
                  aria-pressed={pinned}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-body text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric ${
                    pinned
                      ? "border-caution/45 bg-caution/15 text-caution"
                      : "border-white/[0.08] bg-white/[0.03] text-storm-mist hover:border-caution/30 hover:text-caution"
                  }`}
                >
                  <StarIcon className="h-3.5 w-3.5" filled={pinned} />
                  <span>{pinned ? t("unpinCity") : t("pinCity")}</span>
                </button>
              </div>
              <h1 className="break-words font-display text-2xl font-black tracking-tight text-white min-[380px]:text-3xl sm:text-4xl lg:text-5xl">
                {localizePlaceName(city.name, locale)}
              </h1>
              {weather && (
                <div className="mt-2.5 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-white/[0.09] bg-storm-bg/45 px-3 py-1 font-body text-[11px] text-storm-mist">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <CloudSunIcon className="h-3.5 w-3.5 text-electric-soft" />
                    <span dir="ltr">{weather.temperature}°C</span>
                  </span>
                  <span>
                    {t("weatherRain")}: <strong className="text-electric-soft" dir="ltr">{weather.rain} mm</strong>
                  </span>
                  <span>
                    {t("weatherWind")}: <strong className="text-white" dir="ltr">{weather.windSpeed} km/h</strong>
                  </span>
                  <span className="text-[10px] text-storm-fog">{t("weatherSource")}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:flex-col sm:items-end sm:gap-2">
              {stats?.flood.hasRecentData && floodCopy ? (
                <Badge label={floodCopy.label} tone={floodTone} />
              ) : (
                <Badge label={t("noFloodReport")} tone="info" />
              )}
              <span className="font-body text-[11px] tabular-nums text-storm-mist/85">
                {totalVotes > 0 && lastVoteAt
                  ? `${t(totalVotes === 1 ? "voteOne" : "voteMany", { count: totalVotes })} · ${t("updated", { time: timeAgo(lastVoteAt, locale) })}`
                  : t("waitingReport")}
              </span>
              <ShareCityButtons city={city} stats={stats} />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-4 px-4 pt-5 sm:space-y-5 sm:px-8 sm:pt-6 xl:max-w-7xl">
        <div className="xl:hidden">
          <a
            href="#infos-communaute"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-electric/25 bg-electric/10 px-3.5 py-2 font-body text-xs font-semibold text-electric-soft transition hover:border-electric/45 hover:bg-electric/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
          >
            <span>{t("communityInfo")}</span>
            <ChevronDownIcon className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Mobile: polls stacked then community info.
            Tablet (md-lg): 2x2 polls then wide 2-col community info.
            Laptop (xl+): 2x2 polls beside exact-height scrollable community info panel. */}
        <div className="space-y-4 sm:space-y-5 xl:grid xl:grid-cols-[minmax(0,1.42fr)_minmax(370px,0.9fr)] xl:items-stretch xl:gap-5 xl:space-y-0">
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4">
            <VotePanel
              id="poll-flood"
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
              id="poll-rain"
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
              id="poll-electricity"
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
              id="poll-water"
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

          <div className="relative xl:min-h-0">
            <div className="xl:absolute xl:inset-0">
              <CityReportPanel citySlug={city.slug} cityName={localizePlaceName(city.name, locale)} />
            </div>
          </div>
        </div>

        <StatusTimeline rows={rawRows} />

          <EmergencyBar />
        </main>
        <Footer />
      </div>
    </div>
  );
}
