import { useEffect, useRef } from "react";
import type { ExpressionSpecification, GeoJSONSource, Map as MapLibreMap, Popup } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { CATEGORY_LABEL, placeLabel, whenLabel } from "@/lib/worldwatch/format";
import type { WorldEvent } from "@/lib/worldwatch/types";

type MapEvent = Pick<
  WorldEvent,
  "id" | "category" | "title" | "summary" | "location" | "measurements" | "occurredAt" | "publishedAt" | "source"
>;

function radiusPaint(selectedId: string): ExpressionSpecification {
  return [
    "case",
    ["==", ["get", "id"], selectedId],
    9,
    ["==", ["get", "category"], "earthquake"],
    ["interpolate", ["linear"], ["coalesce", ["get", "mag"], 4.5], 4, 4, 6.5, 8, 8, 12],
    5,
  ];
}

const COLOR: Record<WorldEvent["category"], string> = {
  earthquake: "--color-quake",
  wildfire: "--color-fire",
  weather: "--color-weather",
  news: "--color-news",
};

function popupNode(event: MapEvent): HTMLElement {
  const root = document.createElement("div");
  root.className = "ww-pop";

  const kicker = document.createElement("p");
  kicker.className = "ww-pop-kicker";
  const dot = document.createElement("span");
  dot.className = `ww-dot ww-dot-${event.category}`;
  kicker.append(dot, document.createTextNode(CATEGORY_LABEL[event.category]));

  const title = document.createElement("h3");
  title.textContent = event.title;

  const place = document.createElement("p");
  place.className = "ww-pop-meta";
  place.textContent = placeLabel(event);

  const when = document.createElement("p");
  when.className = "ww-pop-meta";
  when.textContent = whenLabel(event.occurredAt ?? event.publishedAt);

  const summary = document.createElement("p");
  summary.className = "ww-pop-body";
  summary.textContent = event.summary.length > 220 ? `${event.summary.slice(0, 219).trimEnd()}…` : event.summary;

  const actions = document.createElement("div");
  actions.className = "ww-pop-actions";
  const full = document.createElement("a");
  full.href = `/events/${encodeURIComponent(event.id)}`;
  full.textContent = "Full record";
  const source = document.createElement("a");
  source.href = event.source.url;
  source.target = "_blank";
  source.rel = "noreferrer";
  source.textContent = event.source.name;
  actions.append(full, source);

  root.append(kicker, title, place, when, summary, actions);
  return root;
}

function points(events: MapEvent[]) {
  return {
    type: "FeatureCollection" as const,
    features: events
      .filter(
        (event) =>
          typeof event.location.latitude === "number" && typeof event.location.longitude === "number",
      )
      .map((event) => ({
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: [event.location.longitude as number, event.location.latitude as number],
        },
        properties: {
          id: event.id,
          category: event.category,
          title: event.title,
          mag: typeof event.measurements.magnitude === "number" ? event.measurements.magnitude : 0,
        },
      })),
  };
}

export function EventMap({
  events,
  selectedId,
  onSelect,
  resetSignal = 0,
}: {
  events: MapEvent[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
  resetSignal?: number;
}) {
  const holder = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const onSelectRef = useRef(onSelect);
  const fitRef = useRef<{ center: [number, number]; zoom: number }>({ center: [12, 8], zoom: 0.4 });
  const popupRef = useRef<Popup | null>(null);
  const popupApi = useRef<typeof import("maplibre-gl") | null>(null);
  const popupFor = useRef<string | null>(null);
  const eventsRef = useRef(events);
  eventsRef.current = events;
  onSelectRef.current = onSelect;

  useEffect(() => {
    const node = holder.current;
    if (!node) return;
    let disposed = false;
    let map: MapLibreMap | null = null;
    let observer: ResizeObserver | null = null;

    void (async () => {
      const maplibregl = await import("maplibre-gl");
      popupApi.current = maplibregl;
      const worker = await import("maplibre-gl/dist/maplibre-gl-worker.mjs?url");
      maplibregl.setWorkerUrl(worker.default);
      if (disposed || !holder.current) return;
      const styles = getComputedStyle(document.documentElement);
      const color = (token: string, fallback: string) => styles.getPropertyValue(token).trim() || fallback;
      map = new maplibregl.Map({
        container: holder.current,
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: [20, 12],
        zoom: 0.2,
        attributionControl: {},
        fadeDuration: 0,
        canvasContextAttributes: { antialias: true },
        dragRotate: { around: "center", movement: "circular" },
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
      map.addControl(new maplibregl.GlobeControl(), "top-right");
      let fitted = false;
      let fitting = false;
      const fitGlobe = () => {
        if (!map || fitted || fitting) return;
        if (map.getProjection()?.type !== "globe") return;
        fitting = true;
        map.resize();
        fitting = false;
        const canvas = map.getCanvas();
        const size = Math.min(canvas.clientWidth, canvas.clientHeight);
        if (size < 240) return;
        fitted = true;
        const zoom = Math.log2((size * 0.78 * Math.PI) / 512);
        const center: [number, number] = [12, 8];
        fitRef.current = { center, zoom };
        map.jumpTo({ center, zoom, pitch: 0, bearing: 0 });
      };
      const parent = holder.current?.parentElement;
      observer = new ResizeObserver(() => fitGlobe());
      if (parent) observer.observe(parent);
      map.on("idle", fitGlobe);
      map.on("style.load", () => {
        if (!map) return;
        try {
          map.setProjection({ type: "globe" });
          if (map.getLayer("background")) map.setPaintProperty("background", "background-color", "#d7e6c4");
          if (map.getLayer("water")) map.setPaintProperty("water", "fill-color", "#2f86d4");
          map.setSky({
            "sky-color": color("--color-bg", "#071018"),
            "horizon-color": "#9fd8ff",
            "sky-horizon-blend": 0.2,
            "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 0.3, 5, 0.12, 8, 0],
          });
        } catch {
          map.setProjection({ type: "globe" });
        }
        map.once("idle", fitGlobe);
      });
      map.on("load", () => {
        if (!map) return;
        map.addSource("events", {
          type: "geojson",
          data: points(events),
          cluster: true,
          clusterRadius: 46,
          clusterMaxZoom: 6,
        });
        map.addLayer({
          id: "clusters",
          type: "circle",
          source: "events",
          filter: ["has", "point_count"],
          paint: {
            "circle-color": color("--color-surface-2", "#173044"),
            "circle-stroke-color": color("--color-accent", "#2ad4c3"),
            "circle-stroke-width": 1.5,
            "circle-radius": ["step", ["get", "point_count"], 16, 20, 20, 80, 26],
          },
        });
        map.addLayer({
          id: "cluster-count",
          type: "symbol",
          source: "events",
          filter: ["has", "point_count"],
          layout: {
            "text-field": ["get", "point_count_abbreviated"],
            "text-size": 12,
          },
          paint: { "text-color": color("--color-fg", "#e7edf6") },
        });
        map.addLayer({
          id: "event-hit",
          type: "circle",
          source: "events",
          filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-radius": 16,
            "circle-color": "#000000",
            "circle-opacity": 0,
          },
        });
        map.addLayer({
          id: "event-points",
          type: "circle",
          source: "events",
          filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-color": [
              "match",
              ["get", "category"],
              "earthquake",
              color(COLOR.earthquake, "#ff6a3d"),
              "wildfire",
              color(COLOR.wildfire, "#ffc14d"),
              "weather",
              color(COLOR.weather, "#49c2ff"),
              color(COLOR.news, "#7dcea0"),
            ],
            "circle-radius": radiusPaint(selectedId ?? ""),
            "circle-stroke-width": ["case", ["==", ["get", "id"], selectedId ?? ""], 2, 0],
            "circle-stroke-color": color("--color-fg", "#e7edf6"),
          },
        });
        let openedAt = 0;
        const openPopup = (record: MapEvent) => {
          const api = popupApi.current;
          if (!map || !api || record.location.longitude === undefined || record.location.latitude === undefined) return;
          popupRef.current?.remove();
          popupRef.current = new api.Popup({
            closeButton: true,
            closeOnClick: false,
            maxWidth: "320px",
            className: "ww-popup",
            offset: 12,
          })
            .setLngLat([record.location.longitude, record.location.latitude])
            .setDOMContent(popupNode(record))
            .addTo(map);
          openedAt = performance.now();
        };
        map.on("click", "clusters", async (event) => {
          const feature = event.features?.[0];
          const source = map?.getSource("events") as GeoJSONSource | undefined;
          if (!feature || !source || source.type !== "geojson") return;
          const clusterId = feature.properties?.cluster_id;
          const coordinates = (feature.geometry as { type: "Point"; coordinates: [number, number] }).coordinates;
          const zoom = await source.getClusterExpansionZoom(clusterId);
          map?.easeTo({ center: coordinates, zoom });
        });
        const selectPoint = (event: { features?: { properties?: { id?: unknown } }[] }) => {
          const id = event.features?.[0]?.properties?.id;
          if (typeof id !== "string" || !map) return;
          onSelectRef.current(id);
          const record = eventsRef.current.find((item) => item.id === id);
          if (record) {
            openPopup(record);
            popupFor.current = record.id;
          }
        };
        map.on("click", "event-hit", selectPoint);
        map.on("click", "event-points", selectPoint);
        map.on("click", (event) => {
          if (performance.now() - openedAt < 250) return;
          const hits = map?.queryRenderedFeatures(event.point, { layers: ["event-hit", "event-points", "clusters"] });
          if (!hits?.length) {
            popupRef.current?.remove();
            popupFor.current = null;
          }
        });
        map.on("mouseenter", "event-hit", () => {
          if (map) map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", "event-hit", () => {
          if (map) map.getCanvas().style.cursor = "";
        });
        map.on("mouseenter", "clusters", () => {
          if (map) map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", "clusters", () => {
          if (map) map.getCanvas().style.cursor = "";
        });
      });
      mapRef.current = map;
    })();

    return () => {
      disposed = true;
      observer?.disconnect();
      map?.remove();
      mapRef.current = null;
    };
    // Map is created once; data updates flow through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || resetSignal === 0) return;
    const fit = fitRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.easeTo({ center: fit.center, zoom: fit.zoom, pitch: 0, bearing: 0, duration: reduce ? 0 : 500 });
  }, [resetSignal]);

  useEffect(() => {
    const map = mapRef.current;
    const push = () => {
      const current = mapRef.current;
      if (!current) return;
      const source = current.getSource("events");
      if (!source || source.type !== "geojson") return;
      (source as GeoJSONSource).setData(points(events));
      if (current.getLayer("event-points")) {
        current.setPaintProperty("event-points", "circle-radius", radiusPaint(selectedId ?? ""));
        current.setPaintProperty("event-points", "circle-stroke-width", [
          "case",
          ["==", ["get", "id"], selectedId ?? ""],
          2,
          0,
        ]);
      }
      const selected = events.find((event) => event.id === selectedId);
      if (selected?.location.latitude !== undefined && selected.location.longitude !== undefined) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        current.easeTo({
          center: [selected.location.longitude, selected.location.latitude],
          zoom: Math.max(current.getZoom(), 3.2),
          duration: reduce ? 0 : 600,
        });
        const api = popupApi.current;
        if (api && popupFor.current !== selected.id) {
          popupRef.current?.remove();
          popupRef.current = new api.Popup({
            closeButton: true,
            closeOnClick: false,
            maxWidth: "320px",
            className: "ww-popup",
            offset: 12,
          })
            .setLngLat([selected.location.longitude, selected.location.latitude])
            .setDOMContent(popupNode(selected))
            .addTo(current);
          popupFor.current = selected.id;
        }
      } else if (!selectedId) {
        popupRef.current?.remove();
        popupFor.current = null;
      }
    };
    if (!map) return;
    if (map.getSource("events")) push();
    else map.once("idle", push);
  }, [events, selectedId]);

  return (
    <div className="relative h-full min-h-72 w-full bg-bg" role="region" aria-label="Global event globe">
      <div ref={holder} className="h-full w-full" />
      <p className="pointer-events-none absolute right-14 top-3 z-10 max-w-56 rounded-xl bg-bg/80 px-3 py-2 text-right text-xs leading-snug text-fg backdrop-blur-md">
        Explore live global events, understand developments and discover the stories shaping our world.
      </p>
      <p className="pointer-events-none absolute bottom-2 left-2 max-w-xs rounded-lg bg-bg/80 px-2 py-1 text-xs text-muted">
        Drag to turn the globe. News has no map point. Hotspots are satellite detections, not confirmed fires.
      </p>
    </div>
  );
}
