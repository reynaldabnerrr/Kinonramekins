import { categoryLabel, formatPrice } from "@/lib/catalog";
import { absoluteUrl, getSiteUrl } from "@/lib/site-url";
import type { Category, Course } from "@/types";

export function buildOrganizationJsonLd({
  instagram,
  whatsapp,
}: {
  instagram: string;
  whatsapp: string;
}) {
  const siteUrl = getSiteUrl();
  const handle = instagram.trim().replace(/^@/, "");
  const instagramUrl = /^https?:\/\//i.test(handle)
    ? handle
    : handle
      ? `https://www.instagram.com/${handle}`
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Kinonramekins",
    url: siteUrl,
    logo: absoluteUrl("/bakes/brand.png"),
    email: "kinonramekins@gmail.com",
    ...(instagramUrl ? { sameAs: [instagramUrl] } : {}),
    contactPoint: {
      "@type": "ContactPoint",
      telephone: whatsapp,
      contactType: "layanan pelanggan",
      availableLanguage: ["id"],
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Kinonramekins",
    url: getSiteUrl(),
    inLanguage: "id",
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; pathname: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.pathname),
    })),
  };
}

export function buildProductJsonLd(course: Course) {
  const url = absoluteUrl(`/menu/${course.id}`);
  const images = course.gallery
    .filter(Boolean)
    .map((img) => (img.startsWith("http") ? img : absoluteUrl(img)));

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: course.name,
    description: course.description,
    sku: course.id,
    category: categoryLabel(course.category),
    image: images,
    url,
    brand: {
      "@type": "Brand",
      name: "Kinonramekins",
    },
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "IDR",
      price: course.price,
      availability: "https://schema.org/InStock",
    },
  };
}

export function buildItemListJsonLd({
  name,
  pathname,
  courses,
}: {
  name: string;
  pathname: string;
  courses: Course[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    url: absoluteUrl(pathname),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: courses.length,
      itemListElement: courses.map((course, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/menu/${course.id}`),
        name: course.name,
      })),
    },
  };
}

export function buildFaqJsonLd(faq: Array<{ title: string; text: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((entry) => ({
      "@type": "Question",
      name: entry.title,
      acceptedAnswer: {
        "@type": "Answer",
        text: entry.text,
      },
    })),
  };
}

export function buildCategoryDescription(
  category: Category,
  count: number,
): string {
  if (category.seo?.description?.trim()) return category.seo.description.trim();
  return `Pilihan ${count} kelas membuat kue daring dan resep tertulis Kinonramekins kategori ${categoryLabel(category.name)}, lengkap dengan video panduan langkah demi langkah dan konsultasi WhatsApp.`;
}

export function buildCourseMetaDescription(course: Course): string {
  if (course.seo?.description?.trim()) return course.seo.description.trim();
  const base = course.description.trim();
  if (base.length >= 85) {
    return base.length <= 160 ? base : `${base.slice(0, 157).trimEnd()}…`;
  }
  const suffix = `${course.kind === "recipe" ? "Resep tertulis" : "Kelas membuat kue daring"} ${categoryLabel(course.category)} (${formatPrice(course.price)}) di Kinonramekins dengan panduan video & tanya jawab WhatsApp.`;
  const combined = base ? `${base.replace(/[.!?]+$/, "")}. ${suffix}` : suffix;
  return combined.length <= 160
    ? combined
    : `${combined.slice(0, 157).trimEnd()}…`;
}
