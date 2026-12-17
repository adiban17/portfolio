import type { Metadata } from "next";
import { previews } from "@/content/previews";
import { profile } from "@/content/profile";
import { OG_SIZE } from "./og";

/** The main link preview (app/opengraph-image.tsx), for pages without their own. */
export const mainPreview = { url: "/opengraph-image", ...OG_SIZE, alt: previews.homeAlt };

/** A path on this site as a full address, e.g. "/now" → "https://…/now". The home page has no trailing slash. */
export function absoluteUrl(path: string): string {
  return path === "/" ? profile.siteUrl : `${profile.siteUrl}${path}`;
}

type PageMeta = {
  path: string;
  title: string;
  description: string;
  /** Use the title as it is, without "· Aditya Banerjee" after it. */
  absoluteTitle?: boolean;
  /**
   * True when the page has an opengraph-image file of its own. Otherwise the main
   * preview is named here, because a page's own openGraph replaces the layout's.
   */
  ownPreview?: boolean;
};

/**
 * Everything a page tells browsers, search engines and link previews about itself.
 */
export function pageMetadata({ path, title, description, absoluteTitle = false, ownPreview = false }: PageMeta): Metadata {
  const url = absoluteUrl(path);
  const shared = absoluteTitle || path === "/" ? title : `${title} · ${profile.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: profile.name,
      locale: "en",
      url,
      title: shared,
      description,
      ...(ownPreview ? {} : { images: [mainPreview] }),
    },
    twitter: { card: "summary_large_image", title: shared, description, ...(ownPreview ? {} : { images: [mainPreview] }) },
  };
}

/** Who the site is about, for search engines (schema.org JSON-LD). Only facts already on the site. */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${profile.siteUrl}/#person`,
        name: profile.name,
        url: profile.siteUrl,
        description: profile.headline,
        email: `mailto:${profile.email}`,
        sameAs: [profile.github, profile.linkedin].filter(Boolean),
        affiliation: { "@type": "CollegeOrUniversity", name: profile.education.college },
      },
      {
        "@type": "WebSite",
        "@id": `${profile.siteUrl}/#website`,
        url: profile.siteUrl,
        name: profile.name,
        author: { "@id": `${profile.siteUrl}/#person` },
      },
    ],
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so it can't close the tag. */
export const jsonLdText = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
