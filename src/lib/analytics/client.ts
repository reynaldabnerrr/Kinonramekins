import type {
  IncomingAnalyticsEvent,
  TrackedEventName,
} from "./schema";

const COLLECT_ENDPOINT = "/api/analytics/collect";
const VISITOR_STORAGE_KEY = "kinon_vid_v1";
const SESSION_STORAGE_KEY = "kinon_sid_v1";
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function getOrCreateVisitorId(sessionId: string): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{12,64}$/.test(existing)) {
      return existing;
    }
    const created = generateId();
    window.localStorage.setItem(VISITOR_STORAGE_KEY, created);
    return created;
  } catch {
    return sessionId;
  }
}

function getOrCreateSessionId(): string {
  const now = Date.now();
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { id?: string; lastSeen?: number };
      if (
        parsed?.id &&
        /^[a-zA-Z0-9_-]{12,64}$/.test(parsed.id) &&
        typeof parsed.lastSeen === "number" &&
        now - parsed.lastSeen < SESSION_TIMEOUT_MS
      ) {
        window.sessionStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify({ id: parsed.id, lastSeen: now }),
        );
        return parsed.id;
      }
    }
    const created = generateId();
    window.sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ id: created, lastSeen: now }),
    );
    return created;
  } catch {
    return generateId();
  }
}

function detectDeviceCategory(): "mobile" | "tablet" | "desktop" {
  const width = window.innerWidth || 1024;
  if (width < 720) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

function getSafeReferrerDomain(): string | null {
  try {
    if (!document.referrer) return null;
    const refUrl = new URL(document.referrer);
    const normalize = (host: string) => host.toLowerCase().replace(/^www\./, "");
    if (normalize(refUrl.hostname) === normalize(window.location.hostname)) {
      return null;
    }
    return refUrl.hostname.slice(0, 120);
  } catch {
    return null;
  }
}

function getUtmParams(): {
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
} {
  try {
    const params = new URLSearchParams(window.location.search);
    return {
      utmSource: params.get("utm_source")?.slice(0, 80) || null,
      utmMedium: params.get("utm_medium")?.slice(0, 80) || null,
      utmCampaign: params.get("utm_campaign")?.slice(0, 100) || null,
    };
  } catch {
    return { utmSource: null, utmMedium: null, utmCampaign: null };
  }
}

export interface FirstPartyEventInput {
  eventName: TrackedEventName;
  productId?: string | null;
  categoryId?: string | null;
  bundleId?: string | null;
  quantity?: number;
  placement?: string | null;
  meta?: Record<string, unknown> | null;
  preferBeacon?: boolean;
}

export function trackFirstPartyEvents(
  inputs: FirstPartyEventInput[],
  options?: { preferBeacon?: boolean },
): void {
  if (typeof window === "undefined" || !inputs.length) return;
  if (process.env.NEXT_PUBLIC_FIRST_PARTY_ANALYTICS === "false") return;

  try {
    const sessionId = getOrCreateSessionId();
    const visitorId = getOrCreateVisitorId(sessionId);
    const pagePath = window.location.pathname.slice(0, 200) || "/";
    const referrerDomain = getSafeReferrerDomain();
    const { utmSource, utmMedium, utmCampaign } = getUtmParams();
    const deviceCategory = detectDeviceCategory();
    const language = document.documentElement.lang === "en" ? "en" : "id";
    const now = Date.now();

    const events: IncomingAnalyticsEvent[] = inputs.slice(0, 20).map((item) => ({
      eventId: generateId(),
      eventName: item.eventName,
      occurredAt: now,
      sessionId,
      visitorId,
      pagePath,
      productId: item.productId ?? null,
      categoryId: item.categoryId ?? null,
      bundleId: item.bundleId ?? null,
      quantity: item.quantity ?? 1,
      referrerDomain,
      utmSource,
      utmMedium,
      utmCampaign,
      deviceCategory,
      placement: item.placement ?? null,
      language,
      meta: item.meta ?? null,
    }));

    const payload = JSON.stringify({ events });
    const useBeacon =
      Boolean(options?.preferBeacon) ||
      inputs.some((entry) => entry.preferBeacon);

    if (
      useBeacon &&
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(COLLECT_ENDPOINT, blob)) {
        return;
      }
    }

    void fetch(COLLECT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
      credentials: "same-origin",
    }).catch(() => {
      // Never block user interactions on analytics network errors.
    });
  } catch {
    // Ignore client analytics failures in restricted contexts.
  }
}

export function trackFirstPartyEvent(input: FirstPartyEventInput): void {
  trackFirstPartyEvents([input], { preferBeacon: input.preferBeacon });
}
