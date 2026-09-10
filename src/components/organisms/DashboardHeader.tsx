"use client";

import { RainOverlay } from "@/components/atoms/RainOverlay";
import { Logo } from "@/components/atoms/Logo";
import { SearchBar } from "@/components/molecules/SearchBar";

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
  const todayLabel = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());

  return (
    <header className="relative overflow-hidden px-5 pb-8 pt-8 sm:px-8">
      <RainOverlay intensity="light" className="opacity-60" />
      <div className="relative mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <span className="rounded-full border border-electric/30 bg-electric/10 px-3 py-1 font-body text-[11px] font-semibold text-electric-soft">
            {todayLabel}
          </span>
        </div>

        <h1 className="mb-1 font-display text-2xl font-black text-white sm:text-3xl">
          Chnia a7wel kayasset andkom ?
        </h1>
        <p className="mb-6 font-body text-sm text-storm-mist">
          Signalé par les gens sur place — sans connexion, juste votre gouvernorat et votre ville.
        </p>

        <SearchBar value={query} onChange={onQueryChange} />

        <div className="mt-5 flex gap-6">
          <div>
            <p className="font-display text-xl font-bold text-white">{citiesReporting}</p>
            <p className="font-body text-[11px] text-storm-mist">villes avec signalements aujourd'hui</p>
          </div>
          <div className="h-8 w-px bg-storm-border" />
          <div>
            <p className="font-display text-xl font-bold text-white">{totalCities}</p>
            <p className="font-body text-[11px] text-storm-mist">villes suivies</p>
          </div>
        </div>
      </div>
    </header>
  );
}
