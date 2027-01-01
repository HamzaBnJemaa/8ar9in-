"use client";

import Link from "next/link";
import { City } from "@/types";
import { LanguageSwitcher, useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";

export function MissingCityPage({ suggestions }: { suggestions: City[] }) {
  const { locale, t } = useLanguage();
  return (
    <div className="grid min-h-screen place-items-center bg-storm-gradient px-4 py-8 text-center sm:px-6 sm:py-10">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex justify-end"><LanguageSwitcher /></div>
        <h1 className="mb-2 font-display text-2xl font-black text-white sm:text-3xl">{t("notFoundTitle")}</h1>
        <p className="mb-6 font-body text-sm text-storm-mist">{t("notFoundSuggestion")}</p>
        <div className="mb-6 grid gap-2 sm:grid-cols-2">
          {suggestions.map((city) => (
            <Link
              key={city.slug}
              href={`/city/${city.slug}`}
              className="rounded-xl border border-white/10 bg-storm-surface px-4 py-3 font-body text-sm font-semibold text-white transition hover:border-electric/40 hover:bg-storm-raised"
            >
              {localizePlaceName(city.name, locale)} — {localizePlaceName(city.region, locale)}
            </Link>
          ))}
        </div>
        <Link
          href="/"
          className="inline-block rounded-xl bg-electric px-5 py-2.5 font-body text-sm font-semibold text-storm-deep"
        >
          {t("backToDashboard")}
        </Link>
      </div>
    </div>
  );
}
