"use client";

import { useEffect, useRef } from "react";
import { flushPendingEvents } from "@/lib/gtag";

export default function GtagPendingFlusher() {
  const flushedRef = useRef(false);

  useEffect(() => {
    if (flushedRef.current) return;
    flushedRef.current = true;
    flushPendingEvents();
  }, []);

  return null;
}
