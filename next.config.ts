import type { NextConfig } from "next";
import { profile } from "./content/profile";

/** Before launch, tell search engines to skip everything, including files a meta tag can't cover (the PDF, images, the site map). */
export function robotsHeaders(siteLive: boolean) {
  return siteLive ? [] : [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return robotsHeaders(profile.siteLive);
  },
};

export default nextConfig;
