import { createFileRoute } from "@tanstack/react-router";
import { adminCookie } from "@/lib/admin.server";

export const Route = createFileRoute("/api/admin/logout")({
  server: {
    handlers: {
      POST: async () => {
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: {
            "Set-Cookie": adminCookie("", 0),
            "Content-Type": "application/json",
          },
        });
      },
    },
  },
});
