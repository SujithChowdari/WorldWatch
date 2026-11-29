import { countryName } from "./countries.ts";
import { eventInstant } from "./filter.ts";
import type { BriefingItem, DailyBriefing, WorldEvent, WorldSnapshot } from "./types.ts";

function item(event: WorldEvent): BriefingItem {
  return {
    eventId: event.id,
    title: event.title,
    detail: event.summary,
    sourceName: event.source.name,
    sourceUrl: event.source.url,
    category: event.category,
  };
}

function top(events: WorldEvent[], count: number): WorldEvent[] {
  return [...events]
    .sort((a, b) => (eventInstant(b) ?? 0) - (eventInstant(a) ?? 0))
    .slice(0, count);
}

export function buildBriefing(snapshot: WorldSnapshot, now = Date.now()): DailyBriefing {
  const dayAgo = now - 24 * 60 * 60 * 1000;
  const recent = snapshot.events.filter((event) => {
    const instant = eventInstant(event);
    return instant === null ? false : instant >= dayAgo && instant <= now + 5 * 60 * 1000;
  });
  const quakes = recent
    .filter((event) => event.category === "earthquake")
    .sort((a, b) => Number(b.measurements.magnitude ?? 0) - Number(a.measurements.magnitude ?? 0));
  const weather = recent.filter((event) => event.category === "weather" || event.category === "space");
  const hotspots = recent.filter((event) => event.category === "wildfire");
  const news = top(
    recent.filter((event) => event.category === "news"),
    6,
  );

  const counts = new Map<string, number>();
  for (const event of recent) {
    const code = event.location.countryCode;
    if (!code) continue;
    counts.set(code, (counts.get(code) ?? 0) + 1);
  }

  const environmental = [
    ...top(weather, 5).map(item),
    ...(hotspots.length
      ? [
          {
            eventId: null,
            title: `${hotspots.length} satellite hotspots in the loaded window`,
            detail:
              "These are NASA FIRMS thermal detections from the latest global scene, gridded so one region is not mistaken for thousands of separate fires. A hotspot is not a confirmed wildfire.",
            sourceName: "NASA FIRMS",
            sourceUrl: "https://firms.modaps.eosdis.nasa.gov/",
            category: "wildfire" as const,
          },
        ]
      : []),
  ];

  return {
    generatedAt: snapshot.generatedAt,
    coveragePeriod: "Events with a source timestamp in the past 24 hours, from the feeds that answered.",
    limitations: [
      "This is not a comprehensive account of world events.",
      "Headlines are reporting. They are not treated as independently confirmed facts.",
      "Satellite hotspots are observations, not confirmed fires.",
      "Earthquake magnitude is not a measure of damage or casualties.",
      "News stories are not placed on the map, because the wires do not provide event coordinates.",
      "A conflict zone, port or strait is placed on the map only when a current headline names it. The pin is that area, not an incident and not an assessment.",
      "Space-weather alerts describe the Earth as a whole and have no map point.",
      "A feed that failed is omitted rather than filled in.",
    ],
    sources: snapshot.sources.map((source) => ({
      name: source.name,
      url: source.homepage,
      ok: source.ok,
      stale: source.stale,
    })),
    natural: top(quakes, 5).map(item),
    environmental,
    developments: news.map(item),
    regional: [...counts.entries()]
      .map(([countryCode, count]) => ({
        countryCode,
        countryName: countryName(countryCode) ?? countryCode,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
  };
}
