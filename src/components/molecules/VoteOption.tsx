"use client";

import { CategoryOption } from "@/types";
import { toneToClasses } from "@/lib/categories";
import { useLanguage } from "@/lib/i18n";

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
  const { locale } = useLanguage();
  const c = toneToClasses(option.tone);
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-all
        ${selected ? `${c.border} ${c.bg}` : "border-storm-border bg-storm-surface hover:-translate-y-0.5 hover:border-electric/40 hover:bg-storm-raised"}
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 focus-visible:ring-offset-storm-bg
        ${disabled ? "cursor-not-allowed opacity-60" : "active:scale-[0.98]"}`}
    >
      <div
        className={`absolute inset-y-0 ${locale === "ar" ? "right-0" : "left-0"} ${c.fill} opacity-10 transition-all duration-700`}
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
