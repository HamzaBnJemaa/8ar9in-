import type { Metadata } from "next";
import { ALL_CITIES, getCityBySlug, searchCities } from "@/lib/cities";
import { CityDetailTemplate } from "@/components/templates/CityDetailTemplate";
import { MissingCityPage } from "@/components/organisms/MissingCityPage";

export function generateStaticParams() {
  return ALL_CITIES.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const city = getCityBySlug(params.slug);
  if (!city) {
    return {
      title: "Ville introuvable",
      description: "Cette ville n'est pas encore sur 8ar9in.",
    };
  }

  const title = `${city.name} (${city.region}) — Pluie, inondations & coupures`;
  const description = `État en direct à ${city.name}, ${city.region} : inondations (kayasset), pluie, électricité (STEG) et eau (SONEDE) signalés par les habitants sur les dernières 24h.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/city/${city.slug}/`,
    },
    openGraph: {
      title: `${title} | 8ar9in?`,
      description,
      url: `/city/${city.slug}/`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `8ar9in — ${city.name}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | 8ar9in?`,
      description,
      images: ["/og-image.png"],
    },
  };
}

export default function CityPage({ params }: { params: { slug: string } }) {
  const slug = params.slug;
  const city = getCityBySlug(slug);

  if (city) return <CityDetailTemplate city={city} />;

  const last = slug.split("--").pop() ?? slug;
  const q = last.replace(/-/g, " ");
  const suggestions = searchCities(q).slice(0, 8);

  return <MissingCityPage suggestions={suggestions} />;
}
