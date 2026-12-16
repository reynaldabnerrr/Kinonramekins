import { cache } from "react";
import { cookies } from "next/headers";
import { createClient } from "@sanity/client";
import courses from "@/data/courses.json";
import defaults from "@/data/site.json";
import type { BundleDeal, Course } from "@/types";
import { extractCourseTags, resolveCourseTags } from "@/lib/catalog";

import { query } from "@/data/query.mjs";

type Content = typeof defaults & { courses: typeof courses };
const local = { ...defaults, courses };

async function readContent(): Promise<Content> {
  const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
  if (!projectId) return local;
  const client = createClient({
    projectId,
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
    apiVersion: "2025-02-19",
    useCdn: true,
    perspective: "published",
    token: process.env.SANITY_READ_TOKEN,
  });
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
}

export const getSite = cache(async () => {
  const en = (await cookies()).get("lang")?.value === "en";
  const { settings, categories, courses: raw, bundles } = await readContent();
  const entries: Course[] = raw
    .filter((c) => c.category && c.id && c.gallery?.length)
    .map((c) => ({
      ...c,
      badge:
        c.badge?.trim() ||
        (/\[new\]/i.test(c.components) ? "New flavor" : null) ||
        (/^bundling\b/i.test(c.description) ? "Bundle" : null),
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
    }));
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
    picks,
    steps: settings.steps.map(translate),
    faq: (settings.faq ?? []).map(translate),
    instagram: settings.instagram,
    whatsapp: settings.whatsapp,
  };
});
export type Site = Awaited<ReturnType<typeof getSite>>;
