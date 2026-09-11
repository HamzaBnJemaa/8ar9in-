import { ALL_CITIES, getCityBySlug, searchCities } from "@/lib/cities";
import { CityDetailTemplate } from "@/components/templates/CityDetailTemplate";
import Link from "next/link";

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

  return (
    <div className="grid min-h-screen place-items-center bg-storm-gradient px-6 text-center">
      <div>
        <div className="mb-6 flex justify-center">
          <h2 className="font-display text-3xl font-black text-white">Ville introuvable</h2>
        </div>
        <p className="mb-6 font-body text-sm text-storm-mist">Nous n'avons pas trouvé cette ville. Suggestions :</p>
        <div className="mb-6 grid gap-2">
          {suggestions.map((s) => (
            <Link
              key={s.slug}
              href={`/city/${s.slug}`}
              className="inline-block rounded-xl bg-electric/90 px-4 py-2 font-body text-sm font-semibold text-white"
            >
              {s.name} — {s.region}
            </Link>
          ))}
        </div>
        <Link
          href="/"
          className="inline-block rounded-xl bg-storm-fog px-5 py-2.5 font-body text-sm font-semibold text-storm-deep"
        >
          Retour au tableau de bord
        </Link>
      </div>
    </div>
  );
}
