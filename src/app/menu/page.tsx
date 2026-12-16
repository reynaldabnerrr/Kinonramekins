import type { Metadata } from "next";
import { getSite } from "@/lib/site";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/jsonld";
import { absoluteUrl, isIndexingEnabled } from "@/lib/site-url";
import Catalog from "@/components/Catalog";
import JsonLd from "@/components/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const { en, courses } = await getSite();
  const title = en ? "Classes & Recipes" : "Kelas & Resep";
  const description = en
    ? `Browse ${courses.length} online baking classes and written recipes from Kinonramekins: cookies, bars & brownies, breads, pastries, and layer cakes.`
    : `Jelajahi ${courses.length} pilihan kelas baking online dan resep tertulis Kinonramekins: cookies, bars & brownies, roti, pastry, dan cake.`;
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
      locale: en ? "en_US" : "id_ID",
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
  const { en, courses, categories } = await getSite();
  return (
    <main id="konten" className="shell page catalog-page">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: en ? "Home" : "Beranda", pathname: "/" },
          { name: "Menu", pathname: "/menu" },
        ])}
      />
      <JsonLd
        data={buildItemListJsonLd({
          name: en ? "Kinonramekins Menu Catalog" : "Katalog Menu Kinonramekins",
          pathname: "/menu",
          courses,
        })}
      />
      <Catalog {...{ en, courses, categories }} />
    </main>
  );
}
