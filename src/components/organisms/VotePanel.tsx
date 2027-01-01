"use client";

import { useEffect, useState, ReactNode } from "react";
import { CategoryOption, PollCategory, VoteCounts } from "@/types";
import { VoteOption } from "@/components/molecules/VoteOption";
import { useVote, getMyVote, msUntilEditable } from "@/hooks/useVote";
import { timeAgo } from "@/lib/stats";
import { optionCopy, useLanguage } from "@/lib/i18n";

interface VotePanelProps<T extends string> {
  id?: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
  citySlug: string;
  category: PollCategory;
  options: CategoryOption<T>[];
  stats: VoteCounts<T> | undefined;
  onVoted: () => void;
}

export function VotePanel<T extends string>({
  id,
  icon,
  title,
  subtitle,
  citySlug,
  category,
  options,
  stats,
  onVoted,
}: VotePanelProps<T>) {
  const { vote, submitting, error } = useVote();
  const { locale, t } = useLanguage();
  const [myValue, setMyValue] = useState<T | null>(null);
  const [editableInMs, setEditableInMs] = useState(0);

  useEffect(() => {
    const mine = getMyVote(citySlug, category);
    setMyValue((mine?.value as T) ?? null);
    setEditableInMs(msUntilEditable(citySlug, category));
  }, [citySlug, category]);

  async function handleSelect(value: T) {
    if (submitting) return;
    const ok = await vote(citySlug, category, value);
    if (ok) {
      setMyValue(value);
      setEditableInMs(msUntilEditable(citySlug, category));
      onVoted();
    }
  }

  const locked = myValue !== null && editableInMs > 0;

  return (
    <section
      id={id}
      className="flex h-full scroll-mt-6 flex-col rounded-3xl border border-white/[0.09] bg-gradient-to-br from-storm-surface/90 to-storm-bg/75 p-4 shadow-card transition-colors duration-200 hover:border-white/[0.15] sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <span className="shrink-0 text-electric">
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-bold leading-snug text-white sm:text-lg">{title}</h3>
          <p className="mt-0.5 font-body text-xs leading-snug text-storm-mist">{subtitle}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5">
        {options.map((opt) => (
          <VoteOption
            key={opt.value}
            option={{ ...opt, ...optionCopy(opt.value, opt.label, opt.sublabel, locale) }}
            percentage={stats?.hasRecentData ? stats.percentages[opt.value] : 0}
            selected={myValue === opt.value}
            disabled={locked && myValue !== opt.value}
            onSelect={() => handleSelect(opt.value)}
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-white/[0.06] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-body text-[11px] leading-snug text-storm-fog">
            {stats?.total
              ? `${t(stats.total === 1 ? "voteOne" : "voteMany", { count: stats.total })} · ${t("updated", { time: timeAgo(stats.lastVoteAt, locale) })}`
              : t("noVotes24h")}
          </span>
          {stats && stats.total > 0 && (
            <span
              className={`font-body text-[10px] font-semibold ${
                stats.total >= 10
                  ? "text-safe"
                  : stats.total >= 3
                    ? "text-caution"
                    : "text-storm-mist"
              }`}
            >
              · {stats.total >= 10 ? t("confidenceHigh") : stats.total >= 3 ? t("confidenceMedium") : t("confidenceLow")}
            </span>
          )}
        </div>
        {myValue && !error && (
          <span className="whitespace-nowrap font-body text-[11px] font-medium text-electric">
            {locked
              ? t("editableIn", { minutes: Math.max(1, Math.ceil(editableInMs / 60000)) })
              : t("editableNow")}
          </span>
        )}
      </div>
      {error && <p className="mt-2 font-body text-[11px] text-danger">{t(error.key, "minutes" in error ? { minutes: error.minutes } : {})}</p>}
    </section>
  );
}
