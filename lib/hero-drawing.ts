/**
 * Everything the home hero draws, worked out from a reading of lib/letter-net.ts.
 * Positions and thresholds follow heroVals() and this.G in design/source/home.html.
 * Plain TypeScript: the hero component only renders what these return.
 */
import { home } from "@/content/home";
import { LETTER_HEIGHT, layoutWord } from "./block-letters";
import letters from "./letters.json";
import { CLASSES, SIZE, layers, padCells, shownPercent, type LetterClass, type Reading, type Stroke } from "./letter-net";

/** Which network output each letter of ADITYA shows. Both A's share output 0. */
export const LETTER_CLASS = [0, 1, 2, 3, 4, 0] as const;
export const NAME = "ADITYA";

export type PlacedGlyph = { x: number; y: number; width: number; path: string };

/** One of the two layouts: positions are in viewBox units. */
export type Geometry = {
  name: "wide" | "narrow";
  width: number;
  height: number;
  letters: PlacedGlyph[];
  /** Centre x of both hidden layers. */
  cx: number;
  /** First hidden layer (16 nodes): [y, spacing, radius]. */
  l1: [number, number, number];
  /** Second hidden layer (12 nodes): [y, spacing, radius]. */
  l2: [number, number, number];
  /** Drawing pad: [x, y, side]. */
  pad: [number, number, number];
  inkWidth: number;
  guess: { x: number; y: number; size: number };
  sure: { x: number; y: number; size: number };
};

/** Lays out a row of letters from (x, y), `gap` units apart. */
function row(word: string, gap: number, x: number, y: number): PlacedGlyph[] {
  return layoutWord(word, gap).glyphs.map((g) => ({
    x: x + g.x,
    y,
    width: letters.letters[g.letter].width,
    path: g.path,
  }));
}

/** The screen width where the wide layout takes over. Same as --breakpoint-wide in app/globals.css (a test checks). */
export const WIDE_MIN_WIDTH = 900;

/** 1440 wide and down to 900: viewBox 880 × 452, ADITYA on one line. */
export const WIDE: Geometry = {
  name: "wide",
  width: 880,
  height: 452,
  letters: row(NAME, 34, 40, 30),
  cx: 655,
  l1: [262, 21, 6],
  l2: [214, 32, 8],
  pad: [585, 294, 140],
  inkWidth: 5.4,
  guess: { x: 744, y: 358, size: 46 },
  sure: { x: 744, y: 379, size: 11.5 },
};

/** Under 900: viewBox 444 × 626, ADI over TYA. */
export const NARROW: Geometry = {
  name: "narrow",
  width: 444,
  height: 626,
  letters: [...row("ADI", 22, 20, 22), ...row("TYA", 22, 20, 164)],
  cx: 222,
  l1: [378, 25, 6.5],
  l2: [336, 33, 8.5],
  pad: [127, 408, 190],
  inkWidth: 7.3,
  guess: { x: 330, y: 492, size: 46 },
  sure: { x: 330, y: 513, size: 18 },
};

/** Where the hero is in reading its own name. seq −1 means a person (or nobody) is drawing. */
export type ReadOut = {
  /** −1, or 0 to 5 for the letter being drawn, or 6 once the whole name is read. */
  seq: number;
  /** The letter being read, or null. */
  lit: number | null;
};

export const IDLE: ReadOut = { seq: -1, lit: null };

/** Best class index, and whether it counts as recognised. */
function winner(reading: Reading | null) {
  if (!reading) return { best: 0, ok: false };
  const best = CLASSES.indexOf(reading.answer);
  return { best, ok: reading.recognised };
}

/** How full each of the six letters is, 0 to 1. */
export function letterFills(reading: Reading | null, { seq, lit }: ReadOut): number[] {
  return LETTER_CLASS.map((cls, i) => {
    let v = reading ? reading.probabilities[cls] : 0;
    if (seq >= 0 && lit !== null) v = i < lit ? 1 : i === lit ? v : 0;
    return v < 0.02 ? 0 : v;
  });
}

/** How far down the green clip moves for a fill, in viewBox units. */
export function fillOffset(fill: number): number {
  return (LETTER_HEIGHT + 3) * (1 - fill);
}

/** How lit each hidden node is: [16 values, 12 values], 0 to 1. */
export function nodeLevels(reading: Reading | null): [number[], number[]] {
  if (!reading) return [new Array(16).fill(0), new Array(12).fill(0)];
  const [h1, h2] = reading.hidden;
  const t1 = Math.max(...h1, 0.01), t2 = Math.max(...h2, 0.01);
  return [h1.map((v) => v / t1), h2.map((v) => v / t2)];
}

/** x of node i of n in a hidden layer. */
export function nodeX(g: Geometry, i: number, n: number, layer: [number, number, number]): number {
  return g.cx + (i - (n - 1) / 2) * layer[1];
}

const f1 = (v: number) => v.toFixed(1);
function curve(x1: number, y1: number, x2: number, y2: number): string {
  const my = f1((y1 + y2) / 2);
  return `M${f1(x1)} ${f1(y1)}C${f1(x1)} ${my} ${f1(x2)} ${my} ${f1(x2)} ${f1(y2)}`;
}

/** The connections, grouped by how they're drawn. Each string is one SVG path. */
export type EdgePaths = {
  /** Thin slate: everything quiet. */
  all: string;
  /** Slate: middling strength. */
  mid: string;
  /** Blue: from the pad into well-lit first-layer nodes. */
  input: string;
  /** Ink: the strongest links between the hidden layers. */
  hot: string;
  /** Green: the links feeding the winning letter. */
  out: string;
  /** How many curves in all, for tests. */
  count: number;
};

export function edgePaths(g: Geometry, reading: Reading | null, { seq, lit }: ReadOut): EdgePaths {
  const e: EdgePaths = { all: "", mid: "", input: "", hot: "", out: "", count: 0 };
  const add = (k: "all" | "mid" | "input" | "hot" | "out", d: string) => {
    e[k] += d;
    e.count++;
  };
  const [a1] = nodeLevels(reading);
  const h1 = reading?.hidden[0], h2 = reading?.hidden[1];
  const { best, ok } = winner(reading);
  const [px, py, ps] = g.pad;

  // Pad → first hidden layer.
  for (let i = 0; i < 16; i++) {
    const d = curve(px + (ps * (i + 0.5)) / 16, py, nodeX(g, i, 16, g.l1), g.l1[0] + g.l1[2]);
    add(a1[i] > 0.25 ? "input" : "all", d);
  }

  // First → second hidden layer, by activation × weight.
  const W1 = layers[1];
  const c2: number[] = [];
  for (let i = 0; i < 16; i++) for (let j = 0; j < 12; j++) c2.push(h1 ? h1[i] * W1.w[i * W1.cols + j] : 0);
  const m2 = Math.max(...c2.map(Math.abs), 0.01);
  for (let i = 0; i < 16; i++) {
    for (let j = 0; j < 12; j++) {
      const q = Math.abs(c2[i * 12 + j]) / m2;
      const d = curve(nodeX(g, i, 16, g.l1), g.l1[0] - g.l1[2], nodeX(g, j, 12, g.l2), g.l2[0] + g.l2[2]);
      add(q > 0.5 ? "hot" : q > 0.2 ? "mid" : "all", d);
    }
  }

  // Second hidden layer → the six letters.
  const W2 = layers[2];
  const c3: number[] = [];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) c3.push(h2 ? h2[i] * W2.w[i * W2.cols + LETTER_CLASS[j]] : 0);
  const m3 = Math.max(...c3.map(Math.abs), 0.01);
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 6; j++) {
      const L = g.letters[j];
      const spread = L.width > 40 ? (j === 3 || j === 4 ? 1.6 : 8) : 1.6;
      const lx = L.x + L.width / 2 + (i - 5.5) * spread;
      const d = curve(nodeX(g, i, 12, g.l2), g.l2[0] - g.l2[2], lx, L.y + LETTER_HEIGHT - 1);
      const v = c3[i * 6 + j];
      const win = ok && LETTER_CLASS[j] === best && (seq < 0 || j === lit);
      add(win && v / m3 > 0.12 ? "out" : Math.abs(v) / m3 > 0.45 ? "mid" : "all", d);
    }
  }
  return e;
}

/** The pad cells under the line (from padCells, or null for an empty pad), as SVG paths in three strengths. */
export function cellPaths(g: Geometry, cells: number[] | null): [string, string, string] {
  const out: [string, string, string] = ["", "", ""];
  if (!cells) return out;
  const [px, py, ps] = g.pad;
  const u = ps / SIZE;
  cells.forEach((v, i) => {
    if (v <= 0.12) return;
    const k = v > 0.75 ? 2 : v > 0.4 ? 1 : 0;
    out[k] += `M${f1(px + (i % SIZE) * u)} ${f1(py + Math.floor(i / SIZE) * u)}h${u}v${u}h${-u}z`;
  });
  return out;
}

/** The cells under the line for the pad, worked out once for both layouts. Null for an empty pad. */
export function cellsUnder(strokes: Stroke[]): number[] | null {
  return strokes.some((s) => s.length > 0) ? padCells(strokes) : null;
}

/** The pad's grid lines, one path. */
export function gridPath(g: Geometry): string {
  const [px, py, ps] = g.pad;
  let d = "";
  for (let k = 1; k < SIZE; k++) {
    const t = +(k * (ps / SIZE)).toFixed(3);
    d += `M${px + t} ${py}V${py + ps}M${px} ${py + t}H${px + ps}`;
  }
  return d;
}

/** The pen line on the pad. Strokes are in pad units, 0 to 100. */
export function inkPath(g: Geometry, strokes: Stroke[]): string {
  const [px, py, ps] = g.pad;
  return strokes
    .filter((s) => s.length > 0)
    .map(
      (s) =>
        s.map(([x, y], i) => `${i ? "L" : "M"}${f1(px + (x * ps) / 100)} ${f1(py + (y * ps) / 100)}`).join("") +
        (s.length === 1 ? "h.1" : ""),
    )
    .join("");
}

/** The first `share` (0 to 1) of a drawing, measured along the pen's path. */
export function drawnPart(strokes: Stroke[], share: number): Stroke[] {
  const len = (s: Stroke) => s.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0);
  let left = strokes.reduce((n, s) => n + len(s), 0) * Math.max(0, Math.min(1, share));
  const out: Stroke[] = [];
  for (const s of strokes) {
    if (left <= 0) break;
    const part: Stroke = [s[0]];
    for (let j = 1; j < s.length && left > 0; j++) {
      const a = s[j - 1], b = s[j], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const q = d ? Math.min(1, left / d) : 1;
      part.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]);
      left -= d;
    }
    out.push(part);
  }
  return out;
}

/** The big guess beside the pad and the line under it. */
export function guessText(reading: Reading | null): { guess: string; sure: string } {
  const { best, ok } = winner(reading);
  if (!reading) return { guess: "", sure: home.hero.padPrompt };
  if (!ok) return { guess: "?", sure: home.hero.notSure };
  return { guess: CLASSES[best], sure: `${shownPercent(reading.probabilities[best])}% ${home.hero.sure}` };
}

/** The sentence in the strip under the hero. */
export function heroMessage(reading: Reading | null, readOut: ReadOut, user: boolean): string {
  const m = home.hero.messages;
  if (readOut.seq === 6) return m.finished;
  if (!user || !reading) return m.idle;
  if (!reading.recognised) return m.unknown;
  const best = CLASSES.indexOf(reading.answer);
  const letter = reading.answer as Exclude<LetterClass, "other">;
  return m.recognised
    .replace("{article}", m.articles[letter])
    .replace("{letter}", letter)
    .replace("{percent}", String(shownPercent(reading.probabilities[best])));
}
