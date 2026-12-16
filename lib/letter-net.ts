/**
 * The small network behind the ADITYA hero: 196 → 16 → 12 → 6.
 * It follows the Hero section of design/SPEC.md and net() / cells() in
 * design/source/home.html, with the weights from letter-net/train_letters.py.
 * Plain TypeScript: no page code, no libraries.
 */
import weights from "@/letter-net/weights.json";

export const CLASSES = ["A", "D", "I", "T", "Y", "other"] as const;
export type LetterClass = (typeof CLASSES)[number];

/** A point on the 100 × 100 pad, as [x, y]. */
export type Point = [number, number];
export type Stroke = Point[];

/** One layer: `w` holds rows × cols weights, row by row. */
export type Layer = { rows: number; cols: number; w: Float64Array; b: number[] };

/** The picture is SIZE × SIZE cells. */
export const SIZE = 14;
/** The drawing's longest side becomes this many cells. */
const SPAN = 10.6;
/** A cell's value is clip(REACH − distance to the pen, 0, 1). */
const REACH = 1.35;
/** Drawings smaller than this (in pad units) are ignored. */
const SMALLEST = 14;
/** Added to the "other" output, so real letters win close calls. */
const OTHER_BIAS = -0.69;

type StoredLayer = { r: number; c: number; s: number; w: string; b: number[] };

function decode(L: StoredLayer): Layer {
  const bytes = atob(L.w);
  const w = new Float64Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    const v = bytes.charCodeAt(i);
    w[i] = (v > 127 ? v - 256 : v) * L.s;
  }
  if (w.length !== L.r * L.c) throw new Error("letter-net: weights do not match their shape");
  return { rows: L.r, cols: L.c, w, b: L.b };
}

export const layers: readonly Layer[] = (weights as StoredLayer[]).map(decode);

/** How many numbers the network holds: every weight and bias. */
export const parameterCount = layers.reduce((n, L) => n + L.w.length + L.b.length, 0);

/** Turns pen strokes into the 14 × 14 picture the network sees, row by row. Null if there's too little to read. */
export function picture(strokes: Stroke[]): number[] | null {
  const P = strokes.flat();
  if (P.length < 2) return null;
  let lx = Infinity, hx = -Infinity, ly = Infinity, hy = -Infinity;
  for (const [x, y] of P) {
    lx = Math.min(lx, x); hx = Math.max(hx, x);
    ly = Math.min(ly, y); hy = Math.max(hy, y);
  }
  const m = Math.max(hx - lx, hy - ly);
  if (m < SMALLEST) return null;

  const k = SPAN / m, mid = SIZE / 2;
  return rasterise(
    strokes.map((s) => s.map(([x, y]): Point => [(x - (lx + hx) / 2) * k + mid, (y - (ly + hy) / 2) * k + mid])),
  );
}

/**
 * The 14 × 14 cells under the pen where it actually is on the pad, row by row:
 * no scaling or centring. This is what the hero lights up under the line.
 */
export function padCells(strokes: Stroke[]): number[] {
  const k = SIZE / 100;
  return rasterise(strokes.map((s) => s.map(([x, y]): Point => [x * k, y * k])));
}

/** Each cell = clip(REACH − distance from its centre to the nearest stroke, 0, 1). Strokes are in cell units. */
function rasterise(strokes: Stroke[]): number[] {
  const f = strokes.filter((s) => s.length > 0);
  const out = new Array<number>(SIZE * SIZE).fill(0);
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const X = c + 0.5, Y = r + 0.5;
      let d = 9;
      for (const s of f) {
        for (let i = 0; i < Math.max(1, s.length - 1); i++) {
          const a = s[i], b = s[i + 1] ?? a;
          const vx = b[0] - a[0], vy = b[1] - a[1], q = vx * vx + vy * vy;
          const t = q ? Math.max(0, Math.min(1, ((X - a[0]) * vx + (Y - a[1]) * vy) / q)) : 0;
          d = Math.min(d, Math.hypot(a[0] + t * vx - X, a[1] + t * vy - Y));
        }
      }
      out[r * SIZE + c] = Math.max(0, Math.min(1, REACH - d));
    }
  }
  return out;
}

export type Reading = {
  /** One per class, in CLASSES order; they add up to 1. */
  probabilities: number[];
  /** The 196 cells the network sees, row by row. */
  picture: number[];
  /** The 16 and 12 values inside the hidden layers, after ReLU. */
  hidden: [number[], number[]];
  answer: LetterClass;
  /** Over 50% and not "other". */
  recognised: boolean;
};

/** Reads a drawing. Returns null for an empty pad, a dot, or anything under 14 units. */
export function readDrawing(strokes: Stroke[]): Reading | null {
  const cells = picture(strokes);
  if (!cells) return null;

  let x = cells;
  const hidden: number[][] = [];
  layers.forEach((L, li) => {
    const y = L.b.slice();
    for (let i = 0; i < L.rows; i++) {
      if (!x[i]) continue;
      for (let j = 0; j < L.cols; j++) y[j] += x[i] * L.w[i * L.cols + j];
    }
    if (li < layers.length - 1) {
      for (let j = 0; j < y.length; j++) y[j] = Math.max(0, y[j]);
      hidden.push(y);
    }
    x = y;
  });

  const z = x.slice();
  z[5] += OTHER_BIAS;
  const top = Math.max(...z);
  const e = z.map((v) => Math.exp(v - top));
  const sum = e.reduce((a, b) => a + b, 0);
  const probabilities = e.map((v) => v / sum);

  let best = 0;
  for (let i = 1; i < probabilities.length; i++) if (probabilities[i] > probabilities[best]) best = i;
  const answer = CLASSES[best];

  return {
    probabilities,
    picture: cells,
    hidden: [hidden[0], hidden[1]],
    answer,
    recognised: answer !== "other" && probabilities[best] > 0.5,
  };
}

/** A probability as a whole percentage, never more than 99. */
export function shownPercent(p: number): number {
  return Math.min(99, Math.round(p * 100));
}
