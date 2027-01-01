import { City, Region } from "@/types";

// Tunisia's municipalities plus the requested neighborhoods/areas, grouped
// by governorate. Existing names are retained to preserve Supabase vote slugs.
const RAW: Record<string, string[]> = {
  Tunis: [
    "Tunis Ville", "Le Bardo", "El Kram", "La Goulette", "Carthage",
    "Sidi Bou Said", "La Marsa", "Ain Zaghouan", "Sidi Hassine", "El Menzah", "Lac",
    "Bab Bhar", "Bab Souika", "Bouhaira", "El Khadra", "El Ouardia", "El Tahrir", "Ezzouhour", "Hrairia", "Jebel Jelloud", "Kabaria", "Medina", "Omrane", "Omrane Supérieur", "Sidi El Béchir", "Sijoumi",
    "Bab El Khadra", "Lafayette", "Belvédère", "Montplaisir", "Mutuelleville", "El Manar", "Les Berges du Lac", "El Aouina", "Gammarth", "Cité El Khadra",
    "Centre Urbain Nord", "Charguia 1", "Charguia 2", "Aïn Zaghouan Sud", "Sidi Daoud", "Amilcar", "Byrsa", "Cité Mahrajène", "Cité El Khalij",
  ],
  Ariana: [
    "Ariana", "Soukra", "Raoued", "Kalaat El Andalos", "Sidi Thabet",
    "Ettadhamen", "El Mnihla",
    "Ennasr 1", "Ennasr 2", "Menzah 5", "Menzah 6", "Menzah 7", "Menzah 8",
    "Riadh Andalous", "Borj Louzir", "El Ghazela", "Chotrana", "Jardins d'El Menzah",
  ],
  "Ben Arous": [
    "Ben Arous", "El Mourouj 1", "El Mourouj 2", "El Mourouj 3", "El Mourouj 4", "El Mourouj 5", "El Mourouj 6", "Hammam Lif", "Hammam Chott",
    "Bou Mhel El Bassatine", "Ez-Zahra", "Rades", "Megrine", "Mhamedia", "Medina Jedida",
    "Mornag", "Khelidia", "Fouchana", "Naassen",
    "Borj Cédria", "Radès Méliane", "Sidi Rezig",
  ],
  Manouba: [
    "Mannouba", "Denden", "Douar Hicher", "Oued Ellil", "Mornaguia",
    "Borj El Amri", "Djedaida", "Tebourba", "El Battan", "El Bassatine",
  ],
  Nabeul: [
    "Nabeul", "Dar Chaabane El Fehri", "Beni Khiar", "El Mâamoura",
    "Somaâ", "Korba", "Tazarka", "Menzel Temime", "Menzel Horr", "El Mida",
    "Kelibia", "Azmour", "Hammam El Guezaz", "Dar Allouch", "El Haouaria",
    "Takelsa", "Soliman", "Korbous", "Menzel Bou Zelfa", "Beni Khalled",
    "Zaouiet Djedidi", "Grombalia", "Bou Argoub", "Hammamet",
    "Fondek Ejedid – Es Selten", "Tazegrane Boukrim Zaouiet Mgaiez",
    "Sidi Jedidi", "Echerifet Boucharray",
    "Yasmine Hammamet", "Mrezga", "Barraket Essahel",
  ],
  Zaghouan: [
    "Zaghouan", "Ez-Zeriba", "Bir Mchergua", "Jebel Oust", "El Fahs",
    "En-Nadhour", "Saouaf", "El Amaiem",
  ],
  Bizerte: [
    "Bizerte", "Bizerte Nord", "Bizerte Sud", "Sedjnane", "Mateur", "Menzel Bourguiba", "Tinja",
    "Ghar El Meleh", "Ousja", "Menzel Djemil", "Menzel Abderrahmen",
    "El Alia", "Ras El Djebel", "Metline", "Rafraf", "Utique", "Joumine",
    "Ghzala", "El Hchachna", "Zarzouna",
    "Corniche", "Médina",
  ],
  Béja: [
    "Béja", "El Mâagoula", "Zahret Medien", "Nefza", "Teboursouk",
    "Testour", "Goubellat", "Medjez El Bab", "Tibar",
    "Ouechtata – El Jamila", "Sidi Ismail", "Slouguia", "Amdoun", "Béja Nord", "Béja Sud",
  ],
  Jendouba: [
    "Jendouba", "Jendouba Nord", "Bou Salem", "Tabarka", "Ain Draham", "Fernana",
    "Beni Mtir", "Ghardimaou", "Oued Meliz", "Balta - Bouaouene",
    "Souk Es-Sabet", "El Golaa – El Maaden – Forgassen", "Jaouaouada",
    "Tabarka Nouvelle", "Hammem Bourguiba",
  ],
  Kef: [
    "Le Kef", "Kef Est", "Kef Ouest", "Nebeur", "Touiref", "Sakiet Sidi Youssef", "Tajerouine",
    "Menzel Salem", "Kalâat Snan", "Kalâat Khasba", "Djerissa",
    "El Ksour", "Dahmani", "Es-Sers", "Zâafrane – Dyr El Kef", "Bahra", "El Marja",
  ],
  Siliana: [
    "Siliana", "Siliana Nord", "Siliana Sud", "Bou Arada", "Gaâfour", "El Krib", "Sidi Bourouis",
    "Makthar", "Er-Rouhia", "Kesra", "Bargou", "El Aroussa", "Sidi Morched", "El Hababsa",
  ],
  Sousse: [
    "Sousse", "Ksibet Sousse et Thrayet", "Ezzouhour", "Zaouiet Sousse",
    "Hammam Sousse", "Akouda", "Kalâa Kébira", "Sidi Bou Ali", "Hergla",
    "Enfidha", "Bouficha", "Sidi El Heni", "M'Saken", "Kalâa Seghira",
    "Messâdine", "Kandar", "Gerimet Hicher", "Chott Meriam", "Sousse Medina", "Sousse Riadh", "Sousse Jaouhara", "Sousse Sidi Abdelhamid",
    "Bou Jaafar", "Khezama", "Sahloul", "Erriadh", "Bouhsina", "Port El Kantaoui",
  ],
  Monastir: [
    "Monastir", "Khenis", "Ouerdanine", "Sahline Môotmar",
    "Sidi Ameur Mesjed Issa", "Zermadine", "Beni Hassen", "Ghnada",
    "Djammel", "Menzel Kamel", "Zouiet Kontoch", "Bembla Manara",
    "Menzel En-Nour", "El Masdour", "Moknine", "Sidi Bennour",
    "Menzel Farsi", "Amiret El Fhoul", "Amiret Touazra", "Amirat Hojjaj",
    "Cherahil", "Bekalta", "Teboulba", "Ksar Helal", "Ksibt El Mediouni",
    "Benen Bodher", "Touza", "Sayada", "Lamta", "Bou-Hajar", "Menzel Hayet",
    "Skanes",
  ],
  Mahdia: [
    "Mahdia", "Réjiche", "Bou Merdes", "Ouled Chamekh", "Chorbane",
    "Hebira", "Essouassi", "El Djem", "Kerker", "Chebba", "Melloulech",
    "Sidi Alouane", "Ksour Essef", "El Bradâa", "Sidi Zid – Ouled Moulahem",
    "El Hekaima", "Talalsa", "Zalba", "Hiboun",
  ],
  Sfax: [
    "Sfax", "Sfax Medina", "Sfax West", "Sfax South", "Sakiet Ezzit", "Chihia", "Sakiet Eddaier", "Gremda",
    "El Ain", "Tina", "Agareb", "Djebeniana", "El Hencha",
    "Menzel Chaker", "El Gheraiba", "Bir Ali Ben Khelifa", "Skhira",
    "Mahrès", "Kerkennah Houmet Souk", "Kerkennah Remla", "El Amra", "El Aouabed-Khazanet",
    "Bir Ali Nord", "El Hajeb", "Hzag-Ellouza", "Ennour", "En-Nacer",
    "Sfax El Jadida", "Route de Tunis", "Route de Gremda", "Route de Téniour", "Route El Aïn",
    "Sidi Mansour", "Saltnia", "Sidi Abbès", "Bab Jebli", "Poudrière", "Oued Chaabouni", "Bouzayen", "Ouled Kacem", "Chichma", "Sokra", "Cité Jardin", "Cité Nasr",
    "Route Mahdia", "Route Gabès", "Route Menzel Chaker", "Route Sidi Mansour", "Route de l'Aéroport", "Route Afrane",
  ],
  Kairouan: [
    "Kairouan", "Kairouan Nord", "Kairouan Sud", "Echbika", "Sbikha", "El Oueslatia", "Ain Djeloula",
    "Haffouz", "El Alâa", "Hajeb El Ayoun", "Nasrallah", "Menzel Mehiri",
    "Echrarda", "Bouhajla", "Sisseb – Ed-Dheriaat", "Jehina", "Rakada",
    "Abida", "Chwayhia", "El Aîn El Beidha", "Chaouachi",
  ],
  Kasserine: [
    "Kasserine", "Kasserine Nord", "Kasserine Sud", "Sbeitla", "Sbiba", "Djedeliane", "Thala", "Hidra",
    "Foussana", "Feriana", "Telept", "Majel Bel Abbes", "El Ayoun",
    "Hassi El Farid", "Ez-Zouhour", "En-Nour", "Ech-Charayaa",
    "Er-Rakhmet", "Ain El Khemaissia", "Khmouda", "Bouzguam",
    "Cité Ezzouhour", "Cité Ennour",
  ],
  "Sidi Bouzid": [
    "Sidi Bouzid", "Sidi Bouzid Est", "Sidi Bouzid Ouest", "Djelma", "Cebalet", "Bir El Hafey",
    "Sidi Ali Ben Aoun", "Menzel Bouzaine", "Meknassy", "Mezzouna",
    "Regueb", "Ouled Haffouz", "Essaaida", "Souk Jedid", "El Assouada",
    "Faiedh Bennour", "Batten El Ghézel", "Rahal", "El Mansoura",
  ],
  "Gabès": [
    "Gabès", "Gabès Medina", "Gabès West", "Gabès South", "Chenini Nahal", "Ghanouch", "El Metouia", "Ouedhref",
    "El Hamma", "Matmata", "Nouvelle Matmata", "Mareth", "Ezzarat",
    "Menzel El Habib", "Bou-chemma", "Teboulbou", "Hamma Ouest",
    "Kattana", "Dkhilet Toujane", "Jara", "Menzel",
  ],
  Medenine: [
    "Medenine", "Medenine Nord", "Medenine Sud", "Beni Khedache", "Ben Guerdane", "Zarzis",
    "Djerba Houmet Souk", "Djerba Midoun", "Djerba Ajim", "Sidi Makhlouf",
    "Zarzis Nord", "Bou-Ghrara",
  ],
  Tataouine: [
    "Tataouine", "Tataouine Nord", "Bir Lahmar", "Ghomrassen", "Dhehiba", "Remada",
    "Smar", "Tataouine Sud",
  ],
  Gafsa: [
    "Gafsa", "Gafsa Nord", "Gafsa Sud", "El Ksar", "Moularès", "Redeyef", "Metlaoui", "Mdhila",
    "Guetar", "Sned", "Belkhir", "Sidi Aich", "Lala", "Sidi Boubaker",
    "Zanouch", "Oum Larais",
  ],
  Tozeur: [
    "Tozeur", "Deguech", "Hamet Jerid", "Nefta", "Tameghza", "Hazoua",
  ],
  Kebili: [
    "Kebili", "Kebili Nord", "Kebili Sud", "Jemna", "Douz", "Douz Nord", "Douz Sud", "El Golâa", "Souk El Ahad", "Faouar",
    "Rejim Maatoug", "Bechelli-Jersine-El Blidete", "Bèchri-Fatnassa",
  ],
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const REGIONS: Region[] = Object.entries(RAW).map(([regionName, cityNames]) => {
  const regionSlug = slugify(regionName);
  return {
    slug: regionSlug,
    name: regionName,
    cities: cityNames.map((name) => ({
      slug: `${regionSlug}--${slugify(name)}`,
      name,
      region: regionName,
      regionSlug,
    })),
  };
});

export const ALL_CITIES: City[] = REGIONS.flatMap((r) => r.cities);

export function getCityBySlug(slug: string): City | undefined {
  return ALL_CITIES.find((c) => c.slug === slug);
}

export function searchCities(query: string): City[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_CITIES;
  return ALL_CITIES.filter(
    (c) => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q)
  );
}