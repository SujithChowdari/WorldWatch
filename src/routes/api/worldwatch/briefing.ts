import { createFileRoute } from "@tanstack/react-router";
import { buildBriefing } from "@/lib/worldwatch/briefing";
import { loadSnapshot } from "@/lib/worldwatch/sources.server";

export const Route = createFileRoute("/api/worldwatch/briefing")({
  server: {
    handlers: {
      GET: async () => {
        const briefing = buildBriefing(await loadSnapshot());
        return Response.json({ data: briefing, error: null }, { headers: { "Cache-Control": "public, max-age=60" } });
      },
    },
  },
});
