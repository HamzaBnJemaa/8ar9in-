import type { MetadataRoute } from "next";
import { ALL_CITIES, REGIONS } from "@/lib/cities";

export const dynamic = "force-static";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ar9in-3556e.web.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const regionEntries: MetadataRoute.Sitemap = REGIONS.map((region) => ({
    url: `${SITE_URL}/region/${region.slug}/`,
    lastModified: now,
    changeFrequency: "hourly",
    priority: 0.8,
  }));

  const cityEntries: MetadataRoute.Sitemap = ALL_CITIES.map((city) => ({
    url: `${SITE_URL}/city/${city.slug}/`,
    lastModified: now,
    changeFrequency: "hourly",
    priority: 0.7,
  }));

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1,
    },
    ...regionEntries,
    ...cityEntries,
  ];
}
