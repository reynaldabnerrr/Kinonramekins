# Kinonramekins — First-Party D1 Analytics, SEO & Launch Runbook

## 1. Simplified Analytics Architecture

Kinonramekins uses a dual-channel setup with zero Google Cloud / Service Account dependencies:

1. **First-Party Reporting (`Cloudflare D1` → Sanity Studio)**:
   - Storefront interactions (`src/lib/gtag.ts` + `src/lib/analytics/client.ts` + `FirstPartyPageTracker.tsx`) send non-blocking events (`navigator.sendBeacon` / `fetch(..., { keepalive: true })`) to `POST /api/analytics/collect`.
   - Cloudflare Workers writes deduplicated events into D1 (`ANALYTICS_DB` → `analytics_events` + `analytics_daily_summary`) with `Asia/Jakarta` dates.
   - Sanity Studio's `Analytics` tab authenticates using the logged-in administrator's Sanity OAuth session token (`Bearer`) against `GET /api/analytics`, which verifies the token via `https://2oz5bxaq.api.sanity.io/v2025-02-19/users/me` and checks the `administrator` role before querying D1.
2. **Independent GA4 & Meta Pixel Collection**:
   - Client-side GA4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID=G-KWLVV4CTW0`) and Meta Pixel (`NEXT_PUBLIC_META_PIXEL_IDS`) continue firing independently for ad attribution and Google Analytics UI inspection.

## 2. Cloudflare D1 Setup Commands (Minimum Manual Production Setup)

1. Create the production D1 database once (from repo root):
   ```sh
   npx wrangler d1 create kinonramekins-analytics
   ```
2. Copy the returned `database_id` UUID into `wrangler.jsonc` under `d1_databases[0].database_id`.
3. Apply the schema migration to the remote D1 database:
   ```sh
   npx wrangler d1 migrations apply kinonramekins-analytics --remote
   ```
4. Deploy the updated Next.js Worker (`npm run deploy` when ready) and Sanity Studio (`cd studio && npx sanity deploy` when ready).

For **local development**:
```sh
npm run analytics:migrate:local
npm run dev
# Optional: seed safe local sample events while dev server is running
npm run analytics:seed:local
```

## 3. Security, Privacy & Client-Side Analytics Limitations

- **No PII or raw IPs**: Client tracking never collects phone numbers, WhatsApp message bodies, customer names, emails, or IP addresses.
- **Anonymous IDs**: `visitor_id` (`localStorage`) and `session_id` (`sessionStorage`, 30-min inactivity timeout) are random UUIDs. Unique visitor counts are explicitly labeled as **estimates** because incognito windows, storage clearing, or device changes generate new IDs.
- **Ingestion Guardrails**: `POST /api/analytics/collect` enforces allowlisted event names, strict field lengths, batch size (`<=20`), payload size (`<=16 KB`), `INSERT OR IGNORE` deduplication, bot User-Agent filtering, `Sec-Fetch-Site` check, localhost exclusion in production, and rate limiting.
- **Limitation**: Like any public first-party browser endpoint, a determined actor spoofing a real browser User-Agent and same-origin headers could submit synthetic events up to the rate limit. Never use D1 counts for billing or financial reconciliation; WhatsApp clicks measure ordering intent only.

## 4. Free-Tier Quota Estimates (Cloudflare Workers & D1)

Cloudflare D1 Free Tier limits: **100,000 rows written/day**, **5,000,000 rows read/day**, **5 GB storage**.
Assumptions: average **7 tracked events/visitor** (`page_view`, `view_item_list`, `select_item`, `view_item`, optional `add_to_cart`/`whatsapp_click`), **2 D1 row writes per unique event** (`analytics_events` + `analytics_daily_summary`), and **~10 dashboard tab refreshes/day** (with 2–10 min API response caching).

| Monthly Visitors | Est. Daily Events | D1 Writes / Day | Est. D1 Rows Read / Day | % of Free Write Quota |
|---|---|---|---|---|
| 1,000 | ~233 | ~466 | ~5,000 – 15,000 | < 0.5% |
| 10,000 | ~2,333 | ~4,666 | ~40,000 – 120,000 | ~4.7% |
| 50,000 | ~11,667 | ~23,334 | ~200,000 – 600,000 | ~23.3% |

*Events older than 180 days are pruned in small batches (`LIMIT 500`) automatically and via authenticated `DELETE /api/analytics`.*

## 5. Google Search Console & Preliminary Keyword Hypotheses

Google Search Console is managed directly via its official web console after purchasing the custom domain (no Search Console API setup needed).
*Note: Search volumes and keyword difficulty are not invented. Validate these hypotheses in Google Keyword Planner and Search Console after launch.*

| Target Page | Primary Intent | Preliminary Keyword Hypotheses (ID & EN) |
|---|---|---|
| `/` | Brand & discovery | `kinonramekins`, `kelas baking online`, `kursus baking online indonesia`, `online baking class indonesia` |
| `/menu` | Commercial catalog | `daftar kelas baking online`, `resep kue online kinonramekins`, `online pastry and cookie classes` |
| `/menu/kategori/cookies` | Category commercial | `kelas baking cookies online`, `kursus soft baked cookies`, `resep brown butter chocolate chip cookie` |
| `/menu/kategori/bars-brownies` | Category commercial | `kelas brownies online`, `resep fudgy brownies`, `cookie bars baking class` |
| `/menu/kategori/breads` | Category commercial | `kelas roti online`, `kelas milk bread online`, `resep bagel dan roti rumahan` |
| `/menu/kategori/pastries` | Category commercial | `kelas pastry online`, `resep pastry rumahan` |
| `/menu/kategori/cakes-desserts` | Category commercial | `kelas layer cake online`, `resep chocolate cake tiramisu online` |
| `/menu/[id]` | Product transactional | Exact menu name + `kelas baking` / `resep` |
| `/cara-pendaftaran` | Enrollment / FAQ | `cara daftar kelas kinonramekins`, `sistem kelas baking google drive whatsapp` |

## 6. Custom Domain & Public Launch Checklist

1. Connect custom domain in Cloudflare Workers & Routes and configure DNS.
2. Create & migrate the production D1 database (`wrangler d1 create`, update `wrangler.jsonc` `database_id`, `wrangler d1 migrations apply ... --remote`).
3. Set production environment variables:
   - `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`
   - `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-KWLVV4CTW0`
   - `ANALYTICS_ALLOWED_ORIGINS=https://kinonramekins.sanity.studio,http://localhost:3333`
   - `SANITY_STUDIO_ANALYTICS_API_URL=https://yourdomain.com/api/analytics` (when deploying Studio)
4. Verify `/studio` redirects to `https://kinonramekins.sanity.studio/`.
5. Set `SITE_INDEXABLE=true` and redeploy only when ready for public search indexing.
6. Verify domain in Google Search Console (DNS TXT record or `GOOGLE_SITE_VERIFICATION`) and submit `https://yourdomain.com/sitemap.xml`.
7. Validate JSON-LD with [Google Rich Results Test](https://search.google.com/test/rich-results).
