"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { trackSelectItem, type TrackableCourse } from "@/lib/gtag";

export default function TrackedCourseLink({
  course,
  href,
  listId,
  listName,
  index,
  className,
  ariaLabel,
  children,
}: {
  course: TrackableCourse;
  href?: string;
  listId?: string;
  listName?: string;
  index?: number;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href ?? `/menu/${course.id}`}
      className={className}
      aria-label={ariaLabel}
      onClick={() => trackSelectItem({ course, listId, listName, index })}
    >
      {children}
    </Link>
  );
}
