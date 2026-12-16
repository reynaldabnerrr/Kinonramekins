import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, isIndexingEnabled } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const canonical = absoluteUrl("/privacy");
  const indexable = isIndexingEnabled();
  const title = "Kebijakan Privasi";
  const description =
    "Cara Kinonramekins mengelola data pribadi dan data pengguna Google.";

  return {
    title,
    description,
    alternates: { canonical },
    ...(!indexable ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: `${title} | Kinonramekins`,
      description,
      url: canonical,
      locale: "id_ID",
      images: [{ url: "/images/og-thumbnail.jpg", alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Kinonramekins`,
      description,
      images: ["/images/og-thumbnail.jpg"],
    },
  };
}

export default function PrivacyPage() {
  return (
    <main
      id="konten"
      className="max-w-2xl mx-auto px-6 py-16 text-gray-700 leading-relaxed"
    >
      <Link href="/" className="text-sm text-gray-400 hover:text-gray-600">
        ← Beranda Kinonramekins
      </Link>
      <h1 className="font-serif text-3xl text-black mt-6 mb-2">
        Kebijakan Privasi
      </h1>
      <p className="text-sm text-gray-400 mb-10">
        Diperbarui pada 16 Desember 2026
      </p>

      <h2 className="font-semibold text-black mt-8 mb-2">Tentang kami</h2>
      <p>
        Kinonramekins menyelenggarakan kelas membuat kue secara daring.
        Kebijakan ini menjelaskan cara kami mengelola data di situs ini dan
        melalui alat internal yang kami gunakan untuk menjalankan usaha.
      </p>

      <h2 className="font-semibold text-black mt-8 mb-2">Pembelian kelas</h2>
      <p>
        Saat kamu membeli kelas, kami menggunakan nama, alamat surel, dan nomor
        WhatsApp hanya untuk memberikan akses ke materi kelas dan membantu kamu
        selama belajar. Kami tidak menjual datamu.
      </p>

      <h2 className="font-semibold text-black mt-8 mb-2">
        Data pengguna Google
      </h2>
      <p>
        Alat internal kami terhubung hanya ke akun Google milik Kinonramekins.
        Alat ini meminta akses baca ke Google Drive dan Drive Activity untuk
        menghitung pendaftaran berdasarkan aktivitas di folder kelas kami.
      </p>
      <ul className="list-disc pl-6 mt-3 space-y-1">
        <li>
          Alat ini tidak membuat, mengubah, menghapus, atau membagikan berkas.
        </li>
        <li>
          Alat ini hanya digunakan secara internal dan tidak mengakses akun
          Google orang lain.
        </li>
        <li>
          Data yang diperoleh melalui API Google hanya digunakan untuk laporan
          pendaftaran tersebut. Kami tidak menjual atau membagikannya kepada
          pihak ketiga.
        </li>
      </ul>
      <p className="mt-3">
        Penggunaan informasi dari API Google mengikuti kebijakan data pengguna
        layanan API Google, termasuk ketentuan penggunaan terbatas.
      </p>

      <h2 className="font-semibold text-black mt-8 mb-2">
        Penyimpanan keranjang
      </h2>
      <p>
        Pilihan menu di keranjang disimpan di perambanmu. Kamu dapat
        menghapusnya melalui pengaturan peramban.
      </p>
      <h2 className="font-semibold text-black mt-8 mb-2">
        Statistik kunjungan
      </h2>
      <p>
        Kami mencatat interaksi di situs serta menggunakan Meta Pixel dan Google
        Analytics untuk memahami kunjungan dan mengukur kinerja iklan.
      </p>

      <h2 className="font-semibold text-black mt-8 mb-2">Kontak</h2>
      <p>
        Untuk bertanya atau meminta penghapusan data, hubungi kami melalui{" "}
        <a href="mailto:kinonramekins@gmail.com" className="underline">
          kinonramekins@gmail.com
        </a>
      </p>
    </main>
  );
}
