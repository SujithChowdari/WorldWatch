import assert from "node:assert/strict";
import test from "node:test";
import { referencePlaces } from "./places.ts";
import type { WorldEvent } from "./types.ts";

function news(title: string, when = "2026-11-29T00:00:00Z"): WorldEvent {
  return {
    id: title,
    sourceId: "news",
    sourceEventId: title,
    category: "news",
    title,
    summary: "",
    location: {},
    occurredAt: when,
    publishedAt: when,
    updatedAt: when,
    fetchedAt: when,
    measurements: {},
    significance: null,
    verificationStatus: "source-reported",
    source: { name: "BBC", url: "https://www.bbc.com/news/example", attribution: "BBC" },
    alsoReportedBy: [],
    tags: [],
  };
}

test("places with no current headline are left off the map", () => {
  const places = referencePlaces([news("Markets close higher in London")], "2026-11-29T01:00:00Z");
  assert.equal(places.length, 0);
});

test("a conflict zone is named as one and quotes the headline", () => {
  const places = referencePlaces([news("Kyiv reports overnight strikes")], "2026-11-29T01:00:00Z");
  const ukraine = places.find((event) => event.sourceEventId === "ukraine");
  assert.ok(ukraine);
  assert.equal(ukraine.title, "Conflict zone — Ukraine");
  assert.match(ukraine.summary, /Kyiv reports overnight strikes/);
  assert.equal(ukraine.tags.includes("conflict"), true);
  assert.equal(ukraine.occurredAt, "2026-11-29T00:00:00Z");
  assert.equal(ukraine.alsoReportedBy[0]?.name, "BBC: Kyiv reports overnight strikes");
});

test("a country name inside another name does not create a second zone", () => {
  const places = referencePlaces([news("Talks held in Somalia")], "2026-11-29T01:00:00Z");
  assert.equal(places.some((event) => event.sourceEventId === "sahel"), false);
  assert.equal(places.some((event) => event.sourceEventId === "somalia"), true);
});

test("a port appears only when a headline names that port", () => {
  const quiet = referencePlaces([news("Shipping shares rise")], "2026-11-29T01:00:00Z");
  assert.equal(quiet.some((event) => event.tags.includes("port")), false);
  const named = referencePlaces([news("Delays at the port of Singapore")], "2026-11-29T01:00:00Z");
  assert.equal(named.some((event) => event.sourceEventId === "singapore"), true);
});
