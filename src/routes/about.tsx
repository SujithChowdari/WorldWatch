import { createFileRoute } from "@tanstack/react-router";
import { Footer, Shell } from "@/components/worldwatch/shell";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — WorldWatch" },
      {
        name: "description",
        content: "WorldWatch is a public way to read global events without an account or a specialist toolkit.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <Shell>
      <main className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-sm text-accent">About</p>
        <h1 className="mt-2 text-4xl">Global events. Clear explanations.</h1>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-fg">
          <p>
            WorldWatch is a public map and briefing for significant events: earthquakes, satellite fire detections, severe weather and environmental alerts, and headlines from named newsrooms.
          </p>
          <p>
            It borrows the public-feed idea from the OSIRIS intelligence platform — USGS, NASA FIRMS, NASA EONET, GDACS, NOAA and open news wires — and leaves the rest behind. There is no camera network, no flight tracking, no scanning, and no personal surveillance.
          </p>
          <p>
            Every record keeps the link it came from. An explanation, when you ask for one, is written only from that record. If a feed fails, the others stay up, and the page says which source did not answer.
          </p>
          <p className="text-muted">
            Magnitude is not damage. A hotspot is not a confirmed fire. A headline is not a verified fact. Country names come from the source’s own label, never from a guess about a nearby border.
          </p>
        </div>
      </main>
      <Footer />
    </Shell>
  );
}
