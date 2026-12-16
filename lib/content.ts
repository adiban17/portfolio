import { categories, projects, type Category, type Project } from "@/content/projects";

/** A project is published once it has a name and a description. Any other missing part is just hidden. */
export function publishedProjects(all: readonly Project[] = projects): Project[] {
  return all.filter((p) => p.title.trim() !== "" && p.summary.trim() !== "");
}

/** Categories, and so their filters, only show once something in them is published. */
export function visibleCategories(
  all: readonly Project[] = projects,
  from: readonly Category[] = categories,
): Category[] {
  const published = publishedProjects(all);
  return from.filter((c) => published.some((p) => p.category === c.id));
}

/** The address of a project's own page. */
export const projectHref = (slug: string) => `/projects/${slug}`;

/** Published projects that have their own page. */
export function projectsWithPages(all: readonly Project[] = projects): Project[] {
  return publishedProjects(all).filter((p) => p.page);
}

/**
 * What each home page card reads from its project's `demo`, on top of its title
 * and home summary. The mosaic can't hide a card without leaving a hole, so a
 * test checks these are all filled in instead.
 */
export const homeCardFields: Readonly<Record<string, readonly string[]>> = {
  quorum: ["homeDocuments", "homePacketAlt", "scoreAlt", "homeScore"],
  "world-model": ["realStrip", "imaginedStrip", "homeRealAlt", "homeImaginedAlt", "real", "homeImagined"],
  "two-robots": ["pusherClip", "pusherStill", "homePusherAlt", "armClip", "armStill", "homeArmAlt"],
  "ping-pong": ["play", "stop", "again", "you", "agent", "won", "lost", "to", "tableAlt"],
};

/** The parts a home card needs that its project is missing, as "slug.field". */
export function missingCardParts(all: readonly Project[] = projects): string[] {
  const missing: string[] = [];
  for (const [slug, fields] of Object.entries(homeCardFields)) {
    const p = publishedProjects(all).find((x) => x.slug === slug);
    if (!p) {
      missing.push(slug);
      continue;
    }
    if (slug !== "ping-pong" && !p.home?.summary?.trim()) missing.push(`${slug}.home.summary`);
    for (const f of fields) {
      const v = p.demo?.[f];
      if (v === undefined || (typeof v === "string" ? v.trim() === "" : v.length === 0)) missing.push(`${slug}.demo.${f}`);
    }
  }
  const quorum = all.find((p) => p.slug === "quorum");
  if (quorum && !quorum.home?.score) missing.push("quorum.home.score");
  return missing;
}
