"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { CityReport, ReportTag } from "@/types";
import { getReportCooldownRemainingMs, useCityReports } from "@/hooks/useCityReports";
import { timeAgo } from "@/lib/stats";
import { TranslationKey, useLanguage } from "@/lib/i18n";
import { ImageIcon, ThumbsUpIcon, XIcon } from "@/components/atoms/Icons";

const MAX_REPORT_LENGTH = 500;

const TAG_OPTIONS: { value: ReportTag; labelKey: TranslationKey; tone: string }[] = [
  { value: "flooding", labelKey: "tagFlooding", tone: "text-danger" },
  { value: "road_blocked", labelKey: "tagRoadBlocked", tone: "text-caution" },
  { value: "outage", labelKey: "tagOutage", tone: "text-electric-soft" },
  { value: "accident", labelKey: "tagAccident", tone: "text-danger" },
  { value: "fallen_tree", labelKey: "tagFallenTree", tone: "text-caution" },
  { value: "other", labelKey: "tagOther", tone: "text-storm-mist" },
];

export function CityReportPanel({ citySlug, cityName }: { citySlug: string; cityName: string }) {
  const { reports, loading, error, submit, confirm, confirmedIds } = useCityReports(citySlug);
  const { locale, t } = useLanguage();
  const [message, setMessage] = useState("");
  const [selectedTag, setSelectedTag] = useState<ReportTag | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [cooldownSec, setCooldownSec] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [posted, setPosted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const sync = () => setCooldownSec(Math.ceil(getReportCooldownRemainingMs() / 1000));
    sync();
    const id = window.setInterval(sync, 1000);
    return () => window.clearInterval(id);
  }, [posted]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function clearPhoto() {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage || submitting) return;
    // Honeypot triggered — silently pretend it succeeded to deter bots.
    if (honeypot.trim().length > 0) {
      setMessage("");
      setPosted(true);
      return;
    }
    const remaining = Math.ceil(getReportCooldownRemainingMs() / 1000);
    if (remaining > 0) {
      setCooldownSec(remaining);
      return;
    }

    setSubmitting(true);
    setPosted(false);
    const result = await submit(trimmedMessage, { tag: selectedTag, photoFile });
    if (result.ok) {
      setMessage("");
      setSelectedTag(null);
      clearPhoto();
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

  function tagLabel(tag?: ReportTag | null) {
    return TAG_OPTIONS.find((item) => item.value === tag);
  }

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
          <p className="mb-2.5 font-body text-xs leading-relaxed text-storm-mist">
            {t("reportHelper")}
          </p>
          <form onSubmit={handleSubmit}>
            {/* Honeypot anti-spam field */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            {/* Optional quick tag pills */}
            <div className="mb-2.5 flex flex-wrap gap-1.5" role="group" aria-label={t("optionalTag")}>
              {TAG_OPTIONS.map((tag) => {
                const active = selectedTag === tag.value;
                return (
                  <button
                    key={tag.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedTag((prev) => (prev === tag.value ? null : tag.value))}
                    className={`rounded-full border px-2.5 py-1 font-body text-[10px] font-semibold transition ${
                      active
                        ? "border-electric/50 bg-electric/15 text-electric-soft"
                        : "border-white/[0.08] bg-storm-bg/45 text-storm-mist hover:border-white/20 hover:text-white"
                    }`}
                  >
                    {t(tag.labelKey)}
                  </button>
                );
              })}
            </div>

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
              className="min-h-[88px] w-full resize-none rounded-2xl border border-white/[0.1] bg-storm-bg/65 px-3.5 py-3 font-body text-base leading-relaxed text-white outline-none transition placeholder:text-sm placeholder:text-storm-fog focus:border-electric focus:ring-2 focus:ring-electric/20 sm:px-4 sm:text-sm xl:min-h-[96px]"
            />

            {photoPreview && (
              <div className="mt-2 flex items-center gap-2 rounded-xl border border-white/[0.1] bg-storm-bg/50 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoPreview}
                  alt=""
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <span className="flex-1 truncate font-body text-[11px] text-storm-mist">
                  {photoFile?.name}
                </span>
                <button
                  type="button"
                  onClick={clearPhoto}
                  aria-label={t("removePhoto")}
                  className="rounded-full p-1 text-storm-mist hover:text-white"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`font-body text-[11px] tabular-nums transition-colors ${counterTone}`}>
                  {message.length}/{MAX_REPORT_LENGTH} {t("characters")}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id={`photo-${citySlug}`}
                />
                <label
                  htmlFor={`photo-${citySlug}`}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 font-body text-[10px] font-medium text-storm-mist transition hover:border-electric/35 hover:text-white"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>{t("addPhoto")}</span>
                </label>
              </div>
              <button
                type="submit"
                disabled={!message.trim() || submitting || cooldownSec > 0}
                className="shrink-0 rounded-xl bg-electric px-4 py-2 font-body text-xs font-bold text-storm-bg transition hover:-translate-y-0.5 hover:bg-electric-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 focus-visible:ring-offset-storm-bg disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting
                  ? t("publishing")
                  : cooldownSec > 0
                    ? `${cooldownSec}s`
                    : t("shareInfo")}
              </button>
            </div>
          </form>

          <div aria-live="polite">
            {cooldownSec > 0 && !posted && (
              <p className="mt-2 font-body text-[11px] text-caution">
                {t("reportCooldown", { seconds: cooldownSec })}
              </p>
            )}
            {error && <p className="mt-2 font-body text-xs text-danger">{t(error)}</p>}
            {posted && <p className="mt-2 font-body text-xs font-medium text-safe">{t("reportPosted")}</p>}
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
              reports.map((report: CityReport) => {
                const tagMeta = tagLabel(report.tag);
                const confirmed = confirmedIds.includes(report.id);
                return (
                  <article
                    key={report.id}
                    className="rounded-2xl border border-white/[0.07] bg-storm-bg/50 px-4 py-3.5 transition-colors hover:border-white/[0.14]"
                  >
                    {tagMeta && (
                      <span className={`mb-1.5 inline-block font-body text-[10px] font-bold uppercase tracking-[0.08em] ${tagMeta.tone}`}>
                        {t(tagMeta.labelKey)}
                      </span>
                    )}
                    <p dir="auto" className="whitespace-pre-wrap break-words font-body text-sm leading-relaxed text-white">
                      {report.message}
                    </p>
                    {report.photo_url && (
                      <a
                        href={report.photo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 block overflow-hidden rounded-xl border border-white/[0.08]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={report.photo_url}
                          alt=""
                          className="max-h-48 w-full object-cover transition hover:scale-[1.02]"
                        />
                      </a>
                    )}
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 font-body text-[10px] text-storm-fog">
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-electric/60" />
                        <span>{t("published", { time: timeAgo(report.created_at, locale) })}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => void confirm(report.id)}
                        disabled={confirmed}
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-body text-[10px] font-semibold transition ${
                          confirmed
                            ? "border-safe/35 bg-safe/10 text-safe"
                            : "border-white/[0.08] bg-white/[0.03] text-storm-mist hover:border-electric/35 hover:text-white"
                        }`}
                      >
                        <ThumbsUpIcon className="h-3 w-3" />
                        <span>{confirmed ? t("confirmedReport") : t("confirmReport")}</span>
                        {(report.confirmations ?? 0) > 0 && (
                          <span className="tabular-nums">({report.confirmations})</span>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
