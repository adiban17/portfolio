import type { ReactNode } from "react";
import { HiddenNodes, NameLetters, NetworkLines, PadDrawing } from "@/components/home/HeroDrawing";
import { home } from "@/content/home";
import { IDLE, NARROW, WIDE, cellsUnder, type Geometry } from "@/lib/hero-drawing";
import type { Stroke } from "@/lib/letter-net";

type Props = {
  /** What's drawn on the pad. Nothing is read from it: every letter and node stays unlit. */
  strokes: Stroke[];
  /** Read out to screen readers in place of the drawing. */
  label: string;
  /** The words beside the drawing, placed as on the home hero. */
  children: ReactNode;
};

/** The home hero's drawing, standing still: ADITYA in ink, the network quiet, a drawing on the pad. */
export function StillHero({ strokes, label, children }: Props) {
  const cells = cellsUnder(strokes);
  const layout = (g: Geometry, className: string) => (
    <div className={className}>
      <svg viewBox={`0 0 ${g.width} ${g.height}`} className="block h-auto w-full select-none" aria-hidden="true" focusable="false">
        <NetworkLines g={g} reading={null} readOut={IDLE} />
        <NameLetters g={g} id={`still-${g.name}`} reading={null} readOut={IDLE} />
        <HiddenNodes g={g} reading={null} />
        <PadDrawing g={g} strokes={strokes} cells={cells} reading={null} words={{ guess: "?", sure: home.hero.notSure }} />
      </svg>
    </div>
  );
  return (
    <div className="relative btn:max-wide:flex btn:max-wide:flex-row-reverse btn:max-wide:items-center">
      <div role="img" aria-label={label} className="btn:max-wide:w-hero-drawing-mid btn:max-wide:shrink-0">
        {layout(NARROW, "wide:hidden")}
        {layout(WIDE, "hidden wide:block")}
      </div>
      {children}
    </div>
  );
}
