# Konteks proyek Kinonramekins

Diperbarui 15 Desember 2026 dari riwayat desain asli dan kode yang dipindahkan ke cloud. Bacalah sebelum melanjutkan pembahasan atau pekerjaan.

## Tujuan dan tahap terakhir

Proyek freelance untuk memperbaiki katalog kelas baking online Kinonramekins. Situs lama yang ditinjau adalah https://kinonramekins.vercel.app/. Klien menginginkan desain clean dan simple tetapi presentasinya perlu memberi kesan kuat. Owner hanya satu orang dan ingin pengelolaan konten yang mudah, termasuk dari HP.

Tahap desain terakhir masih menunggu pilihan dan persetujuan klien atas lima konsep. Pengguna berulang kali meminta mockup dan perencanaan dahulu sebelum pengembangan lanjutan. Prototipe kode yang sudah ada merupakan versi awal berdasarkan brief. Keberadaan prototipe tidak berarti klien telah menyetujui desain final. Permintaan terbaru adalah melanjutkan pekerjaan dari rumah, browser, aplikasi HP, dan laptop lain tanpa kehilangan konteks.

## Keputusan terbaru

- CMS yang dipilih adalah Sanity Studio, Sanity Content Lake, Sanity Assets dan autentikasi Sanity. Pesan terakhir pengguna di chat desain menegaskan penggunaan Sanity. Usulan Supabase dan custom admin dalam rencana sebelumnya sudah dikoreksi.
- Website direncanakan mendukung English dan Indonesia. Presentasi lima konsep terbaru seluruhnya berbahasa Inggris untuk dikirim ke klien.
- Foto makanan, video dan logo pada konsep final menggunakan aset asli klien. Pengguna menolak penggunaan aset makanan hasil AI untuk versi yang akan dikirim ke klien.
- Font mengikuti menu book klien, Kollektif untuk judul dan harga, Kollektif Bold Italic untuk Highlights, Quicksand untuk deskripsi. Lisensi webfont masih perlu dipastikan.
- Warna utama #FFF9EE dan hitam, dengan #624A4A pada rencana yang mengikuti menu book.
- Kategori harus dinamis dan bisa ditambah, diubah dan diurutkan oleh owner. Lima kategori unggulan di homepage adalah batas tampilan yang diusulkan, bukan batas jumlah kategori di CMS.
- Checkout melalui WhatsApp dengan rekap kelas dan harga. Pembayaran, login peserta, LMS dan distribusi video kelas berbayar belum termasuk scope yang disepakati.
- Prioritas biaya operasional rendah. Cloudflare pernah direkomendasikan untuk hosting, tetapi strategi deployment, kompatibilitas Next.js, kuota dan ketentuan layanan perlu diverifikasi sebelum diterapkan.
- next-intl dan Zustand + localStorage adalah rencana arsitektur, belum terpasang pada prototipe sekarang.

## Brief awal

Homepage berisi logo, nama, welcome, tombol Lihat Pilihan Menu dan Cara Pendaftaran. Katalog menampilkan foto, nama, harga, tombol add to cart, komponen resep dan fasilitas setiap kelas. Header memiliki keranjang. Checkout membuka WhatsApp dengan pesan otomatis berisi daftar pilihan dan harga. Footer memuat username Instagram dan nomor WhatsApp dalam teks biasa. Halaman cara pendaftaran sederhana menjelaskan alur.

## Lima konsep terakhir

| Opsi | Nama | Arah |
|---|---|---|
| A | Signature Cookie | Bold, playful, memorable |
| B | Class Film | Cinematic, immersive, premium, video asli |
| C | Menu Book | Clean, organized, functional, kategori dinamis |
| D | Recipe Album | Personal, warm, creative |
| E | Cake Spotlight | Dramatic, indulgent, luxurious |

Rekomendasi asisten pernah berubah selama eksplorasi. Kombinasi Hero B, Highlights A dan Categories C pernah direkomendasikan. B dan D disebut favorit dalam presentasi lima konsep. Tidak ada bukti bahwa klien sudah memilih satu opsi. Jangan menyebut rekomendasi asisten sebagai persetujuan pengguna atau klien.

Versi awal mockup A Parisian Editorial, B Japanese Minimalist, C Modern Home Bakery serta English Concepts dibuat dengan ImageGen. Versi berikutnya Original Assets dan Client Preview memakai aset asli. Pertahankan perbedaan ini saat menampilkan referensi.

PDF presentasi terakhir dimaksudkan memuat preview desktop/mobile, navigasi interaktif, perbandingan dan video tertanam. Playback di Acrobat belum diuji langsung. MP4 pendamping tersedia untuk menghindari ketergantungan pada dukungan pemutar PDF. File PDF yang saat ini tersedia di salinan kerja bernama output/pdf/Kinonramekins - Design MockUp.pdf. Nama PDF lain dalam riwayat adalah versi sebelumnya atau nama saat penyerahan, bukan jaminan semuanya masih ada sebagai file terpisah.

## Struktur yang direncanakan

Home, Explore Classes, detail kelas, How to Enroll, cart dan WhatsApp checkout, EN/ID serta Sanity Studio untuk owner. Homepage dapat berisi navigation, hero, highlights, featured categories, What's Included, How It Works dan footer. Pencarian, pengurutan, kategori dinamis, badge, related classes, FAQ dan konten homepage yang dapat diedit adalah rencana lanjutan.

Sanity Studio direncanakan mengelola homepage, kelas, kategori, bundle, cara pendaftaran, FAQ dan settings. Perlu mendukung tambah/edit/duplikat kelas, draft/publish, upload foto, urutan, harga, fasilitas, badge serta bilingual. Seluruhnya masih perlu diimplementasikan dan divalidasi.

## Implementasi yang benar-benar tersedia

Kode sekarang memakai Next.js 16.1.0, React 19.2.3, TypeScript dan Tailwind CSS 4. Dependensi font yang terpasang pada prototipe adalah Instrument Serif dan DM Sans. Ini belum sama dengan font final yang diminta berdasarkan menu book.

- src/app/page.tsx adalah homepage prototipe.
- src/app/menu/page.tsx adalah katalog.
- src/app/menu/[id]/page.tsx adalah detail kelas.
- src/app/cara-pendaftaran/page.tsx adalah alur pendaftaran.
- src/app/layout.tsx dan src/app/globals.css mengatur layout dan tampilan.
- src/components/CatalogHeader.tsx, CartDrawer.tsx dan CatalogAddButton.tsx menangani navigasi dan keranjang.
- src/data/courses.json berisi 32 kelas dengan data statis.
- src/lib/catalog.ts berisi kategori dan kontak.
- src/lib/bundle.ts dan src/lib/promo.ts berkaitan dengan promo.
- Sanity, next-intl, skema CMS, integrasi konten bilingual dan deployment produksi baru belum diimplementasikan.

Prototipe memakai lima kategori. Dua kelas dari kategori lama Others pernah dipindahkan ke Pastries dan Bars & Brownies. Menu book memuat enam kategori termasuk Others. Rekonsiliasi akhir harus mengikuti materi dan keputusan klien. Tujuh rincian komponen resep pernah dirangkum dari data lama, sehingga perlu konfirmasi. Username Instagram @kinonramekins juga pernah ditandai perlu konfirmasi. Jangan mengarang isi kelas atau menganggap semua data telah disetujui.

Bundle London Chocolate Cake dan Matilda Chocolate Cake pernah diuji menjadi Rp275.000 dari harga normal Rp350.000. Pertahankan perilaku diskon ketika mengubah cart.

## Cloud dan penyimpanan

Sumber kode kerja cloud adalah https://github.com/reynaldabnerrr/Kinonramekins pada branch main. Snapshot hasil migrasi adalah a10f0e5d4604474a601a6d43a1025181403475b8. Snapshot ini berisi 116 file kode/aset website dan README. Git history repo asal tidak ikut dipindahkan. Repo asal adalah kinonramekins-code/kinonramekins2.

Environment Codex Cloud bernama Kinonramekins telah dipublikasikan, akses Only me. Runtime menggunakan /workspace/Kinonramekins dan Node.js 24. Bila cache npm bawaan tidak bisa ditulis, gunakan npm_config_cache=/tmp/kinonramekins-npm. Jalankan npm ci, npm run build, atau npm run dev sesuai kebutuhan. Build cloud dan HTTP 200 untuk halaman utama, katalog dan detail kelas sudah berhasil. Full lint masih memiliki 5 error dan 6 peringatan lama.

Proyek ChatGPT bernama Kinonramekins berfungsi sebagai tempat konteks dan sumber bersama. Keberadaan proyek ini tidak berarti chat lokal lama otomatis berubah menjadi chat cloud atau semua riwayat lokal otomatis dimuat ke model baru. Dokumen ini menjadi titik awal konteks untuk setiap chat baru. Riwayat desain lengkap dan aset referensi disimpan terpisah secara privat.

## Cara melanjutkan

Mulai dengan membaca dokumen ini dan versi kode saat ini. Bedakan keputusan terbaru, rekomendasi, fitur rencana dan fitur yang sudah ada. Jika pengguna meminta melanjutkan perencanaan, lanjutkan dari Sanity, bilingual, kategori dinamis dan lima konsep, tanpa meminta pengguna mengulang brief. Jika pengguna memberi persetujuan implementasi, kerjakan sesuai arahan terbaru. Simpan pekerjaan selesai melalui commit dan push agar tersedia bagi chat berikutnya di perangkat lain.
