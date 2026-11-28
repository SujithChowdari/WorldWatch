import { Link } from "@tanstack/react-router";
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
  return (
    <article
      className={
        selected
          ? "rounded-2xl border border-accent bg-surface-2 p-4"
          : "rounded-2xl border border-line bg-surface p-4"
      }
    >
      <div className="flex items-center gap-2 text-xs tracking-wide text-muted">
        <span className={`size-2 shrink-0 rounded-full ${dotClass(event.category)}`} aria-hidden="true" />
        <span>{CATEGORY_LABEL[event.category]}</span>
        <time className="ml-auto tabular-nums" dateTime={stamp ?? undefined}>
          {whenLabel(stamp)}
        </time>
      </div>
      <h3 className="mt-2 text-base leading-snug text-fg">{event.title}</h3>
      <p className="mt-1 text-sm text-muted">{placeLabel(event)}</p>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-fg/90">{event.summary}</p>
      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
        <span>{event.source.name}</span>
        {event.significance ? <span>{event.significance.label}</span> : null}
      </div>
      <div className="mt-3 flex gap-2">
        {onSelect ? (
          <button
            type="button"
            onClick={() => onSelect(event)}
            className="min-h-11 rounded-full bg-surface-2 px-4 text-sm text-fg"
          >
            {event.location.latitude === undefined ? "Read" : "Show on map"}
          </button>
        ) : null}
        <Link
          to="/events/$eventId"
          params={{ eventId: event.id }}
          className="inline-flex min-h-11 items-center rounded-full px-4 text-sm text-accent"
        >
          Details
        </Link>
      </div>
    </article>
  );
}
