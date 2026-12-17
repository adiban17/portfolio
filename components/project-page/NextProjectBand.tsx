import Link from "next/link";
import { ExpandIcon } from "@/components/ExpandIcon";
import { projectLabels, type Project } from "@/content/projects";
import { projectHref } from "@/lib/content";
import { projectTones } from "./tones";

/** The full-colour band at the end of a project page, in the next project's colour. All one link. */
export function NextProjectBand({ next }: { next: Project }) {
  const tone = projectTones[next.colour ?? "paper"];
  return (
    <Link
      href={projectHref(next.slug)}
      className={`group relative mt-band-top block px-page py-band no-underline ${tone.surface}`}
    >
      <span className="block text-body">{projectLabels.next}</span>
      <span className="mt-2.5 block pr-17.5 font-serif text-next-title">{next.title}</span>
      <ExpandIcon tone={tone.icon} className="absolute right-card-icon bottom-card-icon" />
    </Link>
  );
}
