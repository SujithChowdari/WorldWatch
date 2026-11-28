import { createFileRoute, Link } from "@tanstack/react-router";
import { Explorer, SourceStrip } from "@/components/worldwatch/explorer";
import { Footer, Shell } from "@/components/worldwatch/shell";
import { getBriefing, getSnapshot } from "@/lib/worldwatch/events.functions";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [snapshot, briefing] = await Promise.all([getSnapshot(), getBriefing()]);
    return { snapshot, briefing };
  },
  head: () => ({
    meta: [
      { title: "WorldWatch — What’s happening around the world?" },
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
  return (
    <Shell>
      <Explorer snapshot={snapshot} />
      <SourceStrip snapshot={snapshot} />
      <section className="border-t border-line px-4 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl text-fg">Today’s briefing</h2>
              <p className="mt-1 max-w-xl text-sm text-muted">{briefing.coveragePeriod}</p>
            </div>
            <Link to="/briefing/today" className="text-sm text-accent">
              Read it
            </Link>
          </div>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {briefing.natural.slice(0, 1).map((item) => (
              <Preview key={item.title} kicker="Natural" title={item.title} />
            ))}
            {briefing.environmental.slice(0, 1).map((item) => (
              <Preview key={item.title} kicker="Environmental" title={item.title} />
            ))}
            {briefing.developments.slice(0, 1).map((item) => (
              <Preview key={item.title} kicker="Developments" title={item.title} />
            ))}
          </ul>
        </div>
      </section>
      <Footer />
    </Shell>
  );
}

function Preview({ kicker, title }: { kicker: string; title: string }) {
  return (
    <li className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-xs tracking-wide text-muted">{kicker}</p>
      <p className="mt-2 text-sm leading-relaxed">{title}</p>
    </li>
  );
}
