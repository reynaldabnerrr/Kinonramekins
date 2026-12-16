import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { getSite } from "@/lib/site";
import { formatPrice } from "@/lib/catalog";
import {
  buildBreadcrumbJsonLd,
  buildCourseMetaDescription,
  buildProductJsonLd,
} from "@/lib/jsonld";
import { absoluteUrl, isIndexingEnabled } from "@/lib/site-url";
import CatalogAddButton from "@/components/CatalogAddButton";
import BundleAddButton from "@/components/BundleAddButton";
import BundleUpgradeButton from "@/components/BundleUpgradeButton";
import CourseCard from "@/components/CourseCard";
import Gallery from "@/components/Gallery";
import JsonLd from "@/components/JsonLd";
import { LoadOrderProvider } from "@/components/LoadOrder";
import ProductViewTracker from "@/components/ProductViewTracker";
import TrackedCourseLink from "@/components/TrackedCourseLink";
import type { Course } from "@/types";
type Props = { params: Promise<{ id: string }> };
async function detail({ params }: Props) {
  const { id } = await params;
  const { en, courses, categories, bundles } = await getSite(true);
  const course = courses.find((c) => c.id === id);
  if (!course) notFound();
  return {
    course,
    en,
    categories,
    courses,
    bundles,
    partner: courses.find((c) => c.id === course.bundleWith?.courseId),
  };
}
function getBundleSuggestions(current: Course, courses: Course[], excludeId?: string) {
  const excluded = new Set([current.id, ...(excludeId ? [excludeId] : []), ...(current.id === "26" ? ["34"] : [])]);
  const pool = courses.filter((item) => !excluded.has(item.id));
  const bestSellers = pool.filter(
    (item) => item.badge?.trim().toLowerCase() === "best seller",
  );
  const prioritized = [
    ...bestSellers.filter((item) => item.category !== current.category),
    ...bestSellers.filter((item) => item.category === current.category),
    ...pool.filter((item) => item.badge?.trim().toLowerCase() !== "best seller"),
  ];
  return prioritized.slice(0, 4);
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const { course, en } = await detail(props);
  const title = course.seo?.title?.trim() || course.name;
  const description = buildCourseMetaDescription(course, en);
  const image =
    course.seo?.image || course.gallery[0] || "/images/og-thumbnail.jpg";
  const canonical = absoluteUrl(`/menu/${course.id}`);
  const noIndex = !isIndexingEnabled() || Boolean(course.seo?.noIndex);

  return {
    title,
    description,
    alternates: { canonical },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: `${title} | Kinonramekins`,
      description,
      url: canonical,
      locale: en ? "en_US" : "id_ID",
      images: [{ url: image, alt: course.galleryAlts?.[0]?.trim() || title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Kinonramekins`,
      description,
      images: [image],
    },
  };
}
export default async function Page(props: Props) {
  const { course: c, en, categories, courses, bundles, partner } =
    await detail(props);
  const category = categories.find((x) => x.name === c.category);
  const isBundleCourse =
    c.id === "26" || /^bundle/i.test(c.badge?.trim() ?? "");
  const cookieBundle =
    c.id === "34" ? courses.find((x) => x.id === "26") : undefined;
  const altBundle = isBundleCourse
    ? bundles.find((b) => b.first.id !== c.id && b.second.id !== c.id)
    : undefined;
  const suggestions =
    isBundleCourse || Boolean(partner && c.bundleWith)
      ? getBundleSuggestions(c, courses, partner?.id)
      : [];
  const factLabels = {
    "gluten-free": en ? "Recipe" : "Resep",
    vegan: en ? "Ingredients" : "Bahan",
    "no-mixer": en ? "Equipment" : "Peralatan",
    beginner: en ? "Level" : "Tingkat",
  };
  return (
    <main id="konten" className="shell detail">
      <JsonLd data={buildProductJsonLd(c)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: en ? "Home" : "Beranda", pathname: "/" },
          { name: "Menu", pathname: "/menu" },
          ...(category
            ? [
                {
                  name: category.name,
                  pathname: `/menu/kategori/${category.slug}`,
                },
              ]
            : []),
          { name: c.name, pathname: `/menu/${c.id}` },
        ])}
      />
      <ProductViewTracker
        course={{
          id: c.id,
          name: c.name,
          category: c.category,
          kind: c.kind,
          price: c.price,
        }}
      />
      <Link
        className="back"
        href={category ? `/menu/kategori/${category.slug}` : "/menu"}
      >
        <ArrowLeft size={17} />
        {category?.name}
      </Link>
      <div className="split">
        <Gallery
          key={c.id}
          images={c.gallery}
          alts={c.galleryAlts}
          name={c.name}
          preview={c.preview}
          en={en}
        />
        <article>
          <p className="detail-format">
            {c.kind === "recipe"
              ? en
                ? "Written recipe"
                : "Resep tertulis"
              : en
                ? "Online baking class"
                : "Kelas baking online"}
          </p>
          <h1>{c.name}</h1>
          <p>{c.description}</p>
          {!!c.tags?.length && (
            <dl className="recipe-facts">
              {c.tags.map((tag) => (
                <div key={tag.key}>
                  <dt>{factLabels[tag.filter]}</dt>
                  <dd>
                    {tag.key === "gf-option"
                      ? en
                        ? "Regular and gluten-free versions"
                        : "Versi reguler dan bebas gluten"
                      : tag.label}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <div className="buy">
            <strong>{formatPrice(c.price)}</strong>
            <CatalogAddButton course={c} />
          </div>
          {partner && c.bundleWith && (
            <div className="offer bundle-offer">
              <div className="bundle-offer-top">
                <Image
                  className="bundle-offer-thumb"
                  src={partner.gallery[0]}
                  alt={partner.name}
                  width={56}
                  height={64}
                />
                <div className="bundle-offer-copy">
                  <p>
                    {en ? "Pair with " : "Beli paket bareng "}
                    <TrackedCourseLink
                      className="link"
                      course={partner}
                      listId="product_bundle_partner"
                      listName="Bundle Partner"
                      index={1}
                    >
                      {partner.name}
                    </TrackedCourseLink>{" "}
                    · <strong>{formatPrice(c.bundleWith.bundlePrice)}</strong>{" "}
                    <span>
                      (
                      {en
                        ? `${formatPrice(c.price + partner.price - c.bundleWith.bundlePrice)} off`
                        : `potongan ${formatPrice(c.price + partner.price - c.bundleWith.bundlePrice)}`}
                      )
                    </span>
                  </p>
                </div>
              </div>
              <BundleAddButton
                first={c}
                second={partner}
                bundlePrice={c.bundleWith.bundlePrice}
                en={en}
                compact
                placement="product_detail"
              />
            </div>
          )}
          {cookieBundle && (
            <div className="offer bundle-offer">
              <div className="bundle-offer-top">
                <Image
                  className="bundle-offer-thumb"
                  src={cookieBundle.gallery[0]}
                  alt={cookieBundle.name}
                  width={56}
                  height={64}
                />
                <div className="bundle-offer-copy">
                  <p>
                    {en ? "Get the bundle with " : "Ambil paket bundlenya bareng "}
                    <TrackedCourseLink
                      className="link"
                      course={cookieBundle}
                      listId="product_bundle_partner"
                      listName="Bundle Upgrade"
                      index={1}
                    >
                      {cookieBundle.name}
                    </TrackedCourseLink>{" "}
                    · <strong>{formatPrice(cookieBundle.price)}</strong>{" "}
                    <span>
                      (
                      {en
                        ? `+${formatPrice(cookieBundle.price - c.price)} for 2 menus`
                        : `+${formatPrice(cookieBundle.price - c.price)} dapat 2 menu`}
                      )
                    </span>
                  </p>
                </div>
              </div>
              <BundleUpgradeButton
                fromId={c.id}
                bundleCourse={cookieBundle}
                en={en}
                compact
                placement="product_detail"
              />
            </div>
          )}
          {altBundle && (
            <div className="offer bundle-offer">
              <div className="bundle-offer-top">
                <Image
                  className="bundle-offer-thumb"
                  src={altBundle.first.gallery[0]}
                  alt={altBundle.label}
                  width={56}
                  height={64}
                />
                <div className="bundle-offer-copy">
                  <p>
                    {en
                      ? "Adding another bundle? Pair with "
                      : "Tambah paket lainnya: "}
                    <TrackedCourseLink
                      className="link"
                      course={altBundle.first}
                      listId="product_bundle_partner"
                      listName="Bundle Suggestion"
                      index={1}
                    >
                      {altBundle.label}
                    </TrackedCourseLink>{" "}
                    · <strong>{formatPrice(altBundle.bundlePrice)}</strong>{" "}
                    <span>
                      (
                      {en
                        ? `save ${formatPrice(altBundle.saving)}`
                        : `hemat ${formatPrice(altBundle.saving)}`}
                      )
                    </span>
                  </p>
                </div>
              </div>
              <BundleAddButton
                first={altBundle.first}
                second={altBundle.second}
                bundlePrice={altBundle.bundlePrice}
                en={en}
                compact
                placement="product_detail"
              />
            </div>
          )}
          <h2>{en ? "What you’ll make" : "Yang bakal kamu bikin"}</h2>
          <p>{c.components}</p>
          {!!c.facilities.length && (
            <>
              <h2>{en ? "What’s included" : "Yang kamu dapat"}</h2>
              <ul>
                {c.facilities.map((f) => (
                  <li key={f}>
                    <Check size={17} />
                    {f}
                  </li>
                ))}
              </ul>
            </>
          )}
        </article>
      </div>
      {suggestions.length > 0 && (
        <section
          className="detail-suggestions"
          aria-labelledby="bundle-suggestions-title"
        >
          <div className="detail-suggestions-head">
            <div>
              <h2 id="bundle-suggestions-title">
                {en ? "Suggested with this bundle" : "Saran menu bareng paket ini"}
              </h2>
              <p>
                {en
                  ? "Popular classes that pair well alongside your bundle."
                  : "Menu favorit yang cocok melengkapi paket bundling kamu."}
              </p>
            </div>
            <Link href="/menu?kategori=best-seller" className="link">
              {en ? "See all favorites" : "Lihat semua favorit"}
            </Link>
          </div>
          <LoadOrderProvider>
            <div className="cards">
              {suggestions.map((course, index) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  en={en}
                  order={index}
                  listId="product_bundle_suggestions"
                  listName="Bundle Suggestions"
                  index={index + 1}
                />
              ))}
            </div>
          </LoadOrderProvider>
        </section>
      )}
    </main>
  );
}
