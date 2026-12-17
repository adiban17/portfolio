import type { ReactNode } from "react";
import { TextLink } from "@/components/TextLink";
import { pages } from "@/content/pages";
import { projectLabels, type Project } from "@/content/projects";
import { visibleFacts } from "@/lib/project-page";
import { projectTones } from "./tones";

type Props = {
  project: Project;
  /** The project's interactive piece, when it has one. */
  piece?: ReactNode;
  /** Space under the piece: the world model's films sit closer to the sections below. */
  pieceBottom?: "default" | "films";
  /** How wide the title may run before it wraps. */
  titleWidth?: "default" | "narrow";
};

/**
 * The coloured top of a project page: back link, title, lead, facts, then the piece.
 * The site header above it takes the same colour (content/navigation.ts headerTones),
 * so the two read as one block.
 */
export function ProjectTop({ project, piece, pieceBottom = "default", titleWidth = "default" }: Props) {
  const tone = projectTones[project.colour ?? "paper"];
  const facts = visibleFacts(project);
  const lead = project.page?.lead.trim();
  return (
    <div className={tone.surface}>
      <section className="px-page pt-top-y pb-top-bottom">
        <TextLink
          href={pages.projects.href}
          tone={tone.link}
          className="mb-3.5 inline-flex min-h-11 items-center gap-2.5 text-body"
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M18 10H3M9 4L3 10L9 16" />
          </svg>
          {projectLabels.back}
        </TextLink>
        {/* Focus moves here when the page is opened from a card (components/card-open). */}
        <h1 data-page-title="" tabIndex={-1} className={`m-0 ${titleWidth === "narrow" ? "max-w-project-title-narrow" : "max-w-project-title"} text-project-title focus:outline-none`}>
          {project.title}
        </h1>
        {lead || facts.length > 0 ? (
          <div className="mt-facts-top flex flex-wrap items-end gap-x-lead-gap gap-y-8">
            {lead ? (
              <p className="m-0 max-w-project-lead min-w-0 flex-[2_1_480px] font-serif text-project-lead">{lead}</p>
            ) : null}
            {facts.length > 0 ? (
              <dl className="m-0 grid flex-[1_1_320px] grid-cols-2 gap-x-7 gap-y-4.5">
                {facts.map((f) => (
                  <div key={f.label} className="min-w-0">
                    <dt className={`text-small ${tone.secondary}`}>{f.label}</dt>
                    <dd className="m-0 mt-0.5 text-fact">
                      {f.href ? (
                        <TextLink href={f.href} tone={tone.link} className="tap-area">
                          {f.value}
                        </TextLink>
                      ) : (
                        f.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        ) : null}
      </section>
      {piece ? <div className={`px-page ${pieceBottom === "films" ? "pb-piece-bottom-films" : "pb-piece-bottom"}`}>{piece}</div> : null}
    </div>
  );
}
