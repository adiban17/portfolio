import type { MetadataRoute } from "next";
import { pages } from "@/content/pages";
import { projectHref, projectsWithPages } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

/** Every public page, by its preferred address. No dates: none are recorded. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    pages.home.href,
    pages.projects.href,
    pages.experience.href,
    pages.resume.href,
    pages.now.href,
    ...projectsWithPages().map((p) => projectHref(p.slug)),
  ];
  return paths.map((path) => ({ url: absoluteUrl(path) }));
}
