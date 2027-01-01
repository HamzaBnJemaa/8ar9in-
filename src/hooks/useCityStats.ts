"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import { aggregate } from "@/lib/stats";
import { CityStats, VoteRow } from "@/types";

const RAIN_VALUES = ["matsobech", "tsob_chwya", "kes7a"] as const;
const FLOOD_VALUES = ["cheya7_kayes", "rodbelek", "8ro9na"] as const;
const ELECTRICITY_VALUES = ["yekhdem", "maye5demch"] as const;
const WATER_VALUES = ["yemchi", "mayemchich"] as const;

function buildStats(citySlug: string, rows: VoteRow[]): CityStats {
  return {
    citySlug,
    rain: aggregate(rows.filter((r) => r.category === "rain"), RAIN_VALUES),
    flood: aggregate(rows.filter((r) => r.category === "flood"), FLOOD_VALUES),
    electricity: aggregate(
      rows.filter((r) => r.category === "electricity"),
      ELECTRICITY_VALUES
    ),
    water: aggregate(rows.filter((r) => r.category === "water"), WATER_VALUES),
  };
}

export function useCityStats(citySlug: string | null) {
  const [stats, setStats] = useState<CityStats | null>(null);
  const [rawRows, setRawRows] = useState<VoteRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    if (!citySlug) return;
    setLoading(true);
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from("votes")
      .select("id, city_slug, category, value, created_at")
      .eq("city_slug", citySlug)
      .gte("created_at", since)
      .order("created_at", { ascending: false });

    if (!error && data) {
      const rows = data as VoteRow[];
      setRawRows(rows);
      setStats(buildStats(citySlug, rows));
    }
    setLoading(false);
  }, [citySlug]);

  useEffect(() => {
    if (!citySlug) return;
    refetch();

    const channel = supabase
      .channel(`votes-${citySlug}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "votes", filter: `city_slug=eq.${citySlug}` },
        () => refetch()
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "votes", filter: `city_slug=eq.${citySlug}` },
        () => refetch()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [citySlug, refetch]);

  return { stats, rawRows, loading, refetch };
}
