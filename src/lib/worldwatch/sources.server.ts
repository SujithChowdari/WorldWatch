import { dedupeByHeadline, firmsObservedAt, locationFromNamedPlace, safeEventId, stripHtml, toIso, truncate } from "./normalize";
import { referencePlaces } from "./places";
import type { EventCategory, SourceHealth, WorldEvent, WorldSnapshot } from "./types";

const UA = "Watch The World/1.0 (public events reader)";

type CacheBox<T> = {
  data: T | null;
  fetchedAt: string | null;
  error: string | null;
  expires: number;
};

const boxes = new Map<string, CacheBox<WorldEvent[]>>();
const inflight = new Map<string, Promise<CacheBox<WorldEvent[]>>>();

async function readText(url: string, timeoutMs: number, headers?: Record<string, string>): Promise<string> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: { "User-Agent": UA, Accept: "*/*", ...headers },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

async function readJson<T>(url: string, timeoutMs: number, headers?: Record<string, string>): Promise<T> {
  const text = await readText(url, timeoutMs, headers);
  return JSON.parse(text) as T;
}

const NWS_HEADERS = {
  Accept: "application/geo+json",
  "User-Agent": "Watch The World public events (contact: sinusujith@gmail.com)",
};

const zonePointCache = new Map<string, { latitude: number; longitude: number } | null>();

async function mapLimit<T, R>(items: T[], limit: number, task: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const index = next;
        next += 1;
        results[index] = await task(items[index] as T);
      }
    }),
  );
  return results;
}

async function loadSource(
  id: string,
  ttlMs: number,
  load: () => Promise<WorldEvent[]>,
): Promise<{ events: WorldEvent[]; health: Omit<SourceHealth, "name" | "category" | "attribution" | "homepage" | "coverage" | "eventCount"> & { eventCount: number } }> {
  const now = Date.now();
  const cached = boxes.get(id);
  if (cached && cached.expires > now) {
    return {
      events: cached.data ?? [],
      health: {
        id,
        ok: cached.error === null && cached.data !== null,
        stale: cached.error !== null && cached.data !== null,
        fetchedAt: cached.fetchedAt,
        lastAttemptAt: cached.fetchedAt ?? new Date(now).toISOString(),
        error: cached.error,
        eventCount: cached.data?.length ?? 0,
      },
    };
  }

  let pending = inflight.get(id);
  if (!pending) {
    pending = (async () => {
      const attemptAt = new Date().toISOString();
      try {
        const data = await load();
        const box: CacheBox<WorldEvent[]> = {
          data,
          fetchedAt: attemptAt,
          error: null,
          expires: Date.now() + ttlMs,
        };
        boxes.set(id, box);
        return box;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Source request failed";
        const previous = boxes.get(id);
        const box: CacheBox<WorldEvent[]> = {
          data: previous?.data ?? null,
          fetchedAt: previous?.fetchedAt ?? null,
          error: message,
          expires: Date.now() + 60_000,
        };
        boxes.set(id, box);
        return box;
      } finally {
        inflight.delete(id);
      }
    })();
    inflight.set(id, pending);
  }

  const box = await pending;
  const attemptAt = new Date().toISOString();
  return {
    events: box.data ?? [],
    health: {
      id,
      ok: box.error === null,
      stale: box.error !== null && box.data !== null,
      fetchedAt: box.fetchedAt,
      lastAttemptAt: box.fetchedAt && box.error === null ? box.fetchedAt : attemptAt,
      error: box.error,
      eventCount: box.data?.length ?? 0,
    },
  };
}

function baseEvent(
  partial: Pick<WorldEvent, "sourceId" | "sourceEventId" | "category" | "title" | "summary" | "location" | "source"> &
    Partial<WorldEvent>,
): WorldEvent {
  const fetchedAt = partial.fetchedAt ?? new Date().toISOString();
  return {
    id: partial.id ?? safeEventId(partial.sourceId, partial.sourceEventId),
    sourceId: partial.sourceId,
    sourceEventId: partial.sourceEventId,
    category: partial.category,
    title: partial.title,
    summary: partial.summary,
    location: partial.location,
    occurredAt: partial.occurredAt ?? null,
    publishedAt: partial.publishedAt ?? null,
    updatedAt: partial.updatedAt ?? null,
    fetchedAt,
    measurements: partial.measurements ?? {},
    significance: partial.significance ?? null,
    verificationStatus: partial.verificationStatus ?? "source-reported",
    source: partial.source,
    alsoReportedBy: partial.alsoReportedBy ?? [],
    tags: partial.tags ?? [],
  };
}

type UsgsFeature = {
  id?: string;
  geometry?: { coordinates?: number[] };
  properties?: {
    mag?: number | null;
    place?: string | null;
    time?: number | null;
    updated?: number | null;
    url?: string | null;
    tsunami?: number | null;
    alert?: string | null;
    felt?: number | null;
    status?: string | null;
    type?: string | null;
    title?: string | null;
    depth?: number | null;
  };
};

async function loadEarthquakes(): Promise<WorldEvent[]> {
  const payload = await readJson<{ features?: UsgsFeature[] }>(
    "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson",
    10_000,
  );
  const fetchedAt = new Date().toISOString();
  const events: WorldEvent[] = [];
  for (const feature of payload.features ?? []) {
    const props = feature.properties ?? {};
    if (props.type && props.type !== "earthquake") continue;
    const coords = feature.geometry?.coordinates;
    const longitude = coords?.[0];
    const latitude = coords?.[1];
    const depth = coords?.[2];
    const magnitude = typeof props.mag === "number" ? props.mag : null;
    if (magnitude === null || latitude === undefined || longitude === undefined) continue;
    const place = props.place ?? "Location not named by USGS";
    const sourceId = String(feature.id ?? `${latitude},${longitude},${props.time ?? ""}`);
    const alert = props.alert && props.alert !== "null" ? props.alert : null;
    events.push(
      baseEvent({
        sourceId: "usgs",
        sourceEventId: sourceId,
        category: "earthquake",
        title: `M${magnitude.toFixed(1)} earthquake — ${place}`,
        summary: `USGS reported a magnitude ${magnitude.toFixed(1)} earthquake${props.place ? ` (${props.place})` : ""}.${typeof depth === "number" ? ` Depth ${depth.toFixed(1)} km.` : ""} Magnitude alone does not describe damage or casualties.`,
        location: locationFromNamedPlace(props.place, latitude, longitude, "source-point"),
        occurredAt: toIso(props.time),
        publishedAt: toIso(props.updated ?? props.time),
        updatedAt: toIso(props.updated),
        fetchedAt,
        measurements: {
          magnitude,
          ...(typeof depth === "number" ? { depthKm: Number(depth.toFixed(1)) } : {}),
          ...(typeof props.felt === "number" ? { feltReports: props.felt } : {}),
          ...(props.tsunami === 1 ? { tsunamiFlag: true } : {}),
        },
        significance: alert
          ? { label: `USGS PAGER alert: ${alert}`, sourceDefined: true }
          : null,
        verificationStatus: props.status === "reviewed" ? "officially-confirmed" : "source-reported",
        source: {
          name: "USGS",
          url: props.url || `https://earthquake.usgs.gov/earthquakes/eventpage/${sourceId}`,
          attribution: "U.S. Geological Survey Earthquake Hazards Program",
        },
        tags: ["usgs", props.status === "reviewed" ? "reviewed" : "automatic"],
      }),
    );
  }
  return events;
}

function parseCsvLine(line: string): string[] {
  return line.split(",").map((cell) => cell.trim());
}

async function loadFires(): Promise<WorldEvent[]> {
  const urls = [
    "https://firms.modaps.eosdis.nasa.gov/data/active_fire/modis-c6.1/csv/MODIS_C6_1_Global_24h.csv",
    "https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-20-viirs-c2/csv/J1_VIIRS_C2_Global_24h.csv",
  ];
  let text = "";
  let instrument = "VIIRS";
  let lastError: Error | null = null;
  for (const url of urls) {
    try {
      text = await readText(url, 20_000);
      if (text.includes("latitude") && text.length > 200) {
        instrument = url.includes("MODIS") ? "MODIS" : "VIIRS";
        break;
      }
      text = "";
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("FIRMS unavailable");
    }
  }
  if (!text) throw lastError ?? new Error("FIRMS feed empty");

  const lines = text.trim().split(/\r?\n/);
  const header = parseCsvLine(lines[0] ?? "");
  const index = (name: string) => header.indexOf(name);
  const latIdx = index("latitude");
  const lngIdx = index("longitude");
  const brightIdx = index("bright_ti4") >= 0 ? index("bright_ti4") : index("brightness");
  const confIdx = index("confidence");
  const dateIdx = index("acq_date");
  const timeIdx = index("acq_time");
  const frpIdx = index("frp");
  if (latIdx < 0 || lngIdx < 0) throw new Error("FIRMS columns missing");

  const fetchedAt = new Date().toISOString();
  const cells = new Map<string, WorldEvent & { frpSort: number }>();
  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i] ?? "");
    const latitude = Number(cols[latIdx]);
    const longitude = Number(cols[lngIdx]);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
    const frp = Number(cols[frpIdx] ?? "");
    const frpValue = Number.isFinite(frp) ? frp : 0;
    const cell = `${Math.round(latitude * 2) / 2}:${Math.round(longitude * 2) / 2}`;
    const existing = cells.get(cell);
    if (existing && existing.frpSort >= frpValue) continue;
    const date = cols[dateIdx] ?? "";
    const time = cols[timeIdx] ?? "";
    const confidence = cols[confIdx] || "not provided";
    const observed = firmsObservedAt(date, time);
    const idParts = `${latitude.toFixed(3)}_${longitude.toFixed(3)}_${date}_${time}`;
    const event = baseEvent({
      sourceId: "firms",
      sourceEventId: idParts,
      category: "wildfire",
      title: `Satellite hotspot near ${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
      summary: `NASA FIRMS (${instrument}) recorded a thermal hotspot here. This is a satellite observation, not confirmation of an active wildfire.`,
      location: locationFromNamedPlace(undefined, latitude, longitude, "source-point"),
      occurredAt: observed,
      publishedAt: observed,
      updatedAt: null,
      fetchedAt,
      measurements: {
        ...(Number.isFinite(Number(cols[brightIdx])) ? { brightness: Number(cols[brightIdx]) } : {}),
        ...(Number.isFinite(frp) ? { fireRadiativePower: frp } : {}),
        confidence,
        instrument,
      },
      significance: null,
      verificationStatus: "source-reported",
      source: {
        name: `NASA FIRMS (${instrument})`,
        url: "https://firms.modaps.eosdis.nasa.gov/",
        attribution: "NASA Fire Information for Resource Management System. Hotspot, not a confirmed fire.",
      },
      tags: ["hotspot", "not-a-confirmed-fire", instrument.toLowerCase()],
    });
    cells.set(cell, Object.assign(event, { frpSort: frpValue }));
  }

  return [...cells.values()]
    .sort((a, b) => b.frpSort - a.frpSort)
    .slice(0, 280)
    .map(({ frpSort: _frp, ...event }) => event);
}

type EonetEvent = {
  id?: string;
  title?: string;
  categories?: { id?: string; title?: string }[];
  geometry?: { type?: string; coordinates?: number[]; date?: string }[];
  sources?: { url?: string; id?: string }[];
};

const EONET_SKIP = new Set(["wildfires", "earthquakes"]);

async function loadEonet(): Promise<WorldEvent[]> {
  const payload = await readJson<{ events?: EonetEvent[] }>(
    "https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=80",
    8_000,
  );
  const fetchedAt = new Date().toISOString();
  const events: WorldEvent[] = [];
  for (const event of payload.events ?? []) {
    const categoryId = event.categories?.[0]?.id ?? "event";
    if (EONET_SKIP.has(categoryId)) continue;
    const geometry = event.geometry?.filter((item) => item.type === "Point" && item.coordinates) ?? [];
    const latest = geometry[geometry.length - 1];
    if (!latest?.coordinates) continue;
    const longitude = latest.coordinates[0];
    const latitude = latest.coordinates[1];
    if (latitude === undefined || longitude === undefined) continue;
    const categoryTitle = event.categories?.[0]?.title || "Environmental event";
    const sourceUrl = event.sources?.find((item) => item.url)?.url || "https://eonet.gsfc.nasa.gov/";
    const sourceEventId = String(event.id ?? event.title ?? sourceUrl);
    events.push(
      baseEvent({
        sourceId: "eonet",
        sourceEventId,
        category: "weather",
        title: event.title || categoryTitle,
        summary: `NASA EONET lists this as an open ${categoryTitle.toLowerCase()} event. The map point is the latest point the source published, not an outline of the whole event.`,
        location: locationFromNamedPlace(event.title, latitude, longitude, "source-point"),
        occurredAt: toIso(latest.date),
        publishedAt: toIso(latest.date),
        updatedAt: toIso(latest.date),
        fetchedAt,
        measurements: { eonetCategory: categoryTitle },
        significance: null,
        verificationStatus: "source-reported",
        source: {
          name: "NASA EONET",
          url: sourceUrl,
          attribution: "NASA Earth Observatory Natural Event Tracker",
        },
        tags: ["eonet", categoryId],
      }),
    );
  }
  return events;
}

function tag(xml: string, name: string): string {
  const match = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return stripHtml(match?.[1] ?? "");
}

async function loadGdacs(): Promise<WorldEvent[]> {
  const xml = await readText("https://www.gdacs.org/xml/rss.xml", 8_000);
  const fetchedAt = new Date().toISOString();
  const allowed: Record<string, string> = {
    TC: "Tropical cyclone",
    FL: "Flood",
    DR: "Drought",
  };
  const events: WorldEvent[] = [];
  const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
  for (const item of items) {
    const eventType = tag(item, "gdacs:eventtype");
    const label = allowed[eventType];
    if (!label) continue;
    const lat = Number(tag(item, "geo:lat"));
    const lng = Number(tag(item, "geo:long"));
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const title = tag(item, "title") || label;
    const country = tag(item, "gdacs:country").split(/[;,]/)[0]?.trim() ?? "";
    const alert = tag(item, "gdacs:alertlevel");
    const link = tag(item, "link") || "https://www.gdacs.org/";
    const eventId = tag(item, "gdacs:eventid");
    const episode = tag(item, "gdacs:episodeid");
    const place = country ? `${title} (${country})` : title;
    events.push(
      baseEvent({
        sourceId: "gdacs",
        sourceEventId: `${eventType}-${eventId}-${episode}`,
        category: "weather",
        title,
        summary: `GDACS published this as a ${label.toLowerCase()} alert${country ? ` for ${country}` : ""}. The point is the coordinate GDACS attached to the alert.`,
        location: locationFromNamedPlace(country || place, lat, lng, "source-point"),
        occurredAt: toIso(tag(item, "pubDate")),
        publishedAt: toIso(tag(item, "pubDate")),
        updatedAt: null,
        fetchedAt,
        measurements: { gdacsType: label, ...(alert ? { alertLevel: alert } : {}) },
        significance: alert ? { label: `GDACS alert: ${alert}`, sourceDefined: true } : null,
        verificationStatus: "source-reported",
        source: {
          name: "GDACS",
          url: link,
          attribution: "Global Disaster Alert and Coordination System",
        },
        tags: ["gdacs", eventType.toLowerCase()],
      }),
    );
  }
  return events;
}

type NwsFeature = {
  geometry?: { type?: string; coordinates?: unknown } | null;
  properties?: {
    id?: string;
    "@id"?: string;
    headline?: string;
    event?: string;
    severity?: string;
    effective?: string;
    sent?: string;
    expires?: string;
    areaDesc?: string;
    affectedZones?: string[];
  };
};

function representativePoint(geometry: NwsFeature["geometry"]): { latitude: number; longitude: number } | null {
  if (!geometry) return null;
  if (geometry.type === "Point" && Array.isArray(geometry.coordinates)) {
    const pair = geometry.coordinates as number[];
    const longitude = pair[0];
    const latitude = pair[1];
    if (typeof latitude === "number" && typeof longitude === "number") return { latitude, longitude };
  }
  const ring = ((): number[][] | null => {
    if (geometry.type === "Polygon" && Array.isArray(geometry.coordinates)) {
      const polygon = geometry.coordinates as number[][][];
      return polygon[0] ?? null;
    }
    if (geometry.type === "MultiPolygon" && Array.isArray(geometry.coordinates)) {
      const multi = geometry.coordinates as number[][][][];
      return multi[0]?.[0] ?? null;
    }
    return null;
  })();
  if (!ring || ring.length === 0) return null;
  let lat = 0;
  let lng = 0;
  let count = 0;
  for (const pair of ring) {
    if (typeof pair[0] !== "number" || typeof pair[1] !== "number") continue;
    lng += pair[0];
    lat += pair[1];
    count += 1;
  }
  if (count === 0) return null;
  return { latitude: lat / count, longitude: lng / count };
}

async function alertPoint(
  feature: NwsFeature,
): Promise<{ latitude: number; longitude: number; precision: "source-point" | "representative-area" } | null> {
  const direct = representativePoint(feature.geometry);
  if (direct) {
    return {
      ...direct,
      precision: feature.geometry?.type === "Point" ? "source-point" : "representative-area",
    };
  }
  const zone = feature.properties?.affectedZones?.find((url) => url.startsWith("https://api.weather.gov/"));
  if (!zone) return null;
  if (!zonePointCache.has(zone)) {
    try {
      const body = await readJson<{ geometry?: NwsFeature["geometry"] }>(zone, 8_000, NWS_HEADERS);
      zonePointCache.set(zone, representativePoint(body.geometry ?? null));
    } catch {
      zonePointCache.set(zone, null);
    }
  }
  const point = zonePointCache.get(zone);
  return point ? { ...point, precision: "representative-area" } : null;
}

async function loadNws(): Promise<WorldEvent[]> {
  const payload = await readJson<{ features?: NwsFeature[] }>(
    "https://api.weather.gov/alerts/active?status=actual&message_type=alert&severity=Extreme,Severe",
    12_000,
    NWS_HEADERS,
  );
  const fetchedAt = new Date().toISOString();
  const features = (payload.features ?? []).slice(0, 36);
  const located = await mapLimit(features, 6, async (feature) => ({ feature, place: await alertPoint(feature) }));
  const events: WorldEvent[] = [];
  for (const { feature, place } of located) {
    if (!place) continue;
    const props = feature.properties ?? {};
    const area = props.areaDesc || "United States";
    const headline = props.headline || props.event || "NWS weather alert";
    events.push(
      baseEvent({
        sourceId: "nws",
        sourceEventId: props.id || props["@id"] || headline,
        category: "weather",
        title: truncate(headline, 160),
        summary:
          place.precision === "representative-area"
            ? `NOAA/NWS issued this alert for ${area}. The map point is a representative centre of the alert zone, not a precise impact location. Coverage is the United States.`
            : `NOAA/NWS issued this alert for ${area}. Coverage is the United States.`,
        location: {
          ...locationFromNamedPlace(area, place.latitude, place.longitude, place.precision),
          countryCode: "US",
          countryName: "United States",
        },
        occurredAt: toIso(props.effective || props.sent),
        publishedAt: toIso(props.sent || props.effective),
        updatedAt: toIso(props.expires),
        fetchedAt,
        measurements: {
          ...(props.severity ? { nwsSeverity: props.severity } : {}),
          ...(props.event ? { nwsEvent: props.event } : {}),
        },
        significance: props.severity ? { label: `NWS severity: ${props.severity}`, sourceDefined: true } : null,
        verificationStatus: "officially-confirmed",
        source: {
          name: "NOAA / NWS",
          url: props["@id"] || "https://www.weather.gov/",
          attribution: "U.S. National Weather Service active alerts. United States only.",
        },
        tags: ["nws", "united-states"],
      }),
    );
  }
  return events;
}

const WIRES: { id: string; name: string; url: string }[] = [
  { id: "bbc", name: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
  { id: "guardian", name: "The Guardian", url: "https://www.theguardian.com/world/rss" },
  { id: "aljazeera", name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
  { id: "cna", name: "CNA", url: "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml" },
  { id: "africanews", name: "Africanews", url: "https://www.africanews.com/feed/rss" },
];

function parseRss(xml: string, wire: (typeof WIRES)[number], fetchedAt: string): WorldEvent[] {
  const events: WorldEvent[] = [];
  const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
  for (const item of items.slice(0, 6)) {
    const title = tag(item, "title");
    const link = tag(item, "link");
    const pub = tag(item, "pubDate") || tag(item, "dc:date");
    const publishedAt = toIso(pub);
    if (!title || !link || !publishedAt) continue;
    const description = truncate(stripHtml(tag(item, "description")), 280);
    events.push(
      baseEvent({
        sourceId: `news-${wire.id}`,
        sourceEventId: link,
        category: "news",
        title: truncate(title, 180),
        summary: description
          ? `${description} Headline as published. This is reporting, not an independently confirmed event record.`
          : "Headline as published. This is reporting, not an independently confirmed event record.",
        location: {},
        occurredAt: null,
        publishedAt,
        updatedAt: null,
        fetchedAt,
        measurements: {},
        significance: null,
        verificationStatus: "unverified",
        source: {
          name: wire.name,
          url: link,
          attribution: `${wire.name}. Original article not reproduced.`,
        },
        tags: ["headline", wire.id],
      }),
    );
  }
  return events;
}

async function loadNews(): Promise<WorldEvent[]> {
  const fetchedAt = new Date().toISOString();
  const batches = await Promise.all(
    WIRES.map(async (wire) => {
      try {
        const xml = await readText(wire.url, 8_000, { Accept: "application/rss+xml, application/xml, text/xml" });
        return parseRss(xml, wire, fetchedAt);
      } catch {
        return [] as WorldEvent[];
      }
    }),
  );
  const events = batches.flat();
  if (events.length === 0) throw new Error("No news wires responded");
  return events;
}

async function loadSpaceWeather(): Promise<WorldEvent[]> {
  const alerts = await readJson<{ product_id?: string; issue_datetime?: string; message?: string }[]>(
    "https://services.swpc.noaa.gov/products/alerts.json",
    8_000,
  );
  const fetchedAt = new Date().toISOString();
  if (!Array.isArray(alerts)) throw new Error("Unexpected SWPC payload");
  const seen = new Set<string>();
  const events: WorldEvent[] = [];
  for (const alert of alerts) {
    const product = alert.product_id ?? "";
    if (!product || seen.has(product)) continue;
    seen.add(product);
    const lines = (alert.message ?? "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const headline =
      lines.find((line) => /^(ALERT|WARNING|EXTENDED WARNING|WATCH|SUMMARY|CANCEL)/i.test(line)) ??
      "NOAA space weather alert";
    const issued = alert.issue_datetime?.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})/);
    const issuedAt = issued ? `${issued[1]}T${issued[2]}Z` : null;
    events.push(
      baseEvent({
        sourceId: "swpc",
        sourceEventId: `${product}-${issuedAt ?? fetchedAt}`,
        category: "space",
        title: truncate(headline, 140),
        summary:
          "NOAA Space Weather Prediction Center alert. It describes conditions for Earth and has no city or map point. Any NOAA scale in the title is the source’s own scale.",
        location: { name: "Earth, no single point" },
        occurredAt: issuedAt,
        publishedAt: issuedAt,
        updatedAt: issuedAt,
        fetchedAt,
        source: {
          name: "NOAA SWPC",
          url: "https://www.swpc.noaa.gov/products/alerts-watches-and-warnings",
          attribution: "NOAA Space Weather Prediction Center",
        },
        tags: ["space-weather"],
      }),
    );
    if (events.length >= 8) break;
  }
  return events;
}

const SOURCE_META: Record<
  string,
  { name: string; category: EventCategory | "mixed"; attribution: string; homepage: string; coverage: string }
> = {
  usgs: {
    name: "USGS",
    category: "earthquake",
    attribution: "U.S. Geological Survey",
    homepage: "https://earthquake.usgs.gov/",
    coverage: "Magnitude 4.5 and above, past 7 days",
  },
  firms: {
    name: "NASA FIRMS",
    category: "wildfire",
    attribution: "NASA FIRMS satellite hotspots",
    homepage: "https://firms.modaps.eosdis.nasa.gov/",
    coverage: "Thermal detections from the latest ~24 hour global scene, gridded",
  },
  eonet: {
    name: "NASA EONET",
    category: "weather",
    attribution: "NASA EONET open events",
    homepage: "https://eonet.gsfc.nasa.gov/",
    coverage: "Open environmental events with a published point. Earthquakes and wildfires are left to USGS and FIRMS.",
  },
  gdacs: {
    name: "GDACS",
    category: "weather",
    attribution: "GDACS alerts",
    homepage: "https://www.gdacs.org/",
    coverage: "Tropical cyclones, floods and droughts in the current GDACS feed",
  },
  nws: {
    name: "NOAA / NWS",
    category: "weather",
    attribution: "National Weather Service",
    homepage: "https://www.weather.gov/",
    coverage: "Extreme and severe US alerts. The point is the centre of the NWS zone when the alert has no polygon.",
  },
  news: {
    name: "Public news wires",
    category: "news",
    attribution: "BBC, The Guardian, Al Jazeera, CNA, Africanews",
    homepage: "https://www.bbc.com/news/world",
    coverage: "Recent headlines only. No article text is stored. No coordinates are inferred.",
  },
  swpc: {
    name: "NOAA SWPC",
    category: "space",
    attribution: "NOAA Space Weather Prediction Center",
    homepage: "https://www.swpc.noaa.gov/",
    coverage: "Recent space-weather alerts. They have no map point.",
  },
  places: {
    name: "Named places",
    category: "place",
    attribution: "Watch The World, from current headlines only",
    homepage: "https://en.wikipedia.org/wiki/Strait",
    coverage: "A conflict zone, port or strait is included only when a headline in this snapshot names it. Not a live feed and not a threat score.",
  },
};

export async function loadSnapshot(): Promise<WorldSnapshot> {
  const [usgs, firms, eonet, gdacs, nws, news, swpc] = await Promise.all([
    loadSource("usgs", 90_000, loadEarthquakes),
    loadSource("firms", 8 * 60_000, loadFires),
    loadSource("eonet", 5 * 60_000, loadEonet),
    loadSource("gdacs", 5 * 60_000, loadGdacs),
    loadSource("nws", 3 * 60_000, loadNws),
    loadSource("news", 5 * 60_000, loadNews),
    loadSource("swpc", 5 * 60_000, loadSpaceWeather),
  ]);

  const fetchedAt = new Date().toISOString();
  const placeEvents = referencePlaces(news.events, fetchedAt);
  const bundles = { usgs, firms, eonet, gdacs, nws, news, swpc };
  const events = [
    ...dedupeByHeadline(
      [usgs, firms, eonet, gdacs, nws, news, swpc].flatMap((bundle) => bundle.events),
    ).sort((a, b) => {
      const ta = Date.parse(a.occurredAt ?? a.publishedAt ?? "") || 0;
      const tb = Date.parse(b.occurredAt ?? b.publishedAt ?? "") || 0;
      return tb - ta;
    }),
    ...placeEvents,
  ];

  const sources: SourceHealth[] = Object.entries(bundles).map(([id, bundle]) => {
    const meta = SOURCE_META[id];
    return {
      ...bundle.health,
      name: meta?.name ?? id,
      category: meta?.category ?? "mixed",
      attribution: meta?.attribution ?? id,
      homepage: meta?.homepage ?? "",
      coverage: meta?.coverage ?? "",
    };
  });
  const placeMeta = SOURCE_META.places;
  sources.push({
    id: "places",
    ok: true,
    stale: false,
    fetchedAt,
    lastAttemptAt: fetchedAt,
    error: null,
    eventCount: placeEvents.length,
    name: placeMeta?.name ?? "Named places",
    category: placeMeta?.category ?? "place",
    attribution: placeMeta?.attribution ?? "",
    homepage: placeMeta?.homepage ?? "",
    coverage: placeMeta?.coverage ?? "",
  });

  return { events, sources, generatedAt: fetchedAt };
}

export async function findEvent(id: string): Promise<WorldEvent | null> {
  const snapshot = await loadSnapshot();
  return snapshot.events.find((event) => event.id === id) ?? null;
}
