"use client";

import { useMemo } from "react";
import { VoteRow } from "@/types";
import { useLanguage } from "@/lib/i18n";

export function StatusTimeline({ rows }: { rows: VoteRow[] }) {
  const { t } = useLanguage();

  const buckets = useMemo(() => {
    const now = Date.now();
    const hourMs = 60 * 60 * 1000;
    const data = Array.from({ length: 12 }, (_, idx) => {
      // 12 buckets of 2 hours each spanning the last 24h.
      const start = now - (12 - idx) * 2 * hourMs;
      const end = start + 2 * hourMs;
      const date = new Date(end);
      const label = `${String(date.getHours()).padStart(2, "0")}h`;
      return { start, end, label, flood: 0, rain: 0 };
    });

    for (const row of rows) {
      const ts = new Date(row.created_at).getTime();
      const bucket = data.find((b) => ts >= b.start && ts <= b.end);
      if (!bucket) continue;
      if (row.category === "flood") bucket.flood += 1;
      else if (row.category === "rain") bucket.rain += 1;
    }
    return data;
  }, [rows]);

  const maxCount = Math.max(
    1,
    ...buckets.map((b) => Math.max(b.flood, b.rain))
  );
  const hasAny = buckets.some((b) => b.flood > 0 || b.rain > 0);

  return (
    <section className="rounded-3xl border border-white/[0.09] bg-gradient-to-br from-storm-surface/80 to-storm-bg/70 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-bold text-white sm:text-base">
            {t("timelineTitle")}
          </h3>
          <p className="font-body text-[11px] text-storm-fog">{t("timelineSubtitle")}</p>
        </div>
        <div className="flex items-center gap-3 font-body text-[10px] text-storm-mist">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-danger" />
            {t("timelineFlood")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-electric" />
            {t("timelineRain")}
          </span>
        </div>
      </div>

      {!hasAny ? (
        <div className="flex h-24 items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-storm-bg/30 px-4 text-center font-body text-xs text-storm-fog">
          {t("timelineEmpty")}
        </div>
      ) : (
        <div className="grid grid-cols-12 items-end gap-1.5 pt-2">
          {buckets.map((b) => {
            const floodH = Math.round((b.flood / maxCount) * 68);
            const rainH = Math.round((b.rain / maxCount) * 68);
            return (
              <div key={b.start} className="flex flex-col items-center gap-1">
                <div className="flex h-[72px] w-full items-end justify-center gap-0.5">
                  <div
                    title={`${b.label} · ${t("timelineFlood")}: ${b.flood}`}
                    className="w-2 rounded-t bg-danger/85 transition-all sm:w-2.5"
                    style={{ height: `${b.flood > 0 ? Math.max(6, floodH) : 2}px`, opacity: b.flood > 0 ? 1 : 0.2 }}
                  />
                  <div
                    title={`${b.label} · ${t("timelineRain")}: ${b.rain}`}
                    className="w-2 rounded-t bg-electric/85 transition-all sm:w-2.5"
                    style={{ height: `${b.rain > 0 ? Math.max(6, rainH) : 2}px`, opacity: b.rain > 0 ? 1 : 0.2 }}
                  />
                </div>
                <span className="font-body text-[9px] tabular-nums text-storm-fog">
                  {b.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
