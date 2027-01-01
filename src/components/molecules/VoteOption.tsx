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
      aria-pressed={selected}
      className={`group relative w-full overflow-hidden rounded-2xl border px-3.5 py-3 text-start transition-all duration-200 sm:px-4 sm:py-3.5
        ${selected ? `${c.border} ${c.bg} shadow-sm` : "border-white/[0.07] bg-storm-bg/45 hover:-translate-y-0.5 hover:border-electric/40 hover:bg-storm-raised/70"}
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 focus-visible:ring-offset-storm-bg
        ${disabled ? "cursor-not-allowed opacity-55" : "active:scale-[0.985]"}`}
    >
      <div
        className={`pointer-events-none absolute inset-y-0 ${locale === "ar" ? "right-0" : "left-0"} ${c.fill} ${selected ? "opacity-[0.14]" : "opacity-[0.09]"} transition-all duration-700`}
        style={{ width: `${percentage}%` }}
      />
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-full transition-all ${
              selected ? `${c.fill} ring-4 ${c.ring}` : "border border-white/20 bg-transparent group-hover:border-electric/60"
            }`}
          />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold leading-snug text-white sm:text-[15px]">
              {option.label}
            </p>
            <p className="mt-0.5 font-body text-[11px] leading-snug text-storm-mist sm:text-xs">
              {option.sublabel}
            </p>
          </div>
        </div>
        <span className={`shrink-0 text-end font-display text-base font-bold tabular-nums sm:text-lg ${c.text}`}>
          {percentage}%
        </span>
      </div>
    </button>
  );
}
