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
            <p className="mb-4 font-body text-xs text-storm-mist">
              {filteredCities.length} résultat{filteredCities.length === 1 ? "" : "s"}
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCities.map((city) => (
                <CityCard key={city.slug} city={city} />
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="mb-4 font-display text-base font-bold text-white">
              Choisissez votre gouvernorat
            </p>
            <GovernorateGrid regions={REGIONS} />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
