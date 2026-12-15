"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { FB_PIXEL_IDS } from "@/lib/fpixel";

function MetaPixelTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    import("@/lib/fpixel")
      .then((fpixel) => {
        fpixel.initPixel();
        fpixel.pageview();
      })
      .catch((err) => console.error("Failed to load fpixel utility", err));
  }, [pathname, searchParams]);

  return (
    <noscript>
      {FB_PIXEL_IDS.map((id) => (
        // eslint-disable-next-line @next/next/no-img-element -- noscript tracking pixel must use the original URL.
        <img
          key={id}
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${id}&ev=PageView&noscript=1`}
          alt=""
        />
      ))}
    </noscript>
  );
}

export default function MetaPixel() {
  if (FB_PIXEL_IDS.length === 0) return null;
  return <MetaPixelTracker />;
}
