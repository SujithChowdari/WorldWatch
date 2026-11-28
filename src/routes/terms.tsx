import { createFileRoute } from "@tanstack/react-router";
import { Footer, Shell } from "@/components/worldwatch/shell";
import { pageMeta } from "@/lib/worldwatch/seo";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageMeta({
      title: "Terms — Watch The World",
      description:
        "Watch The World shows public information from third parties. It is not an official alert system and it does not give emergency advice.",
      path: "/terms",
    }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <Shell>
      <main className="mx-auto max-w-2xl space-y-4 px-4 py-10 leading-relaxed">
        <h1 className="text-4xl">Terms</h1>
        <p>
          Watch The World shows public information from third parties. It is not an official alert system, and it does not give emergency advice. For local danger, use government and emergency services.
        </p>
        <p>
          Data can be late, incomplete or wrong at the source. Satellite hotspots are not confirmed fires. Headlines are not verified facts. Do not use the map for navigation, targeting or operational decisions.
        </p>
        <p>
          Source material remains with its publisher. Follow the link on each record for the original. Automated scraping of Watch The World that degrades the service is not allowed.
        </p>
      </main>
      <Footer />
    </Shell>
  );
}
