import type { Category, Project } from "@/content/projects";
import { BlockShape } from "./BlockShape";
import { ProjectCard } from "./ProjectCard";

type Props = { category: Category; projects: readonly Project[] };

/** One category on /projects: its shape, name and line on the left, its cards on the right. */
export function CategorySection({ category, projects }: Props) {
  const headingId = `category-${category.id}`;
  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-wrap gap-x-category-gap gap-y-7 px-page pt-category-top"
    >
      <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-5.5">
        <BlockShape category={category.id} unit={34} className="text-slate" />
        <h2 id={headingId} className="m-0 text-category">
          {category.name}
        </h2>
        <p className="m-0 max-w-category-text text-muted">{category.description}</p>
      </div>
      <div className="flex min-w-0 flex-[999_1_min(100%,720px)] flex-wrap gap-card-gap">
        {projects.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </section>
  );
}
