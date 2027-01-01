import { ALL_CITIES, REGIONS } from "@/lib/cities";
import { City, Region } from "@/types";

export interface GeoPoint {
  lat: number;
  lng: number;
}

// Approximate center coordinates for all 24 Tunisian governorates.
export const REGION_COORDS: Record<string, GeoPoint> = {
  tunis: { lat: 36.8065, lng: 10.1815 },
  ariana: { lat: 36.8625, lng: 10.1956 },
  "ben-arous": { lat: 36.7531, lng: 10.2189 },
  manouba: { lat: 36.8101, lng: 10.0972 },
  nabeul: { lat: 36.4561, lng: 10.7376 },
  zaghouan: { lat: 36.4029, lng: 10.1429 },
  bizerte: { lat: 37.2744, lng: 9.8739 },
  beja: { lat: 36.7256, lng: 9.1817 },
  jendouba: { lat: 36.5011, lng: 8.7802 },
  kef: { lat: 36.1742, lng: 8.7049 },
  siliana: { lat: 36.0849, lng: 9.3708 },
  sousse: { lat: 35.8256, lng: 10.6369 },
  monastir: { lat: 35.7643, lng: 10.8113 },
  mahdia: { lat: 35.5047, lng: 11.0622 },
  sfax: { lat: 34.7406, lng: 10.7603 },
  kairouan: { lat: 35.6781, lng: 10.0963 },
  kasserine: { lat: 35.1676, lng: 8.8365 },
  "sidi-bouzid": { lat: 35.0382, lng: 9.4849 },
  gabes: { lat: 33.8815, lng: 10.0982 },
  medenine: { lat: 33.3549, lng: 10.5055 },
  tataouine: { lat: 32.9297, lng: 10.4518 },
  gafsa: { lat: 34.425, lng: 8.7842 },
  tozeur: { lat: 33.9197, lng: 8.1335 },
  kebili: { lat: 33.7044, lng: 8.969 },
};

// Refined coordinates for popular hubs / neighborhoods for closer geolocation matching.
export const CITY_COORDS: Record<string, GeoPoint> = {
  "tunis--tunis-ville": { lat: 36.8008, lng: 10.18 },
  "tunis--la-marsa": { lat: 36.8782, lng: 10.3247 },
  "tunis--carthage": { lat: 36.8529, lng: 10.3233 },
  "tunis--byrsa": { lat: 36.8522, lng: 10.3244 },
  "tunis--sidi-bou-said": { lat: 36.8687, lng: 10.3414 },
  "tunis--la-goulette": { lat: 36.8181, lng: 10.305 },
  "tunis--le-bardo": { lat: 36.8092, lng: 10.1406 },
  "tunis--el-kram": { lat: 36.8358, lng: 10.3175 },
  "tunis--gammarth": { lat: 36.9125, lng: 10.2896 },
  "tunis--les-berges-du-lac": { lat: 36.8364, lng: 10.2333 },
  "tunis--el-aouina": { lat: 36.853, lng: 10.258 },
  "tunis--centre-urbain-nord": { lat: 36.8475, lng: 10.197 },
  "tunis--charguia-1": { lat: 36.841, lng: 10.205 },
  "tunis--charguia-2": { lat: 36.855, lng: 10.209 },
  "tunis--amilcar": { lat: 36.8633, lng: 10.335 },
  "tunis--sidi-daoud": { lat: 36.8669, lng: 10.3036 },
  "ariana--soukra": { lat: 36.8736, lng: 10.2397 },
  "ariana--ennasr-2": { lat: 36.862, lng: 10.163 },
  "ariana--raoued": { lat: 36.9486, lng: 10.186 },
  "ben-arous--ez-zahra": { lat: 36.7439, lng: 10.3083 },
  "ben-arous--rades": { lat: 36.7681, lng: 10.2753 },
  "ben-arous--hammam-lif": { lat: 36.7286, lng: 10.3414 },
  "ben-arous--megrine": { lat: 36.7697, lng: 10.2336 },
  "ben-arous--el-mourouj-1": { lat: 36.7375, lng: 10.205 },
  "nabeul--hammamet": { lat: 36.4, lng: 10.6167 },
  "nabeul--kelibia": { lat: 36.8476, lng: 11.0939 },
  "sousse--hammam-sousse": { lat: 35.8609, lng: 10.6031 },
  "sousse--port-el-kantaoui": { lat: 35.8924, lng: 10.5933 },
  "sousse--msaken": { lat: 35.7292, lng: 10.5808 },
  "sfax--sakiet-ezzit": { lat: 34.7988, lng: 10.7611 },
  "sfax--sakiet-eddaier": { lat: 34.7777, lng: 10.8022 },
  "sfax--gremda": { lat: 34.7575, lng: 10.703 },
  "sfax--mahres": { lat: 34.528, lng: 10.491 },
  "sfax--kerkennah-houmet-souk": { lat: 34.677, lng: 11.105 },
  "sfax--sidi-mansour": { lat: 34.779, lng: 10.848 },
  "sfax--bab-jebli": { lat: 34.7375, lng: 10.7605 },
  "medenine--djerba-houmet-souk": { lat: 33.8758, lng: 10.8575 },
  "medenine--djerba-midoun": { lat: 33.8081, lng: 10.9923 },
  "medenine--zarzis": { lat: 33.504, lng: 11.1122 },
  "bizerte--menzel-bourguiba": { lat: 37.1537, lng: 9.7859 },
  "jendouba--tabarka": { lat: 36.9544, lng: 8.758 },
  "kebili--douz": { lat: 33.4663, lng: 9.0203 },
  "tozeur--nefta": { lat: 33.8731, lng: 7.8777 },
};

export function getCityCoords(city: City): GeoPoint {
  return (
    CITY_COORDS[city.slug] ??
    REGION_COORDS[city.regionSlug] ?? { lat: 36.8065, lng: 10.1815 }
  );
}

export function getRegionCoords(regionSlug: string): GeoPoint {
  return REGION_COORDS[regionSlug] ?? { lat: 36.8065, lng: 10.1815 };
}

function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const x =
    s1 * s1 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      s2 * s2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function findNearestRegion(lat: number, lng: number): { region: Region; distanceKm: number } {
  const target = { lat, lng };
  let best = REGIONS[0];
  let bestDist = Infinity;

  for (const region of REGIONS) {
    const dist = haversineKm(target, getRegionCoords(region.slug));
    if (dist < bestDist) {
      bestDist = dist;
      best = region;
    }
  }
  return { region: best, distanceKm: bestDist };
}

export function findNearestCity(lat: number, lng: number): { city: City; distanceKm: number } {
  const target = { lat, lng };
  let best = ALL_CITIES[0];
  let bestDist = Infinity;

  for (const city of ALL_CITIES) {
    const coords = CITY_COORDS[city.slug] ?? REGION_COORDS[city.regionSlug];
    if (!coords) continue;
    const dist = haversineKm(target, coords);
    if (dist < bestDist) {
      bestDist = dist;
      best = city;
    }
  }
  return { city: best, distanceKm: bestDist };
}
