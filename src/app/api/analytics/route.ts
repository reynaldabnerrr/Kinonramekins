import { NextResponse } from "next/server";
import {
  authorizeStudioUser,
  buildPrivateCorsHeaders,
} from "@/lib/analytics/auth";
import { withAnalyticsCache } from "@/lib/analytics/cache";
import {
  getAnalyticsDb,
  getD1Status,
  pruneExpiredEvents,
  runD1SectionReport,
} from "@/lib/analytics/d1";
import type { AnalyticsApiResponse } from "@/lib/analytics/types";
import {
  resolveDateRange,
  validateSection,
} from "@/lib/analytics/validation";

export const dynamic = "force-dynamic";

export async function OPTIONS(request: Request) {
  const headers = buildPrivateCorsHeaders(request);
  return new NextResponse(null, { status: 204, headers });
}

export async function GET(request: Request) {
  const headers = buildPrivateCorsHeaders(request);
  const url = new URL(request.url);
  const forceRefresh = url.searchParams.get("refresh") === "1";

  const auth = await authorizeStudioUser(request, {
    bypassAuthCache: forceRefresh,
  });
  if (!auth.ok) {
    if (auth.retryAfter) {
      headers.set("Retry-After", String(auth.retryAfter));
    }
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: auth.message } },
      { status: auth.status, headers },
    );
  }

  const section = validateSection(url.searchParams.get("section"));
  if (!section) {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "Invalid analytics section." } },
      { status: 400, headers },
    );
  }

  const resolvedRange = resolveDateRange({
    preset: url.searchParams.get("preset"),
    startDate: url.searchParams.get("startDate"),
    endDate: url.searchParams.get("endDate"),
  });

  if (!resolvedRange.ok) {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: resolvedRange.message } },
      { status: 400, headers },
    );
  }

  const range = resolvedRange.range;
  const db = await getAnalyticsDb();

  if (section === "seo") {
    const body: AnalyticsApiResponse = {
      status: "ok",
      section,
      range,
      fetchedAt: new Date().toISOString(),
      cached: false,
      d1: getD1Status(Boolean(db), Boolean(db)),
    };
    return NextResponse.json(body, { status: 200, headers });
  }

  if (!db) {
    const body: AnalyticsApiResponse = {
      status: "disconnected",
      section,
      range,
      fetchedAt: new Date().toISOString(),
      cached: false,
      d1: getD1Status(false, false),
    };
    return NextResponse.json(body, { status: 200, headers });
  }

  const ttlMs =
    range.preset === "today" || range.preset === "yesterday"
      ? 2 * 60_000
      : 10 * 60_000;
  const cacheKey = `d1:${section}:${range.preset}:${range.startDate}:${range.endDate}`;

  try {
    const { data: result, cached } = await withAnalyticsCache({
      key: cacheKey,
      ttlMs,
      forceRefresh,
      loader: () => runD1SectionReport(db, section, range),
    });

    const body: AnalyticsApiResponse = {
      status: result.d1.bound && result.d1.schemaReady ? "ok" : "disconnected",
      section,
      range,
      fetchedAt: new Date().toISOString(),
      cached,
      d1: result.d1,
      data: result.data,
    };
    return NextResponse.json(body, { status: 200, headers });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Failed to query Cloudflare D1 analytics.";
    return NextResponse.json(
      {
        status: "error",
        section,
        range,
        fetchedAt: new Date().toISOString(),
        cached: false,
        d1: getD1Status(true, true),
        error: { code: "D1_ERROR", message },
      } satisfies AnalyticsApiResponse,
      { status: 500, headers },
    );
  }
}

export async function DELETE(request: Request) {
  const headers = buildPrivateCorsHeaders(request);
  const auth = await authorizeStudioUser(request, { bypassAuthCache: true });
  if (!auth.ok) {
    if (auth.retryAfter) {
      headers.set("Retry-After", String(auth.retryAfter));
    }
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: auth.message } },
      { status: auth.status, headers },
    );
  }

  const db = await getAnalyticsDb();
  if (!db) {
    return NextResponse.json(
      { error: { code: "DISCONNECTED", message: "D1 database is not bound." } },
      { status: 503, headers },
    );
  }

  const deleted = await pruneExpiredEvents(db);
  return NextResponse.json(
    { ok: true, deletedExpiredRows: deleted },
    { status: 200, headers },
  );
}
