import {
  CategoryOption,
  ElectricityValue,
  FloodValue,
  RainValue,
  WaterValue,
} from "@/types";

export const RAIN_OPTIONS: CategoryOption<RainValue>[] = [
  {
    value: "matsobech",
    label: "Matsobech",
    sublabel: "Il ne pleut pas",
    tone: "safe",
  },
  {
    value: "tsob_chwya",
    label: "Tsob chwya",
    sublabel: "Bruine, rien de grave",
    tone: "info",
  },
  {
    value: "kes7a",
    label: "Kes7a",
    sublabel: "Il pleut fort",
    tone: "danger",
  },
];

export const FLOOD_OPTIONS: CategoryOption<FloodValue>[] = [
  {
    value: "cheya7_kayes",
    label: "Cheya7 kayes",
    sublabel: "Les rues sont normales",
    tone: "safe",
  },
  {
    value: "rodbelek",
    label: "Rodbelek",
    sublabel: "L'eau monte, attention",
    tone: "caution",
  },
  {
    value: "8ro9na",
    label: "8ro9na",
    sublabel: "Complètement inondé",
    tone: "danger",
  },
];

export const ELECTRICITY_OPTIONS: CategoryOption<ElectricityValue>[] = [
  {
    value: "yekhdem",
    label: "Ye5dem",
    sublabel: "Le courant est là",
    tone: "safe",
  },
  {
    value: "maye5demch",
    label: "Maye5demch",
    sublabel: "Coupure de courant",
    tone: "danger",
  },
];

export const WATER_OPTIONS: CategoryOption<WaterValue>[] = [
  {
    value: "yemchi",
    label: "Yemchi",
    sublabel: "L'eau du robinet marche",
    tone: "safe",
  },
  {
    value: "mayemchich",
    label: "Mayemchich",
    sublabel: "Coupure d'eau",
    tone: "danger",
  },
];

export const CATEGORY_META = {
  rain: { title: "Mtar", subtitle: "Est-ce qu'il pleut en ce moment ?", options: RAIN_OPTIONS },
  flood: { title: "Kifech kayasset?", subtitle: "État des rues", options: FLOOD_OPTIONS },
  electricity: { title: "Dhaw — électricité", subtitle: "Le courant est-il toujours là ?", options: ELECTRICITY_OPTIONS },
  water: { title: "Me sabela", subtitle: "L'eau du robinet fonctionne-t-elle ?", options: WATER_OPTIONS },
} as const;

export function toneToClasses(tone: CategoryOption<string>["tone"]) {
  switch (tone) {
    case "safe":
      return {
        text: "text-safe",
        bg: "bg-safe/15",
        border: "border-safe/40",
        fill: "bg-safe",
        ring: "ring-safe/40",
      };
    case "caution":
      return {
        text: "text-caution",
        bg: "bg-caution/15",
        border: "border-caution/40",
        fill: "bg-caution",
        ring: "ring-caution/40",
      };
    case "danger":
      return {
        text: "text-danger",
        bg: "bg-danger/15",
        border: "border-danger/40",
        fill: "bg-danger",
        ring: "ring-danger/40",
      };
    default:
      return {
        text: "text-electric",
        bg: "bg-electric/15",
        border: "border-electric/40",
        fill: "bg-electric",
        ring: "ring-electric/40",
      };
  }
}
