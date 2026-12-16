/** Each page's short name (nav, browser tab) and its title, from design/SPEC.md. */
export const pages = {
  projects: { href: "/projects", name: "Projects", title: "Everything I've built, sorted by why I built it" },
  experience: { href: "/experience", name: "Experience", title: "One block for every month I've worked" },
  resume: { href: "/resume", name: "Résumé", title: "The one page version" },
  now: { href: "/now", name: "Now", title: "Still moving" },
} as const;

export type PageKey = keyof typeof pages;
