import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { pageMeta } from "@/lib/worldwatch/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageMeta({
      title: "Watch The World — live earthquakes, hotspots and storms",
      description:
        "A free public globe of earthquakes, satellite fire hotspots, severe weather and headlines from the agencies and newsrooms that publish them.",
      path: "/",
    }),
  component: IntroPage,
});

function IntroPage() {
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduce ? 300 : 2400;
    const fade = reduce ? 150 : 1100;
    const fadeTimer = window.setTimeout(() => setLeaving(true), hold);
    const goTimer = window.setTimeout(() => {
      void navigate({ to: "/events", search: { q: "" } });
    }, hold + fade);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(goTimer);
    };
  }, [navigate]);

  return (
    <main className={leaving ? "intro is-leaving" : "intro"}>
      <img src="/intro-map.jpg" alt="" className="intro-map" />
      <div className="intro-copy">
        <h1>Watch The World</h1>
        <p className="intro-line">
          <span>Global events.</span>
          <span aria-hidden="true">·</span>
          <span>A window to the global events</span>
        </p>
      </div>
    </main>
  );
}
