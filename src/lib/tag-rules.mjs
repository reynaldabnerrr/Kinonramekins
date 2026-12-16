export const TAG_DEFINITIONS = [
  {
    key: "gluten-free",
    filter: "gluten-free",
    labelId: "Bebas gluten",
    labelEn: "Gluten-free",
    studioTitle: "Bebas gluten (Gluten-free)",
  },
  {
    key: "gf-option",
    filter: "gluten-free",
    labelId: "Opsi bebas gluten",
    labelEn: "Gluten-free option",
    studioTitle: "Opsi bebas gluten (Gluten-free option)",
  },
  {
    key: "no-mixer",
    filter: "no-mixer",
    labelId: "Tanpa mikser",
    labelEn: "No mixer needed",
    studioTitle: "Tanpa mikser (No mixer needed)",
  },
  {
    key: "vegan",
    filter: "vegan",
    labelId: "Vegan",
    labelEn: "Vegan",
    studioTitle: "Vegan",
  },
  {
    key: "vegan-option",
    filter: "vegan",
    labelId: "Opsi vegan",
    labelEn: "Vegan option",
    studioTitle: "Opsi vegan (Vegan option)",
  },
  {
    key: "eggless",
    filter: "vegan",
    labelId: "Tanpa telur",
    labelEn: "Eggless",
    studioTitle: "Tanpa telur (Eggless)",
  },
  {
    key: "beginner",
    filter: "beginner",
    labelId: "Cocok untuk pemula",
    labelEn: "Beginner-friendly",
    studioTitle: "Cocok untuk pemula (Beginner-friendly)",
  },
];

const TAG_BY_KEY = new Map(TAG_DEFINITIONS.map((tag) => [tag.key, tag]));

export function extractCourseTagKeys(fields) {
  const text = [
    fields?.description,
    fields?.descriptionEn,
    fields?.components,
    fields?.componentsEn,
  ]
    .filter(Boolean)
    .join(" ");

  const keys = [];

  if (
    /(?:opsi\s+gluten[\s-]?free|gluten[\s-]?free\s+and\s+regular\s+options)/i.test(
      text,
    )
  ) {
    keys.push("gf-option");
  } else if (/gluten[\s-]?free/i.test(text)) {
    keys.push("gluten-free");
  }

  if (/no[\s-]?mixer|tanpa\s+mi[xk]ser/i.test(text)) {
    keys.push("no-mixer");
  }

  if (/opsi\s+vegan|vegan\s+option/i.test(text)) {
    keys.push("vegan-option");
  } else if (/vegan/i.test(text)) {
    keys.push("vegan");
  } else if (/eggless/i.test(text)) {
    keys.push("eggless");
  }

  if (/\b(?:beginners?|pemula)\b/i.test(text)) {
    keys.push("beginner");
  }

  return keys;
}

export function resolveCourseTags(keys, en) {
  const seen = new Set();
  const tags = [];
  for (const rawKey of keys ?? []) {
    if (typeof rawKey !== "string" || seen.has(rawKey)) continue;
    const def = TAG_BY_KEY.get(rawKey);
    if (!def) continue;
    seen.add(rawKey);
    tags.push({
      key: def.key,
      filter: def.filter,
      label: en ? def.labelEn : def.labelId,
    });
  }
  return tags;
}

export function extractCourseTags(fields, en) {
  return resolveCourseTags(extractCourseTagKeys(fields), en);
}
