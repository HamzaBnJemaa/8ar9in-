"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getCityBySlug, REGIONS } from "@/lib/cities";
import { findNearestCity } from "@/lib/coordinates";
import { matchesCityQuery } from "@/lib/search";
import { DashboardHeader } from "@/components/organisms/DashboardHeader";
import { GovernorateGrid } from "@/components/organisms/GovernorateGrid";
import { LiveAlertsStrip } from "@/components/organisms/LiveAlertsStrip";
import { TunisiaMap } from "@/components/organisms/TunisiaMap";
import { EmergencyBar } from "@/components/organisms/EmergencyBar";
import { CityRequestModal } from "@/components/organisms/CityRequestModal";
import { useLiveOverview } from "@/hooks/useLiveOverview";
import { useFavorites } from "@/hooks/useFavorites";
import { CityCard } from "@/components/molecules/CityCard";
import { Footer } from "@/components/atoms/Footer";
import { RainOverlay } from "@/components/atoms/RainOverlay";
import { LocateIcon, PlusIcon, StarIcon } from "@/components/atoms/Icons";
import { useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";

export function DashboardTemplate() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [locating, setLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);

  const { summaries, regionSummaries, alerts } = useLiveOverview();
  const citiesReporting = useMemo(() => Object.keys(summaries).length, [summaries]);
  const { favorites } = useFavorites();
  const { locale, t } = useLanguage();

  const totalCities = useMemo(() => REGIONS.reduce((n, r) => n + r.cities.length, 0), []);

  const pinnedCities = useMemo(
    () =>
      favorites
        .map((slug) => getCityBySlug(slug))
        .filter((city): city is NonNullable<typeof city> => Boolean(city)),
    [favorites]
  );

  const filteredCities = useMemo(() => {
    if (!query.trim()) return [];
    return REGIONS.flatMap((r) => r.cities).filter((c) => matchesCityQuery(c, query, locale));
  }, [query, locale]);

  const isSearching = query.trim().length > 0;

  function handleLocateMe() {
    if (!navigator.geolocation || locating) {
      setGeoNotice(t("geoError"));
      return;
    }
    setLocating(true);
    setGeoNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { city } = findNearestCity(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
        setGeoNotice(t("geoFound", { city: localizePlaceName(city.name, locale) }));
        router.push(`/city/${city.slug}`);
      },
      () => {
        setLocating(false);
        setGeoNotice(t("geoError"));
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 }
    );
  }

  return (
    <div className="relative min-h-screen bg-storm-gradient pb-16">
      <RainOverlay intensity="medium" className="opacity-60" />
      <div className="relative z-10">
        <DashboardHeader
          query={query}
          onQueryChange={setQuery}
          citiesReporting={citiesReporting}
          totalCities={totalCities}
        />

      <main className="relative mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:space-y-8 sm:px-8 sm:pt-8 xl:max-w-7xl">
        {/* Quick utility row: nearest city geolocation + emergency info */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={locating}
              className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-electric/30 bg-electric/10 px-3.5 py-1.5 font-body text-xs font-semibold text-electric-soft transition hover:border-electric/55 hover:bg-electric/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric disabled:opacity-60"
            >
              <LocateIcon className={`h-3.5 w-3.5 ${locating ? "animate-spin" : ""}`} />
              <span>{locating ? t("locating") : t("nearestMe")}</span>
            </button>
            <button
              type="button"
              onClick={() => setRequestOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-body text-xs font-medium text-storm-mist transition hover:border-electric/35 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
            >
              <PlusIcon className="h-3.5 w-3.5" />
              <span>{t("requestCityCta")}</span>
            </button>
          </div>
          {geoNotice && (
            <p aria-live="polite" className="font-body text-xs text-storm-mist">
              {geoNotice}
            </p>
          )}
        </div>

        {isSearching ? (
          <section>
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
            {filteredCities.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/[0.14] bg-storm-surface/40 px-5 py-10 text-center">
                <p className="font-body text-sm text-storm-mist">
                  {t("noSearchResults", { query: query.trim() })}
                </p>
                <button
                  type="button"
                  onClick={() => setRequestOpen(true)}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-electric px-4 py-2 font-body text-xs font-bold text-storm-bg transition hover:bg-electric-soft"
                >
                  <PlusIcon className="h-3.5 w-3.5" />
                  <span>{t("requestCityTitle")}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                {filteredCities.map((city) => (
                  <CityCard
                    key={city.slug}
                    city={city}
                    summary={summaries[city.slug]}
                    skipFetch
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {pinnedCities.length > 0 && (
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <StarIcon className="h-4 w-4 text-caution" filled />
                  <h2 className="font-display text-sm font-bold text-white sm:text-base">
                    {t("pinnedTitle")}
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                  {pinnedCities.map((city) => (
                    <CityCard
                      key={city.slug}
                      city={city}
                      summary={summaries[city.slug]}
                      skipFetch
                    />
                  ))}
                </div>
              </section>
            )}

            <LiveAlertsStrip alerts={alerts} />

            <TunisiaMap
              regions={REGIONS}
              regionSummaries={regionSummaries}
              summaries={summaries}
            />

            <section>
              <div className="mb-4 flex items-end justify-between gap-3 sm:mb-5">
                <div className="min-w-0">
                  <p className="font-body text-[10px] font-bold uppercase tracking-[0.16em] text-electric">{t("exploreTunisia")}</p>
                  <h2 className="mt-1 font-display text-base font-bold leading-snug text-white sm:text-xl">
                    {t("chooseGovernorate")}
                  </h2>
                </div>
                <span className="shrink-0 whitespace-nowrap font-body text-[11px] font-medium text-storm-mist/80">{t("governorateCount", { count: REGIONS.length })}</span>
              </div>
              <GovernorateGrid regions={REGIONS} regionSummaries={regionSummaries} />
            </section>
          </>
        )}

        <EmergencyBar />
        </main>
        <Footer />
      </div>

      <CityRequestModal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        initialCityName={query.trim()}
      />
    </div>
  );
}
