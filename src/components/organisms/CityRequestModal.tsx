"use client";

import { FormEvent, useEffect, useState } from "react";
import { REGIONS } from "@/lib/cities";
import { supabase } from "@/lib/supabaseClient";
import { useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";
import { StormSelect } from "@/components/molecules/StormSelect";
import { XIcon } from "@/components/atoms/Icons";

const SUGGESTION_EMAIL = "hamzarettila@gmail.com";
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${SUGGESTION_EMAIL}`;

export function CityRequestModal({
  open,
  onClose,
  initialCityName = "",
}: {
  open: boolean;
  onClose: () => void;
  initialCityName?: string;
}) {
  const { locale, t } = useLanguage();
  const [regionName, setRegionName] = useState(REGIONS[0]?.name ?? "Tunis");
  const [cityName, setCityName] = useState(initialCityName);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    if (open) {
      setCityName(initialCityName);
      setStatus("idle");
    }
  }, [open, initialCityName]);

  if (!open) return null;

  const trimmedCity = cityName.trim();
  const mailtoSubject = encodeURIComponent(`[8ar9in] Quartier manquant : ${trimmedCity || "..."} (${regionName})`);
  const mailtoBody = encodeURIComponent(
    `Gouvernorat : ${regionName}\nVille / Quartier : ${trimmedCity || "..."}\n`
  );
  const mailtoHref = `mailto:${SUGGESTION_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (trimmedCity.length < 2 || submitting) return;

    setSubmitting(true);
    setStatus("idle");

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `[8ar9in] Quartier manquant : ${trimmedCity} (${regionName})`,
          _template: "table",
          _captcha: "false",
          Gouvernorat: regionName,
          "Ville / Quartier": trimmedCity,
        }),
      });

      const data = await response.json().catch(() => null);
      const ok = response.ok && (data?.success === "true" || data?.success === true || !data?.message);

      if (!ok) {
        setStatus("error");
        setSubmitting(false);
        return;
      }

      // Best-effort backup log in Supabase if city_requests table exists.
      void supabase
        .from("city_requests")
        .insert({ region_name: regionName, city_name: trimmedCity })
        .then(() => undefined, () => undefined);

      setStatus("success");
      setCityName("");
    } catch {
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-city-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-white/[0.12] bg-storm-surface p-5 shadow-card sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="request-city-title" className="font-display text-lg font-bold text-white">
              {t("requestCityTitle")}
            </h2>
            <p className="mt-1 font-body text-xs text-storm-mist">
              {t("requestCitySubtitle")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="rounded-full border border-white/10 p-1.5 text-storm-mist transition hover:border-white/25 hover:text-white"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <span className="mb-1.5 block font-body text-[11px] font-semibold text-storm-mist">
              {t("requestRegionLabel")}
            </span>
            <StormSelect
              value={regionName}
              onChange={setRegionName}
              searchable
              ariaLabel={t("requestRegionLabel")}
              searchPlaceholder={t("searchGovernoratePlaceholder")}
              options={REGIONS.map((region) => ({
                value: region.name,
                label: localizePlaceName(region.name, locale),
                meta: `${region.cities.length}`,
              }))}
            />
          </div>

          <div>
            <label htmlFor="req-city" className="mb-1 block font-body text-[11px] font-semibold text-storm-mist">
              {t("requestCityLabel")}
            </label>
            <input
              id="req-city"
              type="text"
              dir="auto"
              required
              minLength={2}
              maxLength={120}
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              placeholder={t("requestCityPlaceholder")}
              className="w-full rounded-xl border border-white/[0.12] bg-storm-bg/75 px-3 py-2.5 font-body text-sm text-white outline-none placeholder:text-storm-fog focus:border-electric"
            />
          </div>

          {status === "success" && (
            <p className="font-body text-xs font-medium text-safe">{t("requestSuccess")}</p>
          )}
          {status === "error" && (
            <div className="space-y-1.5 font-body text-xs">
              <p className="font-medium text-danger">{t("requestError")}</p>
              <a
                href={mailtoHref}
                className="inline-block font-semibold text-electric-soft underline underline-offset-2 hover:text-white"
              >
                {t("requestMailFallback", { email: SUGGESTION_EMAIL })}
              </a>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-3.5 py-2 font-body text-xs font-semibold text-storm-mist transition hover:text-white"
            >
              {t("close")}
            </button>
            <button
              type="submit"
              disabled={submitting || trimmedCity.length < 2}
              className="rounded-xl bg-electric px-4 py-2 font-body text-xs font-bold text-storm-bg transition hover:bg-electric-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? t("publishing") : t("requestSubmit")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
