import { notFound } from "next/navigation";
import { getCityBySlug, ALL_CITIES } from "@/lib/cities";
import { CityDetailTemplate } from "@/components/templates/CityDetailTemplate";

export function generateStaticParams() {
  return ALL_CITIES.map((c) => ({ slug: c.slug }));
}

export default function CityPage({ params }: { params: { slug: string } }) {
  const city = getCityBySlug(params.slug);
  if (!city) return notFound();
  return <CityDetailTemplate city={city} />;
}
