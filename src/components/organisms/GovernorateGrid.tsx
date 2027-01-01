import Link from "next/link";
import { Region } from "@/types";
import { useRegionStats } from "@/hooks/useRegionStats";
import { CityIcon } from "@/components/atoms/Icons";
import { useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";

export function GovernorateGrid({ regions }: { regions: Region[] }) {
  const { counts } = useRegionStats();
  const { locale, t } = useLanguage();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {regions.map((region) => (
        <Link
          key={region.slug}
          href={`/region/${region.slug}`}
          className="group relative overflow-hidden rounded-3xl border border-white/[0.09] bg-white/[0.04] p-4 backdrop-blur-[2px] transition-all duration-200 hover:-translate-y-1 hover:border-electric/40 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric sm:p-5"
        >
          <div className="mb-5 flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center text-electric-soft transition-colors group-hover:text-electric">
              <CityIcon className="h-6 w-6" />
            </span>
            <span className="rounded-full border border-white/[0.08] bg-black/10 px-2.5 py-1 font-body text-[10px] font-medium text-storm-mist">
              {region.cities.length} {t("zones")}
            </span>
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="font-display text-sm font-bold leading-tight text-white sm:text-base">
                {localizePlaceName(region.name, locale)}
              </p>
              <p className="mt-1.5 font-body text-[10px] text-storm-mist sm:text-[11px]">
                {counts[region.slug] ?? 0} {t((counts[region.slug] ?? 0) === 1 ? "reportedOne" : "reportedMany")}
              </p>
            </div>
            <span aria-hidden="true" className="mb-0.5 text-lg leading-none text-storm-fog transition-all group-hover:translate-x-1 group-hover:text-electric">
              →
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
