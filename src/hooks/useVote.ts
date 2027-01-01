"use client";

import { useCallback, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { PollCategory } from "@/types";

const EDIT_COOLDOWN_MS = 60 * 60 * 1000;

interface StoredVote {
  id: string;
  value: string;
  ts: number;
  token?: string;
}

function generateToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${crypto.randomUUID()}-${Math.random().toString(36).slice(2, 10)}`;
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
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
      let updated = false;

      if (mine.token) {
        const { data: rpcOk, error: rpcError } = await supabase.rpc("update_my_vote", {
          vote_id: mine.id,
          new_value: value,
          token: mine.token,
        });
        if (!rpcError && rpcOk === true) {
          updated = true;
        }
      }

      // Fallback for older rows without edit_token or before RPC migration.
      if (!updated) {
        const { error: updateError } = await supabase
          .from("votes")
          .update({ value, created_at: new Date().toISOString() })
          .eq("id", mine.id);
        if (!updateError) {
          updated = true;
        }
      }

      setSubmitting(false);
      if (!updated) {
        setError({ key: "voteError" });
        return false;
      }

      window.localStorage.setItem(
        storageKey(citySlug, category),
        JSON.stringify({ id: mine.id, value, ts: Date.now(), token: mine.token } satisfies StoredVote)
      );
      return true;
    }

    const token = generateToken();
    let insertResult = await supabase
      .from("votes")
      .insert({ city_slug: citySlug, category, value, edit_token: token })
      .select("id")
      .single();

    // Graceful fallback if edit_token column has not been added yet.
    let storedToken: string | undefined = token;
    if (insertResult.error) {
      storedToken = undefined;
      insertResult = await supabase
        .from("votes")
        .insert({ city_slug: citySlug, category, value })
        .select("id")
        .single();
    }

    setSubmitting(false);
    if (insertResult.error || !insertResult.data) {
      setError({ key: "voteError" });
      return false;
    }
    window.localStorage.setItem(
      storageKey(citySlug, category),
      JSON.stringify({ id: insertResult.data.id, value, ts: Date.now(), token: storedToken } satisfies StoredVote)
    );
    return true;
  }, []);

  return { vote, submitting, error };
}
