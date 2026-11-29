import { safeEventId } from "./normalize.ts";
import type { WorldEvent } from "./types.ts";

type NamedPlace = {
  id: string;
  kind: "conflict" | "port" | "chokepoint";
  title: string;
  name: string;
  countryCode?: string;
  countryName?: string;
  latitude: number;
  longitude: number;
  url: string;
  note: string;
  keywords: string[];
};

const PLACES: NamedPlace[] = [
  {
    id: "ukraine",
    kind: "conflict",
    title: "Ukraine",
    name: "Ukraine",
    countryCode: "UA",
    countryName: "Ukraine",
    latitude: 49.0,
    longitude: 32.0,
    url: "https://en.wikipedia.org/wiki/Ukraine",
    note: "Named area that appears often in public reporting. This pin is the middle of the country, not a location of fighting, and it is not a Watch The World assessment.",
    keywords: ["ukraine", "kyiv", "kharkiv", "donbas", "odesa"],
  },
  {
    id: "gaza",
    kind: "conflict",
    title: "Gaza",
    name: "Gaza",
    latitude: 31.42,
    longitude: 34.38,
    url: "https://en.wikipedia.org/wiki/Gaza_Strip",
    note: "Named area that appears often in public reporting. This pin marks the Gaza Strip as a whole, not a strike, and it is not a Watch The World assessment.",
    keywords: ["gaza", "rafah"],
  },
  {
    id: "sudan",
    kind: "conflict",
    title: "Sudan",
    name: "Sudan",
    countryCode: "SD",
    countryName: "Sudan",
    latitude: 15.5,
    longitude: 32.5,
    url: "https://en.wikipedia.org/wiki/Sudan",
    note: "Named area that appears often in public reporting. The pin is a representative point, not a battlefield, and it is not a Watch The World assessment.",
    keywords: ["sudan", "khartoum", "darfur"],
  },
  {
    id: "myanmar",
    kind: "conflict",
    title: "Myanmar",
    name: "Myanmar",
    countryCode: "MM",
    countryName: "Myanmar",
    latitude: 21.0,
    longitude: 96.1,
    url: "https://en.wikipedia.org/wiki/Myanmar",
    note: "Named area that appears often in public reporting. The pin is a representative point, not a battlefield, and it is not a Watch The World assessment.",
    keywords: ["myanmar", "burma"],
  },
  {
    id: "yemen",
    kind: "conflict",
    title: "Yemen",
    name: "Yemen",
    countryCode: "YE",
    countryName: "Yemen",
    latitude: 15.35,
    longitude: 44.2,
    url: "https://en.wikipedia.org/wiki/Yemen",
    note: "Named area that appears often in public reporting. The pin is a representative point, not a battlefield, and it is not a Watch The World assessment.",
    keywords: ["yemen", "houthi", "sanaa"],
  },
  {
    id: "east-drc",
    kind: "conflict",
    title: "Eastern DR Congo",
    name: "Eastern Democratic Republic of the Congo",
    countryCode: "CD",
    countryName: "Democratic Republic of the Congo",
    latitude: -1.66,
    longitude: 29.22,
    url: "https://en.wikipedia.org/wiki/Kivu",
    note: "Named area that appears often in public reporting. The pin sits in the Kivu region, not on a specific incident, and it is not a Watch The World assessment.",
    keywords: ["goma", "north kivu", "democratic republic of the congo", "dr congo"],
  },
  {
    id: "syria",
    kind: "conflict",
    title: "Syria",
    name: "Syria",
    countryCode: "SY",
    countryName: "Syria",
    latitude: 35.0,
    longitude: 38.5,
    url: "https://en.wikipedia.org/wiki/Syria",
    note: "Named area that appears often in public reporting. The pin is a representative point, not a battlefield, and it is not a Watch The World assessment.",
    keywords: ["syria", "damascus", "idlib"],
  },
  {
    id: "lebanon",
    kind: "conflict",
    title: "Lebanon",
    name: "Lebanon",
    countryCode: "LB",
    countryName: "Lebanon",
    latitude: 33.85,
    longitude: 35.6,
    url: "https://en.wikipedia.org/wiki/Lebanon",
    note: "Named area that appears often in public reporting. The pin is a representative point, not a battlefield, and it is not a Watch The World assessment.",
    keywords: ["lebanon", "beirut"],
  },
  {
    id: "somalia",
    kind: "conflict",
    title: "Somalia",
    name: "Somalia",
    countryCode: "SO",
    countryName: "Somalia",
    latitude: 5.15,
    longitude: 46.2,
    url: "https://en.wikipedia.org/wiki/Somalia",
    note: "Named area that appears often in public reporting. The pin is a representative point, not a battlefield, and it is not a Watch The World assessment.",
    keywords: ["somalia", "mogadishu"],
  },
  {
    id: "sahel",
    kind: "conflict",
    title: "Central Sahel",
    name: "Central Sahel",
    latitude: 14.5,
    longitude: -1.5,
    url: "https://en.wikipedia.org/wiki/Sahel",
    note: "Named area covering Mali, Burkina Faso and Niger in public reporting. The pin is a regional centre, not a battlefield, and it is not a Watch The World assessment.",
    keywords: ["burkina", "bamako", "ouagadougou", "mali"],
  },
  {
    id: "singapore",
    kind: "port",
    title: "Port of Singapore",
    name: "Singapore",
    countryCode: "SG",
    countryName: "Singapore",
    latitude: 1.26,
    longitude: 103.84,
    url: "https://en.wikipedia.org/wiki/Port_of_Singapore",
    note: "A named commercial port. This is not a live ship position, an arrival board, or a security status.",
    keywords: ["port of singapore"],
  },
  {
    id: "rotterdam",
    kind: "port",
    title: "Port of Rotterdam",
    name: "Rotterdam",
    countryCode: "NL",
    countryName: "Netherlands",
    latitude: 51.95,
    longitude: 4.14,
    url: "https://en.wikipedia.org/wiki/Port_of_Rotterdam",
    note: "A named commercial port. This is not a live ship position, an arrival board, or a security status.",
    keywords: ["port of rotterdam"],
  },
  {
    id: "shanghai",
    kind: "port",
    title: "Port of Shanghai",
    name: "Shanghai",
    countryCode: "CN",
    countryName: "China",
    latitude: 31.36,
    longitude: 121.6,
    url: "https://en.wikipedia.org/wiki/Port_of_Shanghai",
    note: "A named commercial port. This is not a live ship position, an arrival board, or a security status.",
    keywords: ["port of shanghai"],
  },
  {
    id: "los-angeles",
    kind: "port",
    title: "Port of Los Angeles",
    name: "Los Angeles",
    countryCode: "US",
    countryName: "United States",
    latitude: 33.73,
    longitude: -118.26,
    url: "https://en.wikipedia.org/wiki/Port_of_Los_Angeles",
    note: "A named commercial port. This is not a live ship position, an arrival board, or a security status.",
    keywords: ["port of los angeles"],
  },
  {
    id: "jebel-ali",
    kind: "port",
    title: "Jebel Ali",
    name: "Jebel Ali",
    countryCode: "AE",
    countryName: "United Arab Emirates",
    latitude: 25.01,
    longitude: 55.06,
    url: "https://en.wikipedia.org/wiki/Port_of_Jebel_Ali",
    note: "A named commercial port. This is not a live ship position, an arrival board, or a security status.",
    keywords: ["jebel ali"],
  },
  {
    id: "busan",
    kind: "port",
    title: "Port of Busan",
    name: "Busan",
    countryCode: "KR",
    countryName: "South Korea",
    latitude: 35.1,
    longitude: 129.07,
    url: "https://en.wikipedia.org/wiki/Port_of_Busan",
    note: "A named commercial port. This is not a live ship position, an arrival board, or a security status.",
    keywords: ["port of busan"],
  },
  {
    id: "santos",
    kind: "port",
    title: "Port of Santos",
    name: "Santos",
    countryCode: "BR",
    countryName: "Brazil",
    latitude: -23.96,
    longitude: -46.3,
    url: "https://en.wikipedia.org/wiki/Port_of_Santos",
    note: "A named commercial port. This is not a live ship position, an arrival board, or a security status.",
    keywords: ["port of santos"],
  },
  {
    id: "hormuz",
    kind: "chokepoint",
    title: "Strait of Hormuz",
    name: "Strait of Hormuz",
    latitude: 26.57,
    longitude: 56.25,
    url: "https://en.wikipedia.org/wiki/Strait_of_Hormuz",
    note: "A named sea passage. This is the strait itself, not a ship, a closure, or a threat level.",
    keywords: ["hormuz"],
  },
  {
    id: "malacca",
    kind: "chokepoint",
    title: "Strait of Malacca",
    name: "Strait of Malacca",
    latitude: 2.5,
    longitude: 101.2,
    url: "https://en.wikipedia.org/wiki/Strait_of_Malacca",
    note: "A named sea passage. This is the strait itself, not a ship, a closure, or a threat level.",
    keywords: ["malacca"],
  },
  {
    id: "suez",
    kind: "chokepoint",
    title: "Suez Canal",
    name: "Suez Canal",
    countryCode: "EG",
    countryName: "Egypt",
    latitude: 30.45,
    longitude: 32.35,
    url: "https://en.wikipedia.org/wiki/Suez_Canal",
    note: "A named canal. This is the waterway, not a transit queue or a closure report.",
    keywords: ["suez"],
  },
  {
    id: "bab-el-mandeb",
    kind: "chokepoint",
    title: "Bab el-Mandeb",
    name: "Bab el-Mandeb",
    latitude: 12.58,
    longitude: 43.33,
    url: "https://en.wikipedia.org/wiki/Bab-el-Mandeb",
    note: "A named sea passage. This is the strait itself, not a ship, a closure, or a threat level.",
    keywords: ["bab el-mandeb", "bab-el-mandeb", "bab al-mandab"],
  },
  {
    id: "panama",
    kind: "chokepoint",
    title: "Panama Canal",
    name: "Panama Canal",
    countryCode: "PA",
    countryName: "Panama",
    latitude: 9.08,
    longitude: -79.68,
    url: "https://en.wikipedia.org/wiki/Panama_Canal",
    note: "A named canal. This is the waterway, not a transit queue or a closure report.",
    keywords: ["panama canal"],
  },
  {
    id: "gibraltar",
    kind: "chokepoint",
    title: "Strait of Gibraltar",
    name: "Strait of Gibraltar",
    latitude: 35.96,
    longitude: -5.5,
    url: "https://en.wikipedia.org/wiki/Strait_of_Gibraltar",
    note: "A named sea passage. This is the strait itself, not a ship or a closure.",
    keywords: ["strait of gibraltar"],
  },
  {
    id: "bosphorus",
    kind: "chokepoint",
    title: "Bosphorus",
    name: "Bosphorus",
    countryCode: "TR",
    countryName: "Turkey",
    latitude: 41.12,
    longitude: 29.05,
    url: "https://en.wikipedia.org/wiki/Bosphorus",
    note: "A named sea passage. This is the strait itself, not a ship queue or a closure.",
    keywords: ["bosphorus", "bosporus"],
  },
  {
    id: "cape-good-hope",
    kind: "chokepoint",
    title: "Cape of Good Hope",
    name: "Cape of Good Hope",
    countryCode: "ZA",
    countryName: "South Africa",
    latitude: -34.36,
    longitude: 18.47,
    url: "https://en.wikipedia.org/wiki/Cape_of_Good_Hope",
    note: "A named passage around southern Africa. This is the cape, not a ship route status.",
    keywords: ["cape of good hope"],
  },
  {
    id: "taiwan-strait",
    kind: "chokepoint",
    title: "Taiwan Strait",
    name: "Taiwan Strait",
    latitude: 24.5,
    longitude: 119.5,
    url: "https://en.wikipedia.org/wiki/Taiwan_Strait",
    note: "A named sea passage. This pin marks the strait, not a military status or a ship.",
    keywords: ["taiwan strait"],
  },
];

function mentions(place: NamedPlace, news: WorldEvent[]): WorldEvent[] {
  if (place.keywords.length === 0) return [];
  return news.filter((event) => {
    const text = `${event.title} ${event.summary}`.toLowerCase();
    return place.keywords.some((keyword) => {
      const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:[^a-z0-9]|$)`, "i").test(text);
    });
  });
}

function newest(related: WorldEvent[]): string | null {
  let best: string | null = null;
  let bestMs = -1;
  for (const event of related) {
    const raw = event.occurredAt ?? event.publishedAt ?? event.updatedAt;
    const ms = raw ? Date.parse(raw) : Number.NaN;
    if (!Number.isNaN(ms) && ms >= bestMs) {
      bestMs = ms;
      best = raw;
    }
  }
  return best;
}

export function referencePlaces(news: WorldEvent[], fetchedAt: string): WorldEvent[] {
  const events: WorldEvent[] = [];
  for (const place of PLACES) {
    const related = mentions(place, news).slice(0, 3);
    if (related.length === 0) continue;
    const when = newest(related);
    const headlines = related.map((event) => event.title).join("; ");
    const conflict = place.kind === "conflict";
    events.push({
      id: safeEventId("places", place.id),
      sourceId: "places",
      sourceEventId: place.id,
      category: "place",
      title: conflict ? `Conflict zone — ${place.title}` : place.title,
      summary: conflict
        ? `Current headlines name ${place.title}: ${headlines}. The pin marks that area, not the site of an incident, and it is not a Watch The World assessment.`
        : `Current headlines name it: ${headlines}. ${place.note}`,
      location: {
        name: place.name,
        countryCode: place.countryCode,
        countryName: place.countryName,
        latitude: place.latitude,
        longitude: place.longitude,
        precision: "representative-area",
      },
      occurredAt: when,
      publishedAt: when,
      updatedAt: when,
      fetchedAt,
      measurements: {},
      significance: null,
      verificationStatus: "unverified",
      source: {
        name: related[0]?.source.name ?? "Public news",
        url: related[0]?.source.url ?? place.url,
        attribution: conflict
          ? "Shown only because a headline in this snapshot names the area. The pin is not a battlefield and not an assessment."
          : "Shown only because a headline in this snapshot names this port or passage. Not a ship position or a status report.",
      },
      alsoReportedBy: related.map((event) => ({
        name: `${event.source.name}: ${event.title}`,
        url: event.source.url,
      })),
      tags: ["reference", place.kind],
    });
  }
  return events;
}
