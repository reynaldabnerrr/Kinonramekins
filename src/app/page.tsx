import Link from "next/link";
import { ArrowUpRight, BookOpen, Video, MessagesSquare } from "lucide-react";
import { getSite } from "@/lib/site";
import Spotlight from "@/components/Spotlight";
import CourseCard from "@/components/CourseCard";
export default async function Home() {
  const { en, heroes, picks, courses } = await getSite();
  return (
    <main id="konten">
      <Spotlight heroes={heroes} en={en} />
      <section className="shell picks">
        <div className="section-heading">
          <h2>{en ? "Class picks" : "Pilihan kelas"}</h2>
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
      <section className="shell benefits">
        <div>
          <Video />
          <h3>{en ? "Watch the technique" : "Lihat caranya"}</h3>
          <p>
            {en
              ? "Pause the video and compare your dough with the one on screen."
              : "Jeda videonya untuk membandingkan adonanmu dengan yang ada di layar."}
          </p>
        </div>
        <div>
          <BookOpen />
          <h3>{en ? "Bake from the recipe" : "Siapkan bahan"}</h3>
          <p>
            {en
              ? "Check the equipment, ingredient list and brand suggestions before you shop."
              : "Cek resep tertulis, daftar alat, dan rekomendasi merek sebelum belanja."}
          </p>
        </div>
        <div>
          <MessagesSquare />
          <h3>{en ? "Ask in the group" : "Tanya di grup"}</h3>
          <p>
            {en
              ? "If your cookies spread too far, ask about your batch in the class WhatsApp group."
              : "Cookie melebar saat dipanggang? Tanyakan di grup WhatsApp kelasmu."}
          </p>
        </div>
      </section>
    </main>
  );
}
