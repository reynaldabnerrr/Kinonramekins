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

export function resolveCourseTags(
  keys: readonly string[],
  en: boolean,
): CourseTag[] {
  return resolveTags(keys, en) as CourseTag[];
}

export function extractCourseTags(
  fields: {
    description?: string;
    descriptionEn?: string;
    components?: string;
    componentsEn?: string;
  },
  en: boolean,
): CourseTag[] {
  return extractTags(fields, en) as CourseTag[];
}

export function isNewMenu(course: { badge: string | null }) {
  return ["new", "new flavor"].includes(
    course.badge?.trim().toLowerCase() ?? "",
  );
}
