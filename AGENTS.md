# Panduan kerja Kinonramekins

Sebelum menjawab pertanyaan tentang status, desain, CMS, atau melanjutkan implementasi, baca `docs/PROJECT_CONTEXT.md` dan periksa kode terbaru. Dokumen itu mencatat keputusan terbaru, batas scope, fitur yang sudah ada, dan rencana yang belum dibuat. Sanity adalah keputusan CMS terbaru. Jangan menganggap usulan Supabase lama masih berlaku atau prototipe awal sudah menjadi desain final yang disetujui klien.

Gunakan instruksi terbaru pengguna untuk menentukan pekerjaan berikutnya. Jangan meminta pengguna mengulang brief yang sudah dicatat. Kode cloud bersumber dari repo ini (`reynaldabnerrr/Kinonramekins`, branch `main`). Gunakan Node.js 24 dan npm. Jika cache npm bawaan tidak bisa ditulis di cloud, gunakan `npm_config_cache=/tmp/kinonramekins-npm`.

## Architecture & Runtime

- **Stack**: Next.js 16 (App Router) + React 19 + TypeScript deployed to Cloudflare Workers via `@opennextjs/cloudflare` (`wrangler.jsonc`, `open-next.config.ts`).
- **Storefront Routes**: `/`, `/menu`, `/menu/[id]`, `/menu/kategori/[slug]`, `/cara-pendaftaran`, `/privacy`, `/sitemap.xml`, `/robots.txt`, plus API routes `/api/analytics` and `/api/analytics/collect`.
- **Cloudflare D1**: `wrangler.jsonc` must keep **exactly one** `ANALYTICS_DB` binding (`database_name: "kinonramekins-analytics"`, `database_id: "61261690-90d6-4a99-8974-e7de9ddbfb97"`, `migrations_dir: "migrations"`) and **must never** set `remote: true`. Never delete, reset, or seed production D1 analytics data.
- **UI & Design Stability**: Do not modify visual design tokens (`#FFF9EE` canvas, Kollektif/Quicksand typography) or checkout flow (`wa.me` handoff) unless explicitly requested.

## CMS & Media (Sanity)

- **Sanity Project**: `SANITY_STUDIO_PROJECT_ID=2oz5bxaq`, `SANITY_STUDIO_DATASET=production` (published reads with 60s revalidation in `src/lib/site.ts`; local JSON fallbacks in `src/data/`). Never modify live Sanity content or credentials unprompted.
- **Studio Access & Redirect**: Standalone Studio lives under `studio/` and is hosted at `https://kinonramekins.sanity.studio` (`NEXT_PUBLIC_SANITY_STUDIO_URL` override supported). `next.config.ts` redirects `/studio` and `/studio/:path*` (`307`, non-permanent) to Studio with `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store, no-cache, must-revalidate`.
- **Sanity CORS**: Public storefront origins (`https://kinonramekins.com`, `https://www.kinonramekins.com`, `https://kinonramekins.reynaldabnertananda.workers.dev`) should be registered in Sanity Manage CORS without credentials (so video frame extraction works without `403`); Studio origins (`https://kinonramekins.sanity.studio`, `http://localhost:3333`) require credentials. `Gallery.tsx` and `ProductVideoPreview.tsx` also retain a CORS-free `<video>` frame fallback.

## Analytics & Tracking

- **First-Party D1 Analytics**:
  - Client events POST same-origin to `/api/analytics/collect` (`src/lib/analytics/client.ts`), preserving compatibility across `kinonramekins.com`, `www.kinonramekins.com`, and `workers.dev`. Referrer attribution treats `www.` and apex hostnames as same-site.
  - Reporting endpoint `/api/analytics` (`GET`, `DELETE`, `OPTIONS`) validates Bearer session tokens against Sanity (`users/me`), restricts access to roles in `SANITY_ANALYTICS_ALLOWED_ROLES` (default `administrator`), and enforces `getAllowedAnalyticsOrigins()` in `src/lib/analytics/auth.ts` (allowing Studio, custom domain, `workers.dev`, and localhost).
  - Studio Analytics tab (`studio/AnalyticsTool.jsx`) uses `SANITY_STUDIO_ANALYTICS_API_URL`, falling back to `workers.dev/api/analytics` in production until cutover (and `http://localhost:3000/api/analytics` locally).
- **Third-Party Tracking**: Preserve Google Analytics 4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID`, production `G-KWLVV4CTW0`) and Meta Pixel (`NEXT_PUBLIC_META_PIXEL_IDS`). Ensure `kinonramekins.com` is allowlisted in Meta Events Manager before paid traffic cutover.

## SEO & Domain Migration

- **Single Source of Truth**: `src/lib/site-url.ts` resolves canonical origin (`NEXT_PUBLIC_SITE_URL` -> `SITE_URL` -> `http://localhost:3000` in dev -> `https://kinonramekins.reynaldabnertananda.workers.dev` preview fallback). Production target domain is `https://kinonramekins.com`.
- **Metadata Coverage**: All storefront routes (`/`, `/menu`, `/menu/[id]`, `/menu/kategori/[slug]`, `/cara-pendaftaran`, `/privacy`), `/sitemap.xml`, and JSON-LD builders (`src/lib/jsonld.ts`) derive canonicals, Open Graph URLs, and schema URLs dynamically via `getSiteUrl()` / `absoluteUrl()`.
- **Indexing Gate (Critical)**: Search engine indexing is **disabled by default** (`SITE_INDEXABLE=false` / unset) across `<meta name="robots">`, `robots.txt` (`robots.ts`), and `next.config.ts` `X-Robots-Tag: noindex, nofollow`. **Do not** set `SITE_INDEXABLE=true` or assume `https://kinonramekins.com` is active until Cloudflare nameservers resolve and explicit launch approval is given. `/studio` and `/api/` must always remain `noindex, nofollow`.

## Deployment & Validation Workflow

- **Verification Commands**: Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` before any deployment. For Studio changes, also verify `npm run studio:check` / `npm run studio:build` as needed.
- **Build-Time Env Note**: `next.config.ts` reads `SITE_INDEXABLE` and `NEXT_PUBLIC_SANITY_STUDIO_URL` during `next build` / `opennextjs-cloudflare build`, and `NEXT_PUBLIC_*` variables are inlined into client bundles. Always set launch env vars (`NEXT_PUBLIC_SITE_URL`, `SITE_INDEXABLE`) in **both** Cloudflare Workers build variables and runtime variables when cutting over.
- **Safety Guardrail**: Never commit, push, or run `npm run deploy` automatically without explicit user approval. Keep `workers.dev` functional alongside `https://kinonramekins.com` during domain transition.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
