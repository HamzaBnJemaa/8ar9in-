"use client";

import { useMemo, useState } from "react";
import { REGIONS } from "@/lib/cities";
import { DashboardHeader } from "@/components/organisms/DashboardHeader";
import { GovernorateGrid } from "@/components/organisms/GovernorateGrid";
import { useOverallStats } from "@/hooks/useOverallStats";
import { CityCard } from "@/components/molecules/CityCard";
import { Footer } from "@/components/atoms/Footer";

export function DashboardTemplate() {
  const [query, setQuery] = useState("");
  const { citiesReporting } = useOverallStats();

  const totalCities = useMemo(() => REGIONS.reduce((n, r) => n + r.cities.length, 0), []);

  const filteredCities = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.trim().toLowerCase();
    return REGIONS.flatMap((r) => r.cities).filter(
      (c) => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q)
    );
  }, [query]);

  const isSearching = query.trim().length > 0;

  return (
    <div className="min-h-screen bg-storm-gradient pb-16">
      <DashboardHeader
        query={query}
        onQueryChange={setQuery}
        citiesReporting={citiesReporting}
        totalCities={totalCities}
      />

      <main className="relative mx-auto max-w-5xl px-5 pt-6 sm:px-8">
        {isSearching ? (
          <>
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <p className="font-body text-[10px] font-bold uppercase tracking-[0.16em] text-electric">Recherche</p>
                <p className="mt-1 font-display text-lg font-bold text-white">
                  {filteredCities.length} résultat{filteredCities.length === 1 ? "" : "s"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="rounded-full border border-white/10 px-3 py-1.5 font-body text-[11px] font-semibold text-storm-mist transition hover:border-electric/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
              >
                Effacer
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCities.map((city) => (
                <CityCard key={city.slug} city={city} />
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <p className="font-body text-[10px] font-bold uppercase tracking-[0.16em] text-electric">Explorez la Tunisie</p>
                <h2 className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
                  Choisissez votre gouvernorat
                </h2>
              </div>
              <span className="font-body text-[10px] text-storm-fog">24 gouvernorats</span>
            </div>
            <GovernorateGrid regions={REGIONS} />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
