import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSite } from "@/lib/site";
import Spotlight from "@/components/Spotlight";
import CourseCard from "@/components/CourseCard";
import {
  ChristmasBackdrop,
  ChristmasScene,
  ChristmasSnowfall,
} from "@/components/ChristmasDecor";
import VideoSection from "@/components/VideoSection";
import BundleSection from "@/components/BundleSection";
import ReviewsSection from "@/components/ReviewsSection";
import { LoadOrderProvider } from "@/components/LoadOrder";
import Reveal from "@/components/Reveal";

const TALL_REVIEWS = [0, 4, 11, 12, 13, 15, 7, 8];
const SHORT_REVIEWS = [5, 1, 14, 6, 10, 3, 9, 2];

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandomReviewColumns(): [number, number][] {
  const tall = shuffle(TALL_REVIEWS);
  const short = shuffle(SHORT_REVIEWS);
  return Array.from({ length: 5 }, (_, i) =>
    i % 2 === 0 ? [tall[i], short[i]] : [short[i], tall[i]],
  );
}

export default async function Home() {
  const { en, heroes, picks, courses, bundles } = await getSite();
  const ordered = [
    ...picks,
    ...courses.filter((course) => !picks.some((pick) => pick.id === course.id)),
  ];
  const sections = [
    { badge: "Best Seller", title: en ? "Crowd favorites" : "Menu Favorit" },
    { badge: "New", title: en ? "Just added" : "Baru Rilis" },
  ].map(({ badge, title }) => ({
    badge,
    title,
    courses: ordered.filter(
      (course) => course.badge?.trim().toLowerCase() === badge.toLowerCase(),
    ),
  }));

  const christmasCourses = ordered.filter((course) =>
    course.badge?.trim().toLowerCase().includes("christmas"),
  );

  return (
    <main id="konten">
      <Spotlight heroes={heroes} en={en} />
      {christmasCourses.length > 0 && (
        <section className="christmas-section" aria-labelledby="christmas-title">
          <ChristmasBackdrop />
          <ChristmasSnowfall />
          <Reveal className="shell christmas-grid">
            <div className="christmas-intro">
              <p className="christmas-eyebrow">
                Special Event · Christmas Flavors
              </p>
              <h2 id="christmas-title">
                {en ? "Baked for Christmas" : "Edisi Spesial Natal"}
              </h2>
              <ChristmasScene />
              <Link className="link" href="/menu?kategori=christmas">
                {en ? "See holiday cookies" : "Lihat menu Natal"}
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <LoadOrderProvider>
              <div className="christmas-cards">
                {christmasCourses.map((course, index) => (
                  <CourseCard
                    course={course}
                    en={en}
                    key={course.id}
                    order={index}
                    eager
                  />
                ))}
              </div>
            </LoadOrderProvider>
          </Reveal>
        </section>
      )}
      <VideoSection en={en} />
      <BundleSection bundles={bundles} en={en} />
      {sections
        .filter((section) => section.courses.length)
        .map((section) => (
          <Reveal as="section" className="shell picks" key={section.title}>
            <div className="section-heading">
              <h2>{section.title}</h2>
              <Link className="link" href="/menu">
                {en ? "See all menus" : "Lihat semua menu"}
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <LoadOrderProvider>
              <div
                className={
                  section.badge === "Best Seller" ? "cards course-rail" : "cards"
                }
                tabIndex={section.badge === "Best Seller" ? 0 : undefined}
                role={section.badge === "Best Seller" ? "region" : undefined}
                aria-label={
                  section.badge === "Best Seller" ? section.title : undefined
                }
              >
                {section.courses.map((course, index) => (
                  <CourseCard
                    course={course}
                    en={en}
                    key={course.id}
                    order={index}
                  />
                ))}
              </div>
            </LoadOrderProvider>
          </Reveal>
        ))}
      <ReviewsSection en={en} columns={pickRandomReviewColumns()} />
    </main>
  );
}
