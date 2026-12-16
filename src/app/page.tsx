import { isNewMenu } from "@/lib/catalog";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSite } from "@/lib/site";
import type { TrackableCourse } from "@/lib/gtag";
import Spotlight from "@/components/Spotlight";
import CourseCard from "@/components/CourseCard";
import ItemListTracker from "@/components/ItemListTracker";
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

function toTrackable(course: {
  id: string;
  name: string;
  category: string;
  kind: string;
  price: number;
}): TrackableCourse {
  return {
    id: course.id,
    name: course.name,
    category: course.category,
    kind: course.kind,
    price: course.price,
  };
}

export default async function Home() {
  const { en, heroes, picks, courses, bundles } = await getSite();
  const ordered = [
    ...picks,
    ...courses.filter((course) => !picks.some((pick) => pick.id === course.id)),
  ];
  const bestSellerCourses = ordered.filter(
    (course) => course.badge?.trim().toLowerCase() === "best seller",
  );
  const newCourses = ordered.filter((course) => isNewMenu(course));
  const newTitle = en ? "Just added" : "Baru Rilis";

  const christmasCourses = ordered.filter((course) =>
    course.badge?.trim().toLowerCase().includes("christmas"),
  );
  const christmasTitle = en ? "Baked for Christmas" : "Edisi Spesial Natal";

  return (
    <main id="konten">
      <Spotlight heroes={heroes} en={en} />
      <VideoSection en={en} courses={bestSellerCourses} />
      {christmasCourses.length > 0 && (
        <section
          className="christmas-section"
          aria-labelledby="christmas-title"
        >
          <ChristmasBackdrop />
          <ChristmasSnowfall />
          <ItemListTracker
            listId="home_christmas"
            listName={christmasTitle}
            courses={christmasCourses.map(toTrackable)}
          />
          <Reveal className="shell christmas-grid">
            <div className="christmas-intro">
              <h2 id="christmas-title">{christmasTitle}</h2>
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
                    listId="home_christmas"
                    listName={christmasTitle}
                    index={index + 1}
                  />
                ))}
              </div>
            </LoadOrderProvider>
          </Reveal>
        </section>
      )}
      <BundleSection
        bundles={bundles}
        menuBundles={courses.filter((c) => c.badge?.toLowerCase() === "bundle")}
        courses={courses}
        en={en}
      />
      {newCourses.length > 0 && (
        <Reveal as="section" className="shell picks">
          <ItemListTracker
            listId="home_new"
            listName={newTitle}
            courses={newCourses.map(toTrackable)}
          />
          <div className="section-heading">
            <h2>{newTitle}</h2>
            <Link className="link" href="/menu?kategori=new">
              {en ? "See all menus" : "Lihat semua menu"}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <LoadOrderProvider>
            <div
              className="cards course-rail"
              tabIndex={0}
              role="region"
              aria-label={newTitle}
            >
              {newCourses.map((course, index) => (
                <CourseCard
                  course={course}
                  en={en}
                  key={course.id}
                  order={index}
                  listId="home_new"
                  listName={newTitle}
                  index={index + 1}
                />
              ))}
            </div>
          </LoadOrderProvider>
        </Reveal>
      )}
      <ReviewsSection en={en} columns={pickRandomReviewColumns()} />
    </main>
  );
}
