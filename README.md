# Kinonramekins

Katalog kelas baking online dan resep tertulis dalam bahasa Indonesia dan Inggris. Pilihan kelas dan potongan paket dikirim ke WhatsApp setelah pembeli memeriksa keranjang.

[Pratinjau cookie di HP](docs/preview/cookie-mobile.jpg) · [Pratinjau cake di desktop](docs/preview/cake.jpg) · [Pratinjau cake di HP](docs/preview/cake-mobile.jpg) · [Konteks proyek](docs/PROJECT_CONTEXT.md)

![Beranda Kinonramekins](docs/preview/cookie.jpg)

## Menjalankan website

Gunakan Node.js 24 dan npm. Untuk salinan yang sudah terhubung ke `reynaldabnerrr/Kinonramekins` di branch `main`, jalankan dari root repo.

```sh
git pull --ff-only
npm ci
npm run dev
```

Jika laptop masih memakai repo lama, buat salinan terpisah dengan `git clone https://github.com/reynaldabnerrr/Kinonramekins.git`. Buka [localhost:3000](http://localhost:3000). Tanpa konfigurasi CMS, data berasal dari `src/data` dan foto dari `public/bakes`.

## Mengaktifkan Sanity dari laptop pribadi

1. Buat project di [Sanity Manage](https://www.sanity.io/manage) dan dataset bernama `production`. Pilih dataset publik bila hanya berisi konten katalog. Simpan materi kelas berbayar dan data pelanggan secara terpisah.
2. Salin `.env.example` menjadi `.env.local` di root. Isi `SANITY_STUDIO_PROJECT_ID` dan `SANITY_STUDIO_DATASET`. Website dan Studio membaca file yang sama. Untuk dataset privat, isi juga `SANITY_READ_TOKEN` dengan token Viewer khusus server. Jangan commit token.
3. Dari root, jalankan perintah berikut. Login memakai akun yang dapat menulis ke dataset tujuan.

```sh
npm ci --prefix studio
npm run studio:check
npm run studio:login
npm run studio:seed
npm run studio:dev
```

4. Buka [localhost:3333](http://localhost:3333). Jika origin belum diizinkan, tambahkan `http://localhost:3333` sebagai CORS origin dengan credentials di pengaturan API project. Jalankan ulang `npm run dev` di terminal kedua setelah impor. Ubah satu judul di Studio, publish, dan periksa di website. Pembacaan konten terbit menggunakan revalidasi 60 detik.
5. Untuk akses owner dari HP, siapkan hosting Studio dan undang akun owner ke project. Hosting dan pemberian akses belum dilakukan.

`studio:check` membuat dokumen di memori dan menguji kueri GROQ website secara lokal. `studio:seed` mengunggah foto lalu menjalankan transaksi `createIfNotExists`. Dokumen terbit yang sudah ada dengan ID sama tetap dipertahankan. Jalankan impor hanya untuk pengisian awal atau pemulihan, karena impor ulang bisa mengembalikan dokumen yang sengaja dihapus. Saat project ID aktif, website memerlukan dokumen `storefront` yang sudah terbit. Kosongkan ID untuk kembali ke mode lokal.

## Edit beranda dan video menu

Buka **Beranda & pengaturan toko → Beranda** di Studio. Pilih tab **Menu Favorit**, **Menu Natal**, **Menu Terbaru**, atau **Paket**. Daftarnya berisi item yang sedang ditampilkan. Tambah, hapus, atau geser item, lalu klik **Publish**. Tab **Sorotan utama** memuat satu hero. Batasnya lima menu favorit, empat menu Natal, empat menu baru, satu paket diskon, dan satu produk bundling.

Buka **Menu → pilih menu → Foto & video** untuk mengunggah satu cuplikan publik MP4 maksimal 20 MB. Gunakan H.264 dengan durasi sekitar 10–30 detik. Video dan sampulnya diambil dari Sanity. Setelah klik **Publish**, video tersedia di detail menu dan di kartu yang dipilih untuk Menu Favorit. Jika video dihapus, kartu Menu Favorit memakai foto pertama menu.

Di tab **Deskripsi & isi**, gunakan **Isi resep** untuk menjelaskan resep yang dijual. Buka **Tambahan khusus menu (opsional)** jika ada bonus khusus yang perlu tampil di bagian **Yang kamu dapat**. Poin yang berlaku untuk seluruh kelas diatur sekali di tab **Cara daftar & FAQ**.

Untuk dataset lama, gunakan `npm run studio:seed:home:check` untuk memeriksa isi awal. Jalankan `npm run studio:seed:home` setelah login CLI untuk menautkan cuplikan publik lama dan mengisi daftar Beranda sesuai urutan yang sedang tampil. Pilihan dan video yang sudah disimpan dipertahankan. Testimoni dikelola sebagai konten tetap di website.

## Pemeriksaan

```sh
npm run lint
npm run build
npm run studio:check
npm run studio:build
```

Dua perintah terakhir memerlukan dependensi Studio. Build Studio juga memerlukan project ID. Untuk tes pesanan, tambahkan [Matilda](http://localhost:3000/menu/31) dan [London](http://localhost:3000/menu/32). Harga normal Rp350.000 turun menjadi Rp275.000. Periksa teks WhatsApp sebelum mengirim.

Kollektif oleh [Brave New Fonts](https://bnffonts.com/) digunakan tanpa modifikasi dengan kredit di footer. Quicksand disajikan lokal melalui Fontsource.
