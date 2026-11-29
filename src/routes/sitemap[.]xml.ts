import { createFileRoute } from "@tanstack/react-router";
import { allCountries } from "@/lib/worldwatch/countries";

const PATHS = ["/", "/world", "/events", "/briefing/today", "/about", "/sources", "/privacy", "/terms", "/category/earthquakes", "/category/wildfires", "/category/weather", "/category/news", "/category/space", "/category/places"];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const urls = [
          ...PATHS.map((path) => ({
            path,
            priority: path === "/" || path === "/events" ? "1.0" : path.startsWith("/category") ? "0.7" : "0.6",
            changefreq: "hourly",
          })),
          ...allCountries().map((country) => ({
            path: `/country/${country.code}`,
            priority: "0.4",
            changefreq: "daily",
          })),
        ];
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (item) =>
      `  <url><loc>${origin}${item.path}</loc><changefreq>${item.changefreq}</changefreq><priority>${item.priority}</priority></url>`,
  )
  .join("\n")}
</urlset>`;
        return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
      },
    },
  },
});
