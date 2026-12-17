import { describe, expect, it } from "vitest";
import fixtures from "@/letter-net/fixtures.json";
import { CLASSES, parameterCount, picture, rasterise, readDrawing, shownPercent, type Point, type Stroke } from "./letter-net";

const cases = fixtures.cases.map((c) => ({
  ...c,
  strokes: c.strokes.map((s): Stroke => s.map(([x, y]): [number, number] => [x, y])),
}));

describe("letter network", () => {
  it("uses the same classes as the training script", () => {
    expect(fixtures.classes).toEqual([...CLASSES]);
  });

  it.each(cases.map((c) => [c.name, c] as const))("matches the stored answer for %s", (_, c) => {
    const r = readDrawing(c.strokes);
    expect(r).not.toBeNull();
    r!.probabilities.forEach((p, i) => expect(Math.abs(p - c.probabilities[i])).toBeLessThan(0.001));
    expect(r!.answer).toBe(c.answer);
  });

  it("returns nothing for an empty pad or a single dot", () => {
    expect(readDrawing([])).toBeNull();
    expect(readDrawing([[]])).toBeNull();
    expect(readDrawing([[[50, 50]]])).toBeNull();
    expect(readDrawing([[[50, 50]], [[50, 50]]])).toBeNull();
    expect(picture([])).toBeNull();
  });

  it("gives the same answer for a letter small in a corner and large in the middle", () => {
    const t = cases.find((c) => c.name === "T")!.strokes;
    const move = (k: number, dx: number, dy: number) => t.map((s) => s.map(([x, y]): [number, number] => [x * k + dx, y * k + dy]));
    const small = readDrawing(move(0.3, 2, 2))!;
    const large = readDrawing(move(1.1, -5, -5))!;
    expect(small.answer).toBe("T");
    expect(large.answer).toBe("T");
    small.probabilities.forEach((p, i) => expect(p).toBeCloseTo(large.probabilities[i], 6));
  });

  it("returns the picture and both hidden layers", () => {
    const r = readDrawing(cases[0].strokes)!;
    expect(r.picture).toHaveLength(196);
    expect(r.hidden[0]).toHaveLength(16);
    expect(r.hidden[1]).toHaveLength(12);
    expect(r.probabilities.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
  });

  it("holds 3,434 numbers", () => {
    expect(parameterCount).toBe(3434);
  });

  it("never shows more than 99%", () => {
    expect(shownPercent(0.999)).toBe(99);
    expect(shownPercent(0.424)).toBe(42);
  });
});

// What rasterise used to do. The faster version must give the same numbers.
const N = 14;
/** The straightforward version: every cell against every segment. */
function rasteriseEverywhere(strokes: Stroke[]): number[] {
  const f = strokes.filter((s) => s.length > 0);
  const out = new Array<number>(N * N).fill(0);
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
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
      out[r * N + c] = Math.max(0, Math.min(1, 1.35 - d));
    }
  }
  return out;
}


describe("rasterise", () => {
  it("matches checking every cell against every segment", () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 300; k++) {
      const strokes: Stroke[] = Array.from({ length: 1 + Math.floor(rand() * 3) }, () =>
        Array.from({ length: 1 + Math.floor(rand() * 40) }, (): Point => [rand() * 16 - 1, rand() * 16 - 1]),
      );
      const fast = rasterise(strokes), slow = rasteriseEverywhere(strokes);
      for (let i = 0; i < fast.length; i++) expect(fast[i]).toBeCloseTo(slow[i], 12);
    }
  });
});
