import Link from "next/link";
import { Region } from "@/types";
import { RegionLiveSummary } from "@/hooks/useLiveOverview";
import { CityIcon } from "@/components/atoms/Icons";
import { useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";

export function GovernorateGrid({
  regions,
  regionSummaries,
}: {
  regions: Region[];
  regionSummaries: Record<string, RegionLiveSummary>;
}) {
  const { locale, t } = useLanguage();
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4">
      {regions.map((region) => {
        const activeCount = regionSummaries[region.slug]?.activeCities ?? 0;
        return (
          <Link
            key={region.slug}
            href={`/region/${region.slug}`}
            className="group relative flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.04] p-3.5 backdrop-blur-[2px] transition-all duration-200 hover:-translate-y-1 hover:border-electric/40 hover:bg-white/[0.07] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric sm:rounded-3xl sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-2 sm:mb-5">
              <span className="grid h-8 w-8 shrink-0 place-items-center text-electric-soft transition-colors group-hover:text-electric sm:h-9 sm:w-9">
                <CityIcon className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>
              <span className="whitespace-nowrap rounded-full border border-white/[0.08] bg-black/15 px-2 py-0.5 font-body text-[9.5px] font-medium tabular-nums text-storm-mist sm:px-2.5 sm:py-1 sm:text-[10px]">
                {region.cities.length} {t("zones")}
              </span>
            </div>
            <div className="flex items-end justify-between gap-1.5 sm:gap-2">
              <div className="min-w-0">
                <p className="break-words font-display text-[13px] font-bold leading-snug text-white min-[380px]:text-sm sm:text-base">
                  {localizePlaceName(region.name, locale)}
                </p>
                <p className="mt-1 font-body text-[10px] leading-snug text-storm-mist sm:mt-1.5 sm:text-[11px]">
                  {activeCount} {t(activeCount === 1 ? "reportedOne" : "reportedMany")}
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`mb-0.5 shrink-0 text-base leading-none text-storm-fog transition-all group-hover:text-electric sm:text-lg ${
                  locale === "ar" ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"
                }`}
              >
                {locale === "ar" ? "←" : "→"}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
