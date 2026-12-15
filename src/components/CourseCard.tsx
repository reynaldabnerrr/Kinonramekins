import Link from "next/link";
import Image from "next/image";
import type { Course } from "@/types";
import CatalogAddButton from "./CatalogAddButton";
import { formatPrice } from "@/lib/catalog";
export default function CourseCard({
  course,
  en,
}: {
  course: Course;
  en: boolean;
}) {
  const badge = course.badge?.trim().toLowerCase();
  const isChristmas = badge?.includes("christmas") ?? false;
  const badgeType =
    badge === "best seller"
      ? "best-seller"
      : badge === "new"
        ? "new"
        : isChristmas
          ? "christmas"
          : undefined;

  return (
    <article className={isChristmas ? "card card-christmas" : "card"}>
      <Link href={"/menu/" + course.id}>
        <div className="photo">
          <Image
            fill
            alt=""
            src={course.gallery[0]}
            sizes="(max-width: 720px) 46vw, 24vw"
          />
          {course.badge && (
            <span className="product-badge" data-badge={badgeType}>
              {course.badge}
            </span>
          )}
        </div>
        <small>
          {course.kind === "recipe"
            ? en
              ? "Recipe"
              : "Resep"
            : course.category}
        </small>
        <h3>{course.name}</h3>
      </Link>
      <div>
        <strong>{formatPrice(course.price)}</strong>
        <CatalogAddButton course={course} small />
      </div>
      {isChristmas && (
        // eslint-disable-next-line @next/next/no-img-element -- transparent decorative pine & ribbon corner overlay
        <img
          src="/images/christmas-corner.webp"
          alt=""
          aria-hidden="true"
          className="christmas-corner"
        />
      )}
    </article>
  );
}
