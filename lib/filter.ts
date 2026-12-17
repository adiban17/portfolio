import type { CategoryId } from "@/content/projects";

export type Filter = CategoryId | "all";

/** The address of /projects with a filter chosen. */
export const filterHref = (filter: Filter) => (filter === "all" ? "/projects" : `/projects?type=${filter}`);

/**
 * The filter on /projects, from ?type=. `shown` is the categories on the page.
 * Anything unknown, or a category that isn't shown, shows everything.
 */
export function chosenFilter(type: string | null | undefined, shown: readonly CategoryId[]): Filter {
  return shown.find((id) => id === type) ?? "all";
}
