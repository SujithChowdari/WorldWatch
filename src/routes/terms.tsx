import { createFileRoute } from "@tanstack/react-router";
import { Footer, Shell } from "@/components/worldwatch/shell";
import { pageMeta } from "@/lib/worldwatch/seo";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageMeta({
      title: "Terms — Watch The World",
      description:
        "Watch The World displays limited public records from third parties. It is not an official warning service, and source material stays with its publisher.",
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
          Watch The World is an independent information display. It is not an official alert system, not an emergency service, and not advice. For danger to people or property, use your local government and emergency services. Nothing here is a substitute for those sources.
        </p>
        <h2 className="pt-2 text-2xl">What you are looking at</h2>
        <p>
          Events are copied, in limited form, from public feeds: a title, a short description the source already published, a time, a place when the source gave one, and a link back. Feeds can be late, incomplete, duplicated or wrong. A magnitude is not a measure of damage. A satellite hotspot is a thermal detection, not confirmation of a fire. A weather polygon centre is not the only place affected. A headline is the newsroom’s claim, not a fact this site has checked.
        </p>
        <p>
          Do not use the globe for navigation, targeting, emergency response, insurance, trading or any operational decision. The map can be missing events, and a missing feed is a gap, not a statement that nothing happened.
        </p>
        <h2 className="pt-2 text-2xl">Copyright and trademarks</h2>
        <p>
          Source material remains with its publisher. Watch The World does not claim ownership of earthquake data, satellite detections, weather alerts, space-weather alerts, headlines or article text. It shows only enough to identify the record and link to the original page. It does not republish full news articles. The named areas, ports and straits are a reference selection made for this site. Their pins are approximate centres of those places, not operational positions, vessel locations or an assessment of risk.
        </p>
        <p>
          Names such as USGS, NASA, NOAA, GDACS, BBC, The Guardian, Al Jazeera, CNA and Africanews are used to identify the source. They are not a claim of affiliation, sponsorship or endorsement. The public-feed approach is credited to OSIRIS. This site is not OSIRIS and does not include that project’s other tools.
        </p>
        <p>
          If you are a rights holder and believe a specific item goes beyond identification and a link, write to{" "}
          <a className="text-accent" href="mailto:sinusujith@gmail.com">
            sinusujith@gmail.com
          </a>{" "}
          with the page address, the original work, and what you want removed. A valid notice will be reviewed and the item can be taken down.
        </p>
        <h2 className="pt-2 text-2xl">Use of this site</h2>
        <p>
          You may read and link to Watch The World. You may not scrape it in a way that degrades the service, misrepresent a record as your own reporting, or strip off the source attribution. Donations through Buy Me a Coffee are voluntary and are processed by that service. They do not buy a different set of data.
        </p>
        <p>
          The site is provided as is and as available. To the extent the law allows, the operator is not liable for loss or damage from relying on the feeds, from a feed being down, or from a third-party site you open from here. Nothing in these terms excludes a right that cannot legally be excluded, including rights under the Australian Consumer Law where that law applies.
        </p>
        <p className="text-muted">These terms describe the product. They are not legal advice.</p>
      </main>
      <Footer />
    </Shell>
  );
}
