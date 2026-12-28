
import type { MetadataRoute } from "next";
import { absoluteUrl, isIndexingEnabled } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  if (!isIndexingEnabled()) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/studio", "/preview"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
