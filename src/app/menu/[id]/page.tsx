import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { getSite } from "@/lib/site";
import { formatPrice } from "@/lib/catalog";
import CatalogAddButton from "@/components/CatalogAddButton";
import BundleAddButton from "@/components/BundleAddButton";
import Gallery from "@/components/Gallery";
import ProductViewTracker from "@/components/ProductViewTracker";
import TrackedCourseLink from "@/components/TrackedCourseLink";
type Props = { params: Promise<{ id: string }> };
async function detail({ params }: Props) {
  const { id } = await params;
  const { en, courses, categories } = await getSite();
  const course = courses.find((c) => c.id === id);
  if (!course) notFound();
  return {
    course,
    en,
    categories,
    partner: courses.find((c) => c.id === course.bundleWith?.courseId),
  };
}
export async function generateMetadata(props: Props) {
  const { course } = await detail(props);
  const image = course.gallery[0] || "/images/og-thumbnail.jpg";
  return {
    title: course.name,
    description: course.description,
    openGraph: {
      title: `${course.name} | Kinonramekins`,
      description: course.description,
      images: [{ url: image, alt: course.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${course.name} | Kinonramekins`,
      description: course.description,
      images: [image],
    },
  };
}
export default async function Page(props: Props) {
  const { course: c, en, categories, partner } = await detail(props);
  const category = categories.find((x) => x.name === c.category);
  const factLabels = {
    "gluten-free": en ? "Recipe" : "Resep",
    vegan: en ? "Ingredients" : "Bahan",
    "no-mixer": en ? "Equipment" : "Peralatan",
    beginner: en ? "Level" : "Tingkat",
  };
  return (
    <main id="konten" className="shell detail">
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
        href={category ? "/menu?kategori=" + category.slug : "/menu"}
      >
        <ArrowLeft size={17} />
        {category?.name}
      </Link>
      <div className="split">
        <Gallery key={c.id} images={c.gallery} name={c.name} />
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
    </main>
  );
}
