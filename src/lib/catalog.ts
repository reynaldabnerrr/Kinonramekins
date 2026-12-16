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
  return resolveTags(keys, true) as CourseTag[];
}

export function extractCourseTags(fields: {
  description?: string;
  descriptionEn?: string;
  components?: string;
  componentsEn?: string;
}): CourseTag[] {
  return extractTags(fields, true) as CourseTag[];
}

export { isNewMenu } from "@/data/home-menus.mjs";
