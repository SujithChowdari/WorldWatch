import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { applyQuery, type TimeWindow } from "@/lib/worldwatch/filter";
import { CATEGORY_LABEL, dotClass, placeLabel, whenLabel } from "@/lib/worldwatch/format";
import type { DailyBriefing, EventCategory, WorldEvent, WorldSnapshot } from "@/lib/worldwatch/types";
import { EventCard } from "./event-card";
import { EventMap } from "./event-map";
import { ExplainButton } from "./explain";
import { Shell } from "./shell";

const WINDOWS: { id: TimeWindow; label: string }[] = [
  { id: "1h", label: "1h" },
  { id: "6h", label: "6h" },
  { id: "24h", label: "24h" },
  { id: "7d", label: "7d" },
  { id: "all", label: "All" },
];

const CATS: { id: EventCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "earthquake", label: "Quakes" },
  { id: "wildfire", label: "Hotspots" },
  { id: "weather", label: "Storms" },
  { id: "news", label: "News" },
];

export function Explorer({
  snapshot,
  briefing,
  initialCategory = "all",
  initialCountry = "",
  initialSearch = "",
  lockCategory = false,
}: {
  snapshot: WorldSnapshot;
  briefing?: DailyBriefing;
  initialCategory?: EventCategory | "all";
  initialCountry?: string;
  initialSearch?: string;
  lockCategory?: boolean;
}) {
  const [category, setCategory] = useState<EventCategory | "all">(initialCategory);
  const [window, setWindow] = useState<TimeWindow>("all");
  const [search, setSearch] = useState(initialSearch);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  const list = useMemo(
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
  const mapped = useMemo(
    () =>
      applyQuery(snapshot.events, {
        category,
        window,
        search,
        country: initialCountry || undefined,
        limit: 1000,
      }).filter((event) => event.location.latitude !== undefined && event.location.longitude !== undefined),
    [snapshot.events, category, window, search, initialCountry],
  );

  const selected = mapped.find((event) => event.id === selectedId) ?? list.find((event) => event.id === selectedId) ?? null;
  const quiet = snapshot.sources.filter((source) => !source.ok && !source.stale);
  const counts = countCategories(snapshot.events);

  return (
    <Shell
      events={
        <Tools
          snapshot={snapshot}
          briefing={briefing}
          filtered={list}
          mappedCount={mapped.length}
          counts={counts}
          category={category}
          setCategory={setCategory}
          lockCategory={lockCategory}
          window={window}
          setWindow={setWindow}
          search={search}
          setSearch={setSearch}
          selected={selected}
          setSelectedId={setSelectedId}
          quiet={quiet}
          onReset={() => setResetSignal((value) => value + 1)}
        />
      }
    >
      <div className="view-stage relative min-h-0">
        <EventMap events={mapped} selectedId={selectedId} onSelect={setSelectedId} resetSignal={resetSignal} />
      </div>
    </Shell>
  );
}

function Tools({
  snapshot,
  briefing,
  filtered,
  mappedCount,
  counts,
  category,
  setCategory,
  lockCategory,
  window,
  setWindow,
  search,
  setSearch,
  selected,
  setSelectedId,
  quiet,
  onReset,
}: {
  snapshot: WorldSnapshot;
  briefing?: DailyBriefing;
  filtered: WorldEvent[];
  mappedCount: number;
  counts: Record<EventCategory, number>;
  category: EventCategory | "all";
  setCategory: (value: EventCategory | "all") => void;
  lockCategory: boolean;
  window: TimeWindow;
  setWindow: (value: TimeWindow) => void;
  search: string;
  setSearch: (value: string) => void;
  selected: WorldEvent | null;
  setSelectedId: (id: string | null) => void;
  quiet: WorldSnapshot["sources"];
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col lg:h-full lg:min-h-0 lg:flex-1">
      <div className="shrink-0 space-y-2 border-b border-line px-3 py-2">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="font-display text-lg leading-none">Events</h1>
          <button type="button" onClick={onReset} className="text-xs text-accent">
            Reset view
          </button>
        </div>
        <p className="text-[11px] leading-snug tabular-nums text-muted">
          {counts.earthquake} quakes · {counts.wildfire} hotspots · {counts.weather} storms · {counts.news} headlines ·{" "}
          {whenLabel(snapshot.generatedAt)}
        </p>
        <label className="block">
          <span className="sr-only">Search events</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search place, source, headline"
            className="h-8 w-full rounded-lg border border-line bg-bg px-2.5 text-xs text-fg placeholder:text-muted"
          />
        </label>
        <fieldset>
          <legend className="text-[11px] text-muted">Events</legend>
          <div className="filter-grid mt-1" role="group" aria-label="Event category">
            {CATS.filter((item) => !lockCategory || item.id === category || item.id === "all").map((item) => (
              <FilterButton key={item.id} pressed={category === item.id} onClick={() => setCategory(item.id)}>
                {item.label}
              </FilterButton>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-[11px] text-muted">When</legend>
          <div className="filter-grid mt-1" role="group" aria-label="Time window">
            {WINDOWS.map((item) => (
              <FilterButton key={item.id} pressed={window === item.id} onClick={() => setWindow(item.id)}>
                {item.label}
              </FilterButton>
            ))}
          </div>
        </fieldset>
        <p className="text-[11px] text-muted">
          {mappedCount} on the globe
          {filtered.length - mappedCount > 0 ? ` · ${filtered.length - mappedCount} without a point` : ""}
        </p>
        {quiet.length > 0 ? (
          <p className="text-[11px] leading-snug text-muted">
            No response from {quiet.map((source) => source.name).join(" and ")}. The other feeds are still shown.
          </p>
        ) : null}
      </div>
      <div className="events-scroll space-y-2 p-3 pb-24 lg:pb-3">
        {selected ? <SelectedDetail event={selected} onClose={() => setSelectedId(null)} /> : null}
        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-line bg-bg p-4 text-sm text-muted">
            Nothing in this window matched. Widen When, or another feed may still be loading its first snapshot.
          </p>
        ) : (
          filtered.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              selected={event.id === selected?.id}
              onSelect={(item) => setSelectedId(item.id)}
            />
          ))
        )}
        {briefing ? <BriefingTease briefing={briefing} /> : null}
      </div>
    </div>
  );
}

function FilterButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={pressed ? "bg-accent font-medium text-accent-ink" : "text-muted hover:text-fg"}
    >
      {children}
    </button>
  );
}

function countCategories(events: WorldEvent[]): Record<EventCategory, number> {
  const counts: Record<EventCategory, number> = { earthquake: 0, wildfire: 0, weather: 0, news: 0 };
  for (const event of events) counts[event.category] += 1;
  return counts;
}

function SelectedDetail({ event, onClose }: { event: WorldEvent; onClose: () => void }) {
  return (
    <div className="rounded-2xl border border-line bg-bg p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-xs tracking-wide text-muted">
            <span className={`size-2 rounded-full ${dotClass(event.category)}`} aria-hidden="true" />
            {CATEGORY_LABEL[event.category]}
          </p>
          <h2 className="mt-1 text-lg text-fg">{event.title}</h2>
        </div>
        <button type="button" onClick={onClose} className="min-h-11 px-2 text-sm text-muted">
          Close
        </button>
      </div>
      <p className="mt-2 text-sm text-muted">{placeLabel(event)}</p>
      <p className="mt-2 text-sm leading-relaxed">{event.summary}</p>
      <dl className="mt-3 space-y-1 text-xs text-muted">
        <div className="flex justify-between gap-3">
          <dt>Occurred</dt>
          <dd className="tabular-nums text-fg">{whenLabel(event.occurredAt)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Published</dt>
          <dd className="tabular-nums text-fg">{whenLabel(event.publishedAt)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Updated</dt>
          <dd className="tabular-nums text-fg">{whenLabel(event.updatedAt)}</dd>
        </div>
      </dl>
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
          className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm"
        >
          {event.source.name}
        </a>
      </div>
      <ExplainButton eventId={event.id} />
    </div>
  );
}

function BriefingTease({ briefing }: { briefing: DailyBriefing }) {
  const lines = [
    briefing.natural[0]?.title,
    briefing.environmental[0]?.title,
    briefing.developments[0]?.title,
  ].filter(Boolean);
  return (
    <section className="rounded-2xl border border-line bg-bg p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg text-fg">Today’s briefing</h2>
        <Link to="/briefing/today" className="text-sm text-fg">
          Read
        </Link>
      </div>
      <p className="mt-1 text-xs text-muted">{briefing.coveragePeriod}</p>
      <ul className="mt-3 space-y-2">
        {lines.map((title) => (
          <li key={title} className="text-sm leading-relaxed">
            {title}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SourceStrip({ snapshot }: { snapshot: WorldSnapshot }) {
  return (
    <section className="border-t border-line px-4 py-6">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-xl text-fg">What this snapshot covers</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {snapshot.sources.map((source) => (
            <li key={source.id} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base text-fg">{source.name}</h3>
                <span className="text-xs text-muted">{source.ok ? (source.stale ? "Stale" : "Live") : "No response"}</span>
              </div>
              <p className="mt-2 text-sm tabular-nums text-fg">{source.eventCount} records</p>
              <p className="mt-1 text-sm text-muted">{source.coverage}</p>
              <p className="mt-2 text-xs text-muted">
                Updated {whenLabel(source.fetchedAt)}
                {source.error ? " · did not answer" : ""}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
