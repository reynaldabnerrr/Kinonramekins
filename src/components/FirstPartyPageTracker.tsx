"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackFirstPartyEvent } from "@/lib/analytics/client";

export default function FirstPartyPageTracker() {
  const pathname = usePathname();
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    if (lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;

    trackFirstPartyEvent({ eventName: "page_view" });
  }, [pathname]);

  return null;
}
