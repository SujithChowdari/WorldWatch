import { createFileRoute } from "@tanstack/react-router";
import { Footer, Shell } from "@/components/worldwatch/shell";

const SOURCES = [
  ["USGS Earthquake Hazards Program", "https://earthquake.usgs.gov/", "Magnitude 4.5+ for the past week. Official event page linked on each record."],
  ["NASA FIRMS", "https://firms.modaps.eosdis.nasa.gov/", "Public VIIRS or MODIS hotspot CSV. Detections are gridded and labelled as satellite observations."],
  ["NASA EONET", "https://eonet.gsfc.nasa.gov/", "Open storms, volcanoes, ice and other events that publish a point. Wildfires and quakes are not duplicated from here."],
  ["GDACS", "https://www.gdacs.org/", "Current tropical cyclone, flood and drought alerts."],
  ["NOAA / National Weather Service", "https://www.weather.gov/", "Extreme and severe U.S. alerts only. Area alerts use a representative point and say so."],
  ["BBC, The Guardian, Al Jazeera, CNA, Africanews", "https://www.bbc.com/news/world", "Short headlines and a trimmed description. Full articles stay on the publisher’s site. No invented coordinates."],
];

export const Route = createFileRoute("/sources")({
  head: () => ({
    meta: [
      { title: "Sources — WorldWatch" },
      { name: "description", content: "Where WorldWatch reads public event data, and what each feed is allowed to claim." },
    ],
  }),
  component: SourcesPage,
});

function SourcesPage() {
  return (
    <Shell>
      <main className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-4xl">Sources</h1>
        <p className="mt-3 text-muted">
          Feeds are read on the server, cached for a few minutes, and fail on their own. WorldWatch does not claim a licence to republish full articles or imagery.
        </p>
        <ul className="mt-6 space-y-4">
          {SOURCES.map(([name, url, note]) => (
            <li key={name} className="rounded-2xl border border-line bg-surface p-4">
              <a href={url} target="_blank" rel="noreferrer" className="text-accent">
                {name}
              </a>
              <p className="mt-2 text-sm leading-relaxed text-muted">{note}</p>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </Shell>
  );
}
