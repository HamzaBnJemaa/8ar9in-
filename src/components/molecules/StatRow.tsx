import { GaugeBar } from "@/components/atoms/GaugeBar";
import { ReactNode } from "react";

interface StatRowProps {
  icon: ReactNode;
  label: string;
  percentage: number;
  tone: "safe" | "caution" | "danger" | "info";
  hasData: boolean;
}

export function StatRow({ icon, label, percentage, tone, hasData }: StatRowProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-storm-mist">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between">
          <span className="truncate font-body text-xs text-storm-mist">{label}</span>
          <span className="font-body text-xs font-semibold text-white">
            {hasData ? `${percentage}%` : "—"}
          </span>
        </div>
        <GaugeBar percentage={hasData ? percentage : 0} tone={tone} />
      </div>
    </div>
  );
}
