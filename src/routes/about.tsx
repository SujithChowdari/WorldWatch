import { createFileRoute, Link } from "@tanstack/react-router";
import { Footer, Shell } from "@/components/worldwatch/shell";
import { pageMeta } from "@/lib/worldwatch/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    pageMeta({
      title: "About Watch The World — a public events globe",
      description:
        "Watch The World is a free public site. It aggregates earthquakes, satellite hotspots, weather alerts and headlines that agencies and newsrooms already publish.",
      path: "/about",
    }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <Shell>
      <main className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-sm text-accent">About</p>
        <h1 className="mt-2 text-4xl">A public window on public events.</h1>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-fg">
          <p>
            Watch The World is a free public website. It aggregates earthquakes, satellite hotspots, severe weather and headlines that agencies and newsrooms already publish, then puts them on one globe.
          </p>
          <p>
            The public-feed idea is adapted from{" "}
            <a href="https://github.com/simplifaisoul/osiris" className="text-accent" target="_blank" rel="noreferrer">
              OSIRIS
            </a>
            . Watch The World does not carry over that platform’s cameras, scanners or other sensitive tools.
          </p>
          <p>
            Every record keeps the link it came from. The site shows that source record and does not add its own interpretation. If a feed fails, the others stay up. A conflict zone, port or strait is shown only when a current headline names it. The pin is that named area, not an incident location and not an assessment.
          </p>
          <p className="text-muted">
            Magnitude is not damage. A hotspot is not a confirmed fire. A headline is not a verified fact.
          </p>
          <p>
            <Link to="/sources" className="text-accent">
              Sources and credits
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </Shell>
  );
}
