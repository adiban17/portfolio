import { profile } from "./profile";

/**
 * Each page's short name (nav, browser tab) and its title (from design/SPEC.md).
 * Descriptions live in page-descriptions.ts, so the header's browser code doesn't carry them.
 */
export const pages = {
  home: {
    href: "/",
    name: profile.name,
    title: profile.headline,
  },
  projects: {
    href: "/projects",
    name: "Projects",
    title: "Everything I’ve built, sorted by why I built it",
  },
  experience: {
    href: "/experience",
    name: "Experience",
    title: "One block for every month I’ve worked",
  },
  resume: {
    href: "/resume",
    name: "Résumé",
    title: "The one page version",
  },
  now: {
    href: "/now",
    name: "Now",
    title: "Still moving",
  },
} as const;

export type PageKey = keyof typeof pages;

/** The 404 page. */
export const notFoundPage = {
  title: "I can’t place this one",
  text: "The page may have moved, or the link has a typo.",
  homeButton: "Go home",
  projectsButton: "See the projects",
  drawingAlt: "My name in large block letters above a drawing pad with a scribble on it. None of the letters is lit: the network can’t place the scribble.",
} as const;
