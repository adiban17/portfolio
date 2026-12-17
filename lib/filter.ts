import type { CategoryId } from "@/content/projects";

export type Filter = CategoryId | "all";

/** The address of /projects with a filter chosen. */
export const filterHref = (filter: Filter) => (filter === "all" ? "/projects" : `/projects?type=${filter}`);
