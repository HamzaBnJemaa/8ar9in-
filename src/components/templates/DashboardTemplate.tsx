"use client";

import { useMemo, useState } from "react";
import { REGIONS } from "@/lib/cities";
import { DashboardHeader } from "@/components/organisms/DashboardHeader";
import { GovernorateGrid } from "@/components/organisms/GovernorateGrid";
import { useOverallStats } from "@/hooks/useOverallStats";
import { CityCard } from "@/components/molecules/CityCard";
import { Footer } from "@/components/atoms/Footer";
import { useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";

export function DashboardTemplate() {
  const [query, setQuery] = useState("");
  const { citiesReporting } = useOverallStats();
  const { locale, t } = useLanguage();

  const totalCities = useMemo(() => REGIONS.reduce((n, r) => n + r.cities.length, 0), []);

  const filteredCities = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.trim().toLowerCase();
    return REGIONS.flatMap((r) => r.cities).filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        localizePlaceName(c.name, locale).includes(query.trim()) ||
        localizePlaceName(c.region, locale).includes(query.trim())
    );
  }, [query, locale]);

  const isSearching = query.trim().length > 0;

  return (
    <div className="min-h-screen bg-storm-gradient pb-16">
      <DashboardHeader
        query={query}
        onQueryChange={setQuery}
        citiesReporting={citiesReporting}
        totalCities={totalCities}
      />

      <main className="relative mx-auto max-w-5xl px-4 pt-6 sm:px-8 sm:pt-8 xl:max-w-7xl">
        {isSearching ? (
          <>
            <div className="mb-4 flex items-end justify-between gap-3 sm:mb-5">
              <div>
                <p className="font-body text-[10px] font-bold uppercase tracking-[0.16em] text-electric">{t("searchHeading")}</p>
                <p className="mt-1 font-display text-base font-bold text-white sm:text-lg">
                  {filteredCities.length} {t(filteredCities.length === 1 ? "resultOne" : "resultMany")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="min-h-[34px] rounded-full border border-white/10 px-3.5 py-1.5 font-body text-[11px] font-semibold text-storm-mist transition hover:border-electric/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
              >
                {t("clear")}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {filteredCities.map((city) => (
                <CityCard key={city.slug} city={city} />
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="mb-4 flex items-end justify-between gap-3 sm:mb-5">
              <div className="min-w-0">
                <p className="font-body text-[10px] font-bold uppercase tracking-[0.16em] text-electric">{t("exploreTunisia")}</p>
                <h2 className="mt-1 font-display text-base font-bold leading-snug text-white sm:text-xl">
                  {t("chooseGovernorate")}
                </h2>
              </div>
              <span className="shrink-0 whitespace-nowrap font-body text-[11px] font-medium text-storm-mist/80">{t("governorateCount", { count: REGIONS.length })}</span>
            </div>
            <GovernorateGrid regions={REGIONS} />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
