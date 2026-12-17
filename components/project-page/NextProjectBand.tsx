import { OpenLink } from "@/components/card-open/OpenLink";
import { ExpandIcon } from "@/components/ExpandIcon";
import { projectLabels, type Project } from "@/content/projects";
import { projectHref } from "@/lib/content";
import { projectTones } from "./tones";

/**
 * The full-colour band at the end of a project page, in the next project's colour. All one link, which opens like a card.
 * It runs edge to edge, so its focus ring sits just inside it, on the band's own colour (white on ink and blue).
 */
export function NextProjectBand({ next }: { next: Project }) {
  const tone = projectTones[next.colour ?? "paper"];
  return (
    <OpenLink
      href={projectHref(next.slug)}
      data-opens=""
      className={`group relative mt-band-top block px-page py-band no-underline focus-visible:outline-offset-[-6px] ${tone.surface}`}
    >
      <span className="block text-body">{projectLabels.next}</span>
      <span className="mt-2.5 block pr-17.5 font-serif text-next-title">{next.title}</span>
      <ExpandIcon tone={tone.icon} className="absolute right-card-icon bottom-card-icon" />
    </OpenLink>
  );
}
