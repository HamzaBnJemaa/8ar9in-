import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { REGIONS } from "@/lib/cities";
import { RegionTemplate } from "@/components/templates/RegionTemplate";

export function generateStaticParams() {
  return REGIONS.map((r) => ({ slug: r.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const region = REGIONS.find((r) => r.slug === params.slug);
  if (!region) {
    return { title: "Gouvernorat introuvable" };
  }

  const title = `${region.name} — ${region.cities.length} zones suivies en direct`;
  const description = `Suivez en temps réel les inondations, la pluie, l'électricité et l'eau dans les ${region.cities.length} villes et quartiers du gouvernorat de ${region.name}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/region/${region.slug}/`,
    },
    openGraph: {
      title: `${title} | 8ar9in?`,
      description,
      url: `/region/${region.slug}/`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `8ar9in — ${region.name}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | 8ar9in?`,
      description,
      images: ["/og-image.png"],
    },
  };
}

export default function RegionPage({ params }: { params: { slug: string } }) {
  const region = REGIONS.find((r) => r.slug === params.slug);
  if (!region) return notFound();
  return <RegionTemplate region={region} />;
}
