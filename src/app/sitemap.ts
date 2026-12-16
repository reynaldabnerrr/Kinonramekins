import type { MetadataRoute } from "next";
import { getSite } from "@/lib/site";
import { absoluteUrl } from "@/lib/site-url";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { courses, categories, storefrontUpdatedAt, homeSeo } = await getSite();
  const fallbackModified = storefrontUpdatedAt
    ? new Date(storefrontUpdatedAt)
    : undefined;

  const entries: MetadataRoute.Sitemap = [];

  if (!homeSeo?.noIndex) {
    entries.push({
      url: absoluteUrl("/"),
      ...(fallbackModified ? { lastModified: fallbackModified } : {}),
      changeFrequency: "weekly",
      priority: 1,
    });
  }

  entries.push(
    {
      url: absoluteUrl("/menu"),
      ...(fallbackModified ? { lastModified: fallbackModified } : {}),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/cara-pendaftaran"),
      ...(fallbackModified ? { lastModified: fallbackModified } : {}),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/privacy"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  );

  for (const category of categories) {
    if (!category.slug || category.seo?.noIndex) continue;
    const categoryCourses = courses.filter((c) => c.category === category.name);
    if (!categoryCourses.length) continue;
    const rawCatImage = category.seo?.image || categoryCourses[0]?.gallery[0];
    const categoryImage = rawCatImage
      ? rawCatImage.startsWith("http")
        ? rawCatImage
        : absoluteUrl(rawCatImage)
      : undefined;
    entries.push({
      url: absoluteUrl(`/menu/kategori/${category.slug}`),
      ...(category.updatedAt
        ? { lastModified: new Date(category.updatedAt) }
        : fallbackModified
          ? { lastModified: fallbackModified }
          : {}),
      changeFrequency: "weekly",
      priority: 0.75,
      ...(categoryImage ? { images: [categoryImage] } : {}),
    });
  }

  for (const course of courses) {
    if (!course.id || course.seo?.noIndex) continue;
    const primaryImage = course.seo?.image || course.gallery[0];
    const imageUrl = primaryImage
      ? primaryImage.startsWith("http")
        ? primaryImage
        : absoluteUrl(primaryImage)
      : undefined;

    entries.push({
      url: absoluteUrl(`/menu/${course.id}`),
      ...(course.updatedAt ? { lastModified: new Date(course.updatedAt) } : {}),
      changeFrequency: "weekly",
      priority: 0.85,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    });
  }

  return entries;
}
