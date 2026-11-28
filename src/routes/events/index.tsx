import { createFileRoute } from "@tanstack/react-router";
import { Explorer } from "@/components/worldwatch/explorer";
import { getBriefing, getSnapshot } from "@/lib/worldwatch/events.functions";
import { pageMeta } from "@/lib/worldwatch/seo";

export const Route = createFileRoute("/events/")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 80) : "",
  }),
  loader: async () => {
    const [snapshot, briefing] = await Promise.all([getSnapshot(), getBriefing()]);
    return { snapshot, briefing };
  },
  head: () =>
    pageMeta({
      title: "Live earthquakes, hotspots and storms — Watch The World",
      description:
        "Watch earthquakes, NASA satellite hotspots and severe storms on one public globe. Each event keeps the time, place and source it came from.",
      path: "/events",
    }),
  component: EventsPage,
});

function EventsPage() {
  const { snapshot, briefing } = Route.useLoaderData();
  const { q } = Route.useSearch();
  return <Explorer snapshot={snapshot} briefing={briefing} initialSearch={q} />;
}