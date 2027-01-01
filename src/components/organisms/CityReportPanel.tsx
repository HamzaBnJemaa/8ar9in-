"use client";

import { FormEvent, useState } from "react";
import { CityReport } from "@/types";
import { useCityReports } from "@/hooks/useCityReports";
import { timeAgo } from "@/lib/stats";
import { useLanguage } from "@/lib/i18n";

const MAX_REPORT_LENGTH = 500;

export function CityReportPanel({ citySlug, cityName }: { citySlug: string; cityName: string }) {
  const { reports, loading, error, submit } = useCityReports(citySlug);
  const { locale, t } = useLanguage();
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [posted, setPosted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage || submitting) return;

    setSubmitting(true);
    setPosted(false);
    const posted = await submit(trimmedMessage);
    if (posted) {
      setMessage("");
      setPosted(true);
    }
    setSubmitting(false);
  }

  const counterTone =
    message.length >= MAX_REPORT_LENGTH
      ? "text-danger"
      : message.length >= MAX_REPORT_LENGTH - 50
        ? "text-caution"
        : "text-storm-fog";

  return (
    <section
      id="infos-communaute"
      className="flex scroll-mt-6 flex-col overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-storm-surface/90 to-storm-bg/75 shadow-card xl:h-full"
    >
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/[0.06] px-4 pb-4 pt-4 sm:px-6 sm:pt-5">
        <div className="min-w-0">
          <p className="mb-1 font-body text-[10px] font-bold uppercase tracking-[0.16em] text-electric">
            {t("communityInfo")}
          </p>
          <h2 className="truncate font-display text-lg font-bold text-white sm:text-xl">
            {t("inCity", { city: cityName })}
          </h2>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-full border border-electric/25 bg-electric/10 px-2.5 py-1 font-body text-[10px] font-semibold tabular-nums text-electric-soft">
          24h · {reports.length} {t(reports.length === 1 ? "infoOne" : "infoMany")}
        </span>
      </div>

      {/* Stacked on mobile, 2-column horizontal split on tablet, exact-height vertical feed on laptop */}
      <div className="flex flex-1 flex-col md:grid md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] md:divide-x md:divide-white/[0.06] rtl:md:divide-x-reverse xl:flex xl:min-h-0 xl:flex-col xl:divide-x-0">
        <div className="shrink-0 border-b border-white/[0.06] p-4 sm:p-5 md:border-b-0 xl:border-b xl:border-white/[0.06]">
          <p className="mb-3 font-body text-xs leading-relaxed text-storm-mist">
            {t("reportHelper")}
          </p>
          <form onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor={`city-report-${citySlug}`}>
              {t("reportInputLabel", { city: cityName })}
            </label>
            <textarea
              id={`city-report-${citySlug}`}
              dir="auto"
              value={message}
              onChange={(event) => {
                setMessage(event.target.value.slice(0, MAX_REPORT_LENGTH));
                setPosted(false);
              }}
              maxLength={MAX_REPORT_LENGTH}
              rows={3}
              placeholder={t("reportPlaceholder")}
              className="min-h-[96px] w-full resize-none rounded-2xl border border-white/[0.1] bg-storm-bg/65 px-3.5 py-3 font-body text-base leading-relaxed text-white outline-none transition placeholder:text-sm placeholder:text-storm-fog focus:border-electric focus:ring-2 focus:ring-electric/20 sm:px-4 sm:text-sm xl:min-h-[120px]"
            />
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className={`font-body text-[11px] tabular-nums transition-colors ${counterTone}`}>
                {message.length}/{MAX_REPORT_LENGTH} {t("characters")}
              </span>
              <button
                type="submit"
                disabled={!message.trim() || submitting}
                className="shrink-0 rounded-xl bg-electric px-4 py-2.5 font-body text-xs font-bold text-storm-bg transition hover:-translate-y-0.5 hover:bg-electric-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 focus-visible:ring-offset-storm-bg disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting ? t("publishing") : t("shareInfo")}
              </button>
            </div>
          </form>

          <div aria-live="polite">
            {error && <p className="mt-3 font-body text-xs text-danger">{t(error)}</p>}
            {posted && <p className="mt-3 font-body text-xs font-medium text-safe">{t("reportPosted")}</p>}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col p-4 sm:p-5">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-white">{t("latestInfo")}</h3>
            {reports.length > 0 && (
              <span className="font-body text-[10px] text-storm-fog">{t("recentFirst")}</span>
            )}
          </div>
          <div className="storm-scroll max-h-[340px] flex-1 space-y-2.5 overflow-y-auto pe-1 md:max-h-[260px] xl:min-h-0 xl:max-h-none">
            {loading && reports.length === 0 ? (
              <div className="animate-pulse space-y-2.5" aria-label={t("loadingReports")}>
                <div className="h-16 rounded-2xl border border-white/[0.05] bg-storm-bg/40" />
                <div className="h-14 rounded-2xl border border-white/[0.05] bg-storm-bg/30" />
              </div>
            ) : reports.length === 0 ? (
              <div className="flex min-h-[120px] items-center justify-center rounded-2xl border border-dashed border-white/[0.12] bg-storm-bg/25 px-4 py-6 text-center">
                <p className="max-w-[26ch] font-body text-xs leading-relaxed text-storm-fog">
                  {t("emptyReports")}
                </p>
              </div>
            ) : (
              reports.map((report: CityReport) => (
                <article
                  key={report.id}
                  className="rounded-2xl border border-white/[0.07] bg-storm-bg/50 px-4 py-3.5 transition-colors hover:border-white/[0.14]"
                >
                  <p dir="auto" className="whitespace-pre-wrap break-words font-body text-sm leading-relaxed text-white">
                    {report.message}
                  </p>
                  <p className="mt-2.5 flex items-center gap-1.5 font-body text-[10px] text-storm-fog">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-electric/60" />
                    <span>{t("published", { time: timeAgo(report.created_at, locale) })}</span>
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
