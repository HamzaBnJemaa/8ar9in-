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
    <header className="relative overflow-hidden px-5 pb-10 pt-7 sm:px-8 sm:pb-12 sm:pt-9">
      <RainOverlay intensity="light" className="opacity-40" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(77,163,255,0.16),transparent_68%)]" />
      <div className="relative mx-auto max-w-5xl">
        <div className="mb-9 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-storm-surface/70 px-3 py-1.5 backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-safe opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-safe" />
            </span>
            <span className="font-body text-[10px] font-semibold text-storm-mist">EN DIRECT</span>
            <span className="h-3 w-px bg-white/10" />
            <span className="font-body text-[10px] font-medium text-white">{todayLabel}</span>
          </div>
        </div>

        <p className="mb-3 font-body text-[10px] font-bold uppercase tracking-[0.2em] text-electric-soft">
          La météo et les services, par les habitants
        </p>
        <h1 className="max-w-3xl font-display text-3xl font-black leading-[1.12] tracking-tight text-white sm:text-5xl">
          Chnia a7wel kayasset <span className="text-electric-soft">andkom&nbsp;?</span>
        </h1>
        <p className="mb-7 mt-3 max-w-2xl font-body text-sm leading-relaxed text-storm-mist sm:text-base">
          Signalé par les gens sur place — sans connexion, juste votre gouvernorat et votre ville.
        </p>

        <div className="max-w-3xl rounded-3xl border border-white/10 bg-white/[0.035] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.18)] backdrop-blur-sm">
          <SearchBar value={query} onChange={onQueryChange} />
        </div>

        <div className="mt-5 grid max-w-3xl grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-storm-surface/55 px-4 py-3 backdrop-blur-sm sm:px-5">
            <p className="font-display text-2xl font-black tabular-nums text-white">{citiesReporting}</p>
            <p className="mt-0.5 font-body text-[10px] font-medium text-storm-mist sm:text-xs">villes signalées aujourd’hui</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-storm-surface/55 px-4 py-3 backdrop-blur-sm sm:px-5">
            <p className="font-display text-2xl font-black tabular-nums text-white">{totalCities}</p>
            <p className="mt-0.5 font-body text-[10px] font-medium text-storm-mist sm:text-xs">villes et quartiers suivis</p>
          </div>
        </div>
      </div>
    </header>
  );
}
