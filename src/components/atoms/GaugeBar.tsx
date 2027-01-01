import { toneToClasses } from "@/lib/categories";

interface GaugeBarProps {
  percentage: number;
  tone: "safe" | "caution" | "danger" | "info";
}

export function GaugeBar({ percentage, tone }: GaugeBarProps) {
  const c = toneToClasses(tone);
  const width = Math.max(0, Math.min(100, percentage));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-storm-raised/70">
      <div
        className={`h-full rounded-full ${c.fill} transition-all duration-700 ease-out`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
