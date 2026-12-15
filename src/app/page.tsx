import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSite } from "@/lib/site";
import Spotlight from "@/components/Spotlight";
import CourseCard from "@/components/CourseCard";
import VideoSection from "@/components/VideoSection";
import ReviewsSection from "@/components/ReviewsSection";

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
      <VideoSection en={en} />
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
            <div className={section.title === "Best Seller" ? "cards course-rail" : "cards"} tabIndex={section.title === "Best Seller" ? 0 : undefined} role={section.title === "Best Seller" ? "region" : undefined} aria-label={section.title === "Best Seller" ? "Best Seller" : undefined}>
              {section.courses.map((course) => (
                <CourseCard course={course} en={en} key={course.id} />
              ))}
            </div>
          </section>
        ))}
      <ReviewsSection en={en} />
    </main>
  );
}
