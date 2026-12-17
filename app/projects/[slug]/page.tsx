import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { NextProjectBand } from "@/components/project-page/NextProjectBand";
import { ProjectSection } from "@/components/project-page/ProjectSection";
import { ProjectTop } from "@/components/project-page/ProjectTop";
import { QuorumSteps } from "@/components/projects/QuorumSteps";
import { WorldModelFrames } from "@/components/projects/WorldModelFrames";
import type { Project } from "@/content/projects";
import { demoWord, demoWords, projectsWithPages } from "@/lib/content";
import { nextProject, quorumStepsReady, worldModelFramesReady } from "@/lib/project-page";

/** Projects whose sections are written up on their page. Phase 10 adds the rest. */
const fullPages = new Set(["quorum", "world-model"]);

/** Projects whose piece sits closer to the sections below, as in their design. */
const filmPieces = new Set(["world-model"]);

/** Projects whose title wraps narrower than the rest, as in their design. */
const narrowTitles = new Set(["quorum"]);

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
  "world-model": (p) =>
    worldModelFramesReady(p) ? (
      <WorldModelFrames
        label={demoWord(p, "label")}
        films={[
          { src: demoWord(p, "realStrip"), alt: demoWord(p, "realAlt"), caption: demoWord(p, "real") },
          { src: demoWord(p, "imaginedStrip"), alt: demoWord(p, "imaginedAlt"), caption: demoWord(p, "imagined") },
        ]}
        play={demoWord(p, "play")}
        pause={demoWord(p, "pause")}
        startingFrame={demoWord(p, "startingFrame")}
        stepAhead={demoWord(p, "stepAhead")}
        stepsAhead={demoWord(p, "stepsAhead")}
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
      <ProjectTop
        project={project}
        piece={pieces[project.slug]?.(project)}
        pieceBottom={filmPieces.has(project.slug) ? "films" : "default"}
        titleWidth={narrowTitles.has(project.slug) ? "narrow" : "default"}
      />
      {fullPages.has(project.slug)
        ? project.sections.map((s) => <ProjectSection key={s.heading} project={project} section={s} />)
        : null}
      {next ? <NextProjectBand next={next} /> : null}
    </>
  );
}
