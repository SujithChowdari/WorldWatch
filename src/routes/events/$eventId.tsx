import { createFileRoute, Link } from "@tanstack/react-router";
import { Footer, Shell } from "@/components/worldwatch/shell";
import { getEvent } from "@/lib/worldwatch/events.functions";
import { absoluteTime, placeLabel, recordLabel, verificationLabel } from "@/lib/worldwatch/format";
import { pageMeta } from "@/lib/worldwatch/seo";

export const Route = createFileRoute("/events/$eventId")({
  loader: ({ params }) => getEvent({ data: { id: params.eventId } }),
  head: ({ loaderData, params }) => {
    const event = loaderData?.event;
    const description = (event?.summary ?? "Public event record with its original source.").slice(0, 180);
    return pageMeta({
      title: event ? `${event.title} — Watch The World` : "Event — Watch The World",
      description,
      path: `/events/${encodeURIComponent(params.eventId)}`,
    });
  },
  component: EventPage,
});

function EventPage() {
  const { event } = Route.useLoaderData();
  if (!event) {
    return (
      <Shell>
        <main className="mx-auto max-w-2xl px-4 py-16">
          <h1 className="text-3xl">This event is not in the current snapshot</h1>
          <p className="mt-3 text-muted">
            It may have aged out of the feed, or the source did not answer. Records are not kept once they leave the live window.
          </p>
          <Link to="/events" search={{ q: "" }} className="mt-6 inline-flex min-h-11 items-center text-accent">
            Back to events
          </Link>
        </main>
      </Shell>
    );
  }

  const rows = [
    ["Category", recordLabel(event)],
    ["Place", placeLabel(event)],
    ["Occurred", absoluteTime(event.occurredAt)],
    ["Published or observed", absoluteTime(event.publishedAt)],
    ["Source updated", absoluteTime(event.updatedAt)],
    ["Fetched", absoluteTime(event.fetchedAt)],
    ["Status", verificationLabel(event.verificationStatus)],
  ];

  return (
    <Shell>
      <main className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-sm text-muted">{recordLabel(event)}</p>
        <h1 className="mt-2 text-3xl leading-tight">{event.title}</h1>
        <p className="mt-4 leading-relaxed text-fg">{event.summary}</p>
        {event.tags.includes("conflict") ? (
          <p className="mt-3 text-sm text-muted">
            The pin marks the named area, not the place a headline says something happened.
          </p>
        ) : event.location.precision === "representative-area" ? (
          <p className="mt-3 text-sm text-muted">The map point represents an alert area, not a precise location.</p>
        ) : null}
        {event.location.latitude === undefined ? (
          <p className="mt-3 text-sm text-muted">No coordinates were published, so this record is not on the map.</p>
        ) : null}
        <dl className="mt-6 divide-y divide-line rounded-2xl border border-line">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_1fr]">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="text-sm">{value}</dd>
            </div>
          ))}
        </dl>
        {Object.keys(event.measurements).length > 0 ? (
          <section className="mt-6">
            <h2 className="text-xl">Measurements from the source</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {Object.entries(event.measurements).map(([key, value]) => (
                <li key={key} className="flex justify-between gap-4 border-b border-line py-2">
                  <span className="text-muted">{key}</span>
                  <span className="tabular-nums">{String(value)}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {event.significance ? (
          <p className="mt-4 text-sm text-muted">Source-defined note: {event.significance.label}. This is not a Watch The World severity score.</p>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={event.source.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-sm text-accent-ink">
            Open {event.source.name}
          </a>
          {event.location.countryCode ? (
            <Link
              to="/country/$countryCode"
              params={{ countryCode: event.location.countryCode }}
              className="inline-flex min-h-11 items-center rounded-full bg-surface-2 px-4 text-sm"
            >
              {event.location.countryName ?? event.location.countryCode}
            </Link>
          ) : null}
        </div>
        {event.alsoReportedBy.length > 0 ? (
          <section className="mt-6">
            <h2 className="text-xl">{event.tags.includes("reference") ? "Headlines naming it" : "Also carried by"}</h2>
            <ul className="mt-2 space-y-2 text-sm">
              {event.alsoReportedBy.map((source) => (
                <li key={source.url}>
                  <a href={source.url} className="text-accent" target="_blank" rel="noreferrer">
                    {source.name}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <p className="mt-6 text-xs text-muted">{event.source.attribution}</p>
      </main>
      <Footer />
    </Shell>
  );
}
