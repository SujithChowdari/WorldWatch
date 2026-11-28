import { createFileRoute } from "@tanstack/react-router";
import { allCountries } from "@/lib/worldwatch/countries";

const PATHS = ["/", "/world", "/events", "/briefing/today", "/about", "/sources", "/privacy", "/terms", "/category/earthquakes", "/category/wildfires", "/category/weather", "/category/news"];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const urls = [
          ...PATHS,
          ...allCountries().map((country) => `/country/${country.code}`),
        ];
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}
</urlset>`;
        return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
      },
    },
  },
});
