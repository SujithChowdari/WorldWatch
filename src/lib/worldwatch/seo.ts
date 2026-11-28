const DEFAULT_DESCRIPTION =
  "A free public globe of earthquakes, satellite fire hotspots, severe weather and headlines. Every point links back to the agency or newsroom that published it.";

export function siteOrigin(): string | null {
  const configured = import.meta.env.VITE_SITE_URL;
  if (typeof configured === "string" && configured.startsWith("http")) return configured.replace(/\/$/, "");
  const host =
    typeof process !== "undefined" ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL : undefined;
  if (!host) return null;
  return `https://${host.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
}

export function pageMeta(options: { title: string; description: string; path: string }): {
  meta: Array<Record<string, string>>;
  links: Array<Record<string, string>>;
} {
  const origin = siteOrigin();
  const url = origin ? `${origin}${options.path}` : undefined;
  const image = origin ? `${origin}/og.jpg` : "/og.jpg";
  const meta: Array<Record<string, string>> = [
    { title: options.title },
    { name: "description", content: options.description },
    { property: "og:title", content: options.title },
    { property: "og:description", content: options.description },
    { property: "og:type", content: "website" },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: options.title },
    { name: "twitter:description", content: options.description },
    { name: "twitter:image", content: image },
  ];
  if (url) meta.push({ property: "og:url", content: url });
  return {
    meta,
    links: url ? [{ rel: "canonical", href: url }] : [],
  };
}

export function websiteJsonLd(): Record<string, unknown> {
  const origin = siteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Watch The World",
    description: DEFAULT_DESCRIPTION,
    inLanguage: "en",
    isAccessibleForFree: true,
    ...(origin ? { url: origin } : {}),
    potentialAction: {
      "@type": "SearchAction",
      target: `${origin ?? ""}/events?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export { DEFAULT_DESCRIPTION };
