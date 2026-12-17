import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { absoluteUrl } from "@/lib/seo";

/**
 * Crawling stays open even before launch, so search engines can see each page's
 * noindex and link preview bots can still fetch pages. The site map is only
 * offered once the site is live.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(profile.siteLive ? { sitemap: absoluteUrl("/sitemap.xml") } : {}),
  };
}
