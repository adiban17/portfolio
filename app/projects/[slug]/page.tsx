import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { NextProjectBand } from "@/components/project-page/NextProjectBand";
import { ProjectSection } from "@/components/project-page/ProjectSection";
import { ProjectTop } from "@/components/project-page/ProjectTop";
import { ModGrid, PongPlay, QuorumSteps, RobotClips, WorldModelFrames } from "@/components/projects/ProjectPieces";
import type { PongWords } from "@/components/projects/usePong";
import { notFoundPage } from "@/content/pages";
import type { Project } from "@/content/projects";
import { demoWord, demoWords, projectHref, projectsWithPages } from "@/lib/content";
import {
  PONG_WORDS,
  modGridReady,
  nextProject,
  pongReady,
  quorumStepsReady,
  robotClipsReady,
  worldModelFramesReady,
} from "@/lib/project-page";
import { pageMetadata } from "@/lib/seo";

/** Projects whose sections are written up on their page. */
const fullPages = new Set(["quorum", "world-model", "two-robots", "ping-pong", "grokking"]);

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
        sliderLabel={demoWord(p, "sliderLabel")}
      />
    ) : null,
  "two-robots": (p) =>
    robotClipsReady(p) ? (
      <RobotClips
        label={demoWord(p, "label")}
        clips={[
          {
            name: demoWord(p, "arm"),
            note: demoWord(p, "armNote"),
            clip: demoWord(p, "armClip"),
            still: demoWord(p, "armStill"),
            alt: demoWord(p, "armAlt"),
          },
          {
            name: demoWord(p, "pusher"),
            note: demoWord(p, "pusherNote"),
            clip: demoWord(p, "pusherClip"),
            still: demoWord(p, "pusherStill"),
            alt: demoWord(p, "pusherAlt"),
          },
        ]}
        caption={demoWord(p, "caption")}
        play={demoWord(p, "play")}
        pause={demoWord(p, "pause")}
      />
    ) : null,
  "ping-pong": (p) =>
    pongReady(p) ? (
      <PongPlay
        label={demoWord(p, "label")}
        words={Object.fromEntries(PONG_WORDS.map((k) => [k, demoWord(p, k)])) as PongWords}
        hint={demoWord(p, "hint")}
      />
    ) : null,
  grokking: (p) =>
    modGridReady(p) ? (
      <ModGrid
        label={demoWord(p, "label")}
        alt={demoWord(p, "gridAlt")}
        slider={demoWord(p, "slider")}
        sliderLabel={demoWord(p, "sliderLabel")}
      />
    ) : null,
};

export function generateStaticParams() {
  return projectsWithPages().map((p) => ({ slug: p.slug }));
}

const find = (slug: string) => projectsWithPages().find((p) => p.slug === slug);

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = find((await params).slug);
  return project
    ? pageMetadata({ path: projectHref(project.slug), title: project.title, description: project.summary, ownPreview: true })
    : { title: notFoundPage.title, description: notFoundPage.text };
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
