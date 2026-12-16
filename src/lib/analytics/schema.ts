export const ALLOWED_EVENT_NAMES = [
  "page_view",
  "view_item",
  "view_item_list",
  "select_item",
  "add_to_cart",
  "remove_from_cart",
  "view_cart",
  "begin_checkout",
  "whatsapp_click",
  "bundle_click",
  "category_view",
  "language_change",
] as const;

export type TrackedEventName = (typeof ALLOWED_EVENT_NAMES)[number];

export const ALLOWED_EVENT_SET = new Set<string>(ALLOWED_EVENT_NAMES);

export const ALLOWED_DEVICE_CATEGORIES = new Set([
  "mobile",
  "tablet",
  "desktop",
]);

export const MAX_EVENTS_PER_BATCH = 20;
export const MAX_REQUEST_BYTES = 16 * 1024;
export const EVENT_RETENTION_DAYS = 180;

export interface IncomingAnalyticsEvent {
  eventId: string;
  eventName: TrackedEventName;
  occurredAt?: number;
  sessionId: string;
  visitorId: string;
  pagePath: string;
  productId?: string | null;
  categoryId?: string | null;
  bundleId?: string | null;
  quantity?: number;
  referrerDomain?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  deviceCategory?: "mobile" | "tablet" | "desktop";
  placement?: string | null;
  language?: "id" | "en";
  meta?: Record<string, unknown> | null;
}

export function getJakartaDateString(epochMs = Date.now()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(epochMs));
  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function deriveAcquisitionSource({
  referrerDomain,
  utmSource,
  utmMedium,
}: {
  referrerDomain?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
}): string {
  const medium = utmMedium?.toLowerCase() ?? "";
  const source = utmSource?.toLowerCase() ?? "";
  if (medium.includes("cpc") || medium.includes("paid") || medium.includes("ads")) {
    return "Paid / Campaign";
  }
  if (utmSource || utmMedium) {
    if (
      source.includes("ig") ||
      source.includes("instagram") ||
      source.includes("fb") ||
      source.includes("facebook") ||
      source.includes("tiktok") ||
      medium.includes("social")
    ) {
      return "Social";
    }
    return "Campaign";
  }
  if (!referrerDomain) return "Direct";

  const host = referrerDomain.toLowerCase();
  if (
    host.includes("google.") ||
    host.includes("bing.") ||
    host.includes("duckduckgo.") ||
    host.includes("yahoo.") ||
    host.includes("search.brave.")
  ) {
    return "Organic Search";
  }
  if (
    host.includes("instagram.") ||
    host.includes("l.instagram.") ||
    host.includes("facebook.") ||
    host.includes("l.facebook.") ||
    host.includes("tiktok.") ||
    host.includes("t.co") ||
    host.includes("x.com") ||
    host.includes("youtube.") ||
    host.includes("threads.")
  ) {
    return "Social";
  }
  return "Referral";
}
