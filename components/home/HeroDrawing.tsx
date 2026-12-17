// The drawing parts of the home hero: connections, ADITYA, hidden nodes and the pad.
// No state here, so the 404 page can show them still, as a server component,
// and the live hero (HeroNetwork) can wrap them in memo.

import { Fragment } from "react";
import { home } from "@/content/home";
import { LETTER_FILL_RULE } from "@/lib/block-letters";
import {
  NARROW,
  WIDE,
  cellPaths,
  edgePaths,
  fillOffset,
  gridPath,
  guessText,
  inkPath,
  letterFills,
  nodeLevels,
  nodeX,
  type Geometry,
  type ReadOut,
} from "@/lib/hero-drawing";
import type { Reading, Stroke } from "@/lib/letter-net";

/** The pad's grid never changes, so each layout's is drawn once. */
const GRID: Record<Geometry["name"], string> = { wide: gridPath(WIDE), narrow: gridPath(NARROW) };

export function NetworkLines({ g, reading, readOut }: { g: Geometry; reading: Reading | null; readOut: ReadOut }) {
  const e = edgePaths(g, reading, readOut);
  return (
    <g fill="none" aria-hidden="true">
      <path d={e.all} className="stroke-slate" strokeWidth={0.6} opacity={0.3} />
      <path d={e.mid} className="stroke-slate" strokeWidth={1} opacity={0.75} />
      <path d={e.input} className="stroke-blue" strokeWidth={1.5} opacity={0.8} />
      <path d={e.hot} className="stroke-ink" strokeWidth={1.5} opacity={0.75} />
      <path d={e.out} className="stroke-line-green" strokeWidth={2.4} />
    </g>
  );
}

export function NameLetters({ g, id, reading, readOut }: { g: Geometry; id: string; reading: Reading | null; readOut: ReadOut }) {
  const fills = letterFills(reading, readOut);
  return (
    <g role="img" aria-label={home.hero.lettersAlt}>
      {g.letters.map((L, i) => (
        <Fragment key={i}>
          <clipPath id={`${id}-m${i}`}>
            <rect
              x={L.x - 1}
              y={L.y - 1}
              width={L.width + 2}
              height={122}
              className="transition-transform duration-400 ease-[cubic-bezier(.3,.8,.3,1)]"
              style={{ transform: `translateY(${fillOffset(fills[i]).toFixed(1)}px)` }}
            />
          </clipPath>
          <path transform={`translate(${L.x} ${L.y})`} d={L.path} className="fill-ink" fillRule={LETTER_FILL_RULE} />
          <g clipPath={`url(#${id}-m${i})`}>
            <path transform={`translate(${L.x} ${L.y})`} d={L.path} className="fill-green stroke-green" strokeWidth={1} fillRule={LETTER_FILL_RULE} />
          </g>
        </Fragment>
      ))}
    </g>
  );
}

export function HiddenNodes({ g, reading }: { g: Geometry; reading: Reading | null }) {
  const [a, b] = nodeLevels(reading);
  const row = (levels: number[], layer: [number, number, number], fill: string) =>
    levels.map((v, i) => {
      const cx = nodeX(g, i, levels.length, layer);
      return (
        <Fragment key={i}>
          <circle cx={cx} cy={layer[0]} r={layer[2]} className="fill-ground stroke-slate" strokeWidth={1.2} />
          <circle cx={cx} cy={layer[0]} r={layer[2]} className={`${fill} transition-opacity duration-250`} opacity={v.toFixed(2)} />
        </Fragment>
      );
    });
  return (
    <g aria-hidden="true">
      {row(b, g.l2, "fill-ink")}
      {row(a, g.l1, "fill-blue")}
    </g>
  );
}

type PadProps = {
  g: Geometry;
  strokes: Stroke[];
  cells: number[] | null;
  reading: Reading | null;
  /** Words beside the pad, in place of what the reading says. */
  words?: { guess: string; sure: string };
};

export function PadDrawing({ g, strokes, cells, reading, words }: PadProps) {
  const [px, py, ps] = g.pad;
  const lit = cellPaths(g, cells);
  const { guess, sure } = words ?? guessText(reading);
  return (
    <g aria-hidden="true">
      <rect x={px} y={py} width={ps} height={ps} className="fill-paper" />
      <path d={lit[0]} className="fill-blue" opacity={0.16} />
      <path d={lit[1]} className="fill-blue" opacity={0.38} />
      <path d={lit[2]} className="fill-blue" opacity={0.62} />
      <path d={GRID[g.name]} className="stroke-ground" strokeWidth={0.7} />
      <path d={inkPath(g, strokes)} fill="none" className="stroke-blue" strokeWidth={g.inkWidth} strokeLinecap="round" strokeLinejoin="round" />
      <text x={g.guess.x} y={g.guess.y} fontSize={g.guess.size} className="fill-ink font-serif">
        {guess}
      </text>
      <text x={g.sure.x} y={g.sure.y} fontSize={g.sure.size} className="fill-muted font-sans">
        {sure}
      </text>
    </g>
  );
}
