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
      <div className="intro-globe" aria-hidden="true">
        <svg viewBox="0 0 200 200" className="h-full w-full">
          <defs>
            <radialGradient id="sea" cx="36%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#9fd8ff" />
              <stop offset="28%" stopColor="#3b93d8" />
              <stop offset="70%" stopColor="#1d5f9e" />
              <stop offset="100%" stopColor="#0c3358" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="96" fill="url(#sea)" />
          <g fill="#d7e6c4" opacity="0.92">
            <path d="M38 62c8-10 22-14 30-8 6 4 4 12-2 16-8 5-18 8-28 2-4-2-6-6 0-10z" />
            <path d="M48 88c10-4 18 2 16 10-2 8-12 14-22 10-8-3-10-12-4-16 2-2 6-4 10-4z" />
            <path d="M78 46c14-8 28-6 34 2 4 6 0 12-8 14-10 2-22-2-28-8-4-4-2-6 2-8z" />
            <path d="M92 78c16-6 30 0 34 10 3 8-4 16-16 18-14 2-28-4-32-12-3-6 2-12 14-16z" />
            <path d="M118 108c12-2 22 6 20 14-2 8-14 12-24 8-8-3-10-12-4-16 2-2 4-4 8-6z" />
            <path d="M132 58c8-6 16-4 18 2 2 6-2 12-10 14-8 2-14-2-14-8 0-4 2-6 6-8z" />
          </g>
          <g fill="none" stroke="#e7f4ff" strokeOpacity="0.35" strokeWidth="0.6">
            <ellipse cx="100" cy="100" rx="96" ry="30" />
            <ellipse cx="100" cy="100" rx="96" ry="62" />
            <ellipse cx="100" cy="100" rx="30" ry="96" />
            <ellipse cx="100" cy="100" rx="62" ry="96" />
            <path d="M4 100h192M100 4v192" />
          </g>
        </svg>
      </div>
      <div className="intro-copy">
        <p className="text-sm tracking-[0.22em] text-accent uppercase">Public events</p>
        <h1>Watch The World</h1>
        <p className="text-sm text-muted">Earthquakes, hotspots, storms and headlines.</p>
      </div>
    </main>
  );
}
