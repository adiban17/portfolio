import { ExpandIcon } from "@/components/ExpandIcon";
import { CardTitle } from "@/components/home/MosaicCard";
import { pongPractice, type Project } from "@/content/projects";
import { cardLink } from "@/lib/content";
import type { Tone } from "@/lib/theme";
import { CardPicture } from "./CardPictures";

const tones: Record<Tone, { card: string; secondary: string; icon: "ink" | "paper" }> = {
  ground: { card: "bg-ground text-ink", secondary: "text-muted", icon: "ink" },
  paper: { card: "bg-paper text-ink", secondary: "text-muted", icon: "ink" },
  green: { card: "bg-green text-ink", secondary: "text-on-green", icon: "ink" },
  ink: { card: "on-dark bg-ink text-paper", secondary: "text-on-ink", icon: "paper" },
  blue: { card: "on-dark bg-blue text-paper", secondary: "text-on-blue", icon: "paper" },
};

/** Cards that take the full row even when others share their category, as in the design. */
const fullWidth = new Set(["world-model", "quorum"]);

const stretched = "text-current no-underline after:absolute after:inset-0 after:z-1 after:content-[''] hover:text-current hover:underline hover:decoration-2";

function Title({ project }: { project: Project }) {
  const link = cardLink(project);
  if (link.kind === "page") {
    return (
      <CardTitle slug={project.slug} size="text-projects-card">
        {project.title}
      </CardTitle>
    );
  }
  return (
    <h3 className="m-0 text-projects-card">
      {link.kind === "external" ? (
        <a href={link.href} className={stretched}>
          {project.title}
        </a>
      ) : (
        project.title
      )}
    </h3>
  );
}

/**
 * One project on /projects: its picture, then its name, line and tools.
 * A card grows to fill its row, so a category with one card has no hole.
 */
export function ProjectCard({ project }: { project: Project }) {
  const tone = tones[project.colour ?? "paper"];
  const hasPage = cardLink(project).kind === "page";
  const meta = [project.event, project.date].filter(Boolean).join(", ");
  const showMeta = Boolean(project.event && meta);
  const basis = fullWidth.has(project.slug) ? "basis-full" : "flex-[1_1_420px]";
  return (
    <article
      data-opens={hasPage ? "" : undefined}
      className={`group relative flex min-w-0 flex-col ${basis} ${tone.card}`}
    >
      <CardPicture project={project} />
      <div className="flex flex-1 flex-col gap-3 p-project-card">
        <Title project={project} />
        {showMeta ? <p className={`m-0 text-small ${tone.secondary}`}>{meta}</p> : null}
        <p className="m-0 max-w-project-text">{project.summary}</p>
        {project.placing ? <p className="m-0 max-w-project-text">{project.placing}</p> : null}
        {project.slug === "ping-pong" && pongPractice.show ? (
          <p className={`m-0 text-small ${tone.secondary}`}>{pongPractice.note}</p>
        ) : null}
        {project.tools.length > 0 ? (
          <p className={`m-0 mt-auto pt-3 text-small ${hasPage ? "pr-15" : ""} ${tone.secondary}`}>
            {project.tools.join(", ")}
          </p>
        ) : null}
      </div>
      {hasPage ? <ExpandIcon tone={tone.icon} className="absolute right-card-icon bottom-card-icon" /> : null}
    </article>
  );
}
