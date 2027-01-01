// ── Domain enums (Tunisian dialect labels are the source of truth) ──────────

export type RainValue = "matsobech" | "tsob_chwya" | "kes7a";
// matsobech = not raining, tsob_chwya = light drizzle, kes7a = heavy downpour

export type FloodValue = "cheya7_kayes" | "rodbelek" | "8ro9na";
// cheya7_kayes = dry / fine, rodbelek = careful / rising, 8ro9na = we're drowning

export type ElectricityValue = "yekhdem" | "maye5demch";
// yekhdem = power is on, maye5demch = power is out

export type WaterValue = "yemchi" | "mayemchich";
// yemchi = tap water works, mayemchich = tap water is out

export type PollCategory = "rain" | "flood" | "electricity" | "water";

export interface CategoryOption<T extends string> {
  value: T;
  label: string;
  sublabel: string;
  tone: "safe" | "caution" | "danger" | "info";
}

export interface City {
  slug: string;
  name: string;
  region: string; // gouvernorat
  regionSlug: string;
  lat?: number;
  lng?: number;
}

export interface Region {
  slug: string;
  name: string;
  cities: City[];
}

export interface VoteCounts<T extends string> {
  total: number;
  counts: Record<T, number>;
  percentages: Record<T, number>;
  leading: T | null;
  hasRecentData: boolean; // any vote within the last 24h
  lastVoteAt: string | null;
}

export interface CityStats {
  citySlug: string;
  rain: VoteCounts<RainValue>;
  flood: VoteCounts<FloodValue>;
  electricity: VoteCounts<ElectricityValue>;
  water: VoteCounts<WaterValue>;
}

export interface VoteRow {
  id: string;
  city_slug: string;
  category: PollCategory;
  value: string;
  created_at: string;
}

export type ReportTag =
  | "road_blocked"
  | "flooding"
  | "accident"
  | "fallen_tree"
  | "outage"
  | "other";

export interface CityReport {
  id: string;
  city_slug: string;
  message: string;
  created_at: string;
  tag?: ReportTag | null;
  confirmations?: number;
  photo_url?: string | null;
}

export interface CityLiveSummary {
  citySlug: string;
  regionSlug: string;
  totalVotes: number;
  lastVoteAt: string | null;
  floodLeading: FloodValue | null;
  rainLeading: RainValue | null;
  electricityLeading: ElectricityValue | null;
  waterLeading: WaterValue | null;
}
