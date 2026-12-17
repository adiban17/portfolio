import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { projectHref } from "@/lib/content";
import { mosaicCard, type MosaicCardId } from "@/lib/mosaic";
import type { Tone } from "@/lib/theme";

const tones: Record<Tone, string> = {
  ground: "bg-ground text-ink",
  paper: "bg-paper text-ink",
  green: "bg-green text-ink",
  ink: "on-dark bg-ink text-paper",
  blue: "on-dark bg-blue text-paper",
};

type Props = {
  id: MosaicCardId;
  tone: Tone;
  children: ReactNode;
};

/**
 * One T-shaped card. In the wide layout it is placed and cut out by lib/mosaic.ts;
 * under 900px it is a plain two-column rectangle. The title link (CardTitle) is
 * stretched over the whole card, so the card is one big link.
 */
export function MosaicCard({ id, tone, children }: Props) {
  const card = mosaicCard(id);
  const vars = {
    "--clip": card.clip,
    "--left": `${card.box.left}%`,
    "--top": `${card.box.top}%`,
    "--width": `${card.box.width}%`,
    "--height": `${card.box.height}%`,
    "--rows": `repeat(${card.grid.rows}, minmax(0, 1fr))`,
    "--cols": `repeat(${card.grid.columns}, minmax(0, 1fr))`,
  } as CSSProperties;
  return (
    <article
      data-card={id}
      className={`group relative grid grid-cols-2 overflow-hidden wide:absolute wide:top-[var(--top)] wide:left-[var(--left)] wide:h-[var(--height)] wide:w-[var(--width)] wide:[clip-path:var(--clip)] wide:[grid-template-columns:var(--cols)] wide:[grid-template-rows:var(--rows)] ${tones[tone]}`}
      style={vars}
    >
      {children}
    </article>
  );
}

type TitleProps = {
  slug: string;
  /** Which card title size: the three on the home page, or the one on /projects. */
  size: "text-card" | "text-card-md" | "text-card-lg" | "text-projects-card";
  children: ReactNode;
};

/** The card's title. Its link covers the whole card, under anything marked to sit above it. */
export function CardTitle({ slug, size, children }: TitleProps) {
  return (
    <h3 className={`m-0 ${size}`}>
      <Link
        href={projectHref(slug)}
        className="text-current no-underline after:absolute after:inset-0 after:z-1 after:content-[''] hover:text-current hover:underline hover:decoration-2"
      >
        {children}
      </Link>
    </h3>
  );
}
