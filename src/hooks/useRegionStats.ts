"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export function useRegionStats() {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data } = await supabase
        .from("votes")
        .select("city_slug")
        .gte("created_at", since);

      if (!cancelled && data) {
        const uniqueCities = Array.from(new Set(data.map((r: any) => r.city_slug)));
        const regionMap: Record<string, Set<string>> = {};
        uniqueCities.forEach((slug: string) => {
          const regionSlug = slug.split("--")[0] || "unknown";
          if (!regionMap[regionSlug]) regionMap[regionSlug] = new Set();
          regionMap[regionSlug].add(slug);
        });
        const result: Record<string, number> = {};
        Object.entries(regionMap).forEach(([k, s]) => (result[k] = s.size));
        setCounts(result);
      }
    }

    load();
    const interval = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return { counts };
}
