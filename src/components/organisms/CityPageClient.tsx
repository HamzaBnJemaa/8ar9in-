"use client";

import Link from "next/link";
import { useMemo } from "react";
import { getCityBySlug, searchCities } from "@/lib/cities";
import { CityDetailTemplate } from "@/components/templates/CityDetailTemplate";

function humanizeSlug(slug: string) {
  return slug.replace(/-/g, " ");
}

export default function CityPageClient({ slug }: { slug: string }) {
  const city = useMemo(() => getCityBySlug(slug), [slug]);

  if (city) return <CityDetailTemplate city={city} />;

  // try to suggest matches based on the last part of the slug
  const last = slug.split("--").pop() ?? slug;
  const q = humanizeSlug(last);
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
