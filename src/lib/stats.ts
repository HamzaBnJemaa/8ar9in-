import { VoteCounts, VoteRow } from "@/types";

const WINDOW_MS = 24 * 60 * 60 * 1000; // votes older than this no longer count

export function aggregate<T extends string>(
  rows: VoteRow[],
  possibleValues: readonly T[]
): VoteCounts<T> {
  const now = Date.now();
  const recent = rows.filter((r) => now - new Date(r.created_at).getTime() <= WINDOW_MS);

  const counts = Object.fromEntries(possibleValues.map((v) => [v, 0])) as Record<T, number>;
  let lastVoteAt: string | null = null;

  for (const row of recent) {
    if (possibleValues.includes(row.value as T)) {
      counts[row.value as T] += 1;
    }
    if (!lastVoteAt || new Date(row.created_at) > new Date(lastVoteAt)) {
      lastVoteAt = row.created_at;
    }
  }

  const total = recent.length;
  const percentages = Object.fromEntries(
    possibleValues.map((v) => [v, total === 0 ? 0 : Math.round((counts[v] / total) * 100)])
  ) as Record<T, number>;

  let leading: T | null = null;
  let max = -1;
  for (const v of possibleValues) {
    if (counts[v] > max) {
      max = counts[v];
      leading = v;
    }
  }
  if (total === 0) leading = null;

  return {
    total,
    counts,
    percentages,
    leading,
    hasRecentData: total > 0,
    lastVoteAt,
  };
}

export function timeAgo(iso: string | null, locale: "fr" | "ar" = "fr"): string {
  if (!iso) return locale === "ar" ? "لا توجد بيانات" : "aucune donnée";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return locale === "ar" ? "الآن" : "à l'instant";
  if (mins < 60) return locale === "ar" ? `قبل ${mins} د` : `il y a ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return locale === "ar" ? `قبل ${hours} س` : `il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  return locale === "ar" ? `قبل ${days} ي` : `il y a ${days} j`;
}
