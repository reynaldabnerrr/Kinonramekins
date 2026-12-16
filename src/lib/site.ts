import { cache } from "react";
import { cookies } from "next/headers";
import { createClient } from "@sanity/client";
import courses from "@/data/courses.json";
import defaults from "@/data/site.json";
import type { BundleDeal, Course, ReviewImage } from "@/types";
import { extractCourseTags, resolveCourseTags } from "@/lib/catalog";
import { courseBadge } from "@/data/home-menus.mjs";

import { previewQuery, query } from "@/data/query.mjs";

type HomeSection = {
  hidden?: boolean | null;
  title?: string | null;
  titleEn?: string | null;
};
type MenuSection = HomeSection & { courses?: (string | null)[] | null };
type HomeSettings = {
  selectionsReady?: boolean | null;
  videos?: MenuSection | null;
  christmas?: MenuSection | null;
  latest?: MenuSection | null;
  bundles?:
    (HomeSection & { offer?: string | null; product?: string | null }) | null;
  reviews?: (HomeSection & { items?: ReviewImage[] | null }) | null;
};
type Content = {
  categories: typeof defaults.categories;
  bundles: ((typeof defaults.bundles)[number] & { id?: string })[];
  courses: typeof courses;
  settings: typeof defaults.settings & { home?: HomeSettings | null };
};
const local = { ...defaults, courses };

function sanityClient() {
  const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
  if (!projectId) return null;
  return createClient({
    projectId,
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
    apiVersion: "2025-02-19",
    useCdn: true,
    perspective: "published",
    token: process.env.SANITY_READ_TOKEN,
  });
}

const readContent = cache(async (): Promise<Content> => {
  const client = sanityClient();
  if (!client) return local;
  const data = await client.fetch<Content>(
    query,
    {},
    { next: { revalidate: 60 } },
  );
  if (!data?.settings) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "Sanity storefront document not found yet; using local fallback data until `npm run studio:seed` is run.",
      );
      return local;
    }
    throw new Error(
      "Publish the storefront document or run the Studio seed before connecting Sanity.",
    );
  }
  return data;
});

const readPreviews = cache(async () => {
  const client = sanityClient();
  if (!client) return [];
  return client
    .withConfig({ useCdn: false })
    .fetch<{ id: string; src: string; poster: string | null }[]>(
      previewQuery,
      {},
      { cache: "no-store" },
    );
});

export const getSite = cache(async (includePreviews = false) => {
  const en = (await cookies()).get("lang")?.value === "en";
  const [content, previews] = await Promise.all([
    readContent(),
    includePreviews ? readPreviews() : [],
  ]);
  const { settings, categories, courses: raw, bundles } = content;
  const previewById = new Map(
    (content === local ? [] : previews).map((preview) => [preview.id, preview]),
  );
  const entries: Course[] = raw
    .filter((c) => c.category && c.id && c.gallery?.length)
    .map((c) => {
      const preview = previewById.get(c.id);
      return {
        ...c,
        preview: preview
          ? {
              src: preview.src,
              poster: preview.poster ?? undefined,
            }
          : undefined,
        badge: courseBadge(c),
        description: (en && c.descriptionEn) || c.description,
        components: (en && c.componentsEn) || c.components,
        tags: Array.isArray(c.tags)
          ? resolveCourseTags(c.tags, en)
          : extractCourseTags(c, en),
        facilities: [
          ...((c.kind === "class"
            ? en && settings.facilitiesEn?.length
              ? settings.facilitiesEn
              : settings.facilities
            : []) ?? []),
          ...((en && c.facilitiesEn?.length ? c.facilitiesEn : c.facilities) ??
            []),
        ],
      };
    });
  const find = (id: string) => entries.find((c) => c.id === id);
  const bundleDeals: BundleDeal[] = [];
  for (const b of bundles) {
    const a = find(b.first),
      z = find(b.second);
    if (
      a &&
      z &&
      a !== z &&
      b.price > 0 &&
      b.price < a.price + z.price &&
      !a.bundleWith &&
      !z.bundleWith
    ) {
      a.bundleWith = { courseId: z.id, bundlePrice: b.price, label: b.label };
      z.bundleWith = { courseId: a.id, bundlePrice: b.price, label: b.label };
      bundleDeals.push({
        id: b.id,
        label: b.label || `${a.name} + ${z.name}`,
        first: a,
        second: z,
        normalPrice: a.price + z.price,
        bundlePrice: b.price,
        saving: a.price + z.price - b.price,
      });
    }
  }
  function translate<
    T extends {
      title: string;
      titleEn?: string;
      text: string;
      textEn?: string;
    },
  >(row: T) {
    return {
      ...row,
      title: (en && row.titleEn) || row.title,
      text: (en && row.textEn) || row.text,
    };
  }
  const heroes = (settings.heroes ?? []).flatMap((row) => {
    const item = find(row.course);
    return item
      ? [{ ...translate(row), item, photo: row.photo || item.gallery[0] }]
      : [];
  });
  const picks = (settings.picks ?? []).flatMap((id) => find(id) ?? []);
  return {
    en,
    categories,
    courses: entries,
    bundles: bundleDeals,
    heroes,
    home: settings.home,
    picks,
    steps: settings.steps.map(translate),
    faq: (settings.faq ?? []).map(translate),
    instagram: settings.instagram,
    whatsapp: settings.whatsapp,
  };
});
export type Site = Awaited<ReturnType<typeof getSite>>;
