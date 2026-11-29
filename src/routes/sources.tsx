import { createFileRoute } from "@tanstack/react-router";
import { Footer, Shell } from "@/components/worldwatch/shell";
import { pageMeta } from "@/lib/worldwatch/seo";

const SOURCES: { name: string; url: string; kind: string; note: string }[] = [
  {
    name: "USGS Earthquake Hazards Program",
    url: "https://earthquake.usgs.gov/",
    kind: "Earthquakes",
    note: "Magnitude 4.5 and above for the past week. Each record links to the official USGS event page.",
  },
  {
    name: "NASA FIRMS",
    url: "https://firms.modaps.eosdis.nasa.gov/",
    kind: "Satellite hotspots",
    note: "Public MODIS and VIIRS active-fire detections. A hotspot is a satellite observation, not a confirmed wildfire.",
  },
  {
    name: "NASA EONET",
    url: "https://eonet.gsfc.nasa.gov/",
    kind: "Environmental events",
    note: "Open storms, volcanoes, ice and similar events that publish a point. Earthquakes and hotspots are left to USGS and FIRMS.",
  },
  {
    name: "GDACS",
    url: "https://www.gdacs.org/",
    kind: "Disaster alerts",
    note: "Tropical cyclones, floods and droughts from the Global Disaster Alert and Coordination System.",
  },
  {
    name: "NOAA / National Weather Service",
    url: "https://www.weather.gov/",
    kind: "Severe weather",
    note: "Extreme and severe alerts in the United States. When an alert has no polygon, the map uses the centre of the NWS zone and says so.",
  },
  {
    name: "BBC News",
    url: "https://www.bbc.com/news/world",
    kind: "News",
    note: "World headlines. The article stays on the BBC. No coordinates are guessed from the headline.",
  },
  {
    name: "The Guardian",
    url: "https://www.theguardian.com/world",
    kind: "News",
    note: "World headlines only. Full text is not stored.",
  },
  {
    name: "Al Jazeera",
    url: "https://www.aljazeera.com/",
    kind: "News",
    note: "Recent headlines with a link back to the original story.",
  },
  {
    name: "CNA",
    url: "https://www.channelnewsasia.com/",
    kind: "News",
    note: "Headlines from Channel News Asia’s public feed.",
  },
  {
    name: "Africanews",
    url: "https://www.africanews.com/",
    kind: "News",
    note: "Headlines from the public Africanews feed.",
  },
  {
    name: "NOAA Space Weather Prediction Center",
    url: "https://www.swpc.noaa.gov/",
    kind: "Space weather",
    note: "Recent alerts and warnings. They describe conditions for Earth and are not given a point on the map.",
  },
  {
    name: "Conflict zones, ports and passages",
    url: "https://en.wikipedia.org/wiki/Strait",
    kind: "Only when a headline names them",
    note: "Not shown on their own. A conflict zone, port or strait appears only when a current headline names it. A diamond is that area, not a battle. An anchor is a port, not a ship. A pinch mark is a strait, not a closure.",
  },
  {
    name: "OpenFreeMap, OpenMapTiles and OpenStreetMap",
    url: "https://openfreemap.org/",
    kind: "Basemap",
    note: "The globe itself. Map data © OpenStreetMap contributors, tiles via OpenMapTiles and OpenFreeMap.",
  },
];

export const Route = createFileRoute("/sources")({
  head: () =>
    pageMeta({
      title: "Public data sources and credits — Watch The World",
      description:
        "Watch The World reads USGS, NASA FIRMS, NASA EONET, GDACS, NOAA weather and space weather, and public news wires. A conflict zone is shown only when a headline names it.",
      path: "/sources",
    }),
  component: SourcesPage,
});

function SourcesPage() {
  return (
    <Shell>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-sm text-accent">Public site</p>
        <h1 className="mt-2 text-4xl">Aggregated from public sources</h1>
        <div className="mt-5 space-y-4 text-base leading-relaxed">
          <p>
            Watch The World is free and public. There is no account, no private feed, and no paywall. Everything on the map is copied from sources that already publish it.
          </p>
          <p>
            The product reads those feeds on the server, keeps a short cache, and links each event back to the original page. It does not republish full articles, and it does not invent a place when a source did not give one.
          </p>
          <p className="text-muted">
            If a feed does not answer, the others stay up. A missing source is a gap, not a claim that nothing happened.
          </p>
        </div>

        <section className="mt-10 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-2xl">Credit</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            The idea of watching public hazard and news feeds together comes from{" "}
            <a
              href="https://github.com/simplifaisoul/osiris"
              className="text-accent"
              target="_blank"
              rel="noreferrer"
            >
              OSIRIS
            </a>
            , an intelligence platform by simplifaisoul. Watch The World keeps that public-data approach and leaves the rest behind: no cameras, no flight tracking, no scanners, and no personal surveillance.
          </p>
        </section>

        <h2 className="mt-10 text-2xl">Sources</h2>
        <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
          {SOURCES.map((source) => (
            <li key={source.name} className="px-4 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <a href={source.url} target="_blank" rel="noreferrer" className="text-fg hover:text-accent">
                  {source.name}
                </a>
                <span className="text-xs tracking-wide text-accent">{source.kind}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{source.note}</p>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </Shell>
  );
}
