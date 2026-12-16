import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1DatabaseLike } from "@/types/cloudflare-env";
import {
  ALLOWED_DEVICE_CATEGORIES,
  ALLOWED_EVENT_SET,
  deriveAcquisitionSource,
  EVENT_RETENTION_DAYS,
  getJakartaDateString,
  type IncomingAnalyticsEvent,
} from "./schema";
import type {
  AnalyticsSection,
  BehaviorReportData,
  CategoriesReportData,
  D1Status,
  OverviewReportData,
  ProductsReportData,
  ResolvedDateRange,
  TrafficReportData,
  WhatsAppReportData,
} from "./types";
import { compareMetric, getReportingTimezone } from "./validation";

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;
const PII_KEY_RE = /^(email|phone|whatsapp|name|customer|message|text|address|ip)$/i;

let lastCleanupAt = 0;

export async function getAnalyticsDb(): Promise<D1DatabaseLike | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as { ANALYTICS_DB?: D1DatabaseLike } | undefined;
    return env?.ANALYTICS_DB ?? null;
  } catch {
    return null;
  }
}

export function getD1Status(
  bound: boolean,
  schemaReady = bound,
  extraNotes: string[] = [],
): D1Status {
  const notes = [...extraNotes];
  if (!bound) {
    notes.push(
      "Bind Cloudflare D1 database 'kinonramekins-analytics' as ANALYTICS_DB in wrangler.jsonc / Cloudflare Dashboard.",
    );
  } else if (!schemaReady) {
    notes.push(
      "Apply migrations/0001_analytics_schema.sql using Wrangler before viewing reports.",
    );
  }
  return {
    bound,
    schemaReady,
    databaseName: "kinonramekins-analytics",
    bindingName: "ANALYTICS_DB",
    timezone: getReportingTimezone(),
    retentionDays: EVENT_RETENTION_DAYS,
    notes,
  };
}

function cleanShortString(
  val: unknown,
  maxLen: number,
): string | null {
  if (typeof val !== "string") return null;
  const trimmed = val.trim().replace(/[\r\n\t]+/g, " ");
  return trimmed ? trimmed.slice(0, maxLen) : null;
}

function sanitizeMeta(raw: unknown): string | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (PII_KEY_RE.test(key)) continue;
    if (typeof value === "string") {
      out[key.slice(0, 32)] = value.slice(0, 120);
    } else if (typeof value === "number" && Number.isFinite(value)) {
      out[key.slice(0, 32)] = value;
    } else if (typeof value === "boolean") {
      out[key.slice(0, 32)] = value;
    } else if (Array.isArray(value) && key === "items") {
      out.items = value
        .slice(0, 10)
        .map((item) => {
          if (!item || typeof item !== "object") return null;
          const rec = item as Record<string, unknown>;
          const id = cleanShortString(rec.id, 80);
          const category = cleanShortString(rec.category, 80);
          return id ? { id, ...(category ? { category } : {}) } : null;
        })
        .filter(Boolean);
    }
  }
  const json = JSON.stringify(out);
  return json.length <= 512 ? json : null;
}

export function validateIncomingEvent(
  raw: unknown,
): IncomingAnalyticsEvent | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  const eventId = cleanShortString(obj.eventId, 64);
  const eventName = cleanShortString(obj.eventName, 40);
  const sessionId = cleanShortString(obj.sessionId, 64);
  const visitorId = cleanShortString(obj.visitorId, 64);
  const pagePath = cleanShortString(obj.pagePath, 200);

  if (
    !eventId ||
    !SAFE_ID_RE.test(eventId) ||
    !eventName ||
    !ALLOWED_EVENT_SET.has(eventName) ||
    !sessionId ||
    !SAFE_ID_RE.test(sessionId) ||
    !visitorId ||
    !SAFE_ID_RE.test(visitorId) ||
    !pagePath ||
    !pagePath.startsWith("/")
  ) {
    return null;
  }

  const now = Date.now();
  const rawOccurredAt =
    typeof obj.occurredAt === "number" && Number.isFinite(obj.occurredAt)
      ? obj.occurredAt
      : now;
  const occurredAt =
    rawOccurredAt > now + 300_000 || rawOccurredAt < now - 7 * 86_400_000
      ? now
      : Math.round(rawOccurredAt);

  const rawQty =
    typeof obj.quantity === "number" && Number.isInteger(obj.quantity)
      ? obj.quantity
      : 1;
  const quantity = Math.min(50, Math.max(1, rawQty));

  const deviceRaw = cleanShortString(obj.deviceCategory, 16);
  const deviceCategory =
    deviceRaw && ALLOWED_DEVICE_CATEGORIES.has(deviceRaw)
      ? (deviceRaw as "mobile" | "tablet" | "desktop")
      : "desktop";

  const langRaw = cleanShortString(obj.language, 4);
  const language = langRaw === "en" ? "en" : "id";

  return {
    eventId,
    eventName: eventName as IncomingAnalyticsEvent["eventName"],
    occurredAt,
    sessionId,
    visitorId,
    pagePath,
    productId: cleanShortString(obj.productId, 100),
    categoryId: cleanShortString(obj.categoryId, 100),
    bundleId: cleanShortString(obj.bundleId, 120),
    quantity,
    referrerDomain: cleanShortString(obj.referrerDomain, 120),
    utmSource: cleanShortString(obj.utmSource, 80),
    utmMedium: cleanShortString(obj.utmMedium, 80),
    utmCampaign: cleanShortString(obj.utmCampaign, 100),
    deviceCategory,
    placement: cleanShortString(obj.placement, 64),
    language,
    meta: obj.meta ? JSON.parse(sanitizeMeta(obj.meta) || "null") : null,
  };
}

export async function pruneExpiredEvents(
  db: D1DatabaseLike,
  retentionDays = EVENT_RETENTION_DAYS,
): Promise<number> {
  const cutoffMs = Date.now() - retentionDays * 86_400_000;
  const cutoffDate = getJakartaDateString(cutoffMs);
  const res = await db
    .prepare(
      `DELETE FROM analytics_events
       WHERE event_id IN (
         SELECT event_id FROM analytics_events WHERE event_date < ? LIMIT 500
       )`,
    )
    .bind(cutoffDate)
    .run();
  return res.meta?.changes ?? 0;
}

export async function ingestEventsToD1(
  db: D1DatabaseLike,
  events: IncomingAnalyticsEvent[],
): Promise<{ inserted: number; deduplicated: number }> {
  let inserted = 0;
  let deduplicated = 0;

  const insertStmt = db.prepare(
    `INSERT OR IGNORE INTO analytics_events (
      event_id, event_name, occurred_at, event_date, session_id, visitor_id,
      page_path, product_id, category_id, bundle_id, quantity,
      referrer_domain, acquisition_source, utm_source, utm_medium, utm_campaign,
      device_category, placement, language, meta_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  const rollupCounts = new Map<string, { eventDate: string; eventName: string; count: number }>();

  const prepared = events.map((ev) => {
    const occurredAt = ev.occurredAt ?? Date.now();
    const eventDate = getJakartaDateString(occurredAt);
    const acq = deriveAcquisitionSource({
      referrerDomain: ev.referrerDomain,
      utmSource: ev.utmSource,
      utmMedium: ev.utmMedium,
    });
    const metaJson = ev.meta ? JSON.stringify(ev.meta).slice(0, 512) : null;
    return {
      ev,
      eventDate,
      stmt: insertStmt.bind(
        ev.eventId,
        ev.eventName,
        occurredAt,
        eventDate,
        ev.sessionId,
        ev.visitorId,
        ev.pagePath,
        ev.productId ?? null,
        ev.categoryId ?? null,
        ev.bundleId ?? null,
        ev.quantity ?? 1,
        ev.referrerDomain ?? null,
        acq,
        ev.utmSource ?? null,
        ev.utmMedium ?? null,
        ev.utmCampaign ?? null,
        ev.deviceCategory ?? "desktop",
        ev.placement ?? null,
        ev.language ?? "id",
        metaJson,
      ),
    };
  });

  const results = await db.batch(prepared.map((p) => p.stmt));
  for (let i = 0; i < results.length; i++) {
    const changes = results[i]?.meta?.changes ?? 0;
    if (changes > 0) {
      inserted += 1;
      const key = `${prepared[i].eventDate}|${prepared[i].ev.eventName}`;
      const existing = rollupCounts.get(key);
      if (existing) existing.count += 1;
      else {
        rollupCounts.set(key, {
          eventDate: prepared[i].eventDate,
          eventName: prepared[i].ev.eventName,
          count: 1,
        });
      }
    } else {
      deduplicated += 1;
    }
  }

  if (rollupCounts.size > 0) {
    const upsertStmt = db.prepare(
      `INSERT INTO analytics_daily_summary (event_date, event_name, event_count)
       VALUES (?, ?, ?)
       ON CONFLICT(event_date, event_name)
       DO UPDATE SET event_count = event_count + excluded.event_count`,
    );
    await db.batch(
      Array.from(rollupCounts.values()).map((r) =>
        upsertStmt.bind(r.eventDate, r.eventName, r.count),
      ),
    );
  }

  // Opportunistic low-overhead retention cleanup at most once every 15 minutes per worker isolate.
  if (Date.now() - lastCleanupAt > 15 * 60_000) {
    lastCleanupAt = Date.now();
    await pruneExpiredEvents(db).catch(() => {});
  }

  return { inserted, deduplicated };
}

function isMissingSchemaError(err: unknown): boolean {
  return (
    err instanceof Error &&
    /no such table|SQLITE_ERROR.*analytics_/i.test(err.message)
  );
}

async function queryEventCountsByRange(
  db: D1DatabaseLike,
  startDate: string,
  endDate: string,
): Promise<Map<string, number>> {
  const rows = await db
    .prepare(
      `SELECT event_name, SUM(event_count) AS total
       FROM analytics_daily_summary
       WHERE event_date BETWEEN ? AND ?
       GROUP BY event_name`,
    )
    .bind(startDate, endDate)
    .all<{ event_name: string; total: number }>();

  const map = new Map<string, number>();
  for (const row of rows.results ?? []) {
    map.set(row.event_name, Number(row.total) || 0);
  }
  return map;
}

async function queryDistinctVisitorsAndSessions(
  db: D1DatabaseLike,
  startDate: string,
  endDate: string,
): Promise<{ visitors: number; sessions: number; whatsappSessions: number }> {
  const row = await db
    .prepare(
      `SELECT
         COUNT(DISTINCT visitor_id) AS visitors,
         COUNT(DISTINCT session_id) AS sessions,
         COUNT(DISTINCT CASE WHEN event_name = 'whatsapp_click' THEN session_id END) AS whatsapp_sessions
       FROM analytics_events
       WHERE event_date BETWEEN ? AND ?`,
    )
    .bind(startDate, endDate)
    .first<{ visitors: number; sessions: number; whatsapp_sessions: number }>();

  return {
    visitors: Number(row?.visitors) || 0,
    sessions: Number(row?.sessions) || 0,
    whatsappSessions: Number(row?.whatsapp_sessions) || 0,
  };
}

function calcSessionRatePercent(partSessions: number, totalSessions: number): number {
  if (totalSessions <= 0 || partSessions <= 0) return 0;
  return Math.min(100, Math.round((partSessions / totalSessions) * 10000) / 100);
}

function safeParseMeta(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function runD1SectionReport(
  db: D1DatabaseLike,
  section: Exclude<AnalyticsSection, "seo">,
  range: ResolvedDateRange,
): Promise<{
  d1: D1Status;
  data?:
    | OverviewReportData
    | TrafficReportData
    | ProductsReportData
    | CategoriesReportData
    | BehaviorReportData
    | WhatsAppReportData;
}> {
  try {
    if (section === "overview") {
      const [curCounts, prevCounts, curDistinct, prevDistinct, trendRows, prodRows, catRows, srcRows] =
        await Promise.all([
          queryEventCountsByRange(db, range.startDate, range.endDate),
          queryEventCountsByRange(
            db,
            range.previousStartDate,
            range.previousEndDate,
          ),
          queryDistinctVisitorsAndSessions(db, range.startDate, range.endDate),
          queryDistinctVisitorsAndSessions(
            db,
            range.previousStartDate,
            range.previousEndDate,
          ),
          db
            .prepare(
              `SELECT
                 event_date,
                 COUNT(DISTINCT visitor_id) AS visitors,
                 COUNT(DISTINCT session_id) AS sessions,
                 SUM(CASE WHEN event_name = 'page_view' THEN 1 ELSE 0 END) AS page_views
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ?
               GROUP BY event_date
               ORDER BY event_date ASC`,
            )
            .bind(range.startDate, range.endDate)
            .all<{
              event_date: string;
              visitors: number;
              sessions: number;
              page_views: number;
            }>(),
          db
            .prepare(
              `SELECT
                 product_id,
                 MAX(COALESCE(category_id, '')) AS category_id,
                 SUM(CASE WHEN event_name = 'view_item' THEN 1 ELSE 0 END) AS product_views,
                 SUM(CASE WHEN event_name = 'select_item' THEN 1 ELSE 0 END) AS product_clicks,
                 SUM(CASE WHEN event_name = 'add_to_cart' THEN quantity ELSE 0 END) AS add_to_cart,
                 SUM(CASE WHEN event_name = 'begin_checkout' THEN 1 ELSE 0 END) AS checkout_intent
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ? AND product_id IS NOT NULL
               GROUP BY product_id
               ORDER BY product_views DESC, product_clicks DESC
               LIMIT 10`,
            )
            .bind(range.startDate, range.endDate)
            .all<{
              product_id: string;
              category_id: string;
              product_views: number;
              product_clicks: number;
              add_to_cart: number;
              checkout_intent: number;
            }>(),
          db
            .prepare(
              `SELECT
                 category_id,
                 0 AS direct_views,
                 SUM(CASE WHEN event_name = 'view_item' THEN 1 ELSE 0 END) AS product_views,
                 SUM(CASE WHEN event_name = 'add_to_cart' THEN quantity ELSE 0 END) AS add_to_cart
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ?
                 AND category_id IS NOT NULL
                 AND event_name IN ('view_item', 'select_item', 'add_to_cart', 'begin_checkout')
               GROUP BY category_id
               ORDER BY product_views DESC, add_to_cart DESC
               LIMIT 10`,
            )
            .bind(range.startDate, range.endDate)
            .all<{
              category_id: string;
              direct_views: number;
              product_views: number;
              add_to_cart: number;
            }>(),
          db
            .prepare(
              `SELECT
                 COALESCE(acquisition_source, 'Direct') AS source,
                 COUNT(DISTINCT session_id) AS sessions,
                 COUNT(DISTINCT visitor_id) AS visitors
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ?
               GROUP BY source
               ORDER BY sessions DESC
               LIMIT 8`,
            )
            .bind(range.startDate, range.endDate)
            .all<{ source: string; sessions: number; visitors: number }>(),
        ]);

      const curWa = curCounts.get("whatsapp_click") ?? 0;
      const prevWa = prevCounts.get("whatsapp_click") ?? 0;
      const curWaRate = calcSessionRatePercent(
        curDistinct.whatsappSessions,
        curDistinct.sessions,
      );
      const prevWaRate = calcSessionRatePercent(
        prevDistinct.whatsappSessions,
        prevDistinct.sessions,
      );

      const data: OverviewReportData = {
        kpis: {
          estimatedVisitors: compareMetric(
            curDistinct.visitors,
            prevDistinct.visitors,
          ),
          sessions: compareMetric(curDistinct.sessions, prevDistinct.sessions),
          pageViews: compareMetric(
            curCounts.get("page_view") ?? 0,
            prevCounts.get("page_view") ?? 0,
          ),
          productViews: compareMetric(
            curCounts.get("view_item") ?? 0,
            prevCounts.get("view_item") ?? 0,
          ),
          productClicks: compareMetric(
            curCounts.get("select_item") ?? 0,
            prevCounts.get("select_item") ?? 0,
          ),
          addToCart: compareMetric(
            curCounts.get("add_to_cart") ?? 0,
            prevCounts.get("add_to_cart") ?? 0,
          ),
          beginCheckout: compareMetric(
            curCounts.get("begin_checkout") ?? 0,
            prevCounts.get("begin_checkout") ?? 0,
          ),
          whatsappClicks: compareMetric(curWa, prevWa),
          whatsappClickRate: compareMetric(curWaRate, prevWaRate),
        },
        trend: (trendRows.results ?? []).map((r) => ({
          date: r.event_date,
          visitors: Number(r.visitors) || 0,
          sessions: Number(r.sessions) || 0,
          pageViews: Number(r.page_views) || 0,
        })),
        topProducts: (prodRows.results ?? []).map((r) => ({
          productId: r.product_id,
          categoryId: r.category_id,
          productViews: Number(r.product_views) || 0,
          productClicks: Number(r.product_clicks) || 0,
          addToCart: Number(r.add_to_cart) || 0,
          checkoutIntent: Number(r.checkout_intent) || 0,
        })),
        topCategories: (catRows.results ?? []).map((r) => ({
          categoryId: r.category_id,
          directViews: Number(r.direct_views) || 0,
          productViews: Number(r.product_views) || 0,
          addToCart: Number(r.add_to_cart) || 0,
        })),
        sources: (srcRows.results ?? []).map((r) => ({
          source: r.source,
          sessions: Number(r.sessions) || 0,
          visitors: Number(r.visitors) || 0,
        })),
        metricDefinitions: {
          visitors:
            "Estimated unique visitors count distinct anonymous browser IDs (localStorage). Browser privacy settings, incognito windows, or device changes create separate IDs, so this is an estimate rather than an exact count of individual people.",
          sessions:
            "Sessions group continuous visits per browser tab with a 30-minute inactivity timeout (sessionStorage).",
          whatsappClickRate:
            "WhatsApp click rate = (unique sessions with whatsapp_click / total sessions) * 100 (capped at 100%). Indicates customer ordering intent, not completed transactions.",
        },
      };

      return { d1: getD1Status(true, true), data };
    }

    if (section === "traffic") {
      const [
        curCounts,
        prevCounts,
        curDistinct,
        prevDistinct,
        trendRows,
        pageRows,
        refRows,
        srcRows,
        utmRows,
        deviceRows,
      ] = await Promise.all([
        queryEventCountsByRange(db, range.startDate, range.endDate),
        queryEventCountsByRange(
          db,
          range.previousStartDate,
          range.previousEndDate,
        ),
        queryDistinctVisitorsAndSessions(db, range.startDate, range.endDate),
        queryDistinctVisitorsAndSessions(
          db,
          range.previousStartDate,
          range.previousEndDate,
        ),
        db
          .prepare(
            `SELECT
               event_date,
               COUNT(DISTINCT visitor_id) AS visitors,
               COUNT(DISTINCT session_id) AS sessions,
               SUM(CASE WHEN event_name = 'page_view' THEN 1 ELSE 0 END) AS page_views
             FROM analytics_events
             WHERE event_date BETWEEN ? AND ?
             GROUP BY event_date
             ORDER BY event_date ASC`,
          )
          .bind(range.startDate, range.endDate)
          .all<{
            event_date: string;
            visitors: number;
            sessions: number;
            page_views: number;
          }>(),
        db
          .prepare(
            `SELECT
               page_path,
               COUNT(*) AS page_views,
               COUNT(DISTINCT session_id) AS sessions,
               COUNT(DISTINCT visitor_id) AS visitors
             FROM analytics_events
             WHERE event_date BETWEEN ? AND ? AND event_name = 'page_view'
             GROUP BY page_path
             ORDER BY page_views DESC
             LIMIT 20`,
          )
          .bind(range.startDate, range.endDate)
          .all<{
            page_path: string;
            page_views: number;
            sessions: number;
            visitors: number;
          }>(),
        db
          .prepare(
            `SELECT
               COALESCE(referrer_domain, '(direct / none)') AS referrer_domain,
               COUNT(DISTINCT session_id) AS sessions,
               COUNT(DISTINCT visitor_id) AS visitors
             FROM analytics_events
             WHERE event_date BETWEEN ? AND ?
             GROUP BY referrer_domain
             ORDER BY sessions DESC
             LIMIT 15`,
          )
          .bind(range.startDate, range.endDate)
          .all<{ referrer_domain: string; sessions: number; visitors: number }>(),
        db
          .prepare(
            `SELECT
               COALESCE(acquisition_source, 'Direct') AS source,
               COUNT(DISTINCT session_id) AS sessions,
               COUNT(DISTINCT visitor_id) AS visitors
             FROM analytics_events
             WHERE event_date BETWEEN ? AND ?
             GROUP BY source
             ORDER BY sessions DESC`,
          )
          .bind(range.startDate, range.endDate)
          .all<{ source: string; sessions: number; visitors: number }>(),
        db
          .prepare(
            `SELECT
               COALESCE(utm_source, '(not set)') AS utm_source,
               COALESCE(utm_medium, '(not set)') AS utm_medium,
               COALESCE(utm_campaign, '(not set)') AS utm_campaign,
               COUNT(DISTINCT session_id) AS sessions,
               COUNT(DISTINCT visitor_id) AS visitors
             FROM analytics_events
             WHERE event_date BETWEEN ? AND ?
               AND (utm_source IS NOT NULL OR utm_medium IS NOT NULL OR utm_campaign IS NOT NULL)
             GROUP BY utm_source, utm_medium, utm_campaign
             ORDER BY sessions DESC
             LIMIT 20`,
          )
          .bind(range.startDate, range.endDate)
          .all<{
            utm_source: string;
            utm_medium: string;
            utm_campaign: string;
            sessions: number;
            visitors: number;
          }>(),
        db
          .prepare(
            `SELECT
               COALESCE(device_category, 'desktop') AS device_category,
               COUNT(DISTINCT session_id) AS sessions,
               COUNT(DISTINCT visitor_id) AS visitors
             FROM analytics_events
             WHERE event_date BETWEEN ? AND ?
             GROUP BY device_category
             ORDER BY sessions DESC`,
          )
          .bind(range.startDate, range.endDate)
          .all<{ device_category: string; sessions: number; visitors: number }>(),
      ]);

      const curPv = curCounts.get("page_view") ?? 0;
      const prevPv = prevCounts.get("page_view") ?? 0;

      const data: TrafficReportData = {
        summary: {
          estimatedVisitors: compareMetric(
            curDistinct.visitors,
            prevDistinct.visitors,
          ),
          sessions: compareMetric(curDistinct.sessions, prevDistinct.sessions),
          pageViews: compareMetric(curPv, prevPv),
          avgPagesPerSession:
            curDistinct.sessions > 0
              ? Math.round((curPv / curDistinct.sessions) * 100) / 100
              : 0,
        },
        trend: (trendRows.results ?? []).map((r) => ({
          date: r.event_date,
          visitors: Number(r.visitors) || 0,
          sessions: Number(r.sessions) || 0,
          pageViews: Number(r.page_views) || 0,
        })),
        topPages: (pageRows.results ?? []).map((r) => ({
          pagePath: r.page_path,
          pageViews: Number(r.page_views) || 0,
          sessions: Number(r.sessions) || 0,
          visitors: Number(r.visitors) || 0,
        })),
        referrers: (refRows.results ?? []).map((r) => ({
          referrerDomain: r.referrer_domain,
          sessions: Number(r.sessions) || 0,
          visitors: Number(r.visitors) || 0,
        })),
        sources: (srcRows.results ?? []).map((r) => ({
          source: r.source,
          sessions: Number(r.sessions) || 0,
          visitors: Number(r.visitors) || 0,
        })),
        campaigns: (utmRows.results ?? []).map((r) => ({
          utmSource: r.utm_source,
          utmMedium: r.utm_medium,
          utmCampaign: r.utm_campaign,
          sessions: Number(r.sessions) || 0,
          visitors: Number(r.visitors) || 0,
        })),
        devices: (deviceRows.results ?? []).map((r) => ({
          deviceCategory: r.device_category,
          sessions: Number(r.sessions) || 0,
          visitors: Number(r.visitors) || 0,
        })),
      };

      return { d1: getD1Status(true, true), data };
    }

    if (section === "products") {
      const [prodRows, checkoutMetaRows, trendRows, bundleRows] =
        await Promise.all([
          db
            .prepare(
              `SELECT
                 product_id,
                 MAX(COALESCE(category_id, '')) AS category_id,
                 SUM(CASE WHEN event_name = 'view_item' THEN 1 ELSE 0 END) AS product_views,
                 SUM(CASE WHEN event_name = 'select_item' THEN 1 ELSE 0 END) AS product_clicks,
                 SUM(CASE WHEN event_name = 'add_to_cart' THEN quantity ELSE 0 END) AS add_to_cart,
                 SUM(CASE WHEN event_name = 'begin_checkout' THEN 1 ELSE 0 END) AS direct_checkout
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ? AND product_id IS NOT NULL
               GROUP BY product_id
               ORDER BY product_views DESC, product_clicks DESC, add_to_cart DESC
               LIMIT 50`,
            )
            .bind(range.startDate, range.endDate)
            .all<{
              product_id: string;
              category_id: string;
              product_views: number;
              product_clicks: number;
              add_to_cart: number;
              direct_checkout: number;
            }>(),
          db
            .prepare(
              `SELECT meta_json
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ?
                 AND event_name = 'begin_checkout'
                 AND product_id IS NULL
                 AND meta_json IS NOT NULL`,
            )
            .bind(range.startDate, range.endDate)
            .all<{ meta_json: string }>(),
          db
            .prepare(
              `SELECT
                 event_date,
                 SUM(CASE WHEN event_name = 'view_item' THEN 1 ELSE 0 END) AS product_views,
                 SUM(CASE WHEN event_name = 'select_item' THEN 1 ELSE 0 END) AS product_clicks,
                 SUM(CASE WHEN event_name = 'add_to_cart' THEN quantity ELSE 0 END) AS add_to_cart,
                 SUM(CASE WHEN event_name = 'begin_checkout' THEN 1 ELSE 0 END) AS checkout_intent
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ?
                 AND event_name IN ('view_item', 'select_item', 'add_to_cart', 'begin_checkout')
               GROUP BY event_date
               ORDER BY event_date ASC`,
            )
            .bind(range.startDate, range.endDate)
            .all<{
              event_date: string;
              product_views: number;
              product_clicks: number;
              add_to_cart: number;
              checkout_intent: number;
            }>(),
          db
            .prepare(
              `SELECT
                 COALESCE(bundle_id, 'Bundle') AS bundle_id,
                 meta_json,
                 COUNT(*) AS clicks,
                 COUNT(DISTINCT session_id) AS sessions
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ? AND event_name = 'bundle_click'
               GROUP BY bundle_id, meta_json
               ORDER BY clicks DESC
               LIMIT 30`,
            )
            .bind(range.startDate, range.endDate)
            .all<{
              bundle_id: string;
              meta_json: string | null;
              clicks: number;
              sessions: number;
            }>(),
        ]);

      const multiCheckoutMap = new Map<string, { count: number; category: string }>();
      for (const row of checkoutMetaRows.results ?? []) {
        const meta = safeParseMeta(row.meta_json);
        const items = Array.isArray(meta?.items) ? meta.items : [];
        for (const item of items) {
          if (!item || typeof item !== "object") continue;
          const rec = item as { id?: string; category?: string };
          if (!rec.id) continue;
          const prev = multiCheckoutMap.get(rec.id) ?? {
            count: 0,
            category: rec.category ?? "",
          };
          prev.count += 1;
          multiCheckoutMap.set(rec.id, prev);
        }
      }

      const prodMap = new Map<
        string,
        {
          productId: string;
          categoryId: string;
          productViews: number;
          productClicks: number;
          addToCart: number;
          checkoutIntent: number;
        }
      >();
      for (const r of prodRows.results ?? []) {
        const extraCheckout = multiCheckoutMap.get(r.product_id)?.count ?? 0;
        prodMap.set(r.product_id, {
          productId: r.product_id,
          categoryId: r.category_id,
          productViews: Number(r.product_views) || 0,
          productClicks: Number(r.product_clicks) || 0,
          addToCart: Number(r.add_to_cart) || 0,
          checkoutIntent: (Number(r.direct_checkout) || 0) + extraCheckout,
        });
      }
      for (const [id, extra] of multiCheckoutMap.entries()) {
        if (!prodMap.has(id)) {
          prodMap.set(id, {
            productId: id,
            categoryId: extra.category,
            productViews: 0,
            productClicks: 0,
            addToCart: 0,
            checkoutIntent: extra.count,
          });
        }
      }

      const bundleMerged = new Map<
        string,
        { bundleId: string; action: string; clicks: number; sessions: number }
      >();
      let totalBundleClicks = 0;
      for (const row of bundleRows.results ?? []) {
        const meta = safeParseMeta(row.meta_json);
        const action =
          typeof meta?.action === "string" ? meta.action : "add_bundle";
        const clicks = Number(row.clicks) || 0;
        totalBundleClicks += clicks;
        const key = `${row.bundle_id}|${action}`;
        const existing = bundleMerged.get(key);
        if (existing) {
          existing.clicks += clicks;
          existing.sessions += Number(row.sessions) || 0;
        } else {
          bundleMerged.set(key, {
            bundleId: row.bundle_id,
            action,
            clicks,
            sessions: Number(row.sessions) || 0,
          });
        }
      }

      const data: ProductsReportData = {
        products: Array.from(prodMap.values()).sort(
          (a, b) =>
            b.productViews - a.productViews ||
            b.productClicks - a.productClicks ||
            b.addToCart - a.addToCart,
        ),
        trend: (trendRows.results ?? []).map((r) => ({
          date: r.event_date,
          productViews: Number(r.product_views) || 0,
          productClicks: Number(r.product_clicks) || 0,
          addToCart: Number(r.add_to_cart) || 0,
          checkoutIntent: Number(r.checkout_intent) || 0,
        })),
        bundles: {
          totalBundleClicks,
          rows: Array.from(bundleMerged.values()).sort(
            (a, b) => b.clicks - a.clicks,
          ),
        },
      };

      return { d1: getD1Status(true, true), data };
    }

    if (section === "categories") {
      const [directRows, productCatRows, trendRows] = await Promise.all([
        db
          .prepare(
            `SELECT
               category_id,
               meta_json,
               COUNT(*) AS views,
               COUNT(DISTINCT session_id) AS sessions
             FROM analytics_events
             WHERE event_date BETWEEN ? AND ?
               AND event_name = 'category_view'
               AND category_id IS NOT NULL
             GROUP BY category_id, meta_json
             ORDER BY views DESC`,
          )
          .bind(range.startDate, range.endDate)
          .all<{
            category_id: string;
            meta_json: string | null;
            views: number;
            sessions: number;
          }>(),
        db
          .prepare(
            `SELECT
               category_id,
               SUM(CASE WHEN event_name = 'view_item' THEN 1 ELSE 0 END) AS product_views,
               SUM(CASE WHEN event_name = 'select_item' THEN 1 ELSE 0 END) AS product_clicks,
               SUM(CASE WHEN event_name = 'add_to_cart' THEN quantity ELSE 0 END) AS add_to_cart,
               SUM(CASE WHEN event_name = 'begin_checkout' THEN 1 ELSE 0 END) AS checkout_intent
             FROM analytics_events
             WHERE event_date BETWEEN ? AND ?
               AND category_id IS NOT NULL
               AND event_name IN ('view_item', 'select_item', 'add_to_cart', 'begin_checkout')
             GROUP BY category_id
             ORDER BY product_views DESC, add_to_cart DESC`,
          )
          .bind(range.startDate, range.endDate)
          .all<{
            category_id: string;
            product_views: number;
            product_clicks: number;
            add_to_cart: number;
            checkout_intent: number;
          }>(),
        db
          .prepare(
            `SELECT
               event_date,
               SUM(CASE WHEN event_name = 'category_view' THEN 1 ELSE 0 END) AS category_views,
               SUM(CASE WHEN event_name = 'view_item' THEN 1 ELSE 0 END) AS product_views,
               SUM(CASE WHEN event_name = 'add_to_cart' THEN quantity ELSE 0 END) AS add_to_cart
             FROM analytics_events
             WHERE event_date BETWEEN ? AND ?
               AND event_name IN ('category_view', 'view_item', 'add_to_cart')
             GROUP BY event_date
             ORDER BY event_date ASC`,
          )
          .bind(range.startDate, range.endDate)
          .all<{
            event_date: string;
            category_views: number;
            product_views: number;
            add_to_cart: number;
          }>(),
      ]);

      const directMerged = new Map<
        string,
        {
          categoryId: string;
          categoryName: string;
          categoryType: string;
          views: number;
          sessions: number;
        }
      >();

      for (const row of directRows.results ?? []) {
        const meta = safeParseMeta(row.meta_json);
        const categoryName =
          typeof meta?.categoryName === "string"
            ? meta.categoryName
            : row.category_id;
        const categoryType =
          typeof meta?.categoryType === "string"
            ? meta.categoryType
            : "category";
        const existing = directMerged.get(row.category_id);
        if (existing) {
          existing.views += Number(row.views) || 0;
          existing.sessions += Number(row.sessions) || 0;
        } else {
          directMerged.set(row.category_id, {
            categoryId: row.category_id,
            categoryName,
            categoryType,
            views: Number(row.views) || 0,
            sessions: Number(row.sessions) || 0,
          });
        }
      }

      const data: CategoriesReportData = {
        directCategoryViews: Array.from(directMerged.values()).sort(
          (a, b) => b.views - a.views,
        ),
        productCategories: (productCatRows.results ?? []).map((r) => ({
          categoryId: r.category_id,
          productViews: Number(r.product_views) || 0,
          productClicks: Number(r.product_clicks) || 0,
          addToCart: Number(r.add_to_cart) || 0,
          checkoutIntent: Number(r.checkout_intent) || 0,
        })),
        trend: (trendRows.results ?? []).map((r) => ({
          date: r.event_date,
          categoryViews: Number(r.category_views) || 0,
          productViews: Number(r.product_views) || 0,
          addToCart: Number(r.add_to_cart) || 0,
        })),
      };

      return { d1: getD1Status(true, true), data };
    }

    if (section === "behavior") {
      const [curStageRows, prevStageRows, langRows, trendRows] =
        await Promise.all([
          db
            .prepare(
              `SELECT
                 event_name,
                 COUNT(*) AS events,
                 COUNT(DISTINCT session_id) AS sessions,
                 COUNT(DISTINCT visitor_id) AS visitors
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ?
               GROUP BY event_name`,
            )
            .bind(range.startDate, range.endDate)
            .all<{
              event_name: string;
              events: number;
              sessions: number;
              visitors: number;
            }>(),
          db
            .prepare(
              `SELECT
                 event_name,
                 COUNT(*) AS events,
                 COUNT(DISTINCT session_id) AS sessions
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ?
               GROUP BY event_name`,
            )
            .bind(range.previousStartDate, range.previousEndDate)
            .all<{ event_name: string; events: number; sessions: number }>(),
          db
            .prepare(
              `SELECT language, COUNT(*) AS events
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ? AND event_name = 'language_change'
               GROUP BY language
               ORDER BY events DESC`,
            )
            .bind(range.startDate, range.endDate)
            .all<{ language: string; events: number }>(),
          db
            .prepare(
              `SELECT
                 event_date,
                 SUM(CASE WHEN event_name = 'view_item' THEN 1 ELSE 0 END) AS product_views,
                 SUM(CASE WHEN event_name = 'add_to_cart' THEN quantity ELSE 0 END) AS add_to_cart,
                 SUM(CASE WHEN event_name = 'begin_checkout' THEN 1 ELSE 0 END) AS begin_checkout,
                 SUM(CASE WHEN event_name = 'whatsapp_click' THEN 1 ELSE 0 END) AS whatsapp_clicks
               FROM analytics_events
               WHERE event_date BETWEEN ? AND ?
                 AND event_name IN ('view_item', 'add_to_cart', 'begin_checkout', 'whatsapp_click')
               GROUP BY event_date
               ORDER BY event_date ASC`,
            )
            .bind(range.startDate, range.endDate)
            .all<{
              event_date: string;
              product_views: number;
              add_to_cart: number;
              begin_checkout: number;
              whatsapp_clicks: number;
            }>(),
        ]);

      const curMap = new Map(
        (curStageRows.results ?? []).map((r) => [r.event_name, r]),
      );
      const prevMap = new Map(
        (prevStageRows.results ?? []).map((r) => [r.event_name, r]),
      );

      const stageOrder = [
        { key: "page_view", label: "Website visits (page_view)" },
        { key: "view_item_list", label: "Catalog impressions (view_item_list)" },
        { key: "select_item", label: "Product clicks (select_item)" },
        { key: "view_item", label: "Product detail views (view_item)" },
        { key: "add_to_cart", label: "Add to cart (add_to_cart)" },
        { key: "view_cart", label: "Cart opened (view_cart)" },
        { key: "begin_checkout", label: "Checkout initiation (begin_checkout)" },
        { key: "whatsapp_click", label: "WhatsApp clicks (whatsapp_click)" },
      ];

      const data: BehaviorReportData = {
        stages: stageOrder.map((s) => {
          const cur = curMap.get(s.key);
          const prev = prevMap.get(s.key);
          return {
            key: s.key,
            label: s.label,
            events: Number(cur?.events) || 0,
            sessions: Number(cur?.sessions) || 0,
            estimatedVisitors: Number(cur?.visitors) || 0,
            previousEvents: Number(prev?.events) || 0,
            previousSessions: Number(prev?.sessions) || 0,
          };
        }),
        isSequentialFunnel: false,
        methodologyNote:
          "These figures show aggregate customer interaction counts and distinct sessions per action from Cloudflare D1, not a strict sequential conversion funnel. Visitors may land directly on a product page or open WhatsApp from the footer or FAQ.",
        languages: (langRows.results ?? []).map((r) => ({
          language: r.language || "id",
          events: Number(r.events) || 0,
        })),
        trend: (trendRows.results ?? []).map((r) => ({
          date: r.event_date,
          productViews: Number(r.product_views) || 0,
          addToCart: Number(r.add_to_cart) || 0,
          beginCheckout: Number(r.begin_checkout) || 0,
          whatsappClicks: Number(r.whatsapp_clicks) || 0,
        })),
      };

      return { d1: getD1Status(true, true), data };
    }

    // section === "whatsapp"
    const [
      curSummary,
      prevSummary,
      curSessions,
      prevSessions,
      placementRows,
      pageRows,
      itemRows,
      trendRows,
    ] = await Promise.all([
      db
        .prepare(
          `SELECT
             SUM(CASE WHEN event_name = 'whatsapp_click' THEN 1 ELSE 0 END) AS total_clicks,
             SUM(CASE WHEN event_name = 'whatsapp_click' AND placement = 'cart_checkout' THEN 1 ELSE 0 END) AS checkout_clicks,
             COUNT(DISTINCT CASE WHEN event_name = 'whatsapp_click' THEN session_id END) AS wa_sessions,
             SUM(CASE WHEN event_name = 'begin_checkout' THEN 1 ELSE 0 END) AS begin_checkout
           FROM analytics_events
           WHERE event_date BETWEEN ? AND ?`,
        )
        .bind(range.startDate, range.endDate)
        .first<{
          total_clicks: number;
          checkout_clicks: number;
          wa_sessions: number;
          begin_checkout: number;
        }>(),
      db
        .prepare(
          `SELECT
             SUM(CASE WHEN event_name = 'whatsapp_click' THEN 1 ELSE 0 END) AS total_clicks,
             SUM(CASE WHEN event_name = 'whatsapp_click' AND placement = 'cart_checkout' THEN 1 ELSE 0 END) AS checkout_clicks,
             COUNT(DISTINCT CASE WHEN event_name = 'whatsapp_click' THEN session_id END) AS wa_sessions
           FROM analytics_events
           WHERE event_date BETWEEN ? AND ?`,
        )
        .bind(range.previousStartDate, range.previousEndDate)
        .first<{
          total_clicks: number;
          checkout_clicks: number;
          wa_sessions: number;
        }>(),
      queryDistinctVisitorsAndSessions(db, range.startDate, range.endDate),
      queryDistinctVisitorsAndSessions(
        db,
        range.previousStartDate,
        range.previousEndDate,
      ),
      db
        .prepare(
          `SELECT
             COALESCE(placement, 'unknown') AS placement,
             COUNT(*) AS clicks,
             COUNT(DISTINCT session_id) AS sessions
           FROM analytics_events
           WHERE event_date BETWEEN ? AND ? AND event_name = 'whatsapp_click'
           GROUP BY placement
           ORDER BY clicks DESC`,
        )
        .bind(range.startDate, range.endDate)
        .all<{ placement: string; clicks: number; sessions: number }>(),
      db
        .prepare(
          `SELECT
             page_path,
             COUNT(*) AS clicks,
             COUNT(DISTINCT session_id) AS sessions
           FROM analytics_events
           WHERE event_date BETWEEN ? AND ? AND event_name = 'whatsapp_click'
           GROUP BY page_path
           ORDER BY clicks DESC
           LIMIT 15`,
        )
        .bind(range.startDate, range.endDate)
        .all<{ page_path: string; clicks: number; sessions: number }>(),
      db
        .prepare(
          `SELECT product_id, category_id, meta_json
           FROM analytics_events
           WHERE event_date BETWEEN ? AND ?
             AND event_name = 'whatsapp_click'
             AND placement = 'cart_checkout'`,
        )
        .bind(range.startDate, range.endDate)
        .all<{
          product_id: string | null;
          category_id: string | null;
          meta_json: string | null;
        }>(),
      db
        .prepare(
          `SELECT
             event_date,
             SUM(CASE WHEN event_name = 'whatsapp_click' THEN 1 ELSE 0 END) AS whatsapp_clicks,
             SUM(CASE WHEN event_name = 'begin_checkout' THEN 1 ELSE 0 END) AS begin_checkout,
             SUM(CASE WHEN event_name = 'add_to_cart' THEN quantity ELSE 0 END) AS add_to_cart
           FROM analytics_events
           WHERE event_date BETWEEN ? AND ?
             AND event_name IN ('whatsapp_click', 'begin_checkout', 'add_to_cart')
           GROUP BY event_date
           ORDER BY event_date ASC`,
        )
        .bind(range.startDate, range.endDate)
        .all<{
          event_date: string;
          whatsapp_clicks: number;
          begin_checkout: number;
          add_to_cart: number;
        }>(),
    ]);

    const curClicks = Number(curSummary?.total_clicks) || 0;
    const prevClicks = Number(prevSummary?.total_clicks) || 0;
    const curWaSessions = Number(curSummary?.wa_sessions) || 0;
    const prevWaSessions = Number(prevSummary?.wa_sessions) || 0;

    const curRate = calcSessionRatePercent(
      curWaSessions,
      curSessions.sessions,
    );
    const prevRate = calcSessionRatePercent(
      prevWaSessions,
      prevSessions.sessions,
    );

    const prodCounts = new Map<string, { count: number; categoryId: string }>();
    const catCounts = new Map<string, number>();

    for (const row of itemRows.results ?? []) {
      const meta = safeParseMeta(row.meta_json);
      const items = Array.isArray(meta?.items) ? meta.items : [];
      if (items.length > 0) {
        for (const item of items) {
          if (!item || typeof item !== "object") continue;
          const rec = item as { id?: string; category?: string };
          if (rec.id) {
            const cur = prodCounts.get(rec.id) ?? {
              count: 0,
              categoryId: rec.category ?? "",
            };
            cur.count += 1;
            prodCounts.set(rec.id, cur);
          }
          if (rec.category) {
            catCounts.set(rec.category, (catCounts.get(rec.category) ?? 0) + 1);
          }
        }
      } else if (row.product_id) {
        const cur = prodCounts.get(row.product_id) ?? {
          count: 0,
          categoryId: row.category_id ?? "",
        };
        cur.count += 1;
        prodCounts.set(row.product_id, cur);
        if (row.category_id) {
          catCounts.set(
            row.category_id,
            (catCounts.get(row.category_id) ?? 0) + 1,
          );
        }
      }
    }

    const data: WhatsAppReportData = {
      summary: {
        totalClicks: compareMetric(curClicks, prevClicks),
        checkoutClicks: compareMetric(
          Number(curSummary?.checkout_clicks) || 0,
          Number(prevSummary?.checkout_clicks) || 0,
        ),
        sessionsWithWhatsApp: compareMetric(curWaSessions, prevWaSessions),
        clickToSessionRate: compareMetric(curRate, prevRate),
        checkoutToWhatsAppCount: Number(curSummary?.begin_checkout) || 0,
      },
      placements: (placementRows.results ?? []).map((r) => ({
        placement: r.placement,
        clicks: Number(r.clicks) || 0,
        sessions: Number(r.sessions) || 0,
      })),
      pages: (pageRows.results ?? []).map((r) => ({
        pagePath: r.page_path,
        clicks: Number(r.clicks) || 0,
        sessions: Number(r.sessions) || 0,
      })),
      associatedProducts: Array.from(prodCounts.entries())
        .map(([productId, info]) => ({
          productId,
          categoryId: info.categoryId,
          checkoutOrWhatsAppCount: info.count,
        }))
        .sort((a, b) => b.checkoutOrWhatsAppCount - a.checkoutOrWhatsAppCount)
        .slice(0, 20),
      associatedCategories: Array.from(catCounts.entries())
        .map(([categoryId, checkoutOrWhatsAppCount]) => ({
          categoryId,
          checkoutOrWhatsAppCount,
        }))
        .sort((a, b) => b.checkoutOrWhatsAppCount - a.checkoutOrWhatsAppCount)
        .slice(0, 15),
      trend: (trendRows.results ?? []).map((r) => ({
        date: r.event_date,
        whatsappClicks: Number(r.whatsapp_clicks) || 0,
        beginCheckout: Number(r.begin_checkout) || 0,
        addToCart: Number(r.add_to_cart) || 0,
      })),
      disclaimer:
        "WhatsApp clicks represent customer ordering intent (redirecting to wa.me). Completed payments, enrollment confirmations, and revenue are handled manually on WhatsApp and are not measured here.",
    };

    return { d1: getD1Status(true, true), data };
  } catch (err) {
    if (isMissingSchemaError(err)) {
      return {
        d1: getD1Status(true, false, [
          "Analytics tables do not exist in this D1 database yet. Run the migration SQL file.",
        ]),
      };
    }
    throw err;
  }
}
