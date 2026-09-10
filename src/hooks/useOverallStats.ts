"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export function useOverallStats() {
  const [citiesReporting, setCitiesReporting] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data } = await supabase
        .from("votes")
        .select("city_slug")
        .gte("created_at", since);
      if (!cancelled && data) {
        setCitiesReporting(new Set(data.map((r) => r.city_slug)).size);
      }
    }
    load();
    const interval = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return { citiesReporting };
}
