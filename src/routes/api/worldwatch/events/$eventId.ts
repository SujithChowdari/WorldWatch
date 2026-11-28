import { createFileRoute } from "@tanstack/react-router";
import { findEvent } from "@/lib/worldwatch/sources.server";

export const Route = createFileRoute("/api/worldwatch/events/$eventId")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const id = params.eventId;
        if (!/^[\w.-]{3,180}$/.test(id)) {
          return Response.json({ data: null, error: "Invalid event id" }, { status: 400 });
        }
        const event = await findEvent(id);
        if (!event) return Response.json({ data: null, error: "Not in the current snapshot" }, { status: 404 });
        return Response.json({ data: event, error: null });
      },
    },
  },
});
