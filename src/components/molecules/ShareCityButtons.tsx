"use client";

import { useState } from "react";
import { City, CityStats } from "@/types";
import { CATEGORY_META } from "@/lib/categories";
import { optionCopy, useLanguage } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";
import { CheckIcon, DownloadIcon, ShareIcon } from "@/components/atoms/Icons";

function buildSummary(city: City, stats: CityStats | null, locale: "fr" | "ar", header: string, noData: string) {
  const cityName = localizePlaceName(city.name, locale);
  const regionName = localizePlaceName(city.region, locale);
  const url = typeof window !== "undefined" ? window.location.href : "";

  const pick = (category: "flood" | "rain" | "electricity" | "water") => {
    const bucket = stats?.[category];
    if (!bucket?.hasRecentData || !bucket.leading) return noData;
    const opt = CATEGORY_META[category].options.find((o) => o.value === bucket.leading);
    return opt ? optionCopy(opt.value, opt.label, opt.sublabel, locale).label : noData;
  };

  const lines = [
    `${header} — ${cityName} (${regionName})`,
    `• ${locale === "ar" ? "الفيضانات" : "Kayasset"}: ${pick("flood")}`,
    `• ${locale === "ar" ? "الأمطار" : "Mtar"}: ${pick("rain")}`,
    `• ${locale === "ar" ? "الكهرباء" : "Dhaw"}: ${pick("electricity")}`,
    `• ${locale === "ar" ? "الماء" : "Sabela"}: ${pick("water")}`,
  ];
  if (url) lines.push(url);
  return lines.join("\n");
}

export function ShareCityButtons({ city, stats }: { city: City; stats: CityStats | null }) {
  const { locale, t } = useLanguage();
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const text = buildSummary(city, stats, locale, t("shareHeader"), t("noFloodData"));
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: `8ar9in — ${city.name}`, text });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard.
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failure.
    }
  }

  function handleDownloadCard() {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 560;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 560);
    grad.addColorStop(0, "#0b1c33");
    grad.addColorStop(1, "#071120");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 560);

    ctx.strokeStyle = "rgba(151,214,236,0.22)";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 1024, 504);

    ctx.fillStyle = "#97d6ec";
    ctx.font = "700 26px system-ui, -apple-system, sans-serif";
    ctx.fillText("8ar9in · " + localizePlaceName(city.region, locale), 68, 92);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 58px system-ui, -apple-system, sans-serif";
    ctx.fillText(localizePlaceName(city.name, locale), 68, 166);

    const tiles: { label: string; value: string; color: string }[] = (
      ["flood", "rain", "electricity", "water"] as const
    ).map((category) => {
      const bucket = stats?.[category];
      const opt = bucket?.hasRecentData
        ? CATEGORY_META[category].options.find((o) => o.value === bucket.leading)
        : undefined;
      const value = opt ? optionCopy(opt.value, opt.label, opt.sublabel, locale).label : t("noFloodData");
      const color =
        opt?.tone === "danger"
          ? "#fb7185"
          : opt?.tone === "caution"
            ? "#fbbf24"
            : opt?.tone === "safe"
              ? "#34d399"
              : "#97d6ec";
      const label =
        category === "flood"
          ? t("floodStatus")
          : category === "rain"
            ? t("rainStatus")
            : category === "electricity"
              ? t("powerStatus")
              : t("waterStatus");
      return { label, value, color };
    });

    tiles.forEach((tile, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = 68 + col * 484;
      const y = 216 + row * 124;

      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fillRect(x, y, 456, 102);
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 456, 102);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 18px system-ui, -apple-system, sans-serif";
      ctx.fillText(tile.label.toUpperCase(), x + 26, y + 38);

      ctx.fillStyle = tile.color;
      ctx.font = "800 32px system-ui, -apple-system, sans-serif";
      ctx.fillText(tile.value, x + 26, y + 78);
    });

    ctx.fillStyle = "#64748b";
    ctx.font = "500 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(new Date().toLocaleString(locale === "ar" ? "ar-TN-u-nu-latn" : "fr-FR"), 68, 498);

    const link = document.createElement("a");
    link.download = `8ar9in-${city.slug}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-electric/30 bg-electric/10 px-3 py-1.5 font-body text-[11px] font-semibold text-electric-soft transition hover:border-electric/55 hover:bg-electric/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
      >
        {copied ? <CheckIcon className="h-3.5 w-3.5 text-safe" /> : <ShareIcon className="h-3.5 w-3.5" />}
        <span>{copied ? t("shareCopied") : t("shareStatus")}</span>
      </button>
      <button
        type="button"
        onClick={handleDownloadCard}
        aria-label={t("downloadCard")}
        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-body text-[11px] font-medium text-storm-mist transition hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric"
      >
        <DownloadIcon className="h-3.5 w-3.5" />
        <span className="hidden min-[420px]:inline">{t("downloadCard")}</span>
      </button>
    </div>
  );
}
