import { createFileRoute } from "@tanstack/react-router";
import { Explorer } from "@/components/worldwatch/explorer";
import { getBriefing, getSnapshot } from "@/lib/worldwatch/events.functions";

export const Route = createFileRoute("/events/")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 80) : "",
  }),
  loader: async () => {
    const [snapshot, briefing] = await Promise.all([getSnapshot(), getBriefing()]);
    return { snapshot, briefing };
  },
  head: () => ({
    meta: [
      { title: "Events — Watch The World" },
      {
        name: "description",
        content: "Recent public events on the globe, with source, time and place.",
      },
    ],
  }),
  component: EventsPage,
});

function EventsPage() {
  const { snapshot, briefing } = Route.useLoaderData();
  const { q } = Route.useSearch();
  return <Explorer snapshot={snapshot} briefing={briefing} initialSearch={q} />;
}