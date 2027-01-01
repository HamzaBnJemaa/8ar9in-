"use client";

import { useCallback, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { PollCategory } from "@/types";

// A report can't be changed for the first hour after it's submitted —
// after that, tapping a different option updates the same report (and
// refreshes its 24h clock) instead of creating a second one. If nobody
// touches it, it simply ages out of the 24h read window on its own.
const EDIT_COOLDOWN_MS = 60 * 60 * 1000;

interface StoredVote {
  id: string;
  value: string;
  ts: number;
}

function storageKey(citySlug: string, category: PollCategory) {
  return `8ar9in:myvote:${citySlug}:${category}`;
}

export function getMyVote(citySlug: string, category: PollCategory): StoredVote | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(storageKey(citySlug, category));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredVote;
  } catch {
    return null;
  }
}

/** Milliseconds until the user's existing report for this city+category can be edited. 0 if there's no report yet, or it's already editable. */
export function msUntilEditable(citySlug: string, category: PollCategory): number {
  const mine = getMyVote(citySlug, category);
  if (!mine) return 0;
  return Math.max(0, EDIT_COOLDOWN_MS - (Date.now() - mine.ts));
}

export function useVote() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ key: "cooldownError"; minutes: number } | { key: "voteError" } | null>(null);

  const vote = useCallback(async (citySlug: string, category: PollCategory, value: string) => {
    const mine = getMyVote(citySlug, category);
    const remaining = mine ? EDIT_COOLDOWN_MS - (Date.now() - mine.ts) : 0;

    if (mine && remaining > 0) {
      const mins = Math.max(1, Math.ceil(remaining / 60000));
      setError({ key: "cooldownError", minutes: mins });
      return false;
    }

    setSubmitting(true);
    setError(null);

    if (mine) {
      // Past the cooldown — update the existing report rather than
      // creating a second row for the same person.
      const { error: updateError } = await supabase
        .from("votes")
        .update({ value, created_at: new Date().toISOString() })
        .eq("id", mine.id);

      setSubmitting(false);
      if (updateError) {
        setError({ key: "voteError" });
        return false;
      }
      window.localStorage.setItem(
        storageKey(citySlug, category),
        JSON.stringify({ id: mine.id, value, ts: Date.now() } satisfies StoredVote)
      );
      return true;
    }

    const { data, error: insertError } = await supabase
      .from("votes")
      .insert({ city_slug: citySlug, category, value })
      .select("id")
      .single();

    setSubmitting(false);
    if (insertError || !data) {
      setError({ key: "voteError" });
      return false;
    }
    window.localStorage.setItem(
      storageKey(citySlug, category),
      JSON.stringify({ id: data.id, value, ts: Date.now() } satisfies StoredVote)
    );
    return true;
  }, []);

  return { vote, submitting, error };
}
