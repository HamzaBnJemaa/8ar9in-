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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage || submitting) return;

    setSubmitting(true);
    const posted = await submit(trimmedMessage);
    if (posted) setMessage("");
    setSubmitting(false);
  }

  return (
    <section className="rounded-2xl border border-storm-border bg-storm-surface/60 p-5">
      <div className="mb-1 flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-white">Infos de {cityName}</h2>
        <span className="rounded-full bg-electric/10 px-2.5 py-1 font-body text-[10px] font-semibold text-electric">
          visibles 24h
        </span>
      </div>
      <p className="mb-4 font-body text-xs text-storm-mist">
        Partagez une info utile sur la situation. Tout le monde peut la lire, sans compte.
      </p>

      <form onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor={`city-report-${citySlug}`}>
          Votre signalement pour {cityName}
        </label>
        <textarea
          id={`city-report-${citySlug}`}
          value={message}
          onChange={(event) => setMessage(event.target.value.slice(0, MAX_REPORT_LENGTH))}
          maxLength={MAX_REPORT_LENGTH}
          rows={3}
          placeholder="Ex. La route près du marché est inondée…"
          className="w-full resize-y rounded-xl border border-storm-border bg-storm-bg/70 px-3.5 py-3 font-body text-sm text-white outline-none placeholder:text-storm-fog focus:border-electric"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="font-body text-[11px] text-storm-fog">
            {message.length}/{MAX_REPORT_LENGTH}
          </span>
          <button
            type="submit"
            disabled={!message.trim() || submitting}
            className="rounded-xl bg-electric px-4 py-2 font-body text-xs font-bold text-storm-bg transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting ? "Publication…" : "Publier l’info"}
          </button>
        </div>
      </form>

      {error && <p className="mt-3 font-body text-xs text-danger">{error}</p>}

      <div className="mt-4 space-y-2">
        {loading && reports.length === 0 ? (
          <p className="font-body text-xs text-storm-fog">Chargement des infos…</p>
        ) : reports.length === 0 ? (
          <p className="rounded-xl border border-dashed border-storm-border px-3.5 py-4 text-center font-body text-xs text-storm-fog">
            Pas encore d’info partagée pour cette ville.
          </p>
        ) : (
          reports.map((report: CityReport) => (
            <article key={report.id} className="rounded-xl bg-storm-bg/60 px-3.5 py-3">
              <p className="whitespace-pre-wrap break-words font-body text-sm leading-relaxed text-white">
                {report.message}
              </p>
              <p className="mt-2 font-body text-[10px] text-storm-fog">
                Publié {timeAgo(report.created_at)} · expire après 24h
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
