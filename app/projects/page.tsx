import type { Metadata } from "next";
import { Suspense } from "react";
import { CategorySection } from "@/components/projects/CategorySection";
import { FilterView, LiveFilter, type FilterSection } from "@/components/projects/ProjectFilter";
import { descriptions } from "@/content/page-descriptions";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";
import { connection } from "next/server";
import { projectsIn, visibleCategories } from "@/lib/content";

export const metadata: Metadata = pageMetadata({
  path: pages.projects.href,
  title: pages.projects.name,
  description: descriptions.projects,
});

/**
 * Renders the filter for each request, so the server already knows ?type= and a
 * shared link arrives filtered, instead of showing everything until scripts load.
 */
async function Filtered({ sections }: { sections: FilterSection[] }) {
  await connection();
  return <LiveFilter sections={sections} />;
}

export default function Page() {
  const sections: FilterSection[] = visibleCategories().map((category) => {
    const list = projectsIn(category.id);
    return {
      id: category.id,
      name: category.name,
      count: list.length,
      node: <CategorySection category={category} projects={list} />,
    };
  });

  return (
    <>
      <h1 className="m-0 px-page pt-projects-top text-projects-title">{pages.projects.title}</h1>
      {/* The fallback is the page with everything showing: what's sent before the
          address is known, and all that people without JavaScript ever see. */}
      <Suspense fallback={<FilterView active="all" sections={sections} />}>
        <Filtered sections={sections} />
      </Suspense>
      <div className="h-home-rest" />
    </>
  );
}
