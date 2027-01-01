"use client";

import { KeyboardEvent as ReactKeyboardEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon, SearchIcon } from "@/components/atoms/Icons";
import { useLanguage } from "@/lib/i18n";
import { normalizeSearchText } from "@/lib/search";

export interface StormSelectOption {
  value: string;
  label: string;
  meta?: string;
}

interface StormSelectProps {
  value: string;
  options: StormSelectOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  size?: "sm" | "md";
  align?: "start" | "end";
  prefix?: string;
  className?: string;
}

export function StormSelect({
  value,
  options,
  onChange,
  ariaLabel,
  searchable = false,
  searchPlaceholder,
  size = "md",
  align = "start",
  prefix,
  className = "",
}: StormSelectProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listId = useId();

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  const filteredOptions = useMemo(() => {
    if (!searchable || !query.trim()) return options;
    const raw = query.trim().toLowerCase();
    const norm = normalizeSearchText(query);
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(raw) ||
        opt.label.includes(query.trim()) ||
        (norm && normalizeSearchText(opt.label).includes(norm))
    );
  }, [options, query, searchable]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const idx = Math.max(0, filteredOptions.findIndex((o) => o.value === value));
    setHighlightedIndex(idx);
    if (searchable) {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, searchable]);

  useEffect(() => {
    if (open) {
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0 ? 0 : Math.min(prev, filteredOptions.length - 1)
      );
    }
  }, [filteredOptions.length, open]);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[highlightedIndex]?.scrollIntoView({ block: "nearest" });
  }, [highlightedIndex, open]);

  useEffect(() => {
    if (!open) return;

    function handleOutside(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  function selectOption(opt: StormSelectOption | undefined) {
    if (!opt) return;
    onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0
          ? 0
          : (prev - 1 + filteredOptions.length) % filteredOptions.length
      );
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      setHighlightedIndex(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      setHighlightedIndex(Math.max(0, filteredOptions.length - 1));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      selectOption(filteredOptions[highlightedIndex]);
    }
  }

  const activeOptionId =
    open && filteredOptions[highlightedIndex]
      ? `${listId}-opt-${highlightedIndex}`
      : undefined;

  const triggerSizing =
    size === "sm"
      ? "min-h-[34px] rounded-full px-3 py-1.5 text-[11px]"
      : "min-h-[42px] w-full rounded-xl px-3.5 py-2.5 text-sm";

  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      className={`relative ${size === "md" ? "w-full" : "inline-block"} ${className}`}
    >
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-activedescendant={activeOptionId}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center justify-between gap-2.5 border font-body font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric ${triggerSizing} ${
          open
            ? "border-electric/60 bg-storm-surface text-white shadow-[0_0_0_3px_rgba(56,189,248,0.12)]"
            : "border-white/[0.12] bg-storm-bg/70 text-white hover:border-white/[0.24] hover:bg-storm-surface/85"
        }`}
      >
        <span className="flex min-w-0 items-center gap-1.5 truncate">
          {prefix && <span className="font-medium text-storm-fog">{prefix}</span>}
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDownIcon
          className={`h-3.5 w-3.5 shrink-0 text-storm-mist transition-transform duration-200 ${
            open ? "rotate-180 text-electric-soft" : ""
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute z-40 mt-2 overflow-hidden rounded-2xl border border-white/[0.14] bg-storm-surface/95 shadow-[0_20px_50px_rgba(2,6,23,0.7)] backdrop-blur-xl ${
            size === "md" ? "inset-x-0" : "min-w-[210px]"
          } ${align === "end" ? "end-0" : "start-0"}`}
        >
          {searchable && (
            <div className="border-b border-white/[0.08] p-2">
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-storm-fog" />
                <input
                  ref={searchInputRef}
                  type="text"
                  dir="auto"
                  value={query}
                  aria-activedescendant={activeOptionId}
                  aria-controls={listId}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setHighlightedIndex(0);
                  }}
                  placeholder={searchPlaceholder ?? t("searchGovernoratePlaceholder")}
                  className="w-full rounded-xl border border-white/[0.09] bg-storm-bg/75 py-2 pe-3 ps-8 font-body text-xs text-white outline-none placeholder:text-storm-fog focus:border-electric/50"
                />
              </div>
            </div>
          )}

          <ul
            id={listId}
            role="listbox"
            className="storm-scroll max-h-60 space-y-0.5 overflow-y-auto p-1.5"
          >
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-3 text-center font-body text-xs text-storm-fog">
                {t("noOptionMatch")}
              </li>
            ) : (
              filteredOptions.map((option, index) => {
                const isSelected = option.value === value;
                const isHighlighted = index === highlightedIndex;
                return (
                  <li
                    key={option.value}
                    id={`${listId}-opt-${index}`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <button
                      ref={(el) => {
                        optionRefs.current[index] = el;
                      }}
                      type="button"
                      tabIndex={-1}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      onClick={() => selectOption(option)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start font-body text-xs transition ${
                        isSelected
                          ? "bg-electric/15 font-bold text-electric-soft"
                          : isHighlighted
                            ? "bg-white/[0.08] font-medium text-white"
                            : "font-medium text-storm-mist hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      <span className="truncate">{option.label}</span>
                      <span className="flex shrink-0 items-center gap-1.5">
                        {option.meta && (
                          <span className="font-body text-[10px] tabular-nums text-storm-fog">
                            {option.meta}
                          </span>
                        )}
                        {isSelected && <CheckIcon className="h-3.5 w-3.5 text-electric-soft" />}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
