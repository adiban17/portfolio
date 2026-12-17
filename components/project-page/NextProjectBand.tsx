import { OpenLink } from "@/components/card-open/OpenLink";
import { ExpandIcon } from "@/components/ExpandIcon";
import { projectLabels, type Project } from "@/content/projects";
import { projectHref } from "@/lib/content";
import { bandTone } from "@/lib/next-band";
import { themeColour } from "@/lib/theme";
import { bandTones } from "./tones";

/**
 * The full-colour band at the end of a project page, in the next project's colour,
 * or slate when that colour is the footer's (lib/next-band.ts). All one link, which
 * opens like a card. The growing layer starts in the band's colour and turns into
 * the project's own (data-end-colour), so the page it opens arrives without a flash.
 * It runs edge to edge, so its focus ring sits just inside it, on the band's own colour.
 */
export function NextProjectBand({ next }: { next: Project }) {
  const colour = next.colour ?? "paper";
  const tone = bandTones[bandTone(colour)];
  return (
    <OpenLink
      href={projectHref(next.slug)}
      data-opens=""
      data-end-colour={themeColour(colour)}
      className={`group relative mt-band-top block px-page py-band no-underline focus-visible:outline-offset-[-6px] ${tone.surface}`}
    >
      <span className="block text-body">{projectLabels.next}</span>
      <span className="mt-2.5 block pr-17.5 font-serif text-next-title">{next.title}</span>
      <ExpandIcon tone={tone.icon} className="absolute right-card-icon bottom-card-icon" />
    </OpenLink>
  );
}
