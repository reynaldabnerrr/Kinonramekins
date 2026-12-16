/**
 * Safe local-only test event generator for Kinonramekins D1 analytics.
 * Refuses non-localhost targets to ensure production D1 is never polluted.
 */
const targetUrl =
  process.env.LOCAL_COLLECT_URL?.trim() ||
  "http://localhost:3000/api/analytics/collect";

const parsed = new URL(targetUrl);
if (!["localhost", "127.0.0.1"].includes(parsed.hostname)) {
  console.error(
    `Refusing to seed non-local endpoint (${parsed.hostname}). Only localhost / 127.0.0.1 is allowed.`,
  );
  process.exit(1);
}

const now = Date.now();
const dayMs = 86_400_000;

const sampleSessions = [
  {
    visitorId: "local_vis_000001",
    sessionId: "local_sess_000001",
    daysAgo: 0,
    deviceCategory: "mobile",
    referrerDomain: "l.instagram.com",
    utmSource: "instagram",
    utmMedium: "bio",
    utmCampaign: "menu_launch",
    productId: "3",
    categoryId: "Cookies",
    checkout: true,
    waPlacement: "cart_checkout",
  },
  {
    visitorId: "local_vis_000002",
    sessionId: "local_sess_000002",
    daysAgo: 1,
    deviceCategory: "desktop",
    referrerDomain: "www.google.com",
    productId: "31",
    categoryId: "Cakes & Desserts",
    checkout: true,
    waPlacement: "cart_checkout",
  },
  {
    visitorId: "local_vis_000003",
    sessionId: "local_sess_000003",
    daysAgo: 2,
    deviceCategory: "mobile",
    referrerDomain: null,
    productId: "2",
    categoryId: "Cookies",
    checkout: false,
    waPlacement: "registration_page",
  },
];

const events = [];
let idx = 0;

for (const s of sampleSessions) {
  const baseTime = now - s.daysAgo * dayMs;
  const push = (eventName, offsetSec, extra = {}) => {
    idx += 1;
    events.push({
      eventId: `local_seed_${now}_${idx}`,
      eventName,
      occurredAt: baseTime + offsetSec * 1000,
      sessionId: s.sessionId,
      visitorId: s.visitorId,
      pagePath: extra.pagePath || "/",
      productId: extra.productId ?? null,
      categoryId: extra.categoryId ?? null,
      bundleId: extra.bundleId ?? null,
      quantity: extra.quantity ?? 1,
      referrerDomain: s.referrerDomain ?? null,
      utmSource: s.utmSource ?? null,
      utmMedium: s.utmMedium ?? null,
      utmCampaign: s.utmCampaign ?? null,
      deviceCategory: s.deviceCategory,
      placement: extra.placement ?? null,
      language: "id",
      meta: extra.meta ?? null,
    });
  };

  push("page_view", 1, { pagePath: "/" });
  push("page_view", 15, { pagePath: "/menu" });
  push("category_view", 20, {
    pagePath: "/menu",
    categoryId: s.categoryId.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    meta: { categoryName: s.categoryId, categoryType: "category" },
  });
  push("select_item", 30, {
    pagePath: "/menu",
    productId: s.productId,
    categoryId: s.categoryId,
  });
  push("page_view", 35, { pagePath: `/menu/${s.productId}` });
  push("view_item", 36, {
    pagePath: `/menu/${s.productId}`,
    productId: s.productId,
    categoryId: s.categoryId,
  });
  if (s.checkout) {
    push("add_to_cart", 50, {
      pagePath: `/menu/${s.productId}`,
      productId: s.productId,
      categoryId: s.categoryId,
    });
    push("view_cart", 55, { pagePath: `/menu/${s.productId}` });
    push("begin_checkout", 70, {
      pagePath: `/menu/${s.productId}`,
      productId: s.productId,
      categoryId: s.categoryId,
      placement: "cart_checkout",
      meta: { items: [{ id: s.productId, category: s.categoryId }] },
    });
    push("whatsapp_click", 72, {
      pagePath: `/menu/${s.productId}`,
      productId: s.productId,
      categoryId: s.categoryId,
      placement: s.waPlacement,
      meta: { items: [{ id: s.productId, category: s.categoryId }] },
    });
  } else {
    push("page_view", 55, { pagePath: "/cara-pendaftaran" });
    push("whatsapp_click", 80, {
      pagePath: "/cara-pendaftaran",
      placement: s.waPlacement,
    });
  }
}

for (let i = 0; i < events.length; i += 10) {
  const chunk = events.slice(i, i + 10);
  const res = await fetch(targetUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "Mozilla/5.0 KinonramekinsLocalSeeder/1.0",
    },
    body: JSON.stringify({ events: chunk }),
  });

  const body = await res.json().catch(() => ({}));
  console.log(`Batch ${i / 10 + 1} response:`, res.status, body);
  if (!res.ok) process.exit(1);
}
