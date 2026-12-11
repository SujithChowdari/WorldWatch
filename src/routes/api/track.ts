import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";
import { ensureVisitsTable } from "@/lib/visits.server";

export const Route = createFileRoute("/api/track")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const path =
            typeof body.path === "string" ? body.path.slice(0, 500) : "/";
          const visitorId =
            typeof body.visitorId === "string"
              ? body.visitorId.slice(0, 100)
              : "anonymous";
          await ensureVisitsTable();
          const sql = await getSql();
          await sql`insert into visits (path, visitor_id) values (${path}, ${visitorId})`;
          return Response.json({ ok: true });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          console.error("[track] failed", err);
          return Response.json({ ok: false, error: message }, { status: 500 });
        }
      },
    },
  },
});
