import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { applyQuery, type TimeWindow } from "@/lib/worldwatch/filter";
import { CATEGORY_LABEL, placeLabel, whenLabel } from "@/lib/worldwatch/format";
import type { EventCategory, WorldEvent, WorldSnapshot } from "@/lib/worldwatch/types";
import { EventCard } from "./event-card";
import { EventMap } from "./event-map";
import { ExplainButton } from "./explain";

const WINDOWS: { id: TimeWindow; label: string }[] = [
  { id: "1h", label: "1 hour" },
  { id: "6h", label: "6 hours" },
  { id: "24h", label: "24 hours" },
  { id: "7d", label: "7 days" },
  { id: "all", label: "All loaded" },
];

const CATS: { id: EventCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "earthquake", label: "Quakes" },
  { id: "wildfire", label: "Hotspots" },
  { id: "weather", label: "Weather" },
  { id: "news", label: "News" },
];

export function Explorer({
  snapshot,
  initialCategory = "all",
  initialCountry = "",
  initialSearch = "",
  lockCategory = false,
}: {
  snapshot: WorldSnapshot;
  initialCategory?: EventCategory | "all";
  initialCountry?: string;
  initialSearch?: string;
  lockCategory?: boolean;
}) {
  const [category, setCategory] = useState<EventCategory | "all">(initialCategory);
  const [window, setWindow] = useState<TimeWindow>("all");
  const [search, setSearch] = useState(initialSearch);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      applyQuery(snapshot.events, {
        category,
        window,
        search,
        country: initialCountry || undefined,
        limit: 80,
      }),
    [snapshot.events, category, window, search, initialCountry],
  );

  const mapped = filtered.filter((event) => event.location.latitude !== undefined);
  const selected = filtered.find((event) => event.id === selectedId) ?? null;
  const failed = snapshot.sources.filter((source) => !source.ok && !source.stale);
  const stale = snapshot.sources.filter((source) => source.stale);

  return (
    <div className="stage-lock flex flex-col lg:min-h-0 lg:flex-row">
      <div className="stage-map relative lg:min-h-0 lg:flex-1">
        <EventMap events={mapped} selectedId={selectedId} onSelect={setSelectedId} />
        <div className="pointer-events-none absolute left-3 top-3 max-w-sm">
          <div className="pointer-events-auto rounded-2xl border border-line bg-bg/85 p-4 backdrop-blur-md">
            <p className="font-display text-2xl leading-tight text-fg">What’s happening around the world?</p>
            <p className="mt-1 text-sm text-muted">
              Live public events, with the source attached. {mapped.length} mapped, {filtered.length - mapped.length} without coordinates.
            </p>
          </div>
        </div>
      </div>
      <aside className="flex w-full flex-col border-line lg:w-96 lg:border-l lg:overflow-hidden">
        <div className="space-y-3 border-b border-line p-4">
          <label className="block">
            <span className="sr-only">Search events</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search place, source, headline"
              className="min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-fg placeholder:text-muted"
            />
          </label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
            {CATS.filter((item) => !lockCategory || item.id === category || item.id === "all").map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
                className={
                  category === item.id
                    ? "min-h-10 rounded-full bg-accent px-3 text-sm text-accent-ink"
                    : "min-h-10 rounded-full bg-surface-2 px-3 text-sm text-fg"
                }
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Time window">
            {WINDOWS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={window === item.id}
                onClick={() => setWindow(item.id)}
                className={
                  window === item.id
                    ? "min-h-10 rounded-full bg-surface-2 px-3 text-sm text-accent"
                    : "min-h-10 rounded-full px-3 text-sm text-muted"
                }
              >
                {item.label}
              </button>
            ))}
          </div>
          {failed.length > 0 ? (
            <p className="text-sm text-fire">
              Unavailable: {failed.map((source) => source.name).join(", ")}. Other feeds are still shown.
            </p>
          ) : null}
          {stale.length > 0 ? (
            <p className="text-sm text-muted">
              Showing last good data for {stale.map((source) => source.name).join(", ")}.
            </p>
          ) : null}
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-4 pb-24 lg:pb-4">
          {selected ? <SelectedDetail event={selected} onClose={() => setSelectedId(null)} /> : null}
          {filtered.length === 0 ? (
            <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
              Nothing in this window matched. Widen the time range, or another feed may still be loading its first snapshot.
            </p>
          ) : (
            filtered.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                selected={event.id === selectedId}
                onSelect={(item) => setSelectedId(item.id)}
              />
            ))
          )}
        </div>
      </aside>
    </div>
  );
}

function SelectedDetail({ event, onClose }: { event: WorldEvent; onClose: () => void }) {
  return (
    <div className="rounded-2xl border border-accent/50 bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs tracking-wide text-muted">{CATEGORY_LABEL[event.category]}</p>
          <h2 className="mt-1 text-lg text-fg">{event.title}</h2>
        </div>
        <button type="button" onClick={onClose} className="min-h-11 px-2 text-sm text-muted">
          Close
        </button>
      </div>
      <p className="mt-2 text-sm text-muted">{placeLabel(event)}</p>
      <p className="mt-2 text-sm leading-relaxed">{event.summary}</p>
      <p className="mt-2 text-xs text-muted">{whenLabel(event.occurredAt ?? event.publishedAt)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          to="/events/$eventId"
          params={{ eventId: event.id }}
          className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-sm text-accent-ink"
        >
          Full record
        </Link>
        <a
          href={event.source.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center rounded-full bg-surface-2 px-4 text-sm"
        >
          {event.source.name}
        </a>
      </div>
      <ExplainButton eventId={event.id} />
    </div>
  );
}

export function SourceStrip({ snapshot }: { snapshot: WorldSnapshot }) {
  return (
    <section className="border-t border-line px-4 py-6">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-xl text-fg">What this snapshot covers</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {snapshot.sources.map((source) => (
            <li key={source.id} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base text-fg">{source.name}</h3>
                <span className="text-xs text-muted">{source.ok ? (source.stale ? "Stale" : "Live") : "Down"}</span>
              </div>
              <p className="mt-2 text-sm tabular-nums text-fg">{source.eventCount} records</p>
              <p className="mt-1 text-sm text-muted">{source.coverage}</p>
              <p className="mt-2 text-xs text-muted">
                Updated {whenLabel(source.fetchedAt)}
                {source.error ? ` · ${source.error}` : ""}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
