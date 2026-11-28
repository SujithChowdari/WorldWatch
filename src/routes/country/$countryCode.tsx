import { createFileRoute, Link } from "@tanstack/react-router";
import { EventCard } from "@/components/worldwatch/event-card";
import { Footer, Shell } from "@/components/worldwatch/shell";
import { countryByCode } from "@/lib/worldwatch/countries";
import { getSnapshot } from "@/lib/worldwatch/events.functions";
import { applyQuery } from "@/lib/worldwatch/filter";
import { pageMeta } from "@/lib/worldwatch/seo";

export const Route = createFileRoute("/country/$countryCode")({
  loader: async ({ params }) => {
    const country = countryByCode(params.countryCode);
    const snapshot = await getSnapshot();
    return { country, snapshot, code: params.countryCode.toUpperCase() };
  },
  head: ({ loaderData, params }) =>
    pageMeta({
      title: loaderData?.country
        ? `${loaderData.country.name} events — Watch The World`
        : "Country events — Watch The World",
      description: loaderData?.country
        ? `Earthquakes, hotspots and alerts whose source label names ${loaderData.country.name}. Coordinates alone are not treated as a country.`
        : "Events whose source label names this country. Coordinates alone are not used.",
      path: `/country/${params.countryCode.toLowerCase()}`,
    }),
  component: CountryPage,
});

function CountryPage() {
  const { country, snapshot, code } = Route.useLoaderData();
  if (!country) {
    return (
      <Shell>
        <main className="mx-auto max-w-2xl px-4 py-16">
          <h1 className="text-3xl">Unknown country code</h1>
          <p className="mt-3 text-muted">Watch The World only lists countries it can name from source labels.</p>
        </main>
      </Shell>
    );
  }
  const events = applyQuery(snapshot.events, { country: code, limit: 40 });
  const news = events.filter((event) => event.category === "news");
  return (
    <Shell>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-sm text-muted">{country.code}</p>
        <h1 className="mt-1 text-4xl">{country.name}</h1>
        <p className="mt-3 max-w-xl text-muted">
          {events.length} events in the current snapshot whose source text names {country.name}. A point near the border is not assumed to belong here.
        </p>
        <Link to="/world" className="mt-4 inline-flex min-h-11 items-center text-sm text-accent">
          Open the world map
        </Link>
        <div className="mt-6 space-y-3">
          {events.length === 0 ? (
            <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
              No labelled events for {country.name} in this snapshot.
            </p>
          ) : (
            events.map((event) => <EventCard key={event.id} event={event} />)
          )}
        </div>
        {news.length === 0 ? (
          <p className="mt-6 text-sm text-muted">
            Headlines are not pinned to a country unless the publisher’s text names one. Most wires do not.
          </p>
        ) : null}
      </main>
      <Footer />
    </Shell>
  );
}
