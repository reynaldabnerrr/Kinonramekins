"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackFirstPartyEvent } from "@/lib/analytics/client";
import { pushDataLayerEvent } from "@/lib/gtm";

export default function FirstPartyPageTracker() {
  const pathname = usePathname();
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    if (lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;

    trackFirstPartyEvent({ eventName: "page_view" });
    pushDataLayerEvent("page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname]);

  return null;
}
