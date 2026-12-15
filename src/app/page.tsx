import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSite } from "@/lib/site";
import Spotlight from "@/components/Spotlight";
import CourseCard from "@/components/CourseCard";

export default async function Home() {
  const { en, heroes, picks, courses } = await getSite();
  const ordered = [
    ...picks,
    ...courses.filter((course) => !picks.some((pick) => pick.id === course.id)),
  ];
  const sections = ["Best Seller", "New"].map((title) => ({
    title,
    courses: ordered.filter(
      (course) => course.badge?.trim().toLowerCase() === title.toLowerCase(),
    ),
  }));

  return (
    <main id="konten">
      <Spotlight heroes={heroes} en={en} />
      {sections
        .filter((section) => section.courses.length)
        .map((section) => (
          <section className="shell picks" key={section.title}>
            <div className="section-heading">
              <h2>{section.title}</h2>
              <Link className="link" href="/menu">
                {en ? "See all menus" : "Lihat semua menu"}
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <div className="cards">
              {section.courses.map((course) => (
                <CourseCard course={course} en={en} key={course.id} />
              ))}
            </div>
          </section>
        ))}
    </main>
  );
}
