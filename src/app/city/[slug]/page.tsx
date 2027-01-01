import { ALL_CITIES, getCityBySlug, searchCities } from "@/lib/cities";
import { CityDetailTemplate } from "@/components/templates/CityDetailTemplate";
import { MissingCityPage } from "@/components/organisms/MissingCityPage";

export function generateStaticParams() {
  return ALL_CITIES.map((c) => ({ slug: c.slug }));
}

export default function CityPage({ params }: { params: { slug: string } }) {
  const slug = params.slug;
  const city = getCityBySlug(slug);

  if (city) return <CityDetailTemplate city={city} />;

  // server-side suggestions for missing slugs so the page is useful
  const last = slug.split("--").pop() ?? slug;
  const q = last.replace(/-/g, " ");
  const suggestions = searchCities(q).slice(0, 8);

  return <MissingCityPage suggestions={suggestions} />;
}
