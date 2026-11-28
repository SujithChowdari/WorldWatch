import { createFileRoute, notFound } from "@tanstack/react-router";
import { Explorer } from "@/components/worldwatch/explorer";
import { Shell } from "@/components/worldwatch/shell";
import { getSnapshot } from "@/lib/worldwatch/events.functions";
import { CATEGORY_LABEL } from "@/lib/worldwatch/format";
import type { EventCategory } from "@/lib/worldwatch/types";

const SLUGS: Record<string, EventCategory> = {
  earthquakes: "earthquake",
  earthquake: "earthquake",
  wildfires: "wildfire",
  wildfire: "wildfire",
  weather: "weather",
  news: "news",
};

export const Route = createFileRoute("/category/$category")({
  loader: async ({ params }) => {
    const category = SLUGS[params.category];
    if (!category) throw notFound();
    return { category, snapshot: await getSnapshot() };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${CATEGORY_LABEL[loaderData.category]} — WorldWatch`
          : "Category — WorldWatch",
      },
      { name: "description", content: "Events from one public category, with the same source limits as the map." },
    ],
  }),
  component: CategoryPage,
});

function CategoryPage() {
  const { category, snapshot } = Route.useLoaderData();
  return (
    <Shell>
      <Explorer snapshot={snapshot} initialCategory={category} lockCategory />
    </Shell>
  );
}
