import { createFileRoute } from "@tanstack/react-router";
import { explainEvent } from "@/lib/worldwatch/explain.server";

export const Route = createFileRoute("/api/worldwatch/explain")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ data: null, error: "Expected JSON" }, { status: 400 });
        }
        const id = body && typeof body === "object" && "id" in body ? String((body as { id: unknown }).id) : "";
        if (!/^[\w.-]{3,180}$/.test(id)) {
          return Response.json({ data: null, error: "Invalid event id" }, { status: 400 });
        }
        const result = await explainEvent(id);
        if (!result.ok) return Response.json({ data: null, error: result.error }, { status: 422 });
        return Response.json({ data: result.explanation, error: null });
      },
    },
  },
});
