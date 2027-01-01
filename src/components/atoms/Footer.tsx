"use client";

import { useState } from "react";
import Image from "next/image";
import { CityRequestModal } from "@/components/organisms/CityRequestModal";
import { useLanguage } from "@/lib/i18n";

export function Footer() {
  const { t } = useLanguage();
  const [requestOpen, setRequestOpen] = useState(false);

  return (
    <>
      <footer className="mx-auto flex max-w-5xl flex-col items-center gap-2.5 px-4 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-9 text-center font-body text-[11px] text-storm-fog sm:px-8 sm:pt-10">
        <button
          type="button"
          onClick={() => setRequestOpen(true)}
          className="mb-1 rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1 font-body text-[10.5px] font-medium text-storm-mist transition hover:border-electric/35 hover:text-electric-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
        >
          {t("requestCityCta")}
        </button>

        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-storm-fog">
          Powered by
        </span>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:gap-x-5">
          <a
            href="https://www.instagram.com/jciezzahra/?hl=fr"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric sm:gap-2"
          >
            <Image src="/jci.webp" alt="JCI Ezzahra" width={72} height={36} unoptimized className="h-7 w-[56px] object-contain sm:h-8 sm:w-[64px]" />
            <span className="whitespace-nowrap font-semibold text-white/85">JCI Ezzahra</span>
          </a>
          <span className="hidden h-5 w-px bg-white/15 min-[340px]:block" aria-hidden="true" />
          <a
            href="https://www.instagram.com/parcelup_/?hl=fr"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric sm:gap-2"
          >
            <Image src="/parcelup1.webp" alt="ParcelUp logo" width={32} height={32} unoptimized className="h-7 w-7 object-contain sm:h-8 sm:w-8" />
            <span className="whitespace-nowrap font-bold text-white/90">ParcelUp</span>
          </a>
        </div>
      </footer>

      <CityRequestModal open={requestOpen} onClose={() => setRequestOpen(false)} />
    </>
  );
}
