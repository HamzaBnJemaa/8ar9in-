import { City } from "@/types";
import { Locale } from "@/lib/i18n";
import { localizePlaceName } from "@/lib/placeNames";

const TOKEN_ALIASES: Record<string, string> = {
  sokra: "soukra",
  ennacer: "nasr",
  nacer: "nasr",
  menzah: "menzeh",
  manouba: "mannouba",
  kef: "kef",
  beja: "beja",
  djerba: "djerba",
  jerba: "djerba",
  mahres: "mahres",
  hammamet: "hammamet",
  al: "el",
};

export function normalizeSearchText(input: string): string {
  const cleaned = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’\-–_/.,()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "";

  return cleaned
    .split(" ")
    .filter((token) => !["le", "la", "les", "du", "de", "d", "l"].includes(token))
    .map((token) => TOKEN_ALIASES[token] ?? token)
    .join(" ");
}

export function matchesCityQuery(city: City, rawQuery: string, locale: Locale): boolean {
  const trimmed = rawQuery.trim();
  if (!trimmed) return true;

  const qRaw = trimmed.toLowerCase();
  const qNorm = normalizeSearchText(trimmed);

  const cityAr = localizePlaceName(city.name, "ar");
  const regionAr = localizePlaceName(city.region, "ar");
  const cityLocal = localizePlaceName(city.name, locale);
  const regionLocal = localizePlaceName(city.region, locale);

  if (
    city.name.toLowerCase().includes(qRaw) ||
    city.region.toLowerCase().includes(qRaw) ||
    cityAr.includes(trimmed) ||
    regionAr.includes(trimmed) ||
    cityLocal.includes(trimmed) ||
    regionLocal.includes(trimmed)
  ) {
    return true;
  }

  if (!qNorm) return false;
  const haystacks = [
    normalizeSearchText(city.name),
    normalizeSearchText(city.region),
    normalizeSearchText(`${city.name} ${city.region}`),
  ];

  return haystacks.some((h) => h.includes(qNorm));
}
