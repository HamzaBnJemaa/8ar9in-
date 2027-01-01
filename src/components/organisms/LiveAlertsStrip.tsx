"use client";

import Link from "next/link";
import { CityLiveSummary } from "@/types";
import { getCityBySlug } from "@/lib/cities";
import { AlertIcon } from "@/components/atoms/Icons";
import { useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";
import { timeAgo } from "@/lib/stats";

export function LiveAlertsStrip({ alerts }: { alerts: CityLiveSummary[] }) {
  const { locale, t } = useLanguage();

  if (alerts.length === 0) {
    return (
      <section className="flex items-center gap-2.5 rounded-2xl border border-white/[0.07] bg-storm-surface/40 px-4 py-3 font-body text-xs text-storm-mist">
        <span className="h-2 w-2 shrink-0 rounded-full bg-safe/80" />
        <span>{t("liveAlertsEmpty")}</span>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-danger/25 bg-gradient-to-br from-danger/[0.09] to-storm-surface/60 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertIcon className="h-4 w-4 text-danger" />
          <h2 className="font-display text-sm font-bold text-white sm:text-base">
            {t("liveAlertsTitle")}
          </h2>
        </div>
        <span className="font-body text-[11px] font-semibold text-danger">
          {t("liveAlertsCount", { count: alerts.length })}
        </span>
      </div>

      <div className="storm-scroll flex gap-2.5 overflow-x-auto pb-1">
        {alerts.map((alert) => {
          const city = getCityBySlug(alert.citySlug);
          if (!city) return null;

          const badgeText =
            alert.floodLeading === "8ro9na"
              ? t("8ro9na")
              : alert.floodLeading === "rodbelek"
                ? t("rodbelek")
                : alert.electricityLeading === "maye5demch"
                  ? t("maye5demch")
                  : t("mayemchich");

          const isDanger =
            alert.floodLeading === "8ro9na" ||
            alert.electricityLeading === "maye5demch" ||
            alert.waterLeading === "mayemchich";

          return (
            <Link
              key={alert.citySlug}
              href={`/city/${alert.citySlug}`}
              className={`group shrink-0 rounded-2xl border px-3.5 py-2.5 transition hover:-translate-y-0.5 ${
                isDanger
                  ? "border-danger/30 bg-storm-bg/65 hover:border-danger/60"
                  : "border-caution/30 bg-storm-bg/65 hover:border-caution/60"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-display text-xs font-bold text-white sm:text-sm">
                  {localizePlaceName(city.name, locale)}
                </span>
                <span
                  className={`font-body text-[10px] font-bold ${
                    isDanger ? "text-danger" : "text-caution"
                  }`}
                >
                  {badgeText}
                </span>
              </div>
              <p className="mt-0.5 font-body text-[10px] text-storm-fog">
                {localizePlaceName(city.region, locale)} · {timeAgo(alert.lastVoteAt, locale)}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
