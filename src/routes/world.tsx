import { createFileRoute } from "@tanstack/react-router";
import { Explorer } from "@/components/worldwatch/explorer";
import { getSnapshot } from "@/lib/worldwatch/events.functions";
import { pageMeta } from "@/lib/worldwatch/seo";

export const Route = createFileRoute("/world")({
  loader: () => getSnapshot(),
  head: () =>
    pageMeta({
      title: "World event globe — Watch The World",
      description: "Turn a public globe of earthquakes, satellite hotspots and severe weather alerts, each linked to its source.",
      path: "/world",
    }),
  component: WorldPage,
});

function WorldPage() {
  const snapshot = Route.useLoaderData();
  return <Explorer snapshot={snapshot} />;
}
