# Panduan kerja Kinonramekins

Sebelum menjawab pertanyaan tentang status, desain, CMS atau melanjutkan implementasi, baca docs/PROJECT_CONTEXT.md dan periksa kode terbaru. Dokumen itu mencatat keputusan terbaru, batas scope, fitur yang sudah ada dan rencana yang belum dibuat. Sanity adalah keputusan CMS terbaru. Jangan menganggap usulan Supabase lama masih berlaku atau prototipe awal sudah menjadi desain final yang disetujui klien.

Gunakan instruksi terbaru pengguna untuk menentukan pekerjaan berikutnya. Jangan meminta pengguna mengulang brief yang sudah dicatat. Kode cloud bersumber dari repo ini. Gunakan Node.js 24 dan npm. Untuk memeriksa produksi jalankan npm run build. Jika cache npm bawaan tidak bisa ditulis di cloud, gunakan npm_config_cache=/tmp/kinonramekins-npm.
