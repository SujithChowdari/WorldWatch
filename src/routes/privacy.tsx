import { createFileRoute } from "@tanstack/react-router";
import { Footer, Shell } from "@/components/worldwatch/shell";
import { pageMeta } from "@/lib/worldwatch/seo";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageMeta({
      title: "Privacy — Watch The World",
      description: "Watch The World does not require an account. Event explanations are optional and are not tied to a profile.",
      path: "/privacy",
    }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <Shell>
      <main className="mx-auto max-w-2xl space-y-4 px-4 py-10 leading-relaxed">
        <h1 className="text-4xl">Privacy</h1>
        <p>Watch The World is usable without an account. It does not ask for your name, email or location.</p>
        <p>
          Asking for an explanation sends the event identifier to the server. The server loads the public record itself and may send that record to an AI provider. The request is not stored as a user profile. Explanations are cached against the event so the same record is not regenerated for every visitor.
        </p>
        <p>
          Standard server logs may include an IP address for abuse limits. Watch The World does not sell personal information and does not run advertising trackers.
        </p>
        <p className="text-muted">This notice describes the product as shipped. It is not legal advice.</p>
      </main>
      <Footer />
    </Shell>
  );
}
