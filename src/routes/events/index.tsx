import { createFileRoute } from "@tanstack/react-router";
import { Explorer } from "@/components/worldwatch/explorer";
import { getSnapshot } from "@/lib/worldwatch/events.functions";

export const Route = createFileRoute("/events/")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 80) : "",
  }),
  loader: () => getSnapshot(),
  head: () => ({
    meta: [
      { title: "Events — Watch The World" },
      { name: "description", content: "Recent public events with source, time and place. The list works without the map." },
    ],
  }),
  component: EventsPage,
});

function EventsPage() {
  const snapshot = Route.useLoaderData();
  const { q } = Route.useSearch();
  return <Explorer snapshot={snapshot} initialSearch={q} />;
}
