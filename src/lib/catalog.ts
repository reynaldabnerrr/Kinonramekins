import type { CourseTag } from "@/types";
import {
  extractCourseTags as extractTags,
  resolveCourseTags as resolveTags,
} from "./tag-rules.mjs";

export const formatPrice = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
}).format;

export function resolveCourseTags(keys: readonly string[]): CourseTag[] {
  return resolveTags(keys, false) as CourseTag[];
}

export function extractCourseTags(fields: {
  description?: string;
  descriptionEn?: string;
  components?: string;
  componentsEn?: string;
}): CourseTag[] {
  return extractTags(fields, false) as CourseTag[];
}

export { isNewMenu } from "@/data/home-menus.mjs";

const categoryNames = new Map([
  ["Cookies", "Kue kering"],
  ["Bars & Brownies", "Kue potong dan brownies"],
  ["Breads", "Roti"],
  ["Pastries", "Pastri"],
  ["Cakes & Desserts", "Kue dan hidangan penutup"],
  ["Others", "Lainnya"],
]);

export function categoryLabel(name: string) {
  return categoryNames.get(name) ?? name;
}
