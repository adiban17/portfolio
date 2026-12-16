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
