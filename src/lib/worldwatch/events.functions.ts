import { createServerFn } from "@tanstack/react-start";
import type { EventCategory } from "./types";
import type { TimeWindow } from "./filter";

const categories = new Set(["earthquake", "wildfire", "weather", "news", "all"]);
const windows = new Set(["1h", "6h", "24h", "7d", "all"]);

export interface SnapshotRequest {
  category?: EventCategory | "all";
  country?: string;
  window?: TimeWindow;
  search?: string;
  limit?: number;
  offset?: number;
}

function cleanQuery(input: unknown): SnapshotRequest {
  const raw = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const category = typeof raw.category === "string" && categories.has(raw.category) ? raw.category : "all";
  const window = typeof raw.window === "string" && windows.has(raw.window) ? raw.window : "all";
  const country = typeof raw.country === "string" ? raw.country.replace(/[^a-zA-Z]/g, "").slice(0, 3).toUpperCase() : "";
  const search = typeof raw.search === "string" ? raw.search.replace(/[^\p{L}\p{N}\s.'-]/gu, "").slice(0, 80) : "";
  const limit = typeof raw.limit === "number" && Number.isFinite(raw.limit) ? Math.min(100, Math.max(1, Math.floor(raw.limit))) : 80;
  const offset = typeof raw.offset === "number" && Number.isFinite(raw.offset) ? Math.max(0, Math.floor(raw.offset)) : 0;
  return {
    category: category as SnapshotRequest["category"],
    window: window as TimeWindow,
    country,
    search,
    limit,
    offset,
  };
}

export const getSnapshot = createServerFn({ method: "GET" }).handler(async () => {
  const { loadSnapshot } = await import("./sources.server");
  return loadSnapshot();
});

export const queryEvents = createServerFn({ method: "GET" })
  .validator(cleanQuery)
  .handler(async ({ data }) => {
    const { loadSnapshot } = await import("./sources.server");
    const { applyQuery } = await import("./filter");
    const snapshot = await loadSnapshot();
    const events = applyQuery(snapshot.events, {
      category: data.category,
      country: data.country || undefined,
      window: data.window,
      search: data.search || undefined,
      limit: data.limit,
      offset: data.offset,
    });
    const matched = applyQuery(snapshot.events, {
      category: data.category,
      country: data.country || undefined,
      window: data.window,
      search: data.search || undefined,
      limit: 100,
      offset: 0,
    });
    return {
      data: events,
      meta: {
        count: events.length,
        matched: matched.length,
        generatedAt: snapshot.generatedAt,
        sources: snapshot.sources,
        stale: snapshot.sources.some((source) => source.stale),
      },
      error: null,
    };
  });

export const getEvent = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    const id = input && typeof input === "object" && "id" in input ? String((input as { id: unknown }).id) : "";
    if (!/^[\w.-]{3,180}$/.test(id)) throw new Error("Invalid event id");
    return { id };
  })
  .handler(async ({ data }) => {
    const { findEvent, loadSnapshot } = await import("./sources.server");
    const event = await findEvent(data.id);
    const snapshot = await loadSnapshot();
    return { event, sources: snapshot.sources, generatedAt: snapshot.generatedAt };
  });

export const getBriefing = createServerFn({ method: "GET" }).handler(async () => {
  const { loadSnapshot } = await import("./sources.server");
  const { buildBriefing } = await import("./briefing");
  return buildBriefing(await loadSnapshot());
});

export const explainWorldEvent = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const id = input && typeof input === "object" && "id" in input ? String((input as { id: unknown }).id) : "";
    if (!/^[\w.-]{3,180}$/.test(id)) throw new Error("Invalid event id");
    return { id };
  })
  .handler(async ({ data }) => {
    const { explainEvent } = await import("./explain.server");
    return explainEvent(data.id);
  });
