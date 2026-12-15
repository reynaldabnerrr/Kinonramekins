import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Cara Pendaftaran",
  description: "Cara memilih kelas baking Kinonramekins dan mendaftar lewat WhatsApp.",
};

const steps = [
  { title: "Pilih menu kelas", description: "Buka Pilihan Menu, pilih kategori yang kamu suka, lalu cek harga, komponen resep, dan fasilitas kelasnya." },
  { title: "Cek keranjang", description: "Tambahkan kelas yang kamu inginkan. Buka Keranjang di header untuk meninjau pilihan dan totalnya." },
  { title: "Daftar lewat WhatsApp", description: "Klik Checkout via WhatsApp. Daftar kelas dan harga akan terisi otomatis. Kirim pesannya untuk mendapatkan petunjuk pembayaran dan akses kelas dari admin." },
];

export default function RegistrationPage() {
  return (
    <main id="konten" className="shell guide">
      <div>
        <h1>Cara Pendaftaran</h1>
        <p className="page-intro">Dari memilih resep sampai mendapatkan akses kelas, semuanya dimulai di sini.</p>
        <Link href="/menu" className="button button-dark">Lihat Pilihan Menu <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <ol className="guide-steps">
        {steps.map((step, index) => (
          <li key={step.title}>
            <span className="guide-number" aria-hidden="true">{index + 1}</span>
            <div><h2>{step.title}</h2><p>{step.description}</p></div>
          </li>
        ))}
      </ol>
    </main>
  );
}
