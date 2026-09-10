import Link from "next/link";
import { Region } from "@/types";
import { CityCard } from "@/components/molecules/CityCard";
import { ArrowLeftIcon } from "@/components/atoms/Icons";
import { RainOverlay } from "@/components/atoms/RainOverlay";
import { Footer } from "@/components/atoms/Footer";

export function RegionTemplate({ region }: { region: Region }) {
  return (
    <div className="min-h-screen bg-storm-gradient pb-16">
      <header className="relative overflow-hidden bg-header-gradient px-5 pb-7 pt-6 sm:px-8">
        <RainOverlay intensity="light" className="opacity-50" />
        <div className="relative mx-auto max-w-5xl">
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-1.5 font-body text-xs font-medium text-storm-mist"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Tous les gouvernorats
          </Link>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{region.name}</h1>
          <p className="font-body text-xs text-storm-mist">{region.cities.length} villes suivies</p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 pt-6 sm:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {region.cities.map((city) => (
            <CityCard key={city.slug} city={city} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
