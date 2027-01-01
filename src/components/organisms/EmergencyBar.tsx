"use client";

import { useState } from "react";
import { ChevronDownIcon, PhoneIcon } from "@/components/atoms/Icons";
import { useLanguage } from "@/lib/i18n";

const NUMBERS = [
  { key: "emergencyCivil", number: "198", href: "tel:198", tone: "text-danger" },
  { key: "emergencyPolice", number: "197", href: "tel:197", tone: "text-electric-soft" },
  { key: "emergencySamu", number: "190", href: "tel:190", tone: "text-caution" },
  { key: "emergencySteg", number: "71 341 311", href: "tel:+21671341311", tone: "text-electric" },
  { key: "emergencySonede", number: "71 495 166", href: "tel:+21671495166", tone: "text-safe" },
] as const;

export function EmergencyBar() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <section className="rounded-2xl border border-white/[0.08] bg-storm-surface/45 backdrop-blur-sm">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-start transition hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
      >
        <span className="inline-flex items-center gap-2 font-body text-xs font-semibold text-white">
          <PhoneIcon className="h-4 w-4 text-danger" />
          <span>{t("emergencyTitle")}</span>
          <span className="font-normal text-storm-fog">198 · 197 · 190</span>
        </span>
        <ChevronDownIcon
          className={`h-4 w-4 shrink-0 text-storm-mist transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="grid grid-cols-2 gap-2 border-t border-white/[0.06] p-3 sm:grid-cols-3 lg:grid-cols-5">
          {NUMBERS.map((item) => (
            <a
              key={item.key}
              href={item.href}
              className="flex flex-col rounded-xl border border-white/[0.07] bg-storm-bg/55 px-3 py-2.5 transition hover:border-electric/35 hover:bg-storm-bg/80"
            >
              <span className="font-body text-[10px] font-medium text-storm-mist">
                {t(item.key)}
              </span>
              <span className={`mt-1 font-display text-sm font-black tabular-nums ${item.tone}`} dir="ltr">
                {item.number}
              </span>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
