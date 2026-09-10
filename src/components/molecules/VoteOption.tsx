"use client";

import { CategoryOption } from "@/types";
import { toneToClasses } from "@/lib/categories";

interface VoteOptionProps<T extends string> {
  option: CategoryOption<T>;
  percentage: number;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
}

export function VoteOption<T extends string>({
  option,
  percentage,
  selected,
  disabled,
  onSelect,
}: VoteOptionProps<T>) {
  const c = toneToClasses(option.tone);
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-all
        ${selected ? `${c.border} ${c.bg}` : "border-storm-border bg-storm-surface hover:border-storm-fog"}
        ${disabled ? "cursor-not-allowed opacity-60" : "active:scale-[0.98]"}`}
    >
      <div
        className={`absolute inset-y-0 left-0 ${c.fill} opacity-10 transition-all duration-700`}
        style={{ width: `${percentage}%` }}
      />
      <div className="relative flex items-center justify-between gap-3">
        <div>
          <p className="font-display text-base font-bold text-white">{option.label}</p>
          <p className="font-body text-xs text-storm-mist">{option.sublabel}</p>
        </div>
        <span className={`font-display text-lg font-bold ${c.text}`}>{percentage}%</span>
      </div>
    </button>
  );
}
