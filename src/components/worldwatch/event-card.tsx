import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { CATEGORY_LABEL, dotClass, placeLabel, whenLabel } from "@/lib/worldwatch/format";
import type { WorldEvent } from "@/lib/worldwatch/types";

export function EventCard({
  event,
  selected,
  onSelect,
}: {
  event: WorldEvent;
  selected?: boolean;
  onSelect?: (event: WorldEvent) => void;
}) {
  const stamp = event.occurredAt ?? event.publishedAt;
  const card = useRef<HTMLElement>(null);
  const readable = event.location.latitude === undefined;

  useEffect(() => {
    if (selected) card.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  return (
    <article
      ref={card}
      className={
        selected
          ? "rounded-xl border border-accent bg-surface-2 p-3"
          : "rounded-xl border border-line bg-surface p-3"
      }
    >
      <div className="flex items-center gap-2 text-xs tracking-wide text-muted">
        <span className={`size-2 shrink-0 rounded-full ${dotClass(event.category)}`} aria-hidden="true" />
        <span>{CATEGORY_LABEL[event.category]}</span>
        <time className="ml-auto tabular-nums" dateTime={stamp ?? undefined}>
          {whenLabel(stamp)}
        </time>
      </div>
      <h3 className="mt-1 text-sm leading-snug text-fg">{event.title}</h3>
      <p className="mt-0.5 text-xs text-muted">{placeLabel(event)}</p>
      <p className={selected ? "mt-1 text-xs leading-relaxed text-fg/90" : "mt-1 line-clamp-2 text-xs leading-relaxed text-fg/90"}>
        {event.summary}
      </p>
      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted">
        <span>{event.source.name}</span>
        {event.significance ? <span>{event.significance.label}</span> : null}
      </div>
      {selected ? (
        <dl className="mt-2 space-y-1 text-xs text-muted">
          <div className="flex justify-between gap-3">
            <dt>Occurred</dt>
            <dd className="tabular-nums text-fg">{whenLabel(event.occurredAt)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Published</dt>
            <dd className="tabular-nums text-fg">{whenLabel(event.publishedAt)}</dd>
          </div>
        </dl>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-2">
        {onSelect ? (
          <button
            type="button"
            onClick={() => onSelect(event)}
            className="h-7 rounded-full bg-surface-2 px-3 text-xs text-fg"
          >
            {selected ? "Close" : readable ? "Read" : "Show on map"}
          </button>
        ) : null}
        <Link
          to="/events/$eventId"
          params={{ eventId: event.id }}
          className="inline-flex h-7 items-center rounded-full px-3 text-xs text-accent"
        >
          Details
        </Link>
        {selected ? (
          <a
            href={event.source.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-7 items-center rounded-full px-3 text-xs text-accent"
          >
            Source
          </a>
        ) : null}
      </div>
    </article>
  );
}
