import { createFileRoute } from "@tanstack/react-router";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  signAdminSession,
  adminCookie,
} from "@/lib/admin.server";

export const Route = createFileRoute("/api/admin/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const email = typeof body.email === "string" ? body.email.trim() : "";
          const password = typeof body.password === "string" ? body.password : "";
          if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
            const token = signAdminSession();
            return new Response(JSON.stringify({ ok: true }), {
              status: 200,
              headers: {
                "Set-Cookie": adminCookie(token),
                "Content-Type": "application/json",
              },
            });
          }
          return Response.json(
            { ok: false, error: "Invalid credentials" },
            { status: 401 },
          );
        } catch {
          return Response.json({ ok: false, error: "Bad request" }, { status: 400 });
        }
      },
    },
  },
});
