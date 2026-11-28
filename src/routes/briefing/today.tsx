import { createFileRoute, Link } from "@tanstack/react-router";
import { Footer, Shell } from "@/components/worldwatch/shell";
import { getBriefing } from "@/lib/worldwatch/events.functions";
import { pageMeta } from "@/lib/worldwatch/seo";
import type { BriefingItem } from "@/lib/worldwatch/types";

export const Route = createFileRoute("/briefing/today")({
  loader: () => getBriefing(),
  head: () =>
    pageMeta({
      title: "Today’s briefing — Watch The World",
      description:
        "A short public briefing of earthquakes, environmental alerts and headlines from the feeds that answered in the past day.",
      path: "/briefing/today",
    }),
  component: BriefingPage,
});

function BriefingPage() {
  const briefing = Route.useLoaderData();
  return (
    <Shell>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-sm text-accent">Daily briefing</p>
        <h1 className="mt-2 text-4xl">What the public feeds are showing</h1>
        <p className="mt-3 text-muted">{briefing.coveragePeriod}</p>
        <p className="mt-1 text-xs text-muted">Generated {briefing.generatedAt}. This is not a comprehensive briefing.</p>
        <Section title="Natural events" items={briefing.natural} empty="No magnitude 4.5+ earthquakes with a timestamp in this window." />
        <Section title="Environmental events" items={briefing.environmental} empty="No open weather alerts in this window." />
        <Section title="Developments" items={briefing.developments} empty="No headlines arrived from the wires." />
        <section className="mt-8">
          <h2 className="text-2xl">Places named by the sources</h2>
          {briefing.regional.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No source label included a country we recognise.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
              {briefing.regional.map((region) => (
                <li key={region.countryCode}>
                  <Link
                    to="/country/$countryCode"
                    params={{ countryCode: region.countryCode }}
                    className="flex min-h-12 items-center justify-between px-4 text-sm"
                  >
                    <span>{region.countryName}</span>
                    <span className="tabular-nums text-muted">{region.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="mt-8">
          <h2 className="text-2xl">Limits</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted">
            {briefing.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="mt-8">
          <h2 className="text-2xl">Sources in this snapshot</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {briefing.sources.map((source) => (
              <li key={source.name}>
                <a href={source.url} className="text-accent" target="_blank" rel="noreferrer">
                  {source.name}
                </a>
                <span className="text-muted"> — {source.ok ? (source.stale ? "stale cache" : "answered") : "did not answer"}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </Shell>
  );
}

function Section({ title, items, empty }: { title: string; items: BriefingItem[]; empty: string }) {
  return (
    <section className="mt-8">
      <h2 className="text-2xl">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-muted">{empty}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {items.map((item) => (
            <li key={`${item.title}-${item.sourceUrl}`} className="rounded-2xl border border-line bg-surface p-4">
              {item.eventId ? (
                <Link to="/events/$eventId" params={{ eventId: item.eventId }} className="text-base text-fg">
                  {item.title}
                </Link>
              ) : (
                <p className="text-base">{item.title}</p>
              )}
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.detail}</p>
              <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center text-sm text-accent">
                {item.sourceName}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
