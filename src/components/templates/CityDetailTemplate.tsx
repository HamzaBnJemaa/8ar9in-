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

export function CityDetailTemplate({ city }: { city: City }) {
  const { stats, refetch } = useCityStats(city.slug);

  const floodLeading = stats?.flood.leading;
  const floodTone =
    floodLeading === "8ro9na" ? "danger" : floodLeading === "rodbelek" ? "caution" : "safe";
  const floodLabel =
    CATEGORY_META.flood.options.find((o) => o.value === floodLeading)?.label ?? "Aucun signalement";

  return (
    <div className="min-h-screen bg-storm-gradient pb-16">
      <header className="relative overflow-hidden bg-header-gradient px-5 pb-7 pt-6 sm:px-8">
        <RainOverlay intensity="light" className="opacity-50" />
        <div className="relative mx-auto max-w-3xl">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 font-body text-xs font-medium text-storm-mist transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Toutes les villes
          </Link>

          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-storm-mist">
                <PinIcon className="h-4 w-4" />
                <span className="font-body text-xs">{city.region}</span>
              </div>
              <h1 className="font-display text-4xl font-black tracking-tight text-white sm:text-5xl">{city.name}</h1>
            </div>
            {stats?.flood.hasRecentData ? (
              <Badge label={floodLabel} tone={floodTone} />
            ) : (
              <Badge label="Aucun signalement" tone="info" />
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-5 pt-6 sm:px-8">
        <p className="font-body text-xs text-storm-mist">
          Appuyez sur ce qui correspond à ce que vous voyez en ce moment. Un signalement compte
          pendant 24h, puis expire — vous pouvez le modifier après 1h si la situation change.
        </p>

        <CityReportPanel citySlug={city.slug} cityName={city.name} />

        <VotePanel
          icon={<WaveIcon className="h-5 w-5" />}
          title={CATEGORY_META.flood.title}
          subtitle={CATEGORY_META.flood.subtitle}
          citySlug={city.slug}
          category="flood"
          options={CATEGORY_META.flood.options}
          stats={stats?.flood}
          onVoted={refetch}
        />

        <VotePanel
          icon={<DropletIcon className="h-5 w-5" />}
          title={CATEGORY_META.rain.title}
          subtitle={CATEGORY_META.rain.subtitle}
          citySlug={city.slug}
          category="rain"
          options={CATEGORY_META.rain.options}
          stats={stats?.rain}
          onVoted={refetch}
        />

        <VotePanel
          icon={<BoltIcon className="h-5 w-5" />}
          title={CATEGORY_META.electricity.title}
          subtitle={CATEGORY_META.electricity.subtitle}
          citySlug={city.slug}
          category="electricity"
          options={CATEGORY_META.electricity.options}
          stats={stats?.electricity}
          onVoted={refetch}
        />

        <VotePanel
          icon={<TapIcon className="h-5 w-5" />}
          title={CATEGORY_META.water.title}
          subtitle={CATEGORY_META.water.subtitle}
          citySlug={city.slug}
          category="water"
          options={CATEGORY_META.water.options}
          stats={stats?.water}
          onVoted={refetch}
        />
      </main>
      <Footer />
    </div>
  );
}
