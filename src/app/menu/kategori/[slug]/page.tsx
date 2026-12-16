import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import CourseCard from "@/components/CourseCard";
import ItemListTracker from "@/components/ItemListTracker";
import JsonLd from "@/components/JsonLd";
import { LoadOrderProvider } from "@/components/LoadOrder";
import {
  buildBreadcrumbJsonLd,
  buildCategoryDescription,
  buildItemListJsonLd,
} from "@/lib/jsonld";
import { getSite } from "@/lib/site";
import { absoluteUrl, isIndexingEnabled } from "@/lib/site-url";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { categories, courses, en } = await getSite();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const items = courses.filter((c) => c.category === category.name);
  if (!items.length) notFound();
  const title =
    category.seo?.title?.trim() ||
    (en
      ? `${category.name} Online Baking Classes & Recipes`
      : `Kelas Baking & Resep ${category.name}`);
  const description = buildCategoryDescription(category, items.length, en);
  const image =
    category.seo?.image || items[0]?.gallery[0] || "/images/og-thumbnail.jpg";
  const canonical = absoluteUrl(`/menu/kategori/${category.slug}`);
  const noIndex = !isIndexingEnabled() || Boolean(category.seo?.noIndex);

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
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Kinonramekins`,
      description,
      images: [image],
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const { en, categories, courses } = await getSite();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const items = courses.filter((c) => c.category === category.name);
  if (!items.length) notFound();

  const description = buildCategoryDescription(category, items.length, en);
  const listId = `category_page_${category.slug}`;

  return (
    <main id="konten" className="shell page catalog-page">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: en ? "Home" : "Beranda", pathname: "/" },
          { name: "Menu", pathname: "/menu" },
          {
            name: category.name,
            pathname: `/menu/kategori/${category.slug}`,
          },
        ])}
      />
      <JsonLd
        data={buildItemListJsonLd({
          name: category.name,
          pathname: `/menu/kategori/${category.slug}`,
          courses: items,
        })}
      />
      <ItemListTracker
        listId={listId}
        listName={category.name}
        courses={items.map((c) => ({
          id: c.id,
          name: c.name,
          category: c.category,
          kind: c.kind,
          price: c.price,
        }))}
      />

      <Link className="back" href="/menu">
        <ArrowLeft size={17} />
        {en ? "All menus" : "Semua menu"}
      </Link>

      <div className="catalog-top">
        <div>
          <h1>{category.name}</h1>
          <p className="section-sub">{description}</p>
        </div>
      </div>

      <nav className="categories" aria-label={en ? "Categories" : "Kategori"}>
        <div className="categories-bar">
          <div className="categories-group">
            <Link href="/menu">{en ? "All" : "Semua"}</Link>
          </div>
          <span className="categories-divider" aria-hidden="true" />
          <div className="categories-group categories-baking">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/menu/kategori/${c.slug}`}
                aria-current={c.slug === category.slug ? "page" : undefined}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="catalog-results-heading">
        <div>
          <h2>
            {items.length} {en ? "options available" : "pilihan tersedia"}
          </h2>
        </div>
        <Link href={`/menu?kategori=${category.slug}`} className="link">
          {en ? "Filter & sort in catalog" : "Filter & urutkan di katalog"}
        </Link>
      </div>

      <LoadOrderProvider>
        <div className="cards">
          {items.map((course, index) => (
            <CourseCard
              key={course.id}
              course={course}
              en={en}
              order={index}
              eager={index < 4}
              listId={listId}
              listName={category.name}
              index={index + 1}
            />
          ))}
        </div>
      </LoadOrderProvider>
    </main>
  );
}
