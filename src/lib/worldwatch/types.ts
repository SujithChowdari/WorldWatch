export const CATEGORIES = ["earthquake", "wildfire", "weather", "news"] as const;

export type EventCategory = (typeof CATEGORIES)[number];

export type VerificationStatus =
  | "source-reported"
  | "independently-corroborated"
  | "officially-confirmed"
  | "unverified";

export interface EventLocation {
  name?: string;
  countryCode?: string;
  countryName?: string;
  latitude?: number;
  longitude?: number;
  /** How the map point should be read. Never implied to be more precise than the source. */
  precision?: "source-point" | "representative-area";
}

export interface WorldEvent {
  id: string;
  sourceId: string;
  sourceEventId: string;
  category: EventCategory;
  title: string;
  summary: string;
  location: EventLocation;
  occurredAt: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
  fetchedAt: string;
  measurements: Record<string, number | string | boolean>;
  significance: {
    label: string;
    sourceDefined: true;
  } | null;
  verificationStatus: VerificationStatus;
  source: {
    name: string;
    url: string;
    attribution: string;
  };
  alsoReportedBy: { name: string; url: string }[];
  tags: string[];
}

export interface SourceHealth {
  id: string;
  name: string;
  category: EventCategory | "mixed";
  attribution: string;
  homepage: string;
  ok: boolean;
  stale: boolean;
  fetchedAt: string | null;
  lastAttemptAt: string;
  error: string | null;
  eventCount: number;
  coverage: string;
}

export interface WorldSnapshot {
  events: WorldEvent[];
  sources: SourceHealth[];
  generatedAt: string;
}

export interface Explanation {
  whatHappened: string;
  where: string;
  when: string;
  whatWeKnow: string[];
  whatWeDoNotKnow: string[];
  whyItMatters: string;
  sources: { name: string; url: string }[];
  generatedAt: string;
  model: string;
}

export interface DailyBriefing {
  generatedAt: string;
  coveragePeriod: string;
  limitations: string[];
  sources: { name: string; url: string; ok: boolean; stale: boolean }[];
  natural: BriefingItem[];
  environmental: BriefingItem[];
  developments: BriefingItem[];
  regional: { countryCode: string; countryName: string; count: number }[];
  narrative: Explanation | null;
}

export interface BriefingItem {
  eventId: string | null;
  title: string;
  detail: string;
  sourceName: string;
  sourceUrl: string;
  category: EventCategory;
}
