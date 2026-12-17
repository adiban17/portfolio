import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { NextProjectBand } from "@/components/project-page/NextProjectBand";
import { ProjectSection } from "@/components/project-page/ProjectSection";
import { ProjectTop } from "@/components/project-page/ProjectTop";
import { QuorumSteps } from "@/components/projects/QuorumSteps";
import type { Project } from "@/content/projects";
import { demoWord, demoWords, projectsWithPages } from "@/lib/content";
import { nextProject, quorumStepsReady } from "@/lib/project-page";

/** Projects whose sections are written up on their page. Phase 10 adds the other four. */
const fullPages = new Set(["quorum"]);

/** Each project's interactive piece, shown at the bottom of its coloured top when its words are all there. */
const pieces: Record<string, (p: Project) => ReactNode> = {
  quorum: (p) =>
    quorumStepsReady(p) ? (
      <QuorumSteps
        label={demoWord(p, "label")}
        steps={demoWords(p, "steps")}
        captions={demoWords(p, "captions")}
        documents={demoWords(p, "documents")}
        figures={demoWords(p, "figures")}
        packetAlt={demoWord(p, "packetAlt")}
      />
    ) : null,
};

export function generateStaticParams() {
  return projectsWithPages().map((p) => ({ slug: p.slug }));
}

const find = (slug: string) => projectsWithPages().find((p) => p.slug === slug);

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = find((await params).slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function Page({ params }: PageProps<"/projects/[slug]">) {
  // Any slug without a published page, including made-up ones, gets the 404 page.
  const project = find((await params).slug);
  if (!project) notFound();
  const next = nextProject(project);
  return (
    <>
      <ProjectTop project={project} piece={pieces[project.slug]?.(project)} />
      {fullPages.has(project.slug)
        ? project.sections.map((s) => <ProjectSection key={s.heading} project={project} section={s} />)
        : null}
      {next ? <NextProjectBand next={next} /> : null}
    </>
  );
}
