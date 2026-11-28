import { useEffect, useRef } from "react";
import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { WorldEvent } from "@/lib/worldwatch/types";

type MapEvent = Pick<WorldEvent, "id" | "category" | "title" | "location">;

const COLOR: Record<WorldEvent["category"], string> = {
  earthquake: "--color-quake",
  wildfire: "--color-fire",
  weather: "--color-weather",
  news: "--color-news",
};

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
        },
      })),
  };
}

export function EventMap({
  events,
  selectedId,
  onSelect,
}: {
  events: MapEvent[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
}) {
  const holder = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    const node = holder.current;
    if (!node) return;
    let disposed = false;
    let map: MapLibreMap | null = null;

    void (async () => {
      const maplibregl = await import("maplibre-gl");
      const worker = await import("maplibre-gl/dist/maplibre-gl-worker.mjs?url");
      maplibregl.setWorkerUrl(worker.default);
      if (disposed || !holder.current) return;
      const styles = getComputedStyle(document.documentElement);
      const color = (token: string, fallback: string) => styles.getPropertyValue(token).trim() || fallback;
      map = new maplibregl.Map({
        container: holder.current,
        style: "https://tiles.openfreemap.org/styles/dark",
        center: [20, 18],
        zoom: 1.4,
        attributionControl: {},
        fadeDuration: 0,
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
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
            "circle-color": color("--color-surface-2", "#1a2438"),
            "circle-stroke-color": color("--color-accent", "#e8b15a"),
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
          id: "event-points",
          type: "circle",
          source: "events",
          filter: ["!", ["has", "point_count"]],
          paint: {
            "circle-color": [
              "match",
              ["get", "category"],
              "earthquake",
              color(COLOR.earthquake, "#ef7d3c"),
              "wildfire",
              color(COLOR.wildfire, "#f0b429"),
              "weather",
              color(COLOR.weather, "#6aa2ff"),
              color(COLOR.news, "#b59bff"),
            ],
            "circle-radius": ["case", ["==", ["get", "id"], selectedId ?? ""], 8, 5],
            "circle-stroke-width": ["case", ["==", ["get", "id"], selectedId ?? ""], 2, 0],
            "circle-stroke-color": color("--color-fg", "#e7edf6"),
          },
        });
        map.on("click", "clusters", async (event) => {
          const feature = event.features?.[0];
          const source = map?.getSource("events") as GeoJSONSource | undefined;
          if (!feature || !source || source.type !== "geojson") return;
          const clusterId = feature.properties?.cluster_id;
          const coordinates = (feature.geometry as { type: "Point"; coordinates: [number, number] }).coordinates;
          const zoom = await source.getClusterExpansionZoom(clusterId);
          map?.easeTo({ center: coordinates, zoom });
        });
        map.on("click", "event-points", (event) => {
          const id = event.features?.[0]?.properties?.id;
          if (typeof id === "string") onSelectRef.current(id);
        });
        map.on("mouseenter", "event-points", () => {
          if (map) map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", "event-points", () => {
          if (map) map.getCanvas().style.cursor = "";
        });
      });
      mapRef.current = map;
    })();

    return () => {
      disposed = true;
      map?.remove();
      mapRef.current = null;
    };
    // Map is created once; data updates flow through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const push = () => {
      const current = mapRef.current;
      if (!current) return;
      const source = current.getSource("events");
      if (!source || source.type !== "geojson") return;
      (source as GeoJSONSource).setData(points(events));
      if (current.getLayer("event-points")) {
        current.setPaintProperty("event-points", "circle-radius", [
          "case",
          ["==", ["get", "id"], selectedId ?? ""],
          8,
          5,
        ]);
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
      }
    };
    if (!map) return;
    if (map.getSource("events")) push();
    else map.once("idle", push);
  }, [events, selectedId]);

  return (
    <div className="relative h-full min-h-72 w-full bg-surface" role="region" aria-label="Global event map">
      <div ref={holder} className="absolute inset-0" />
      <p className="pointer-events-none absolute bottom-2 left-2 max-w-xs rounded-lg bg-bg/80 px-2 py-1 text-xs text-muted">
        News has no map point. Hotspots are satellite detections, not confirmed fires.
      </p>
    </div>
  );
}
