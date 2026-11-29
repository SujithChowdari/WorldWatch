import type { EventCategory, WorldEvent } from "./types.ts";

export type TimeWindow = "1h" | "6h" | "24h" | "7d" | "all";

export interface EventQuery {
  category?: EventCategory | "all";
  country?: string;
  window?: TimeWindow;
  search?: string;
  limit?: number;
  offset?: number;
  bbox?: { west: number; south: number; east: number; north: number };
}

const WINDOW_MS: Record<Exclude<TimeWindow, "all">, number> = {
  "1h": 60 * 60 * 1000,
  "6h": 6 * 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
};

export function eventInstant(event: WorldEvent): number | null {
  const raw = event.occurredAt ?? event.publishedAt ?? event.updatedAt;
  if (!raw) return null;
  const ms = Date.parse(raw);
  return Number.isNaN(ms) ? null : ms;
}

export function inWindow(event: WorldEvent, window: TimeWindow, now = Date.now()): boolean {
  if (window === "all" || event.tags.includes("reference")) return true;
  const instant = eventInstant(event);
  if (instant === null) return false;
  return now - instant <= WINDOW_MS[window] && instant <= now + 5 * 60 * 1000;
}

export function inBbox(
  event: WorldEvent,
  bbox: { west: number; south: number; east: number; north: number },
): boolean {
  const { latitude, longitude } = event.location;
  if (latitude === undefined || longitude === undefined) return false;
  return (
    latitude >= bbox.south &&
    latitude <= bbox.north &&
    longitude >= bbox.west &&
    longitude <= bbox.east
  );
}

export function matchesQuery(event: WorldEvent, query: EventQuery, now = Date.now()): boolean {
  if (query.category && query.category !== "all" && event.category !== query.category) return false;
  if (query.country && event.location.countryCode !== query.country.toUpperCase()) return false;
  if (query.window && !inWindow(event, query.window, now)) return false;
  if (query.bbox && !inBbox(event, query.bbox)) return false;
  if (query.search) {
    const haystack = [
      event.title,
      event.summary,
      event.location.name,
      event.location.countryName,
      event.source.name,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    const terms = query.search.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.every((term) => haystack.includes(term))) return false;
  }
  return true;
}

export function applyQuery(events: WorldEvent[], query: EventQuery, now = Date.now()): WorldEvent[] {
  const filtered = events.filter((event) => matchesQuery(event, query, now));
  const limit = Math.min(Math.max(query.limit ?? 60, 1), 1000);
  const offset = Math.max(query.offset ?? 0, 0);
  return filtered.slice(offset, offset + limit);
}

export function sortEvents(events: WorldEvent[]): WorldEvent[] {
  return [...events].sort((a, b) => {
    const ta = eventInstant(a) ?? 0;
    const tb = eventInstant(b) ?? 0;
    return tb - ta;
  });
}
