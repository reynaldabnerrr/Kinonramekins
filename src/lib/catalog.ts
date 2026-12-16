import type { CourseTag } from "@/types";

export const formatPrice = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
}).format;

export function extractCourseTags(
  fields: {
    description?: string;
    descriptionEn?: string;
    components?: string;
    componentsEn?: string;
  },
  en: boolean,
): CourseTag[] {
  const text = [
    fields.description,
    fields.descriptionEn,
    fields.components,
    fields.componentsEn,
  ]
    .filter(Boolean)
    .join(" ");

  const tags: CourseTag[] = [];

  if (
    /(?:opsi\s+gluten[\s-]?free|gluten[\s-]?free\s+and\s+regular\s+options)/i.test(
      text,
    )
  ) {
    tags.push({
      key: "gf-option",
      filter: "gluten-free",
      label: en ? "Gluten-free option" : "Opsi bebas gluten",
    });
  } else if (/gluten[\s-]?free/i.test(text)) {
    tags.push({
      key: "gluten-free",
      filter: "gluten-free",
      label: en ? "Gluten-free" : "Bebas gluten",
    });
  }

  if (/no[\s-]?mixer|tanpa\s+mi[xk]ser/i.test(text)) {
    tags.push({
      key: "no-mixer",
      filter: "no-mixer",
      label: en ? "No mixer needed" : "Tanpa mikser",
    });
  }

  if (/opsi\s+vegan|vegan\s+option/i.test(text)) {
    tags.push({
      key: "vegan",
      filter: "vegan",
      label: en ? "Vegan option" : "Opsi vegan",
    });
  } else if (/vegan/i.test(text)) {
    tags.push({
      key: "vegan",
      filter: "vegan",
      label: "Vegan",
    });
  } else if (/eggless/i.test(text)) {
    tags.push({
      key: "eggless",
      filter: "vegan",
      label: en ? "Eggless" : "Tanpa telur",
    });
  }

  if (/\b(?:beginners?|pemula)\b/i.test(text)) {
    tags.push({
      key: "beginner",
      filter: "beginner",
      label: en ? "Beginner-friendly" : "Cocok untuk pemula",
    });
  }

  return tags;
}

export function isNewMenu(course: { badge: string | null }) {
  return ["new", "new flavor"].includes(
    course.badge?.trim().toLowerCase() ?? "",
  );
}
