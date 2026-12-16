"use client";

import { useEffect, useRef } from "react";
import { trackViewItemList, type TrackableCourse } from "@/lib/gtag";

export default function ItemListTracker({
  listId,
  listName,
  courses,
  startIndex = 0,
}: {
  listId: string;
  listName: string;
  courses: TrackableCourse[];
  startIndex?: number;
}) {
  const lastTrackedKeyRef = useRef<string | null>(null);
  const itemIds = courses.map((course) => course.id).join(",");

  useEffect(() => {
    if (!courses.length) return;
    const key = `${listId}|${startIndex}|${itemIds}`;
    if (lastTrackedKeyRef.current === key) return;
    lastTrackedKeyRef.current = key;
    trackViewItemList({ listId, listName, courses, startIndex });
  }, [listId, listName, startIndex, itemIds, courses]);

  return null;
}
