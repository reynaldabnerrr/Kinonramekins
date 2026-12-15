import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BookOpen, Video, MessagesSquare } from "lucide-react";
import { getSite } from "@/lib/site";
import Spotlight from "@/components/Spotlight";
import CourseCard from "@/components/CourseCard";
import FAQ from "@/components/FAQ";
export default async function Home() {
  const { en, heroes, picks, courses, categories, steps, faq } =
    await getSite();
  const categoryPicks = categories.flatMap((category) => {
    const cover =
      picks.find((c) => c.category === category.name) ??
      courses.find((c) => c.category === category.name);
    return cover
      ? [
          {
            ...category,
            cover,
            count: courses.filter((c) => c.category === category.name).length,
          },
        ]
      : [];
  });
  return (
    <main id="konten">
      <Spotlight heroes={heroes} en={en} />
      <div
        className="shell class-promises"
        aria-label={en ? "How the classes work" : "Tentang kelas online"}
      >
        <span>
          <Video size={19} />
          {en ? "Step-by-step videos" : "Video langkah demi langkah"}
        </span>
        <span>
          <BookOpen size={19} />
          {en ? "Written recipes included" : "Lengkap dengan resep tertulis"}
        </span>
        <span>
          <MessagesSquare size={19} />
          {en ? "Ask in the WhatsApp group" : "Konsultasi di grup WhatsApp"}
        </span>
      </div>
      <section className="shell picks">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              {en ? "A little inspiration" : "Mulai dari yang kamu suka"}
            </p>
            <h2>
              {en ? "Your next favourite bake." : "Favorit dari dapur kami."}
            </h2>
          </div>
          <Link className="link" href="/menu">
            {en ? "See all" : "Lihat semua"} <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="cards">
          {(picks.length ? picks : courses.slice(0, 4)).map((c) => (
            <CourseCard course={c} en={en} key={c.id} />
          ))}
        </div>
      </section>
      <section className="shell category-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              {en ? "Find your kind of bake" : "Jelajahi pilihan menu"}
            </p>
            <h2>{en ? "What will you bake?" : "Mau bake apa hari ini?"}</h2>
          </div>
        </div>
        <div className="category-grid">
          {categoryPicks.map((category) => (
            <Link
              key={category.slug}
              href={"/menu?kategori=" + category.slug}
              className="category-card"
            >
              <div className="category-photo">
                <Image
                  src={category.cover.gallery[0]}
                  alt=""
                  fill
                  sizes="(max-width: 720px) 44vw, 29vw"
                />
              </div>
              <div className="category-caption">
                <div>
                  <h3>{category.name}</h3>
                  <span>
                    {category.count} {en ? "options" : "pilihan"}
                  </span>
                </div>
                <ArrowUpRight size={21} aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="enroll-section">
        <div className="shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                {en
                  ? "From your screen to your kitchen"
                  : "Dari layar, ke dapurmu"}
              </p>
              <h2>{en ? "Your kitchen. Your pace." : "Dapurmu. Waktumu."}</h2>
            </div>
            <Link href="/cara-pendaftaran" className="link">
              {en ? "How to enroll" : "Cara Pendaftaran"}
              <ArrowUpRight size={18} />
            </Link>
          </div>
          <p className="enroll-intro">
            {en
              ? "Learn with recorded videos whenever you’re ready to bake. No live session to fit into your schedule."
              : "Belajar lewat video rekaman, kapan pun kamu siap baking. Tanpa perlu menyesuaikan jadwal kelas live."}
          </p>
          <ol className="enroll-steps">
            {steps.map((step, i) => (
              <li key={step.title}>
                <span className="step-number">0{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <Link href="/menu" className="button">
            {en ? "Find your first class" : "Temukan kelas pilihanmu"}
            <ArrowUpRight size={19} />
          </Link>
        </div>
      </section>
      {faq.length > 0 && (
        <section className="shell home-faq split">
          <div>
            <p className="eyebrow">
              {en ? "Before you get started" : "Sebelum mulai baking"}
            </p>
            <h2>{en ? "A few things to know." : "Masih penasaran?"}</h2>
            <p>
              {en
                ? "Here’s how the online classes work, from getting your materials to asking about your dough."
                : "Kenali cara belajarnya, dari akses materi sampai tempat bertanya saat adonanmu belum sesuai harapan."}
            </p>
          </div>
          <FAQ faq={faq} />
        </section>
      )}
    </main>
  );
}
