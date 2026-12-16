import type { Metadata } from "next";
import { getSite } from "@/lib/site";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/jsonld";
import { absoluteUrl, isIndexingEnabled } from "@/lib/site-url";
import Catalog from "@/components/Catalog";
import JsonLd from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const { courses, categories } = await getSite();
  const title = "Kelas & Resep";
  const categoryList = new Intl.ListFormat("id").format(categories.map(({ name }) => name));
  const description = `Jelajahi ${courses.length} pilihan kelas membuat kue daring dan resep tertulis Kinonramekins${categoryList ? ` dalam kategori ${categoryList}` : ""}.`;
  const canonical = absoluteUrl("/menu");
  const indexable = isIndexingEnabled();

  return {
    title,
    description,
    alternates: { canonical },
    ...(!indexable ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: `${title} | Kinonramekins`,
      description,
      url: canonical,
      locale: "id_ID",
      images: [
        {
          url: "/images/og-thumbnail.jpg",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Kinonramekins`,
      description,
      images: ["/images/og-thumbnail.jpg"],
    },
  };
}

export default async function MenuPage() {
  const { courses, categories } = await getSite();
  return (
    <main id="konten" className="shell page catalog-page">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Beranda", pathname: "/" },
          { name: "Menu", pathname: "/menu" },
        ])}
      />
      <JsonLd
        data={buildItemListJsonLd({
          name: "Katalog Menu Kinonramekins",
          pathname: "/menu",
          courses,
        })}
      />
      <Catalog {...{ courses, categories }} />
    </main>
  );
}
