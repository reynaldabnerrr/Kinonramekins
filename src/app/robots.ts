import type { MetadataRoute } from "next";
import { absoluteUrl, isIndexingEnabled } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const indexable = isIndexingEnabled();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/studio"],
      },
    ],
    ...(indexable ? { sitemap: absoluteUrl("/sitemap.xml") } : {}),
  };
}
