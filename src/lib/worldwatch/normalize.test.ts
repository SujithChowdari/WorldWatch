import assert from "node:assert/strict";
import test from "node:test";
import { countryFromPlace } from "./countries.ts";
import { applyQuery } from "./filter.ts";
import {
  dedupeByHeadline,
  firmsObservedAt,
  isValidCoordinate,
  locationFromNamedPlace,
  safeEventId,
  toIso,
} from "./normalize.ts";
import type { WorldEvent } from "./types.ts";

function news(title: string, source: string, url: string): WorldEvent {
  return {
    id: safeEventId("news", url),
    sourceId: "news",
    sourceEventId: url,
    category: "news",
    title,
    summary: "Headline as published.",
    location: {},
    occurredAt: null,
    publishedAt: "2026-11-28T00:00:00.000Z",
    updatedAt: null,
    fetchedAt: "2026-11-28T01:00:00.000Z",
    measurements: {},
    significance: null,
    verificationStatus: "unverified",
    source: { name: source, url, attribution: source },
    alsoReportedBy: [],
    tags: [],
  };
}

test("rejects coordinates outside the valid range", () => {
  assert.equal(isValidCoordinate(0, 0), true);
  assert.equal(isValidCoordinate(-90, -180), true);
  assert.equal(isValidCoordinate(90.1, 10), false);
  assert.equal(isValidCoordinate(10, 181), false);
  assert.equal(isValidCoordinate(Number.NaN, 10), false);
});

test("does not invent a timestamp from an invalid FIRMS clock", () => {
  assert.equal(firmsObservedAt("2026-11-28", "1342"), "2026-11-28T13:42:00.000Z");
  assert.equal(firmsObservedAt("2026-11-28", "45"), "2026-11-28T00:45:00.000Z");
  assert.equal(firmsObservedAt("yesterday", "1200"), null);
  assert.equal(firmsObservedAt("2026-11-28", "2460"), null);
  assert.equal(toIso("not-a-date"), null);
});

test("country comes from the source place label, not a nearby coordinate", () => {
  assert.deepEqual(countryFromPlace("12 km SSE of Petrolia, California"), {
    code: "US",
    name: "United States",
  });
  assert.deepEqual(countryFromPlace("South of the Fiji Islands"), null);
  assert.equal(countryFromPlace("Georgia"), null);
  const located = locationFromNamedPlace("Near Concepción, Chile", 999, 10);
  assert.equal(located.countryCode, "CL");
  assert.equal(located.latitude, undefined);
});

test("event ids are deterministic and url-safe", () => {
  assert.equal(safeEventId("usgs", "us7000abcd"), safeEventId("usgs", "us7000abcd"));
  assert.equal(safeEventId("firms", "-12.5,160.2,2026-11-28").includes(" "), false);
});

test("identical headlines collapse and keep the other publisher", () => {
  const merged = dedupeByHeadline([
    news("Storm floods coastal roads in the north", "BBC World", "https://bbc.test/a"),
    news("Storm floods coastal roads in the north", "The Guardian", "https://guardian.test/b"),
    news("A different story about markets today", "CNA", "https://cna.test/c"),
  ]);
  const storm = merged.find((event) => event.title.startsWith("Storm"));
  assert.ok(storm);
  assert.equal(storm.alsoReportedBy.length, 1);
  assert.equal(storm.alsoReportedBy[0]?.name, "The Guardian");
  assert.equal(merged.length, 2);
});

test("time window drops events with no timestamp", () => {
  const event = news("Quiet headline about a city council", "BBC World", "https://bbc.test/z");
  event.publishedAt = null;
  const kept = applyQuery(
    [{ ...event, publishedAt: "2026-11-28T10:00:00.000Z" }, event],
    { window: "24h" },
    Date.parse("2026-11-28T12:00:00.000Z"),
  );
  assert.equal(kept.length, 1);
});
