import { notFound } from "next/navigation";
import { REGIONS } from "@/lib/cities";
import { RegionTemplate } from "@/components/templates/RegionTemplate";

export function generateStaticParams() {
  return REGIONS.map((r) => ({ slug: r.slug }));
}

export default function RegionPage({ params }: { params: { slug: string } }) {
  const region = REGIONS.find((r) => r.slug === params.slug);
  if (!region) return notFound();
  return <RegionTemplate region={region} />;
}
