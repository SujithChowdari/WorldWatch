import { parseISO } from "date-fns";
import type { EventCategory, WorldEvent } from "./types.ts";

export { verificationLabel } from "./normalize.ts";

export const CATEGORY_LABEL: Record<EventCategory, string> = {
  earthquake: "Earthquake",
  wildfire: "Hotspot",
  weather: "Weather",
  news: "News",
  space: "Space weather",
  place: "Conflict zone",
};

export function recordLabel(event: { category: EventCategory; tags?: string[] }): string {
  const tags = event.tags ?? [];
  if (tags.includes("port")) return "Port";
  if (tags.includes("chokepoint")) return "Strait";
  if (tags.includes("conflict")) return "Conflict zone";
  return CATEGORY_LABEL[event.category];
}

export function whenLabel(iso: string | null): string {
  if (!iso) return "Time not provided";
  const date = parseISO(iso);
  if (Number.isNaN(date.getTime())) return "Time not provided";
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

export function absoluteTime(iso: string | null): string {
  if (!iso) return "Not provided by the source";
  const date = parseISO(iso);
  if (Number.isNaN(date.getTime())) return "Not provided by the source";
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

export function placeLabel(event: { location: WorldEvent["location"] }): string {
  if (event.location.name) return event.location.name;
  if (event.location.countryName) return event.location.countryName;
  if (event.location.latitude !== undefined && event.location.longitude !== undefined) {
    return `${event.location.latitude.toFixed(2)}°, ${event.location.longitude.toFixed(2)}°`;
  }
  return "Location not provided";
}

export function dotClass(category: EventCategory): string {
  switch (category) {
    case "earthquake":
      return "bg-quake";
    case "wildfire":
      return "bg-fire";
    case "weather":
      return "bg-weather";
    case "space":
      return "bg-space";
    case "place":
      return "bg-place";
    default:
      return "bg-news";
  }
}
