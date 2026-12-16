/**
 * The home page mosaic: four T-shaped cards tiling a 4 × 4 grid with no holes.
 * Shapes are copied exactly from design/source/home.html (.p1 to .p4 and data-end).
 * Phase 9 opens a card by laying a layer with `clip` over it and morphing to `end`,
 * which has the same number of points, so keep both here.
 */

export type MosaicCardId = "quorum" | "world-model" | "two-robots" | "ping-pong";

export type MosaicCard = {
  /** Also the project's slug. */
  id: MosaicCardId;
  /** The card's box inside the mosaic, in % of the mosaic. */
  box: { left: number; top: number; width: number; height: number };
  /** Rows / columns of the card's own grid, in the wide layout. */
  grid: { rows: number; columns: number };
  /** The T shape, inset 5px so neighbouring cards are 10px apart. */
  clip: string;
  /** The full-window shape the card grows into when it opens (same number of points). */
  end: string;
};

/** The gap between cards is twice this. */
export const MOSAIC_INSET = 5;
export const MOSAIC_GRID = 4;
export const MOSAIC_ASPECT = "4 / 3.36";
export const MOSAIC_MIN_HEIGHT = 1060;

/** In page order, which is also the order they stack in on narrow screens. */
export const mosaicCards: readonly MosaicCard[] = [
  {
    id: "quorum",
    box: { left: 0, top: 0, width: 75, height: 50 },
    grid: { rows: 2, columns: 3 },
    clip: "polygon(calc(0% + 5px) calc(0% + 5px),calc(100% + -5px) calc(0% + 5px),calc(100% + -5px) calc(50% + -5px),calc(66.67% + -5px) calc(50% + -5px),calc(66.67% + -5px) calc(100% + -5px),calc(33.33% + 5px) calc(100% + -5px),calc(33.33% + 5px) calc(50% + -5px),calc(0% + 5px) calc(50% + -5px))",
    end: "polygon(0% 0%, 100% 0%, 100% 100%, 100% 100%, 100% 100%, 0% 100%, 0% 100%, 0% 100%)",
  },
  {
    id: "world-model",
    box: { left: 0, top: 25, width: 50, height: 75 },
    grid: { rows: 3, columns: 2 },
    clip: "polygon(calc(0% + 5px) calc(0% + 5px),calc(50% + -5px) calc(0% + 5px),calc(50% + -5px) calc(33.33% + 5px),calc(100% + -5px) calc(33.33% + 5px),calc(100% + -5px) calc(66.67% + -5px),calc(50% + -5px) calc(66.67% + -5px),calc(50% + -5px) calc(100% + -5px),calc(0% + 5px) calc(100% + -5px))",
    end: "polygon(0% 0%, 100% 0%, 100% 0%, 100% 0%, 100% 100%, 100% 100%, 100% 100%, 0% 100%)",
  },
  {
    id: "two-robots",
    box: { left: 50, top: 0, width: 50, height: 75 },
    grid: { rows: 3, columns: 2 },
    clip: "polygon(calc(50% + 5px) calc(0% + 5px),calc(100% + -5px) calc(0% + 5px),calc(100% + -5px) calc(100% + -5px),calc(50% + 5px) calc(100% + -5px),calc(50% + 5px) calc(66.67% + -5px),calc(0% + 5px) calc(66.67% + -5px),calc(0% + 5px) calc(33.33% + 5px),calc(50% + 5px) calc(33.33% + 5px))",
    end: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 100%, 0% 100%, 0% 0%, 0% 0%)",
  },
  {
    id: "ping-pong",
    box: { left: 25, top: 50, width: 75, height: 50 },
    grid: { rows: 2, columns: 3 },
    clip: "polygon(calc(0% + 5px) calc(50% + 5px),calc(33.33% + 5px) calc(50% + 5px),calc(33.33% + 5px) calc(0% + 5px),calc(66.67% + -5px) calc(0% + 5px),calc(66.67% + -5px) calc(50% + 5px),calc(100% + -5px) calc(50% + 5px),calc(100% + -5px) calc(100% + -5px),calc(0% + 5px) calc(100% + -5px))",
    end: "polygon(0% 0%, 0% 0%, 0% 0%, 100% 0%, 100% 0%, 100% 0%, 100% 100%, 0% 100%)",
  },
];

export const mosaicCard = (id: MosaicCardId) => mosaicCards.find((c) => c.id === id)!;

export type PolygonPoint = { x: number; y: number; dx: number; dy: number };

/** Reads a polygon() into points: x and y in % of the card, dx and dy the px insets. */
export function polygonPoints(polygon: string): PolygonPoint[] {
  const inner = polygon.trim().replace(/^polygon\(/, "").replace(/\)$/, "");
  const coord = (s: string) => {
    const m = s.match(/^calc\(([-\d.]+)% \+ ([-\d.]+)px\)$/) ?? s.match(/^([-\d.]+)%()$/);
    if (!m) throw new Error(`Can't read ${s}`);
    return { pct: Number(m[1]), px: m[2] ? Number(m[2]) : 0 };
  };
  // Split on commas that are not inside calc( … ).
  const pairs: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of inner) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      pairs.push(current.trim());
      current = "";
    } else current += ch;
  }
  pairs.push(current.trim());
  return pairs.map((pair) => {
    const parts = pair.match(/calc\([^)]*\)|[-\d.]+%/g);
    if (!parts || parts.length !== 2) throw new Error(`Can't read point ${pair}`);
    const x = coord(parts[0]);
    const y = coord(parts[1]);
    return { x: x.pct, y: y.pct, dx: x.px, dy: y.px };
  });
}
