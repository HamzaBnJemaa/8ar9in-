"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { aggregate } from "@/lib/stats";
import {
  CityLiveSummary,
  ElectricityValue,
  FloodValue,
  RainValue,
  VoteRow,
  WaterValue,
} from "@/types";

const RAIN_VALUES = ["matsobech", "tsob_chwya", "kes7a"] as const;
const FLOOD_VALUES = ["cheya7_kayes", "rodbelek", "8ro9na"] as const;
const ELECTRICITY_VALUES = ["yekhdem", "maye5demch"] as const;
const WATER_VALUES = ["yemchi", "mayemchich"] as const;
const PAGE_SIZE = 1000;

export interface RegionLiveSummary {
  regionSlug: string;
  activeCities: number;
  totalVotes: number;
  worstFlood: "safe" | "caution" | "danger" | null;
  alertCount: number;
}

interface RpcSummaryRow {
  city_slug: string;
  total_votes: number;
  last_vote_at: string | null;
  rain_leading: RainValue | null;
  flood_leading: FloodValue | null;
  electricity_leading: ElectricityValue | null;
  water_leading: WaterValue | null;
}

function severityScore(summary: CityLiveSummary): number {
  let score = 0;
  if (summary.floodLeading === "8ro9na") score += 100;
  else if (summary.floodLeading === "rodbelek") score += 60;
  if (summary.electricityLeading === "maye5demch") score += 35;
  if (summary.waterLeading === "mayemchich") score += 30;
  if (summary.rainLeading === "kes7a") score += 15;
  return score;
}

export function useLiveOverview(regionFilter?: string) {
  const [summaries, setSummaries] = useState<Record<string, CityLiveSummary>>({});
  const [loading, setLoading] = useState(true);
  const debounceRef = useRef<number | null>(null);

  const load = useCallback(async () => {
    // 1) Fast path: SQL-aggregated RPC with no row-limit ceiling.
    const { data: rpcData, error: rpcError } = await supabase.rpc("get_city_summaries_24h", {
      region_prefix: regionFilter ?? null,
    });

    if (!rpcError && Array.isArray(rpcData)) {
      const next: Record<string, CityLiveSummary> = {};
      for (const row of rpcData as RpcSummaryRow[]) {
        next[row.city_slug] = {
          citySlug: row.city_slug,
          regionSlug: row.city_slug.split("--")[0] || "unknown",
          totalVotes: Number(row.total_votes) || 0,
          lastVoteAt: row.last_vote_at,
          rainLeading: row.rain_leading,
          floodLeading: row.flood_leading,
          electricityLeading: row.electricity_leading,
          waterLeading: row.water_leading,
        };
      }
      setSummaries(next);
      setLoading(false);
      return;
    }

    // 2) Fallback when RPC hasn't been deployed yet: paginate all rows (no 2,000 cap).
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const allRows: VoteRow[] = [];
    let from = 0;

    while (true) {
      let query = supabase
        .from("votes")
        .select("id, city_slug, category, value, created_at")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .range(from, from + PAGE_SIZE - 1);

      if (regionFilter) {
        query = query.like("city_slug", `${regionFilter}--%`);
      }

      const { data, error } = await query;
      if (error || !data || data.length === 0) break;
      allRows.push(...(data as VoteRow[]));
      if (data.length < PAGE_SIZE) break;
      from += PAGE_SIZE;
    }

    const grouped = new Map<string, VoteRow[]>();
    for (const row of allRows) {
      const list = grouped.get(row.city_slug);
      if (list) list.push(row);
      else grouped.set(row.city_slug, [row]);
    }

    const next: Record<string, CityLiveSummary> = {};
    grouped.forEach((rows, citySlug) => {
      const rain = aggregate(rows.filter((r) => r.category === "rain"), RAIN_VALUES);
      const flood = aggregate(rows.filter((r) => r.category === "flood"), FLOOD_VALUES);
      const electricity = aggregate(rows.filter((r) => r.category === "electricity"), ELECTRICITY_VALUES);
      const water = aggregate(rows.filter((r) => r.category === "water"), WATER_VALUES);
      const lastVoteAt = [rain.lastVoteAt, flood.lastVoteAt, electricity.lastVoteAt, water.lastVoteAt].reduce<string | null>(
        (latest, current) => {
          if (!current) return latest;
          return !latest || new Date(current).getTime() > new Date(latest).getTime() ? current : latest;
        },
        null
      );

      next[citySlug] = {
        citySlug,
        regionSlug: citySlug.split("--")[0] || "unknown",
        totalVotes: rain.total + flood.total + electricity.total + water.total,
        lastVoteAt,
        floodLeading: flood.leading,
        rainLeading: rain.leading,
        electricityLeading: electricity.leading,
        waterLeading: water.leading,
      };
    });

    setSummaries(next);
    setLoading(false);
  }, [regionFilter]);

  useEffect(() => {
    void load();
    const interval = window.setInterval(() => void load(), 60_000);

    const scheduleReload = () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
      debounceRef.current = window.setTimeout(() => void load(), 1200);
    };

    const channel = supabase
      .channel(`live-overview-${regionFilter ?? "all"}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "votes" }, scheduleReload)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "votes" }, scheduleReload)
      .subscribe();

    return () => {
      window.clearInterval(interval);
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
      void supabase.removeChannel(channel);
    };
  }, [load, regionFilter]);

  const regionSummaries = useMemo(() => {
    const map: Record<string, RegionLiveSummary> = {};
    Object.values(summaries).forEach((s) => {
      const existing = map[s.regionSlug] ?? {
        regionSlug: s.regionSlug,
        activeCities: 0,
        totalVotes: 0,
        worstFlood: null,
        alertCount: 0,
      };
      existing.activeCities += 1;
      existing.totalVotes += s.totalVotes;

      if (s.floodLeading === "8ro9na") {
        existing.worstFlood = "danger";
      } else if (s.floodLeading === "rodbelek" && existing.worstFlood !== "danger") {
        existing.worstFlood = "caution";
      } else if (s.floodLeading === "cheya7_kayes" && !existing.worstFlood) {
        existing.worstFlood = "safe";
      }

      if (severityScore(s) >= 30) {
        existing.alertCount += 1;
      }
      map[s.regionSlug] = existing;
    });
    return map;
  }, [summaries]);

  const alerts = useMemo(() => {
    return Object.values(summaries)
      .filter((s) => severityScore(s) >= 30)
      .sort((a, b) => severityScore(b) - severityScore(a) || b.totalVotes - a.totalVotes)
      .slice(0, 12);
  }, [summaries]);

  return { summaries, regionSummaries, alerts, loading, reload: load };
}
