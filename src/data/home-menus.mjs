export function courseBadge({ badge, components, description }) {
  return (
    badge?.trim() ||
    (/\[new\]/i.test(components) ? "New flavor" : null) ||
    (/^bundling\b/i.test(description) ? "Bundle" : null)
  );
}

export function isNewMenu(course) {
  return ["new", "new flavor"].includes(course.badge?.trim().toLowerCase());
}

/** @template {{id: string, badge: string | null, preview?: unknown}} T
 * @param {T[]} courses
 * @param {string[]} picks
 */
export function defaultHomeMenus(courses, picks) {
  const byId = new Map(courses.map((course) => [course.id, course]));
  const priority = new Set(picks);
  const ordered = [
    ...[...priority].flatMap((id) => byId.get(id) ?? []),
    ...courses.filter((course) => !priority.has(course.id)),
  ];
  return {
    videos: ordered.filter(
      (course) =>
        course.preview && course.badge?.toLowerCase() === "best seller",
    ),
    christmas: ordered.filter((course) =>
      course.badge?.toLowerCase().includes("christmas"),
    ),
    latest: ordered.filter(isNewMenu),
    bundleProduct: courses.find(
      (course) => course.badge?.toLowerCase() === "bundle",
    ),
  };
}
