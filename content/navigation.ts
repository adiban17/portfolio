import type { Tone } from "@/lib/theme";
import { projectHref, projectsWithPages } from "@/lib/content";
import { pages } from "./pages";

export const mainNav = [pages.projects, pages.experience, pages.resume, pages.now].map(
  ({ href, name }) => ({ href, label: name }),
);

export const emailButtonLabel = "Email me";
export const skipLinkLabel = "Skip to content";
export const githubLabel = "GitHub";
export const linkedinLabel = "LinkedIn";

/**
 * Pages whose header sits on a colour other than ground: every project page,
 * on its project's colour.
 */
export const headerTones: Record<string, Tone> = Object.fromEntries(
  projectsWithPages().flatMap((p) => (p.colour ? [[projectHref(p.slug), p.colour]] : [])),
);
