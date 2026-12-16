import type { Tone } from "@/lib/theme";
import { pages } from "./pages";

export const mainNav = [pages.projects, pages.experience, pages.resume, pages.now].map(
  ({ href, name }) => ({ href, label: name }),
);

export const emailButtonLabel = "Email me";
export const skipLinkLabel = "Skip to content";
export const githubLabel = "GitHub";
export const linkedinLabel = "LinkedIn";

/**
 * Pages whose header sits on a colour other than ground. Project pages are
 * added here as they're built (quorum green, two-robots ink, ping-pong blue,
 * world-model and grokking paper).
 */
export const headerTones: Record<string, Tone> = {};
