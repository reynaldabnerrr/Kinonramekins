import type { NextConfig } from "next";

const indexableFlag = (
  process.env.SITE_INDEXABLE ??
  process.env.NEXT_PUBLIC_SITE_INDEXABLE ??
  ""
)
  .trim()
  .toLowerCase();
const isIndexable =
  indexableFlag === "true" ||
  (indexableFlag !== "false" && process.env.NODE_ENV === "production");

const studioOrigin = (() => {
  const raw = process.env.NEXT_PUBLIC_SANITY_STUDIO_URL?.trim();
  if (!raw) return "https://kinonramekins.sanity.studio";
  try {
    return new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).origin;
  } catch {
    return "https://kinonramekins.sanity.studio";
  }
})();

const baseSecurityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  htmlLimitedBots: /.*/,

  turbopack: {
    root: __dirname,
  },

  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
    ],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          ...baseSecurityHeaders,
          ...(!isIndexable
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: ".*\\.workers\\.dev",
          },
        ],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/studio",
        headers: [
          ...baseSecurityHeaders,
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          {
            key: "Cache-Control",
            value: "private, no-store, no-cache, must-revalidate",
          },
        ],
      },
      {
        source: "/studio/:path*",
        headers: [
          ...baseSecurityHeaders,
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          {
            key: "Cache-Control",
            value: "private, no-store, no-cache, must-revalidate",
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          ...baseSecurityHeaders,
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          {
            key: "Cache-Control",
            value: "private, no-store, no-cache, must-revalidate",
          },
        ],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/studio",
        destination: `${studioOrigin}/`,
        permanent: false,
      },
      {
        source: "/studio/:path*",
        destination: `${studioOrigin}/:path*`,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;

import("@opennextjs/cloudflare").then((m) =>
  m.initOpenNextCloudflareForDev()
);