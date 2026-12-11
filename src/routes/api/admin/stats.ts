import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";
import { verifyAdminSession } from "@/lib/admin.server";
import { ensureVisitsTable } from "@/lib/visits.server";

function getCookie(request: Request, name: string): string | null {
  const cookies = request.headers.get("cookie") || "";
  const match = cookies.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export const Route = createFileRoute("/api/admin/stats")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const session = getCookie(request, "admin_session");
        if (!verifyAdminSession(session)) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }
        try {
          await ensureVisitsTable();
          const sql = await getSql();
          const overallRows = await sql<
            { total: number; unique_visitors: number }
          >`select count(*)::int as total, count(distinct visitor_id)::int as unique_visitors from visits`;
          const overall = overallRows[0] ?? { total: 0, unique_visitors: 0 };

          const daily = await sql<
            { day: string; views: number; unique: number }
          >`
            select date_trunc('day', visited_at)::date::text as day,
                   count(*)::int as views,
                   count(distinct visitor_id)::int as unique
            from visits
            where visited_at >= now() - interval '90 days'
            group by day
            order by day desc
          `;

          const weekly = await sql<
            { week: string; views: number; unique: number }
          >`
            select date_trunc('week', visited_at)::date::text as week,
                   count(*)::int as views,
                   count(distinct visitor_id)::int as unique
            from visits
            group by week
            order by week desc
            limit 52
          `;

          const byUrl = await sql<
            { path: string; views: number; unique: number }
          >`
            select path,
                   count(*)::int as views,
                   count(distinct visitor_id)::int as unique
            from visits
            group by path
            order by views desc
            limit 100
          `;

          return Response.json({ overall, daily, weekly, byUrl });
        } catch (err) {
          console.error("[admin stats] failed", err);
          return Response.json({ error: "Failed to load stats" }, { status: 500 });
        }
      },
    },
  },
});
