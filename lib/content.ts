import { categories, projects, type Category, type CategoryId, type Project } from "@/content/projects";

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

export type Filter = CategoryId | "all";

/** The filter on /projects, from ?type=. Anything unknown, or a hidden category, shows everything. */
export function parseFilter(type: string | null | undefined, all: readonly Project[] = projects): Filter {
  const found = visibleCategories(all).find((c) => c.id === type);
  return found ? found.id : "all";
}

/** The address of /projects with a filter chosen. */
export const filterHref = (filter: Filter) => (filter === "all" ? "/projects" : `/projects?type=${filter}`);

/** Published projects in one category, in content order. */
export function projectsIn(category: CategoryId, all: readonly Project[] = projects): Project[] {
  return publishedProjects(all).filter((p) => p.category === category);
}

export type CardLink = { kind: "page"; href: string } | { kind: "external"; href: string } | { kind: "none" };

/** Where a project card goes: its own page, an outside link, or nowhere. */
export function cardLink(p: Project): CardLink {
  if (p.page) return { kind: "page", href: projectHref(p.slug) };
  if (p.link?.trim()) return { kind: "external", href: p.link.trim() };
  return { kind: "none" };
}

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
  "world-model": ["realStrip", "imaginedStrip", "homeRealAlt", "homeImaginedAlt", "real", "homeImagined", "pauseFilms", "playFilms"],
  "two-robots": ["pusherClip", "pusherStill", "homePusherAlt", "armClip", "armStill", "homeArmAlt", "pauseClips", "playClips"],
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

/** One of a project's demo words, or "" when it isn't there. */
export const demoWord = (p: Project, key: string) => {
  const v = p.demo?.[key];
  return typeof v === "string" ? v : "";
};

/** One of a project's demo lists, or [] when it isn't there. */
export const demoWords = (p: Project, key: string): readonly string[] => {
  const v = p.demo?.[key];
  return Array.isArray(v) ? v : [];
};

type Role = { title?: string; text?: string };

/** True when a piece of text is ready to show: not blank, no TODO, nothing in square brackets. */
export const isFilledIn = (s: string | undefined) => !!s && s.trim() !== "" && !/\bTODO\b/i.test(s) && !/[[\]]/.test(s);

/** The extra role on /experience, or nothing when it hasn't been given. */
export function shownOtherRole(e: { otherRole?: Role }): { title: string; text: string } | undefined {
  const r = e.otherRole;
  return r && isFilledIn(r.title) && isFilledIn(r.text) ? { title: r.title!, text: r.text! } : undefined;
}
