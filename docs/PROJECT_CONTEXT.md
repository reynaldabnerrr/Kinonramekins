# Konteks proyek Kinonramekins

Diperbarui 15 Desember 2026. Baca dokumen ini dan periksa kode terbaru sebelum melanjutkan. Repo acuan adalah [reynaldabnerrr/Kinonramekins](https://github.com/reynaldabnerrr/Kinonramekins) branch `main`. Repo lama `kinonramekins-code/kinonramekins2` memiliki riwayat berbeda. Hindari menggabungkan kedua riwayat. Gunakan Node.js 24 dan npm dari root.

## Keputusan terbaru

Klien menjual kelas baking online dan resep kue. Pengguna mengizinkan implementasi dan menyampaikan bahwa klien menyukai opsi A (Signature Cookie) dan E (Cake Spotlight). Implementasi membuka A dan menampilkan E melalui panah di sisi nama kelas. Urutan dan isi keduanya bisa diatur melalui Studio. Pilihan ini masih perlu ditinjau klien setelah implementasi.

A memakai visual cookie dari pratinjau final berbasis aset asli, berikut remah dan cap Best Seller. E memakai foto Whipped Caramel dari Drive. Hindari penggantian foto makanan dengan hasil AI. Konsep B (Class Film), C (Menu Book), D (Recipe Album), serta usulan Supabase merupakan riwayat eksplorasi. Warna dasar #FFF9EE, teks gelap, Kollektif untuk judul dan harga, Kollektif Bold Italic untuk sorotan dan Quicksand untuk isi. Pertahankan tautan kredit font di footer.

## Yang sudah tersedia

- Next.js 16, React 19, TypeScript. Halaman `/`, `/menu`, `/menu/[id]`, `/cara-pendaftaran` dan `/privacy`. Bahasa awal Indonesia, opsi EN tersimpan di cookie. Nama produk mengikuti istilah baking pada menu. Halaman privasi lama tetap dalam bahasa Inggris.
- Katalog memiliki pencarian, kategori dinamis, urutan harga, galeri, isi resep dan fasilitas. Tipe produk di Studio adalah kelas dengan video dan resep tertulis atau resep satuan. Filter jenis muncul bila ada resep satuan yang terbit. Data awal mengikuti Menu Book 8 Desember 2026, yang mencantumkan kelas beserta resepnya. Belum ada daftar harga terpisah untuk produk resep saja. Jangan mengarang harga atau menjanjikan fasilitas kelas pada produk resep satuan.
- Ada 34 pilihan dalam enam kategori termasuk Others. ID lama dipertahankan. ID 32 adalah Whipped Caramel Dark Chocolate Layer Cake (London). ID 33 adalah Mint Chocolate Layer Cake, Rp175.000. ID 34 Cookie Bars saja Rp125.000 dibedakan dari ID 26 Cookie Cake + Cookie Bars Rp200.000. Bagels mencakup varian salted butter.
- Keranjang menyimpan ID di localStorage. Harga dihitung ulang dari katalog. Paket Matilda (31) dan London (32) otomatis menghemat Rp75.000 sehingga total Rp275.000. Hindari memasukkan satu menu ke beberapa paket yang tumpang tindih. Promo Payday Oktober yang sudah berakhir tidak dipakai.
- Checkout membuka wa.me dengan pilihan, harga, potongan dan total. Pembeli mengirim sendiri pesannya. Login peserta, pembayaran terintegrasi, LMS, distribusi materi berbayar dan deployment berada di luar implementasi ini.
- Semua 68 foto dari folder klien dikonversi menjadi WebP tanpa metadata kamera, bernomor 00–67 di `public/bakes`. Lihat [indeks foto](ASSETS.md). File kamera asli berada di Drive dan salinan lokal yang diabaikan Git. Jangan commit folder asli, riwayat percakapan, materi berbayar, PDF atau arsip desain privat.
- [Preview A](preview/cookie.jpg) dan [preview E](preview/cake.jpg) adalah tangkapan situs, bukan mockup lama. Versi HP ada di [A mobile](preview/cookie-mobile.jpg) dan [E mobile](preview/cake-mobile.jpg).

## CMS dan kelanjutan kerja

Owner tunggal ingin mengelola konten dari HP. Pengguna memilih Sanity dan secara eksplisit meminta pembuatan project serta impor dilakukan dari laptop pribadi. Belum ada project, dataset, akses owner, deployment atau impor live. [Petunjuk lengkap](../README.md) menjelaskan cara menjalankan web, mengaktifkan Studio, dan mengimpor data. Website dapat dijalankan tanpa akun memakai JSON lokal. Studio terpisah di `studio/` agar instalasi frontend tetap ringan.

- `src/data/courses.json`, `site.json` dan `query.mjs` menyimpan data awal serta kueri yang dipakai website dan uji impor. `src/lib/site.ts` membaca konten terbit, memilih bahasa, dan menghubungkan paket. Setelah CMS aktif, ubah konten melalui Studio.
- `studio/sanity.config.js` mengatur kategori, kelas, tipe produk, harga, galeri Sanity Assets, urutan, label, fasilitas, paket, kontak, FAQ, langkah pemesanan dan sorotan. Dokumen pengaturan tunggal ber-ID `storefront`. Judul hero bisa memakai baris baru. Untuk template A gunakan gambar dengan latar krem atau transparan, untuk E gunakan foto penuh.
- `studio/seed.mjs` menguji 42 dokumen dan 69 gambar (68 foto produk dan satu visual hero). Impor asli memakai login CLI. Pemeriksaan lokal tidak menggantikan tes publish dan izin akun pada project yang akan dibuat.
- Sebelum peluncuran, konfirmasikan nomor WhatsApp dan Instagram dari brief, nama pendek serta terjemahan, materi yang diringkas, fasilitas untuk Cookie Bars saja dan daftar harga resep satuan. Foto 05 bernama Classic Tiramisu 3 tetapi menunjukkan cookie berlapis glaze, sehingga dipasangkan sementara ke gingerbread. Minta klien memeriksa pasangan itu. Tinjau lagi ID Meta Pixel warisan dan pengaturan Analytics sebelum produksi.
- Di cloud jalankan `npm ci` dan `npm run build`. Bila cache npm bawaan tidak bisa ditulis, gunakan `npm_config_cache=/tmp/kinonramekins-npm`. Hosting publik belum ditentukan. Periksa kebutuhan server Next.js untuk cookie, optimasi gambar dan pengambilan data Sanity saat memilih hosting.
