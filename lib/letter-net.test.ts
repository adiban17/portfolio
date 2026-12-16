import { describe, expect, it } from "vitest";
import fixtures from "@/letter-net/fixtures.json";
import { CLASSES, parameterCount, picture, readDrawing, shownPercent, type Stroke } from "./letter-net";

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
