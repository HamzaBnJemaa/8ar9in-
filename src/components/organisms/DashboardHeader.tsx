"use client";

import { RainOverlay } from "@/components/atoms/RainOverlay";
import { Logo } from "@/components/atoms/Logo";
import { CityIcon } from "@/components/atoms/Icons";
import { SearchBar } from "@/components/molecules/SearchBar";
import { LanguageSwitcher, useLanguage } from "@/lib/i18n";

interface DashboardHeaderProps {
  query: string;
  onQueryChange: (v: string) => void;
  citiesReporting: number;
  totalCities: number;
}

export function DashboardHeader({
  query,
  onQueryChange,
  citiesReporting,
  totalCities,
}: DashboardHeaderProps) {
  const { locale, t } = useLanguage();
  const localizedDate = new Intl.DateTimeFormat(locale === "ar" ? "ar-TN" : "fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());

  const tailText = t("heroTitleTail").replace(/ \?/g, "\u00A0?");

  return (
    <header className="relative overflow-hidden px-4 pb-7 pt-5 sm:px-8 sm:pb-11 sm:pt-9">
      <RainOverlay intensity="light" className="opacity-35" />

      <div className="relative mx-auto max-w-5xl xl:max-w-7xl">
        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between gap-2.5 sm:mb-12 sm:gap-4">
          <Logo size="lg" />
          <div className="flex shrink-0 items-center gap-2.5">
            <LanguageSwitcher />
            <span className="hidden items-center whitespace-nowrap rounded-full border border-white/[0.12] bg-storm-surface/65 px-3.5 py-2 font-body text-[11px] font-medium leading-none text-white/90 backdrop-blur-md sm:inline-flex">
              {localizedDate}
            </span>
          </div>
        </div>

        {/* Eyebrow */}
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 sm:mb-4 sm:gap-y-2">
          <p
            className={`font-body font-bold leading-snug text-electric-soft ${
              locale === "ar" ? "text-[11px]" : "text-[10px] uppercase sm:text-[11px]"
            }`}
          >
            {t("heroEyebrow")}
          </p>
          <span className="font-body text-[11px] font-medium text-storm-mist/80 sm:hidden">
            {localizedDate}
          </span>
        </div>

        {/* Headline */}
        <h1 className="font-display text-[1.75rem] font-black leading-[1.12] tracking-tight text-white min-[380px]:text-[2rem] sm:text-5xl lg:text-[3.35rem] xl:text-[3.85rem]">
          <span>{t("heroTitleLead")} </span>
          <span className="text-electric">
            {t("heroTitleAccent")}
          </span>
          {tailText && (
            <span className="text-white">
              {locale === "ar" ? tailText : ` ${tailText}`}
            </span>
          )}
        </h1>

        <p className="mb-6 mt-3 max-w-3xl font-body text-[13px] leading-relaxed text-storm-mist sm:mb-8 sm:mt-4 sm:text-[15px] lg:text-base">
          {t("heroDescription")}
        </p>

        {/* Search + inline summary stats aligned with grid width */}
        <div className="grid gap-3 sm:gap-3.5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-stretch">
          <SearchBar value={query} onChange={onQueryChange} />

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:w-[400px] xl:w-[440px]">
            <div className="group flex flex-col justify-between rounded-2xl border border-white/[0.11] bg-storm-surface/65 px-3.5 py-3 backdrop-blur-md transition duration-200 hover:border-electric/35 sm:px-5 sm:py-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-xl font-black leading-none tabular-nums text-white min-[380px]:text-2xl sm:text-[26px]">
                  {citiesReporting}
                </p>
                <span aria-hidden="true" className="shrink-0">
                  <CityIcon
                    className={`h-4 w-4 ${
                      citiesReporting > 0 ? "text-safe" : "text-safe/50"
                    }`}
                  />
                </span>
              </div>
              <p className="mt-1.5 font-body text-[10.5px] font-medium leading-snug text-storm-mist sm:mt-2 sm:text-[11px]">
                {t("citiesToday")}
              </p>
            </div>

            <div className="group flex flex-col justify-between rounded-2xl border border-white/[0.11] bg-storm-surface/65 px-3.5 py-3 backdrop-blur-md transition duration-200 hover:border-electric/35 sm:px-5 sm:py-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-xl font-black leading-none tabular-nums text-white min-[380px]:text-2xl sm:text-[26px]">
                  {totalCities}
                </p>
                <span aria-hidden="true" className="shrink-0">
                  <CityIcon className="h-4 w-4 text-electric-soft/80" />
                </span>
              </div>
              <p className="mt-1.5 font-body text-[10.5px] font-medium leading-snug text-storm-mist sm:mt-2 sm:text-[11px]">
                {t("trackedPlaces")}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />
    </header>
  );
}
