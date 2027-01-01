"use client";

import { SearchIcon } from "@/components/atoms/Icons";
import { useLanguage } from "@/lib/i18n";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const { locale, t } = useLanguage();
  const isRtl = locale === "ar";
  const hasValue = value.trim().length > 0;

  return (
    <div className="relative h-full">
      <SearchIcon
        className={`pointer-events-none absolute top-1/2 z-10 h-[18px] w-[18px] -translate-y-1/2 text-electric-soft sm:h-5 sm:w-5 ${
          isRtl ? "right-3.5 sm:right-5" : "left-3.5 sm:left-5"
        }`}
      />
      <input
        aria-label={t("searchPlaceholder")}
        dir={isRtl ? "rtl" : "ltr"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder={t("searchPlaceholder")}
        className={`h-full min-h-[52px] w-full rounded-2xl border border-white/[0.13] bg-storm-surface/65 py-3 text-start font-body text-base text-white outline-none backdrop-blur-md transition duration-200 placeholder:text-[13px] placeholder:text-storm-mist/65 hover:border-white/[0.24] focus:border-electric/70 focus:bg-storm-surface/80 sm:min-h-[60px] sm:py-4 sm:text-[15px] sm:placeholder:text-[15px] ${
          isRtl
            ? hasValue
              ? "pl-11 pr-10 sm:pr-14"
              : "pl-3.5 pr-10 sm:pl-5 sm:pr-14"
            : hasValue
              ? "pl-10 pr-11 sm:pl-14"
              : "pl-10 pr-3.5 sm:pl-14 sm:pr-5"
        }`}
      />
      {hasValue && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={t("clear")}
          className={`absolute top-1/2 z-10 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-white/[0.08] text-storm-mist transition hover:border-electric/40 hover:bg-white/[0.14] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric ${
            isRtl ? "left-3 sm:left-3.5" : "right-3 sm:right-3.5"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
