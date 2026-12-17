// Translate known seed copy on read so published edits in Studio take precedence.
const translations = new Map<string, string>([
  [
    "Checkout lewat WhatsApp",
    "Pesan lewat WhatsApp",
  ],
  [
    "Video resep step-by-step diunggah ke Google Drive dan bisa kamu akses lewat email kapan saja tanpa batas waktu. Konsultasinya juga jalan terus di grup WhatsApp per menu, tanpa batas waktu.",
    "Video resep langkah demi langkah bisa kamu buka kapan saja di Google Drive melalui alamat surelmu. Akses video dan konsultasi di grup WhatsApp tiap menu berlaku tanpa batas waktu.",
  ],
  [
    "Di Google Drive sudah ada video resep step-by-step lengkap dengan penjelasan audio yang bisa diputar sambil baking, panduan troubleshooting (solusi masalah yang sering muncul), resep tertulis lengkap, serta daftar alat dan bahan beserta rekomendasi mereknya.",
    "Di Google Drive tersedia video resep dengan penjelasan suara yang bisa kamu ikuti saat membuat kue, panduan mengatasi masalah, resep tertulis, serta daftar alat dan bahan beserta rekomendasi merek.",
  ],
  [
    "Buka setiap saat, jadi kamu bisa gabung kapan aja. Semua materinya online—begitu pembayaran beres, kamu langsung diundang ke folder Google Drive sesuai menu dan masuk grup WhatsApp untuk konsultasi tanpa batas.",
    "Pendaftaran dibuka setiap saat. Setelah pembayaran selesai, kamu akan diundang ke folder Google Drive sesuai menu dan ke grup WhatsApp untuk konsultasi tanpa batas waktu.",
  ],
  [
    "Bakingnya kapan?",
    "Kapan saya bisa mulai membuat kue?",
  ],
  [
    "Semua pendaftaran lewat WhatsApp Business @kinonramekins di +62 895-2245-3978 (bisa langsung dari keranjang di website ini atau link bio Instagram @kinonramekins). Admin bakal bantu proses pembayaran dan kirim video panduan cara akses Google Drive setelah kamu daftar.",
    "Daftar melalui WhatsApp Business Kinonramekins di +62 895-2245-3978. Kamu bisa memulai dari keranjang di situs ini atau dari tautan di profil Instagram @kinonramekins. Admin akan membantu proses pembayaran dan mengirim video panduan untuk mengakses Google Drive.",
  ],
  [
    "Menu yang available apa aja?",
    "Menu apa saja yang tersedia?",
  ],
  [
    "Semua menu yang tersedia bisa kamu cek langsung di halaman Menu website ini, di Menu Book, atau highlight \"Menu\" di Instagram @kinonramekins. Kalau ada menu baru, selalu diumumkan lewat Instagram Story.",
    "Lihat daftar menu di halaman Menu situs ini, buku menu, atau sorotan “Menu” di Instagram @kinonramekins. Menu baru diumumkan melalui Cerita Instagram.",
  ],
  [
    "Ada zoom session / live demo?",
    "Apakah ada sesi Zoom atau peragaan langsung?",
  ],
  [
    "Saat ini belum ada jadwal live demo atau Zoom karena video panduannya sudah dibuat sedetail mungkin. Kalau mau tanya-tanya sambil baking, bisa langsung chat di grup WhatsApp tanpa batas waktu (fast response di jam kerja)—nggak perlu repot cocokin jadwal.",
    "Saat ini belum ada jadwal Zoom atau peragaan langsung. Kamu bisa mengikuti video panduan kapan saja dan bertanya di grup WhatsApp tanpa batas waktu. Admin merespons lebih cepat pada jam kerja.",
  ],
  [
    "Selama baking jika ada yang membingungkan saat praktik, apakah bisa dibantu?",
    "Apakah saya bisa bertanya saat praktik?",
  ],
  [
    "Bisa banget! Justru disarankan buat kirim live update ke grup WhatsApp—tinggal kirim foto atau video adonan yang lagi kamu bikin, nanti langsung kami bantu cek progresnya.",
    "Bisa. Kirim foto atau video adonan yang sedang kamu buat ke grup WhatsApp supaya kami bisa melihat perkembangannya dan membantumu.",
  ],
]);

export function indonesianCopy(text: string) {
  return translations.get(text) ?? text;
}
