"use client";

import { useEffect, useRef } from "react";
import { trackViewItem, type TrackableCourse } from "@/lib/gtag";

export default function ProductViewTracker({
  course,
}: {
  course: TrackableCourse;
}) {
  const trackedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (trackedIdRef.current === course.id) return;
    trackedIdRef.current = course.id;
    trackViewItem(course);
  }, [course]);

  return null;
}
