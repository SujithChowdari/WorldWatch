import { createFileRoute } from "@tanstack/react-router";
import { Explorer } from "@/components/worldwatch/explorer";
import { getSnapshot } from "@/lib/worldwatch/events.functions";

export const Route = createFileRoute("/world")({
  loader: () => getSnapshot(),
  head: () => ({
    meta: [
      { title: "World map — Watch The World" },
      { name: "description", content: "Full-screen public event map with category and time filters." },
    ],
  }),
  component: WorldPage,
});

function WorldPage() {
  const snapshot = Route.useLoaderData();
  return <Explorer snapshot={snapshot} />;
}
