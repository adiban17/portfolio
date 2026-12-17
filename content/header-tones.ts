import type { Tone } from "@/lib/theme";
import { projectHref, projectsWithPages } from "@/lib/content";
import { mainNav } from "./navigation";

/**
 * Pages whose header sits on a colour other than ground: every project page,
 * on its project's colour.
 */
export const headerTones: Record<string, Tone> = Object.fromEntries(
  projectsWithPages().flatMap((p) => (p.colour ? [[projectHref(p.slug), p.colour]] : [])),
);

/** Addresses that have a page. Anything else is the 404 page, where no nav item is current. */
export const knownPaths: readonly string[] = ["/", ...mainNav.map((n) => n.href), ...Object.keys(headerTones)];
