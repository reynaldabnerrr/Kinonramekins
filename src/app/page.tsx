import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getSite } from "@/lib/site";
import type { TrackableCourse } from "@/lib/gtag";
import { buildOrganizationJsonLd, buildWebsiteJsonLd } from "@/lib/jsonld";
import { absoluteUrl, isIndexingEnabled } from "@/lib/site-url";
import JsonLd from "@/components/JsonLd";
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
import { homeLimits } from "@/data/content-limits.mjs";
import { homeDefaults } from "@/data/home-defaults.mjs";
import { defaultHomeMenus } from "@/data/home-menus.mjs";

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

export async function generateMetadata(): Promise<Metadata> {
  const { en, homeSeo } = await getSite();
  const title =
    homeSeo?.title?.trim() ||
    (en
      ? "Kinonramekins — Online Baking Classes & Written Recipes"
      : "Kinonramekins — Kelas Baking Online & Resep Kue");
  const description =
    homeSeo?.description?.trim() ||
    (en
      ? "Bake cookies, cakes, breads, and pastries from home at your own pace—complete with step-by-step videos, written recipes, and WhatsApp support."
      : "Belajar membuat cookies, cake, roti, dan pastry dari rumah sesuai waktumu—lengkap dengan video panduan, resep tertulis, dan konsultasi via WhatsApp.");
  const image = homeSeo?.image || "/images/og-thumbnail.jpg";
  const canonical = absoluteUrl("/");
  const noIndex = !isIndexingEnabled() || Boolean(homeSeo?.noIndex);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title,
      description,
      url: canonical,
      locale: en ? "en_US" : "id_ID",
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function Home() {
  const { en, heroes, picks, courses, bundles, home, instagram, whatsapp } =
    await getSite(true);
  const automatic = defaultHomeMenus(
    courses,
    picks.map((course) => course.id),
  );
  function selectMenus(
    ids: (string | null)[] | null | undefined,
    fallback: typeof courses,
  ) {
    return home?.selectionsReady || ids?.length
      ? [...new Set(ids ?? [])].flatMap(
          (id) => courses.find((course) => course.id === id) ?? [],
        )
      : fallback;
  }
  function sectionTitle(
    section:
      { title?: string | null; titleEn?: string | null } | null | undefined,
    defaults: { title: string; titleEn: string },
  ) {
    return (
      (en && section?.titleEn?.trim()) ||
      section?.title?.trim() ||
      (en ? defaults.titleEn : defaults.title)
    );
  }
  const videoCourses = selectMenus(home?.videos?.courses, automatic.videos)
    .slice(0, homeLimits.videos);
  const newCourses = selectMenus(home?.latest?.courses, automatic.latest).slice(
    0,
    homeLimits.menus,
  );
  const newTitle = sectionTitle(home?.latest, homeDefaults.latest);
  const christmasCourses = selectMenus(
    home?.christmas?.courses,
    automatic.christmas,
  ).slice(0, homeLimits.menus);
  const christmasTitle = sectionTitle(home?.christmas, homeDefaults.christmas);
  const bundleOffer =
    home?.selectionsReady || home?.bundles?.offer
      ? bundles.find((bundle) => bundle.id === home.bundles?.offer)
      : bundles[0];
  const bundledMenu =
    home?.selectionsReady || home?.bundles?.product
      ? courses.find((course) => course.id === home.bundles?.product)
      : automatic.bundleProduct;
  const reviewItems = home?.reviews?.items
    ?.filter(
      (item) => item.src && item.text && item.width > 0 && item.height > 0,
    )
    .slice(0, homeLimits.reviews);
  const reviewColumns: number[][] = [];
  if (reviewItems?.length) {
    for (let index = 0; index < reviewItems.length; index += 2) {
      const column = [index];
      if (index + 1 < reviewItems.length) column.push(index + 1);
      reviewColumns.push(column);
    }
  }

  return (
    <main id="konten">
      <JsonLd data={buildOrganizationJsonLd({ instagram, whatsapp })} />
      <JsonLd data={buildWebsiteJsonLd(en)} />
      <Spotlight heroes={heroes} en={en} />
      {!home?.videos?.hidden && (
        <VideoSection
          en={en}
          courses={videoCourses}
          title={sectionTitle(home?.videos, homeDefaults.videos)}
        />
      )}
      {!home?.christmas?.hidden && christmasCourses.length > 0 && (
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
      {!home?.bundles?.hidden && (
        <BundleSection
          bundles={bundleOffer ? [bundleOffer] : []}
          menuBundles={bundledMenu ? [bundledMenu] : []}
          courses={courses}
          en={en}
          title={sectionTitle(home?.bundles, homeDefaults.bundles)}
        />
      )}
      {!home?.latest?.hidden && newCourses.length > 0 && (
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
      {!home?.reviews?.hidden && (
        <ReviewsSection
          en={en}
          title={sectionTitle(home?.reviews, {
            title: "Kata mereka",
            titleEn: "What people said",
          })}
          entries={reviewColumns.length ? reviewItems : undefined}
          columns={
            reviewColumns.length ? reviewColumns : pickRandomReviewColumns()
          }
        />
      )}
    </main>
  );
}
