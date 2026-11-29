import { countryFromPlace } from "./countries.ts";
import type { EventCategory, VerificationStatus, WorldEvent } from "./types.ts";

export function isValidCoordinate(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

export function toIso(value: string | number | null | undefined): string | null {
  if (value === null || value === undefined || value === "") return null;
  const date = typeof value === "number" ? new Date(value) : new Date(value);
  const ms = date.getTime();
  if (Number.isNaN(ms)) return null;
  return date.toISOString();
}

/** FIRMS acq_date (YYYY-MM-DD) + acq_time (HHMM, UTC). Invalid parts stay null. */
export function firmsObservedAt(date: string, time: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const clock = time.trim().padStart(4, "0");
  if (!/^\d{4}$/.test(clock)) return null;
  const hours = Number(clock.slice(0, 2));
  const minutes = Number(clock.slice(2));
  if (hours > 23 || minutes > 59) return null;
  return toIso(`${date}T${clock.slice(0, 2)}:${clock.slice(2)}:00Z`);
}

export function safeEventId(sourceId: string, sourceEventId: string): string {
  const raw = `${sourceId}-${sourceEventId}`;
  return raw.replace(/[^a-zA-Z0-9._-]+/g, "_").replace(/_+/g, "_").slice(0, 180);
}

export function stripHtml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, '"')
    .replace(/&#39;|'/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncate(value: string, max: number): string {
  const clean = value.trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function normalizeHeadline(title: string): string {
  return title
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function dedupeByHeadline(events: WorldEvent[]): WorldEvent[] {
  const seen = new Map<string, WorldEvent>();
  const rest: WorldEvent[] = [];
  for (const event of events) {
    if (event.category !== "news") {
      rest.push(event);
      continue;
    }
    const key = normalizeHeadline(event.title);
    if (key.length < 12) {
      rest.push(event);
      continue;
    }
    const existing = seen.get(key);
    if (!existing) {
      seen.set(key, event);
      continue;
    }
    if (!existing.alsoReportedBy.some((item) => item.url === event.source.url)) {
      existing.alsoReportedBy.push({ name: event.source.name, url: event.source.url });
    }
  }
  return [...rest, ...seen.values()];
}

export function locationFromNamedPlace(
  name: string | null | undefined,
  latitude?: number,
  longitude?: number,
  precision: "source-point" | "representative-area" = "source-point",
): WorldEvent["location"] {
  const place = name?.trim() || undefined;
  const country = countryFromPlace(place);
  const location: WorldEvent["location"] = {};
  if (place) location.name = place;
  if (country) {
    location.countryCode = country.code;
    location.countryName = country.name;
  }
  if (
    latitude !== undefined &&
    longitude !== undefined &&
    isValidCoordinate(latitude, longitude)
  ) {
    location.latitude = latitude;
    location.longitude = longitude;
    location.precision = precision;
  }
  return location;
}

export function hasMapPoint(event: WorldEvent): boolean {
  const { latitude, longitude } = event.location;
  return (
    latitude !== undefined &&
    longitude !== undefined &&
    isValidCoordinate(latitude, longitude)
  );
}

export const CATEGORY_LABEL: Record<EventCategory, string> = {
  earthquake: "Earthquake",
  wildfire: "Wildfire hotspot",
  weather: "Weather",
  news: "News",
  space: "Space weather",
  place: "Conflict zone",
};

export function verificationLabel(status: VerificationStatus): string {
  switch (status) {
    case "officially-confirmed":
      return "Officially confirmed by the source";
    case "independently-corroborated":
      return "Independently corroborated";
    case "unverified":
      return "Unverified reporting";
    default:
      return "Source-reported";
  }
}
