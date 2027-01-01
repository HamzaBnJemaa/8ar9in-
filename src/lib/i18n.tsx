"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { PollCategory } from "@/types";

export type Locale = "fr" | "ar";
export type TranslationKey = keyof typeof fr;

const fr = {
  languageLabel: "Langue",
  french: "Français",
  arabic: "العربية",
  heroEyebrow: "La météo et les services, par les habitants",
  heroTitleLead: "Chnia a7wel",
  heroTitleAccent: "kayasset",
  heroTitleTail: "andkom ?",
  heroDescription: "Signalé par les gens sur place — sans connexion, juste votre gouvernorat et votre ville.",
  searchPlaceholder: "Rechercher une ville ou un gouvernorat…",
  searchHeading: "Recherche",
  resultOne: "résultat",
  resultMany: "résultats",
  citiesToday: "villes signalées aujourd’hui",
  trackedPlaces: "villes et quartiers suivis",
  results: "résultat(s)",
  clear: "Effacer",
  exploreTunisia: "Explorez la Tunisie",
  chooseGovernorate: "Choisissez votre gouvernorat",
  governorateCount: "{count} gouvernorats",
  zones: "zones",
  reportedIn24h: "signalée(s) · 24h",
  reportedOne: "signalée · 24h",
  reportedMany: "signalées · 24h",
  allGovernorates: "Tous les gouvernorats",
  followedCities: "{count} villes suivies",
  allCities: "Toutes les villes",
  noFloodReport: "Aucun signalement",
  declarationInstructions: "Appuyez sur ce qui correspond à ce que vous voyez en ce moment. Un signalement compte pendant 24h, puis expire — vous pouvez le modifier après 1h si la situation change.",
  communityInfo: "Infos de la communauté",
  inCity: "À {city}",
  infoOne: "info",
  infoMany: "infos",
  reportHelper: "Une info utile pour les voisins ? Partagez-la ici, sans compte.",
  reportInputLabel: "Votre signalement pour {city}",
  reportPlaceholder: "Ex. La route près du marché est inondée…",
  characters: "caractères",
  shareInfo: "Partager l’info",
  publishing: "Publication…",
  reportPosted: "Info publiée, merci !",
  latestInfo: "Dernières infos",
  recentFirst: "Les plus récentes d’abord",
  loadingReports: "Chargement des infos…",
  emptyReports: "Pas encore d’info — soyez le premier à partager.",
  published: "Publié {time} · visible 24h",
  reportLoadError: "Impossible de charger les signalements pour le moment.",
  reportPostError: "Votre signalement n’a pas pu être publié. Réessayez.",
  voteOne: "{count} signalement · 24h",
  voteMany: "{count} signalements · 24h",
  updated: "Mis à jour {time}",
  waitingReport: "En attente d’un premier signalement",
  noData: "Pas de donnée",
  noFloodData: "Sans donnée",
  noVotes24h: "aucun signalement depuis 24h",
  voteError: "Échec de l'envoi. Réessayez.",
  cooldownError: "Vous pourrez modifier ce signalement dans {minutes} min.",
  editableIn: "modifiable dans {minutes} min",
  editableNow: "modifiable maintenant",
  floodTitle: "Kifech kayasset?",
  floodSubtitle: "État des rues",
  rainTitle: "Mtar",
  rainSubtitle: "Est-ce qu'il pleut en ce moment ?",
  powerTitle: "Dhaw — électricité",
  powerSubtitle: "Le courant est-il toujours là ?",
  waterTitle: "Me sabela",
  waterSubtitle: "L'eau du robinet fonctionne-t-elle ?",
  floodStatus: "Kayasset",
  rainStatus: "Mtar",
  powerStatus: "Dhaw",
  waterStatus: "Sabela",
  matsobech: "Matsobech",
  matsobechDescription: "Il ne pleut pas",
  tsobChwya: "Tsob chwya",
  tsobChwyaDescription: "Bruine, rien de grave",
  kes7a: "Kes7a",
  kes7aDescription: "Il pleut fort",
  cheya7Kayes: "Cheya7 kayes",
  cheya7KayesDescription: "Les rues sont normales",
  rodbelek: "Rodbelek",
  rodbelekDescription: "L'eau monte, attention",
  "8ro9na": "8ro9na",
  "8ro9naDescription": "Complètement inondé",
  yekhdem: "Ye5dem",
  yekhdemDescription: "Le courant est là",
  maye5demch: "Maye5demch",
  maye5demchDescription: "Coupure de courant",
  yemchi: "Yemchi",
  yemchiDescription: "L'eau du robinet marche",
  mayemchich: "Mayemchich",
  mayemchichDescription: "Coupure d'eau",
  footerCollaboration: "En collaboration avec",
  footerPowered: "Propulsé par l’équipe",
  jciName: "JCI Ezzahra",
  loading: "Chargement…",
  unstableConnection: "Connexion instable…",
  notFoundTitle: "Ville introuvable",
  notFoundDescription: "Elle n'est pas encore sur la carte.",
  notFoundSuggestion: "Nous n'avons pas trouvé cette ville. Suggestions :",
  backToDashboard: "Retour au tableau de bord",
  liveAlertsTitle: "Alertes en cours",
  liveAlertsEmpty: "Aucune alerte critique signalée dans les dernières 24h.",
  liveAlertsCount: "{count} zone(s) en alerte",
  pinnedTitle: "Mes villes épinglées",
  pinCity: "Épingler",
  unpinCity: "Retirer",
  nearestMe: "Près de moi",
  locating: "Localisation…",
  geoError: "Position indisponible.",
  geoFound: "Zone la plus proche : {city}",
  mapTitle: "Carte interactive",
  mapHint: "Touchez un gouvernorat pour voir ses quartiers.",
  mapLegendSafe: "Normal",
  mapLegendCaution: "Vigilance",
  mapLegendDanger: "Inondé",
  mapLegendNone: "Sans donnée",
  filterAll: "Tous",
  filterWithData: "Avec données",
  filterFlooded: "Inondé / Vigilance",
  filterPowerOut: "Coupure courant",
  filterWaterOut: "Coupure eau",
  sortLabel: "Trier",
  sortDefault: "Par défaut",
  sortReports: "Plus signalés",
  sortRecent: "Plus récents",
  sortSeverity: "Urgence",
  noFilterMatches: "Aucune ville ne correspond à ce filtre.",
  emergencyTitle: "Numéros d'urgence",
  emergencyCivil: "Protection civile",
  emergencyPolice: "Police",
  emergencySamu: "SAMU",
  emergencySteg: "STEG (électricité)",
  emergencySonede: "SONEDE (eau)",
  shareStatus: "Partager",
  shareCopied: "Résumé copié !",
  downloadCard: "Image",
  shareHeader: "État en direct sur 8ar9in",
  confidenceLow: "Faible (1–2)",
  confidenceMedium: "Moyen (3–9)",
  confidenceHigh: "Fiable (10+)",
  timelineTitle: "Évolution sur 24h",
  timelineSubtitle: "Volume de signalements par heure",
  timelineEmpty: "Pas encore assez de signalements pour tracer la courbe.",
  timelineFlood: "Inondation",
  timelineRain: "Pluie",
  weatherTitle: "Météo live",
  weatherRain: "Pluie",
  weatherWind: "Vent",
  weatherSource: "Open-Meteo",
  tagRoadBlocked: "Route barrée",
  tagFlooding: "Inondation",
  tagAccident: "Accident",
  tagFallenTree: "Arbre tombé",
  tagOutage: "Coupure",
  tagOther: "Autre",
  optionalTag: "Catégorie (optionnel)",
  reportCooldown: "Patientez {seconds}s avant de publier à nouveau.",
  confirmReport: "Confirmé",
  confirmedReport: "Confirmé !",
  mapOpenRegion: "Voir les zones",
  mapActiveZones: "Actives · 24h",
  mapAlertsLabel: "Alertes",
  mapNoActiveYet: "Aucun quartier signalé dans les dernières 24h.",
  mapTopZones: "Zones les plus actives",
  searchGovernoratePlaceholder: "Filtrer les gouvernorats…",
  noOptionMatch: "Aucun résultat",
  requestCityCta: "Quartier manquant ?",
  requestCityTitle: "Proposer une ville ou un quartier",
  requestCitySubtitle: "Dites-nous quel nom ajouter à 8ar9in.",
  requestRegionLabel: "Gouvernorat",
  requestCityLabel: "Nom de la ville ou du quartier",
  requestCityPlaceholder: "Ex. Cité Ennasr 3",
  requestSubmit: "Envoyer la suggestion",
  requestSuccess: "Merci ! Votre suggestion a été enregistrée.",
  requestError: "Impossible d'envoyer pour le moment. Réessayez.",
  requestMailFallback: "Ou envoyez directement à {email}",
  close: "Fermer",
  noSearchResults: "Aucun résultat pour « {query} ».",
} as const;

const ar: Record<TranslationKey, string> = {
  languageLabel: "اللغة",
  french: "Français",
  arabic: "العربية",
  heroEyebrow: "الطقس والخدمات من السكان",
  heroTitleLead: "شنية أحوال",
  heroTitleAccent: "الكياسات",
  heroTitleTail: "عندكم ؟",
  heroDescription: "بلاغات مباشرة من السكان — اختر ولايتك أو مدينتك.",
  searchPlaceholder: "لوج على مدينة ولا ولاية..",
  searchHeading: "البحث",
  resultOne: "نتيجة",
  resultMany: "نتائج",
  citiesToday: "مدينة لديها بلاغات اليوم",
  trackedPlaces: "مدينة وحيًّا ضمن المتابعة",
  results: "نتيجة",
  clear: "مسح",
  exploreTunisia: "اكتشف تونس",
  chooseGovernorate: "اختر الولاية",
  governorateCount: "{count} ولاية",
  zones: "منطقة",
  reportedIn24h: "بلاغ · آخر 24 ساعة",
  reportedOne: "بلاغ · آخر 24 ساعة",
  reportedMany: "بلاغات · آخر 24 ساعة",
  allGovernorates: "كل الولايات",
  followedCities: "{count} مدينة ضمن المتابعة",
  allCities: "كل المدن",
  noFloodReport: "لا توجد بلاغات",
  declarationInstructions: "اختر الحالة التي تراها الآن. يبقى البلاغ ظاهرًا لمدة 24 ساعة ثم ينتهي. يمكنك تحديثه بعد ساعة إذا تغيرت الحالة.",
  communityInfo: "معلومات من المجتمع",
  inCity: "في {city}",
  infoOne: "معلومة",
  infoMany: "معلومات",
  reportHelper: "هل لديك معلومة مفيدة للجيران؟ شاركها هنا دون حساب.",
  reportInputLabel: "بلاغك عن {city}",
  reportPlaceholder: "مثال: الطريق قرب السوق مغمور بالمياه…",
  characters: "حرفًا",
  shareInfo: "شارك المعلومة",
  publishing: "جارٍ النشر…",
  reportPosted: "تم نشر المعلومة، شكرًا لك!",
  latestInfo: "آخر المعلومات",
  recentFirst: "الأحدث أولًا",
  loadingReports: "جارٍ تحميل المعلومات…",
  emptyReports: "لا توجد معلومات بعد — كن أول من يشارك.",
  published: "نُشر {time} · ظاهر لمدة 24 ساعة",
  reportLoadError: "تعذر تحميل البلاغات الآن.",
  reportPostError: "تعذر نشر بلاغك. حاول مرة أخرى.",
  voteOne: "{count} بلاغ · آخر 24 ساعة",
  voteMany: "{count} بلاغات · آخر 24 ساعة",
  updated: "آخر تحديث {time}",
  waitingReport: "بانتظار أول بلاغ",
  noData: "لا توجد بيانات",
  noFloodData: "لا توجد بيانات",
  noVotes24h: "لا توجد بلاغات خلال 24 ساعة",
  voteError: "تعذر الإرسال. حاول مرة أخرى.",
  cooldownError: "يمكنك تعديل هذا البلاغ بعد {minutes} دقيقة.",
  editableIn: "يمكن التعديل بعد {minutes} دقيقة",
  editableNow: "يمكن التعديل الآن",
  floodTitle: "حالة الفيضانات",
  floodSubtitle: "حالة الطرق",
  rainTitle: "الأمطار",
  rainSubtitle: "هل تمطر الآن؟",
  powerTitle: "الكهرباء",
  powerSubtitle: "هل التيار الكهربائي متوفر؟",
  waterTitle: "ماء الحنفية",
  waterSubtitle: "هل مياه الحنفية متوفرة؟",
  floodStatus: "الفيضانات",
  rainStatus: "الأمطار",
  powerStatus: "الكهرباء",
  waterStatus: "الماء",
  matsobech: "ما تصبّش",
  matsobechDescription: "لا تمطر",
  tsobChwya: "تصب شوية",
  tsobChwyaDescription: "رذاذ خفيف",
  kes7a: "مطر قوية",
  kes7aDescription: "الأمطار غزيرة",
  cheya7Kayes: "الشوارع عادية",
  cheya7KayesDescription: "الطرق سالكة",
  rodbelek: "رد بالك",
  rodbelekDescription: "المياه ترتفع، انتبه",
  "8ro9na": "غرقنا",
  "8ro9naDescription": "غمرتها المياه",
  yekhdem: "يخدم",
  yekhdemDescription: "الكهرباء متوفرة",
  maye5demch: "ما يخدمش",
  maye5demchDescription: "انقطاع الكهرباء",
  yemchi: "يمشي",
  yemchiDescription: "مياه الحنفية متوفرة",
  mayemchich: "ما يمشيش",
  mayemchichDescription: "انقطاع المياه",
  footerCollaboration: "بالتعاون مع",
  footerPowered: "بدعم من فريق",
  jciName: "جاي سي آي الزهراء",
  loading: "جارٍ التحميل…",
  unstableConnection: "الاتصال غير مستقر…",
  notFoundTitle: "المدينة غير موجودة",
  notFoundDescription: "لم تُضف هذه المدينة إلى الخريطة بعد.",
  notFoundSuggestion: "لم نعثر على هذه المدينة. اقتراحات:",
  backToDashboard: "العودة إلى الصفحة الرئيسية",
  liveAlertsTitle: "تنبيهات جارية",
  liveAlertsEmpty: "لا توجد تنبيهات حرجة خلال آخر 24 ساعة.",
  liveAlertsCount: "{count} منطقة في حالة تنبيه",
  pinnedTitle: "مدني المثبتة",
  pinCity: "تثبيت",
  unpinCity: "إزالة",
  nearestMe: "الأقرب إليّ",
  locating: "جارٍ تحديد الموقع…",
  geoError: "تعذر تحديد الموقع.",
  geoFound: "أقرب منطقة: {city}",
  mapTitle: "خريطة تفاعلية",
  mapHint: "اضغط على ولاية لعرض مدنها وأحيائها.",
  mapLegendSafe: "عادي",
  mapLegendCaution: "حذر",
  mapLegendDanger: "مغمور",
  mapLegendNone: "بدون بيانات",
  filterAll: "الكل",
  filterWithData: "لديها بيانات",
  filterFlooded: "فيضان / حذر",
  filterPowerOut: "انقطاع كهرباء",
  filterWaterOut: "انقطاع ماء",
  sortLabel: "ترتيب",
  sortDefault: "الافتراضي",
  sortReports: "الأكثر بلاغات",
  sortRecent: "الأحدث",
  sortSeverity: "الأكثر خطورة",
  noFilterMatches: "لا توجد مدن تطابق هذا الفلتر.",
  emergencyTitle: "أرقام الطوارئ",
  emergencyCivil: "الحماية المدنية",
  emergencyPolice: "الشرطة",
  emergencySamu: "الإسعاف",
  emergencySteg: "الستاغ (كهرباء)",
  emergencySonede: "الصوناد (ماء)",
  shareStatus: "مشاركة",
  shareCopied: "تم نسخ الملخص!",
  downloadCard: "صورة",
  shareHeader: "الحالة المباشرة على 8ar9in",
  confidenceLow: "ضعيف (1–2)",
  confidenceMedium: "متوسط (3–9)",
  confidenceHigh: "موثوق (10+)",
  timelineTitle: "التطور خلال 24 ساعة",
  timelineSubtitle: "عدد البلاغات في كل ساعة",
  timelineEmpty: "لا توجد بلاغات كافية لعرض المنحنى بعد.",
  timelineFlood: "الفيضانات",
  timelineRain: "الأمطار",
  weatherTitle: "الطقس المباشر",
  weatherRain: "الأمطار",
  weatherWind: "الرياح",
  weatherSource: "Open-Meteo",
  tagRoadBlocked: "طريق مقطوعة",
  tagFlooding: "فيضان",
  tagAccident: "حادث",
  tagFallenTree: "شجرة ساقطة",
  tagOutage: "انقطاع",
  tagOther: "أخرى",
  optionalTag: "تصنيف (اختياري)",
  reportCooldown: "انتظر {seconds} ثانية قبل النشر مجددًا.",
  confirmReport: "تأكيد",
  confirmedReport: "تم التأكيد!",
  mapOpenRegion: "عرض المناطق",
  mapActiveZones: "نشطة · 24س",
  mapAlertsLabel: "تنبيهات",
  mapNoActiveYet: "لا توجد بلاغات في أي حي خلال آخر 24 ساعة.",
  mapTopZones: "أكثر المناطق نشاطًا",
  searchGovernoratePlaceholder: "تصفية الولايات…",
  noOptionMatch: "لا توجد نتائج",
  requestCityCta: "حي أو مدينة ناقصة؟",
  requestCityTitle: "اقترح مدينة أو حيًّا",
  requestCitySubtitle: "أخبرنا باسم المنطقة التي ترغب في إضافتها إلى 8ar9in.",
  requestRegionLabel: "الولاية",
  requestCityLabel: "اسم المدينة أو الحي",
  requestCityPlaceholder: "مثال: حي النصر 3",
  requestSubmit: "إرسال الاقتراح",
  requestSuccess: "شكرًا! تم تسجيل اقتراحك.",
  requestError: "تعذر الإرسال الآن. حاول مرة أخرى.",
  requestMailFallback: "أو أرسل مباشرة إلى {email}",
  close: "إغلاق",
  noSearchResults: "لا توجد نتائج عن «{query}».",
};

const dictionaries: Record<Locale, Record<TranslationKey, string>> = { fr, ar };
const STORAGE_KEY = "8ar9in:locale";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, values?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("fr");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "fr" || saved === "ar") setLocaleState(saved);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = locale === "ar" ? "ar" : "fr";
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    window.localStorage.setItem(STORAGE_KEY, locale);
  }, [hydrated, locale]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);
  const t = useCallback(
    (key: TranslationKey, values: Record<string, string | number> = {}) => {
      return Object.entries(values).reduce(
        (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
        dictionaries[locale][key]
      );
    },
    [locale]
  );
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLanguage();
  return (
    <div
      role="group"
      aria-label={t("languageLabel")}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-white/[0.12] bg-storm-surface/75 p-1 backdrop-blur-md"
    >
      {(["fr", "ar"] as const).map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={locale === item}
          onClick={() => setLocale(item)}
          className={`rounded-full px-2.5 py-1.5 font-body text-[11px] font-bold leading-none transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric sm:px-3 ${
            locale === item
              ? "border border-electric/30 bg-electric/15 text-electric-soft"
              : "border border-transparent text-storm-mist hover:text-white"
          }`}
        >
          {item === "fr" ? "FR" : "عربي"}
        </button>
      ))}
    </div>
  );
}

export function categoryCopy(category: PollCategory, locale: Locale) {
  const keys: Record<PollCategory, [TranslationKey, TranslationKey]> = {
    flood: ["floodTitle", "floodSubtitle"],
    rain: ["rainTitle", "rainSubtitle"],
    electricity: ["powerTitle", "powerSubtitle"],
    water: ["waterTitle", "waterSubtitle"],
  };
  return keys[category].map((key) => dictionaries[locale][key]) as [string, string];
}

export function optionCopy(value: string, label: string, sublabel: string, locale: Locale) {
  if (locale === "fr") return { label, sublabel };
  const keys: Record<string, [TranslationKey, TranslationKey]> = {
    matsobech: ["matsobech", "matsobechDescription"],
    tsob_chwya: ["tsobChwya", "tsobChwyaDescription"],
    kes7a: ["kes7a", "kes7aDescription"],
    cheya7_kayes: ["cheya7Kayes", "cheya7KayesDescription"],
    rodbelek: ["rodbelek", "rodbelekDescription"],
    "8ro9na": ["8ro9na", "8ro9naDescription"],
    yekhdem: ["yekhdem", "yekhdemDescription"],
    maye5demch: ["maye5demch", "maye5demchDescription"],
    yemchi: ["yemchi", "yemchiDescription"],
    mayemchich: ["mayemchich", "mayemchichDescription"],
  };
  const pair = keys[value];
  return pair ? { label: dictionaries.ar[pair[0]], sublabel: dictionaries.ar[pair[1]] } : { label, sublabel };
}
