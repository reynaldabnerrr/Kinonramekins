import { NextResponse } from "next/server";
import {
  getAnalyticsDb,
  ingestEventsToD1,
  validateIncomingEvent,
} from "@/lib/analytics/d1";
import {
  MAX_EVENTS_PER_BATCH,
  MAX_REQUEST_BYTES,
} from "@/lib/analytics/schema";

export const dynamic = "force-dynamic";

const BOT_UA_RE =
  /bot|crawl|spider|slurp|mediapartners|adsbot|bingpreview|facebookexternalhit|whatsapp\/|telegrambot|headlesschrome|lighthouse|pagespeed|curl\/|wget\/|python-requests|go-http-client|postmanruntime/i;

const ingestRateBuckets = new Map<string, { count: number; resetAt: number }>();
const INGEST_WINDOW_MS = 60_000;
const INGEST_MAX_EVENTS_PER_MINUTE = 120;

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
  "X-Content-Type-Options": "nosniff",
};

async function hashEphemeralKey(raw: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(raw),
  );
  return Array.from(new Uint8Array(digest).slice(0, 12))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function checkIngestRateLimit(key: string, eventCount: number): boolean {
  const now = Date.now();
  if (ingestRateBuckets.size > 500) {
    for (const [k, entry] of ingestRateBuckets.entries()) {
      if (entry.resetAt <= now) ingestRateBuckets.delete(k);
    }
  }
  const existing = ingestRateBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    ingestRateBuckets.set(key, {
      count: eventCount,
      resetAt: now + INGEST_WINDOW_MS,
    });
    return true;
  }
  if (existing.count + eventCount > INGEST_MAX_EVENTS_PER_MINUTE) {
    return false;
  }
  existing.count += eventCount;
  return true;
}

function isLocalhostRequest(request: Request): boolean {
  const host = request.headers.get("host") ?? "";
  const origin = request.headers.get("origin") ?? "";
  return (
    /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host) ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
  );
}

export async function POST(request: Request) {
  try {
    if (process.env.NEXT_PUBLIC_FIRST_PARTY_ANALYTICS === "false") {
      return NextResponse.json(
        { ok: true, stored: false, reason: "disabled" },
        { status: 202, headers: NO_STORE_HEADERS },
      );
    }

    const ua = request.headers.get("user-agent") ?? "";
    if (!ua || BOT_UA_RE.test(ua)) {
      return NextResponse.json(
        { ok: true, stored: false, reason: "filtered" },
        { status: 202, headers: NO_STORE_HEADERS },
      );
    }

    // Do not accept localhost/dev traffic into a deployed production Worker.
    if (
      process.env.NODE_ENV === "production" &&
      isLocalhostRequest(request) &&
      process.env.ALLOW_LOCALHOST_ANALYTICS_INGEST !== "true"
    ) {
      return NextResponse.json(
        { ok: true, stored: false, reason: "local_traffic_excluded" },
        { status: 202, headers: NO_STORE_HEADERS },
      );
    }

    const secFetchSite = request.headers.get("sec-fetch-site");
    if (
      secFetchSite &&
      secFetchSite !== "same-origin" &&
      secFetchSite !== "same-site" &&
      secFetchSite !== "none"
    ) {
      return NextResponse.json(
        { ok: false, error: "Cross-site collection is not allowed." },
        { status: 403, headers: NO_STORE_HEADERS },
      );
    }

    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Payload too large." },
        { status: 413, headers: NO_STORE_HEADERS },
      );
    }

    const rawBody = await request.text();
    if (!rawBody || rawBody.length > MAX_REQUEST_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Invalid or oversized payload." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid JSON payload." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const rawEvents = Array.isArray((parsed as { events?: unknown })?.events)
      ? (parsed as { events: unknown[] }).events
      : [parsed];

    if (rawEvents.length === 0 || rawEvents.length > MAX_EVENTS_PER_BATCH) {
      return NextResponse.json(
        {
          ok: false,
          error: `Batch must contain between 1 and ${MAX_EVENTS_PER_BATCH} events.`,
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const validated = rawEvents
      .map(validateIncomingEvent)
      .filter((ev): ev is NonNullable<typeof ev> => ev !== null);

    if (validated.length === 0) {
      return NextResponse.json(
        { ok: false, error: "No valid analytics events in request." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const ip =
      request.headers.get("cf-connecting-ip") ??
      request.headers.get("x-forwarded-for") ??
      "unknown";
    const rateKey = await hashEphemeralKey(`${ip}:${ua.slice(0, 64)}`);
    if (!checkIngestRateLimit(rateKey, validated.length)) {
      return NextResponse.json(
        { ok: false, error: "Rate limit exceeded." },
        { status: 429, headers: NO_STORE_HEADERS },
      );
    }

    const db = await getAnalyticsDb();
    if (!db) {
      return NextResponse.json(
        { ok: true, stored: false, reason: "d1_unbound" },
        { status: 202, headers: NO_STORE_HEADERS },
      );
    }

    const result = await ingestEventsToD1(db, validated);
    return NextResponse.json(
      { ok: true, stored: true, ...result },
      { status: 202, headers: NO_STORE_HEADERS },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Collection error";
    // Never crash storefront UX; report safely.
    if (/no such table/i.test(message)) {
      return NextResponse.json(
        { ok: true, stored: false, reason: "schema_not_migrated" },
        { status: 202, headers: NO_STORE_HEADERS },
      );
    }
    return NextResponse.json(
      { ok: false, error: "Unable to record analytics events." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
