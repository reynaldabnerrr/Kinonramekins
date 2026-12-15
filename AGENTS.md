# Panduan kerja Kinonramekins

Sebelum menjawab pertanyaan tentang status, desain, CMS atau melanjutkan implementasi, baca docs/PROJECT_CONTEXT.md dan periksa kode terbaru. Dokumen itu mencatat keputusan terbaru, batas scope, fitur yang sudah ada dan rencana yang belum dibuat. Sanity adalah keputusan CMS terbaru. Jangan menganggap usulan Supabase lama masih berlaku atau prototipe awal sudah menjadi desain final yang disetujui klien.

Gunakan instruksi terbaru pengguna untuk menentukan pekerjaan berikutnya. Jangan meminta pengguna mengulang brief yang sudah dicatat. Kode cloud bersumber dari repo ini. Gunakan Node.js 24 dan npm. Untuk memeriksa produksi jalankan npm run build. Jika cache npm bawaan tidak bisa ditulis di cloud, gunakan npm_config_cache=/tmp/kinonramekins-npm.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
