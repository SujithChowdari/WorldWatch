import { createFileRoute } from "@tanstack/react-router";
import { Footer, Shell } from "@/components/worldwatch/shell";
import { pageMeta } from "@/lib/worldwatch/seo";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageMeta({
      title: "Privacy — Watch The World",
      description:
        "Watch The World does not require an account. This notice explains the limited technical data the site handles.",
      path: "/privacy",
    }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <Shell>
      <main className="mx-auto max-w-2xl space-y-4 px-4 py-10 leading-relaxed">
        <h1 className="text-4xl">Privacy</h1>
        <p>
          Watch The World is a public information site. You can use it without an account. It does not ask for your name, email, phone number or precise location, and it does not build a profile of you.
        </p>
        <p>
          The events themselves come from public agencies and newsrooms, not from visitors. The site shows those records and the link back. It does not generate extra commentary about them.
        </p>
        <h2 className="pt-2 text-2xl">Connection data</h2>
        <p>
          When your browser loads a page, the host (Vercel) and this site may process ordinary connection data: IP address, user agent, the page requested, and the time of the request. That data is used to deliver the site, apply abuse limits, and keep the service secure. It is not sold, and it is not used for advertising.
        </p>
        <p>
          Watch The World does not run advertising or analytics trackers. The public pages do not require a sign-in cookie. If your browser stores something, it is only what the host or your browser needs to load the page.
        </p>
        <h2 className="pt-2 text-2xl">Other sites</h2>
        <p>
          A source link, the Buy Me a Coffee button, and the OSIRIS credit leave this site. Those services have their own privacy notices. A donation is handled by Buy Me a Coffee, not stored here.
        </p>
        <h2 className="pt-2 text-2xl">Contact</h2>
        <p>
          Privacy questions can be sent to{" "}
          <a className="text-accent" href="mailto:sinusujith@gmail.com">
            sinusujith@gmail.com
          </a>
          . This notice describes how the site works. It is not legal advice.
        </p>
      </main>
      <Footer />
    </Shell>
  );
}
