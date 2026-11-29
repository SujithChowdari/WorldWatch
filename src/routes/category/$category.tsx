import { createFileRoute, notFound } from "@tanstack/react-router";
import { Explorer } from "@/components/worldwatch/explorer";
import { getSnapshot } from "@/lib/worldwatch/events.functions";
import { CATEGORY_LABEL } from "@/lib/worldwatch/format";
import { pageMeta } from "@/lib/worldwatch/seo";
import type { EventCategory } from "@/lib/worldwatch/types";

const SLUGS: Record<string, EventCategory> = {
  earthquakes: "earthquake",
  earthquake: "earthquake",
  wildfires: "wildfire",
  wildfire: "wildfire",
  weather: "weather",
  news: "news",
  space: "space",
  places: "place",
  place: "place",
};

const COPY: Record<EventCategory, string> = {
  earthquake: "Live earthquakes of magnitude 4.5 and above from the USGS, shown on a public world globe.",
  wildfire: "NASA FIRMS satellite hotspots from the latest global scene. A hotspot is a detection, not a confirmed wildfire.",
  weather: "Severe weather alerts from the U.S. National Weather Service, with open environmental alerts when those feeds answer.",
  news: "Headlines from BBC, The Guardian, Al Jazeera, CNA and Africanews. No coordinates are guessed from a story.",
  space: "Recent NOAA Space Weather Prediction Center alerts. They describe Earth as a whole and are not placed on the map.",
  place: "Conflict zones appear only when a current headline names that area. The pin is the area, not the site of an incident, and it is not a threat score.",
};

export const Route = createFileRoute("/category/$category")({
  loader: async ({ params }) => {
    const category = SLUGS[params.category];
    if (!category) throw notFound();
    return { category, snapshot: await getSnapshot() };
  },
  head: ({ loaderData, params }) =>
    pageMeta({
      title: loaderData
        ? `${CATEGORY_LABEL[loaderData.category]} events — Watch The World`
        : "Category — Watch The World",
      description: loaderData ? COPY[loaderData.category] : "Public events from one category.",
      path: `/category/${params.category}`,
    }),
  component: CategoryPage,
});

function CategoryPage() {
  const { category, snapshot } = Route.useLoaderData();
  return <Explorer snapshot={snapshot} initialCategory={category} lockCategory />;
}
