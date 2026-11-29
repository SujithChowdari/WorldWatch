import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import type { ExpressionSpecification, GeoJSONSource, Map as MapLibreMap, Popup } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { placeLabel, recordLabel, whenLabel } from "@/lib/worldwatch/format";
import type { WorldEvent } from "@/lib/worldwatch/types";

type MapEvent = Pick<
  WorldEvent,
  "id" | "category" | "title" | "summary" | "location" | "measurements" | "occurredAt" | "publishedAt" | "source" | "tags"
>;

function markerIcon(draw: (ctx: CanvasRenderingContext2D) => void): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not draw a map icon");
  draw(ctx);
  return ctx.getImageData(0, 0, 64, 64);
}

function quakeIcon(): ImageData {
  return markerIcon((ctx) => {
    ctx.beginPath();
    ctx.moveTo(32, 4);
    ctx.lineTo(62, 58);
    ctx.lineTo(2, 58);
    ctx.closePath();
    ctx.fillStyle = "#ff2d4a";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#3a0612";
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, 18);
    ctx.lineTo(24, 32);
    ctx.lineTo(34, 34);
    ctx.lineTo(26, 50);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3.5;
    ctx.stroke();
  });
}

function hotspotIcon(): ImageData {
  return markerIcon((ctx) => {
    ctx.beginPath();
    ctx.moveTo(32, 2);
    ctx.bezierCurveTo(62, 24, 56, 48, 32, 62);
    ctx.bezierCurveTo(8, 48, 2, 24, 32, 2);
    ctx.fillStyle = "#ff8a00";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#4a2200";
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, 22);
    ctx.bezierCurveTo(46, 36, 42, 50, 32, 56);
    ctx.bezierCurveTo(22, 50, 18, 36, 32, 22);
    ctx.fillStyle = "#ffe08a";
    ctx.fill();
  });
}

function stormIcon(): ImageData {
  return markerIcon((ctx) => {
    ctx.fillStyle = "#2f78ff";
    ctx.beginPath();
    ctx.arc(22, 28, 12, Math.PI, 0);
    ctx.arc(36, 24, 14, Math.PI, 0);
    ctx.arc(48, 32, 8, Math.PI * 1.1, 0.2);
    ctx.lineTo(54, 42);
    ctx.lineTo(12, 42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#d7ecff";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(20, 48);
    ctx.lineTo(16, 58);
    ctx.moveTo(32, 48);
    ctx.lineTo(28, 58);
    ctx.moveTo(44, 48);
    ctx.lineTo(40, 58);
    ctx.stroke();
  });
}

function newsIcon(): ImageData {
  return markerIcon((ctx) => {
    ctx.beginPath();
    ctx.roundRect(8, 8, 32, 32, 8);
    ctx.fillStyle = "#7dcea0";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#123024";
    ctx.stroke();
    ctx.fillStyle = "#f4fff8";
    ctx.fillRect(16, 16, 16, 3);
    ctx.fillRect(16, 23, 16, 3);
    ctx.fillRect(16, 30, 10, 3);
  });
}

function conflictIcon(): ImageData {
  return markerIcon((ctx) => {
    ctx.beginPath();
    ctx.moveTo(32, 6);
    ctx.lineTo(58, 32);
    ctx.lineTo(32, 58);
    ctx.lineTo(6, 32);
    ctx.closePath();
    ctx.fillStyle = "#e2b340";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#3a2a08";
    ctx.stroke();
  });
}

function portIcon(): ImageData {
  return markerIcon((ctx) => {
    ctx.fillStyle = "#2ad4c3";
    ctx.beginPath();
    ctx.arc(32, 26, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#04221e";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(32, 26);
    ctx.lineTo(32, 54);
    ctx.moveTo(20, 46);
    ctx.lineTo(44, 46);
    ctx.stroke();
  });
}

function chokeIcon(): ImageData {
  return markerIcon((ctx) => {
    ctx.beginPath();
    ctx.moveTo(10, 8);
    ctx.lineTo(54, 8);
    ctx.lineTo(38, 32);
    ctx.lineTo(54, 56);
    ctx.lineTo(10, 56);
    ctx.lineTo(26, 32);
    ctx.closePath();
    ctx.fillStyle = "#c084fc";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#2a1244";
    ctx.stroke();
  });
}

function iconSize(selectedId: string): ExpressionSpecification {
  return ["case", ["==", ["get", "id"], selectedId], 1.15, 0.88];
}

function popupNode(event: MapEvent): HTMLElement {
  const root = document.createElement("div");
  root.className = "ww-pop";

  const kicker = document.createElement("p");
  kicker.className = "ww-pop-kicker";
  const dot = document.createElement("span");
  dot.className = `ww-dot ww-dot-${event.category}`;
  kicker.append(dot, document.createTextNode(recordLabel(event)));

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
          marker: event.tags.find((tag) => tag === "conflict" || tag === "port" || tag === "chokepoint") ?? "",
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
  const frame = useRef<HTMLDivElement | null>(null);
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
        attributionControl: false,
        fadeDuration: 0,
        canvasContextAttributes: { antialias: true },
        dragRotate: { around: "center", movement: "circular" },
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
      map.addControl(new maplibregl.GlobeControl(), "top-right");
      map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
      const root = map.getContainer();
      root.addEventListener("click", (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        const credit = target.closest(".maplibregl-ctrl-attrib");
        if (!credit || target.closest("a")) return;
        event.preventDefault();
        root.closest(".map-frame")?.classList.toggle("ww-credit-open");
      });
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
        });
        map.addImage("icon-quake", quakeIcon(), { pixelRatio: 2 });
        map.addImage("icon-hotspot", hotspotIcon(), { pixelRatio: 2 });
        map.addImage("icon-storm", stormIcon(), { pixelRatio: 2 });
        map.addImage("icon-news", newsIcon(), { pixelRatio: 2 });
        map.addImage("icon-conflict", conflictIcon(), { pixelRatio: 2 });
        map.addImage("icon-port", portIcon(), { pixelRatio: 2 });
        map.addImage("icon-choke", chokeIcon(), { pixelRatio: 2 });
        map.addLayer({
          id: "event-hit",
          type: "circle",
          source: "events",
          paint: {
            "circle-radius": 14,
            "circle-color": "#000000",
            "circle-opacity": 0,
          },
        });
        map.addLayer({
          id: "event-symbols",
          type: "symbol",
          source: "events",
          layout: {
            "icon-image": [
              "match",
              ["get", "marker"],
              "conflict",
              "icon-conflict",
              "port",
              "icon-port",
              "chokepoint",
              "icon-choke",
              [
                "match",
                ["get", "category"],
                "earthquake",
                "icon-quake",
                "wildfire",
                "icon-hotspot",
                "weather",
                "icon-storm",
                "icon-news",
              ],
            ],
            "icon-size": iconSize(selectedId ?? ""),
            "icon-allow-overlap": true,
            "icon-ignore-placement": true,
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
        map.on("click", "event-symbols", selectPoint);
        map.on("click", (event) => {
          if (performance.now() - openedAt < 250) return;
          const hits = map?.queryRenderedFeatures(event.point, { layers: ["event-hit", "event-symbols"] });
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
      if (current.getLayer("event-symbols")) {
        current.setLayoutProperty("event-symbols", "icon-size", iconSize(selectedId ?? ""));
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

  const [full, setFull] = useState(false);
  const [keyOpen, setKeyOpen] = useState(true);
  const nativeFull = useRef(false);

  useEffect(() => {
    const onChange = () => {
      const node = frame.current;
      const native = Boolean(node && document.fullscreenElement === node);
      if (nativeFull.current && !native) {
        nativeFull.current = false;
        setFull(false);
      }
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    document.documentElement.classList.toggle("map-locked", full);
    if (!map) return;
    let frames = 0;
    let raf = 0;
    const tick = () => {
      map.resize();
      frames += 1;
      if (frames < 4) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onResize = () => map.resize();
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      document.documentElement.classList.remove("map-locked");
    };
  }, [full]);

  async function toggleFull() {
    const node = frame.current;
    if (!node) return;
    if (full) {
      nativeFull.current = false;
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
      setFull(false);
      return;
    }
    setFull(true);
    try {
      await node.requestFullscreen();
      nativeFull.current = document.fullscreenElement === node;
    } catch {
      nativeFull.current = false;
    }
  }

  return (
    <div
      ref={frame}
      className={full ? "map-frame is-full relative h-full min-h-72 w-full bg-bg" : "map-frame relative h-full min-h-72 w-full bg-bg"}
      role="region"
      aria-label="Global event globe"
    >
      <div ref={holder} className="h-full w-full" />
      <button
        type="button"
        onClick={() => void toggleFull()}
        className="absolute left-3 top-3 z-10 flex h-9 items-center gap-1.5 rounded-lg bg-bg/90 px-2.5 text-xs text-fg"
        aria-label={full ? "Exit full screen" : "Show the map full screen"}
      >
        {full ? <Minimize2 className="size-4" aria-hidden="true" /> : <Maximize2 className="size-4" aria-hidden="true" />}
        {full ? "Exit" : "Full screen"}
      </button>
      {keyOpen ? (
        <div className="absolute bottom-10 left-2 z-10 max-w-[16rem] rounded-lg bg-bg/90 px-2 py-1.5 text-[11px] text-fg">
          <div className="flex items-start justify-between gap-2">
            <p className="leading-snug text-muted">
              Drag to turn the globe. A flame is a satellite hotspot, not a confirmed fire. A diamond is a conflict zone named in a current headline, not the incident itself.
            </p>
            <button
              type="button"
              onClick={() => setKeyOpen(false)}
              className="grid size-6 shrink-0 place-items-center rounded-md text-fg"
              aria-label="Close map key"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
          <ul className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1">
            <li className="flex items-center gap-1">
              <svg viewBox="0 0 12 12" className="size-3.5" aria-hidden="true">
                <path d="M6 1 L11 11 H1 Z" fill="#ff2d4a" />
              </svg>
              Quake
            </li>
            <li className="flex items-center gap-1">
              <svg viewBox="0 0 12 14" className="size-3.5" aria-hidden="true">
                <path d="M6 0 C11 4 10 9 6 13 C2 9 1 4 6 0 Z" fill="#ff8a00" />
              </svg>
              Hotspot
            </li>
            <li className="flex items-center gap-1">
              <svg viewBox="0 0 14 12" className="size-3.5" aria-hidden="true">
                <path d="M3 7 a3 3 0 0 1 2-4 a4 4 0 0 1 7 2 a2 2 0 0 1 0 4 H3 Z" fill="#2f78ff" />
              </svg>
              Storm
            </li>
            <li className="flex items-center gap-1">
              <svg viewBox="0 0 12 12" className="size-3.5" aria-hidden="true">
                <path d="M6 1 L11 6 L6 11 L1 6 Z" fill="#e2b340" />
              </svg>
              Conflict
            </li>
            <li className="flex items-center gap-1">
              <svg viewBox="0 0 12 12" className="size-3.5" aria-hidden="true">
                <circle cx="6" cy="4" r="2.4" fill="#2ad4c3" />
                <path d="M6 6 V11 M3.5 9.5 H8.5" stroke="#2ad4c3" strokeWidth="1.4" />
              </svg>
              Port
            </li>
            <li className="flex items-center gap-1">
              <svg viewBox="0 0 12 12" className="size-3.5" aria-hidden="true">
                <path d="M1 1 H11 L8 6 L11 11 H1 L4 6 Z" fill="#c084fc" />
              </svg>
              Strait
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
