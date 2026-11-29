import { createFileRoute } from "@tanstack/react-router";
import { applyQuery, matchesQuery, type TimeWindow } from "@/lib/worldwatch/filter";
import { loadSnapshot } from "@/lib/worldwatch/sources.server";
import type { EventCategory } from "@/lib/worldwatch/types";

const buckets = new Map<string, number[]>();

function allowed(request: Request): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const hits = (buckets.get(ip) ?? []).filter((stamp) => stamp > now - 60_000);
  if (hits.length >= 60) {
    buckets.set(ip, hits);
    return false;
  }
  hits.push(now);
  buckets.set(ip, hits);
  return true;
}

export const Route = createFileRoute("/api/worldwatch/events")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!allowed(request)) {
          return Response.json({ data: [], meta: null, error: "Too many requests" }, { status: 429 });
        }
        const url = new URL(request.url);
        const categoryRaw = url.searchParams.get("category") ?? "all";
        const windowRaw = url.searchParams.get("window") ?? "all";
        const categories = new Set(["earthquake", "wildfire", "weather", "news", "space", "place", "all"]);
        const windows = new Set(["1h", "6h", "24h", "7d", "all"]);
        if (!categories.has(categoryRaw) || !windows.has(windowRaw)) {
          return Response.json({ data: [], meta: null, error: "Invalid query" }, { status: 400 });
        }
        const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") ?? 50) || 50));
        const country = (url.searchParams.get("country") ?? "").replace(/[^a-zA-Z]/g, "").slice(0, 3).toUpperCase();
        const search = (url.searchParams.get("search") ?? "").slice(0, 80);
        const snapshot = await loadSnapshot();
        const query = {
          category: categoryRaw as EventCategory | "all",
          window: windowRaw as TimeWindow,
          country: country || undefined,
          search: search || undefined,
        };
        const matched = snapshot.events.filter((event) => matchesQuery(event, query));
        const data = applyQuery(snapshot.events, { ...query, limit });
        return Response.json(
          {
            data,
            meta: {
              count: data.length,
              matched: matched.length,
              generatedAt: snapshot.generatedAt,
              lastUpdatedAt: snapshot.generatedAt,
              sources: snapshot.sources,
              stale: snapshot.sources.some((source) => source.stale),
            },
            error: null,
          },
          { headers: { "Cache-Control": "public, max-age=30" } },
        );
      },
    },
  },
});
