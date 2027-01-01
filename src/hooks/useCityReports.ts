"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { CityReport } from "@/types";

const REPORT_WINDOW_MS = 24 * 60 * 60 * 1000;

export function useCityReports(citySlug: string) {
  const [reports, setReports] = useState<CityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    const since = new Date(Date.now() - REPORT_WINDOW_MS).toISOString();
    const { data, error: fetchError } = await supabase
      .from("city_reports")
      .select("id, city_slug, message, created_at")
      .eq("city_slug", citySlug)
      .gte("created_at", since)
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError("Impossible de charger les signalements pour le moment.");
    } else {
      setError(null);
      setReports((data ?? []) as CityReport[]);
    }
    setLoading(false);
  }, [citySlug]);

  useEffect(() => {
    setLoading(true);
    void refetch();

    const channel = supabase
      .channel(`city-reports-${citySlug}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "city_reports", filter: `city_slug=eq.${citySlug}` },
        () => void refetch()
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [citySlug, refetch]);

  useEffect(() => {
    if (reports.length === 0) return;
    const earliestExpiry = Math.min(
      ...reports.map((report) => new Date(report.created_at).getTime() + REPORT_WINDOW_MS)
    );
    const timeout = window.setTimeout(
      () => void refetch(),
      Math.max(0, earliestExpiry - Date.now() + 50)
    );
    return () => window.clearTimeout(timeout);
  }, [reports, refetch]);

  const submit = useCallback(
    async (message: string) => {
      const { error: insertError } = await supabase
        .from("city_reports")
        .insert({ city_slug: citySlug, message });

      if (insertError) {
        setError("Votre signalement n’a pas pu être publié. Réessayez.");
        return false;
      }

      setError(null);
      await refetch();
      return true;
    },
    [citySlug, refetch]
  );

  return { reports, loading, error, refetch, submit };
}
