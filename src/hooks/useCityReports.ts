"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { CityReport, ReportTag } from "@/types";

const REPORT_WINDOW_MS = 24 * 60 * 60 * 1000;
const CONFIRMED_KEY = "8ar9in:confirmed-reports";
const COOLDOWN_KEY = "8ar9in:last-report-at";
export const REPORT_COOLDOWN_MS = 30_000;

function readConfirmedIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CONFIRMED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function getReportCooldownRemainingMs(): number {
  if (typeof window === "undefined") return 0;
  try {
    const last = Number(window.localStorage.getItem(COOLDOWN_KEY) || "0");
    return Math.max(0, last + REPORT_COOLDOWN_MS - Date.now());
  } catch {
    return 0;
  }
}

async function compressImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read-failed"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("img-failed"));
      img.onload = () => {
        const maxDim = 1280;
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("canvas-failed"));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("blob-failed"))),
          "image/jpeg",
          0.78
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function useCityReports(citySlug: string) {
  const [reports, setReports] = useState<CityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"reportLoadError" | "reportPostError" | "photoUploadError" | null>(null);
  const [confirmedIds, setConfirmedIds] = useState<string[]>([]);

  useEffect(() => {
    setConfirmedIds(readConfirmedIds());
  }, []);

  const refetch = useCallback(async () => {
    const since = new Date(Date.now() - REPORT_WINDOW_MS).toISOString();
    const extended = await supabase
      .from("city_reports")
      .select("id, city_slug, message, created_at, tag, confirmations, photo_url")
      .eq("city_slug", citySlug)
      .gte("created_at", since)
      .order("created_at", { ascending: false });

    if (!extended.error) {
      setError(null);
      setReports((extended.data ?? []) as CityReport[]);
      setLoading(false);
      return;
    }

    // Fallback when extended schema columns have not been migrated yet.
    const basic = await supabase
      .from("city_reports")
      .select("id, city_slug, message, created_at")
      .eq("city_slug", citySlug)
      .gte("created_at", since)
      .order("created_at", { ascending: false });

    if (basic.error) {
      setError("reportLoadError");
    } else {
      setError(null);
      setReports((basic.data ?? []) as CityReport[]);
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
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "city_reports", filter: `city_slug=eq.${citySlug}` },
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
    async (
      message: string,
      options?: { tag?: ReportTag | null; photoFile?: File | null }
    ): Promise<{ ok: boolean; photoFailed?: boolean }> => {
      let photoUrl: string | null = null;
      let photoFailed = false;

      if (options?.photoFile) {
        try {
          const compressed = await compressImage(options.photoFile);
          const path = `${citySlug}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
          const { error: uploadError } = await supabase.storage
            .from("report-photos")
            .upload(path, compressed, { contentType: "image/jpeg", upsert: false });

          if (uploadError) {
            photoFailed = true;
          } else {
            const { data } = supabase.storage.from("report-photos").getPublicUrl(path);
            photoUrl = data.publicUrl;
          }
        } catch {
          photoFailed = true;
        }
      }

      const payload: Record<string, unknown> = {
        city_slug: citySlug,
        message,
      };
      if (options?.tag) payload.tag = options.tag;
      if (photoUrl) payload.photo_url = photoUrl;

      let insertResult = await supabase.from("city_reports").insert(payload);

      // Graceful fallback if the database table doesn't have tag/photo_url yet.
      if (insertResult.error && (options?.tag || photoUrl)) {
        insertResult = await supabase
          .from("city_reports")
          .insert({ city_slug: citySlug, message });
      }

      if (insertResult.error) {
        setError("reportPostError");
        return { ok: false, photoFailed };
      }

      try {
        window.localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors.
      }

      setError(photoFailed ? "photoUploadError" : null);
      await refetch();
      return { ok: true, photoFailed };
    },
    [citySlug, refetch]
  );

  const confirm = useCallback(async (reportId: string) => {
    const current = readConfirmedIds();
    if (current.includes(reportId)) return;

    const next = [...current, reportId];
    setConfirmedIds(next);
    try {
      window.localStorage.setItem(CONFIRMED_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }

    setReports((prev) =>
      prev.map((report) =>
        report.id === reportId
          ? { ...report, confirmations: (report.confirmations ?? 0) + 1 }
          : report
      )
    );

    const { data, error: rpcError } = await supabase.rpc("confirm_city_report", {
      report_id: reportId,
    });

    if (!rpcError && typeof data === "number" && data > 0) {
      setReports((prev) =>
        prev.map((report) =>
          report.id === reportId ? { ...report, confirmations: data } : report
        )
      );
    }
  }, []);

  return { reports, loading, error, refetch, submit, confirm, confirmedIds };
}
