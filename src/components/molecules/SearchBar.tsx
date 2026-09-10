"use client";

import { SearchIcon } from "@/components/atoms/Icons";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative">
      <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-storm-mist" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type="text"
        placeholder="Rechercher une ville ou un gouvernorat…"
        className="w-full rounded-2xl border border-storm-border bg-storm-surface py-3.5 pl-11 pr-4 font-body text-sm text-white placeholder:text-storm-fog focus:border-electric/60 focus:outline-none focus:ring-2 focus:ring-electric/20"
      />
    </div>
  );
}
