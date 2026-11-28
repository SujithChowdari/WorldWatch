import { createFileRoute } from "@tanstack/react-router";
import { Explorer } from "@/components/worldwatch/explorer";
import { getBriefing, getSnapshot } from "@/lib/worldwatch/events.functions";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [snapshot, briefing] = await Promise.all([getSnapshot(), getBriefing()]);
    return { snapshot, briefing };
  },
  head: () => ({
    meta: [
      { title: "Watch The World" },
      {
        name: "description",
        content:
          "Explore live earthquakes, satellite hotspots, severe weather and attributed headlines on a public world map.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const { snapshot, briefing } = Route.useLoaderData();
  return <Explorer snapshot={snapshot} briefing={briefing} />;
}
