import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpenText, MessageCircle, Video } from "lucide-react";

const classIncludes = [
  { icon: Video, label: "Video panduan" },
  { icon: BookOpenText, label: "Resep tertulis" },
  { icon: MessageCircle, label: "Grup konsultasi" },
];

export default function Home() {
  return (
    <main id="konten" className="shell home">
      <section className="hero" aria-labelledby="welcome-title">
        <div className="hero-copy">
          <p className="eyebrow">Kelas baking online</p>
          <h1 id="welcome-title">Selamat datang di <em>Kinonramekins.</em></h1>
          <p className="hero-description">
            Belajar bikin cookies, roti, dan cake dari dapur sendiri. Pilih resep yang ingin kamu kuasai dan ikuti kelasnya sesuai ritmemu.
          </p>
          <div className="hero-actions">
            <Link href="/menu" className="button button-dark">Lihat Pilihan Menu <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link href="/cara-pendaftaran" className="button button-outline">Cara Pendaftaran</Link>
          </div>
        </div>

        <Link href="/menu/29" className="hero-photo" aria-label="Lihat kelas Basque Cheesecake">
          <Image src="/videos/basque-cheesecake.jpg" alt="Potongan Basque Cheesecake dengan topping biskuit" fill sizes="(max-width: 720px) 92vw, 50vw" preload />
          <span className="hero-caption">Basque Cheesecake <ArrowUpRight size={19} aria-hidden="true" /></span>
        </Link>
      </section>

      <ul className="home-includes" aria-label="Fasilitas kelas">
        {classIncludes.map(({ icon: Icon, label }) => (
          <li key={label}><Icon size={21} strokeWidth={1.5} aria-hidden="true" /> {label}</li>
        ))}
      </ul>
    </main>
  );
}
