"use client";

import { FormEvent, useState } from "react";
import { CityReport } from "@/types";
import { useCityReports } from "@/hooks/useCityReports";
import { timeAgo } from "@/lib/stats";

const MAX_REPORT_LENGTH = 500;

export function CityReportPanel({ citySlug, cityName }: { citySlug: string; cityName: string }) {
  const { reports, loading, error, submit } = useCityReports(citySlug);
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

  return (
    <section className="overflow-hidden rounded-3xl border border-electric/20 bg-gradient-to-br from-electric/[0.08] via-storm-surface/90 to-storm-surface/70 shadow-card">
      <div className="flex items-start justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
        <div>
          <p className="mb-1 font-body text-[10px] font-bold uppercase tracking-[0.16em] text-electric">
            Infos de la communauté
          </p>
          <h2 className="font-display text-xl font-bold text-white">À {cityName}</h2>
        </div>
        <span className="shrink-0 rounded-full border border-electric/20 bg-electric/10 px-2.5 py-1 font-body text-[10px] font-semibold text-electric">
          24h · {reports.length} {reports.length === 1 ? "info" : "infos"}
        </span>
      </div>

      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <p className="mb-3 font-body text-xs leading-relaxed text-storm-mist">
          Une info utile pour les voisins ? Partagez-la ici, sans compte.
        </p>
        <form onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor={`city-report-${citySlug}`}>
            Votre signalement pour {cityName}
          </label>
          <textarea
            id={`city-report-${citySlug}`}
            value={message}
            onChange={(event) => {
              setMessage(event.target.value.slice(0, MAX_REPORT_LENGTH));
              setPosted(false);
            }}
            maxLength={MAX_REPORT_LENGTH}
            rows={3}
            placeholder="Ex. La route près du marché est inondée…"
            className="w-full resize-y rounded-2xl border border-storm-border/90 bg-storm-bg/70 px-4 py-3.5 font-body text-sm leading-relaxed text-white outline-none transition placeholder:text-storm-fog focus:border-electric focus:ring-2 focus:ring-electric/20"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="font-body text-[11px] tabular-nums text-storm-fog">
              {message.length}/{MAX_REPORT_LENGTH} caractères
            </span>
            <button
              type="submit"
              disabled={!message.trim() || submitting}
              className="rounded-xl bg-electric px-4 py-2.5 font-body text-xs font-bold text-storm-bg shadow-lg shadow-electric/10 transition hover:-translate-y-0.5 hover:shadow-electric/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 focus-visible:ring-offset-storm-bg disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? "Publication…" : "Partager l’info"}
            </button>
          </div>
        </form>

        <div aria-live="polite">
          {error && <p className="mt-3 font-body text-xs text-danger">{error}</p>}
          {posted && <p className="mt-3 font-body text-xs font-medium text-safe">Info publiée, merci !</p>}
        </div>

        <div className="mt-5 border-t border-storm-border/70 pt-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-white">Dernières infos</h3>
            {reports.length > 0 && (
              <span className="font-body text-[10px] text-storm-fog">Les plus récentes d’abord</span>
            )}
          </div>
          <div className="space-y-2.5">
            {loading && reports.length === 0 ? (
              <div className="animate-pulse space-y-2" aria-label="Chargement des infos">
                <div className="h-4 w-4/5 rounded bg-storm-raised" />
                <div className="h-4 w-2/3 rounded bg-storm-raised" />
              </div>
            ) : reports.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-storm-border px-4 py-5 text-center font-body text-xs text-storm-fog">
                Pas encore d’info — soyez le premier à partager.
              </p>
            ) : (
              reports.map((report: CityReport) => (
                <article key={report.id} className="rounded-2xl border border-storm-border/70 bg-storm-bg/55 px-4 py-3.5">
                  <p className="whitespace-pre-wrap break-words font-body text-sm leading-relaxed text-white">
                    {report.message}
                  </p>
                  <p className="mt-2.5 font-body text-[10px] text-storm-fog">
                    Publié {timeAgo(report.created_at)} · visible 24h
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
