import Link from "next/link";
import { Region } from "@/types";
import { useRegionStats } from "@/hooks/useRegionStats";

export function GovernorateGrid({ regions }: { regions: Region[] }) {
  const { counts } = useRegionStats();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {regions.map((region) => (
        <Link
          key={region.slug}
          href={`/region/${region.slug}`}
          className="group rounded-[1.3rem] border border-white/10 bg-white/[0.03] p-4 shadow-[0_10px_30px_rgba(2,7,19,0.18)] backdrop-blur-[2px] transition-all duration-200 hover:border-electric/40 hover:bg-white/[0.05] hover:shadow-[0_18px_36px_rgba(2,7,19,0.28)] sm:p-5"
        >
          <p className="font-display text-sm font-bold leading-tight text-white sm:text-base">
            {region.name}
          </p>
          <p className="mt-1.5 font-body text-[11px] text-storm-mist">
            {counts[region.slug] ?? 0} déclarées (24h)
          </p>
        </Link>
      ))}
    </div>
  );
}
