"use client";

import Link from "next/link";
import { Region } from "@/types";
import { CityCard } from "@/components/molecules/CityCard";
import { ArrowLeftIcon } from "@/components/atoms/Icons";
import { RainOverlay } from "@/components/atoms/RainOverlay";
import { Footer } from "@/components/atoms/Footer";
import { LanguageSwitcher, useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";

export function RegionTemplate({ region }: { region: Region }) {
  const { locale, t } = useLanguage();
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
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {region.cities.map((city) => (
            <CityCard key={city.slug} city={city} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
