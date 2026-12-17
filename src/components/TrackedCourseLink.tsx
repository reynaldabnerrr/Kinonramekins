"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { trackSelectItem, type TrackableCourse } from "@/lib/gtag";
import { rememberCatalogLocation } from "@/lib/catalog-navigation";

export default function TrackedCourseLink({
  course,
  href,
  listId,
  listName,
  index,
  className,
  ariaLabel,
  onClick,
  children,
}: {
  course: TrackableCourse;
  href?: string;
  listId?: string;
  listName?: string;
  index?: number;
  className?: string;
  ariaLabel?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={href ?? `/menu/${course.id}`}
      className={className}
      aria-label={ariaLabel}
      onClick={() => {
        const categoryPath = "/menu/kategori/";
        if (window.location.pathname === "/menu") {
          rememberCatalogLocation(window.location.search.slice(1));
        } else if (window.location.pathname.startsWith(categoryPath)) {
          rememberCatalogLocation(
            new URLSearchParams({
              kategori: decodeURIComponent(
                window.location.pathname.slice(categoryPath.length),
              ),
            }).toString(),
          );
        }
        trackSelectItem({ course, listId, listName, index });
        onClick?.();
      }}
    >
      {children}
    </Link>
  );
}
