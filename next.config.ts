import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: { root: __dirname },
  images: {
    qualities: [75, 90],
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" },
    ],
  },
};
export default nextConfig;

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
