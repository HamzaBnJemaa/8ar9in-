"use client";

import { useEffect, useState, ReactNode } from "react";
import { CategoryOption, PollCategory, VoteCounts } from "@/types";
import { VoteOption } from "@/components/molecules/VoteOption";
import { useVote, getMyVote, msUntilEditable } from "@/hooks/useVote";
import { timeAgo } from "@/lib/stats";

interface VotePanelProps<T extends string> {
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
    <div className="rounded-2xl border border-storm-border bg-storm-surface/60 p-5">
      <div className="mb-1 flex items-center gap-2 text-electric">
        {icon}
        <h3 className="font-display font-bold text-lg text-white">{title}</h3>
      </div>
      <p className="mb-4 font-body text-xs text-storm-mist">{subtitle}</p>

      <div className="space-y-2.5">
        {options.map((opt) => (
          <VoteOption
            key={opt.value}
            option={opt}
            percentage={stats?.hasRecentData ? stats.percentages[opt.value] : 0}
            selected={myValue === opt.value}
            disabled={locked && myValue !== opt.value}
            onSelect={() => handleSelect(opt.value)}
          />
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="font-body text-[11px] text-storm-fog">
          {stats?.total
            ? `${stats.total} signalements · mis à jour ${timeAgo(stats.lastVoteAt)}`
            : "aucun signalement depuis 24h"}
        </span>
        {myValue && !error && (
          <span className="whitespace-nowrap font-body text-[11px] text-electric">
            {locked ? `modifiable dans ${Math.max(1, Math.ceil(editableInMs / 60000))} min` : "modifiable maintenant"}
          </span>
        )}
      </div>
      {error && <p className="mt-2 font-body text-[11px] text-danger">{error}</p>}
    </div>
  );
}
