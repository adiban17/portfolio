import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import fixtures from "@/letter-net/fixtures.json";
import { home } from "@/content/home";
import { HERO_GAP } from "./block-letters";
import {
  IDLE,
  NARROW,
  WIDE,
  cellPaths,
  cellsUnder,
  drawnPart,
  edgePaths,
  guessText,
  heroMessage,
  inkPath,
  letterFills,
  nodeLevels,
  WIDE_MIN_WIDTH,
} from "./hero-drawing";
import { padCells, parameterCount, readDrawing, type Stroke } from "./letter-net";

const drawing = (name: string): Stroke[] =>
  fixtures.cases.find((c) => c.name === name)!.strokes.map((s) => s.map(([x, y]): [number, number] => [x, y]));

describe("hero layouts", () => {
  it("place ADITYA as in the design, wide and narrow", () => {
    expect(WIDE.letters.map((l) => [l.x, l.y])).toEqual([[40, 30], [194, 30], [348, 30], [412, 30], [566, 30], [720, 30]]);
    expect(NARROW.letters.map((l) => [l.x, l.y])).toEqual([[20, 22], [162, 22], [304, 22], [20, 164], [162, 164], [304, 164]]);
    expect(WIDE.letters[1].x - WIDE.letters[0].x - WIDE.letters[0].width).toBe(HERO_GAP);
    expect(WIDE.letters.map((l) => l.width)).toEqual([120, 120, 30, 120, 120, 120]);
  });
});

describe("hero drawing", () => {
  const a = readDrawing(drawing("A"))!;

  it("fills both A's together", () => {
    const f = letterFills(a, IDLE);
    expect(f[0]).toBeGreaterThan(0.95);
    expect(f[5]).toBe(f[0]);
    expect(f.slice(1, 5).every((v) => v === 0)).toBe(true);
  });

  it("fills earlier letters fully while reading the name, and later ones not at all", () => {
    const t = readDrawing(drawing("T"))!;
    const f = letterFills(t, { seq: 3, lit: 3 });
    expect(f.slice(0, 3)).toEqual([1, 1, 1]);
    expect(f[3]).toBeGreaterThan(0.95);
    expect(f.slice(4)).toEqual([0, 0]);
    expect(letterFills(t, { seq: 6, lit: 6 })).toEqual([1, 1, 1, 1, 1, 1]);
  });

  it("draws every connection once: 16 + 16 × 12 + 12 × 6", () => {
    for (const g of [WIDE, NARROW]) {
      expect(edgePaths(g, a, IDLE).count).toBe(16 + 192 + 72);
      expect(edgePaths(g, null, IDLE).count).toBe(16 + 192 + 72);
    }
  });

  it("colours the links into the winning letter green, and none for an empty pad", () => {
    expect(edgePaths(WIDE, a, IDLE).out).not.toBe("");
    const empty = edgePaths(WIDE, null, IDLE);
    expect(empty.out + empty.hot + empty.input + empty.mid).toBe("");
  });

  it("lights the hidden nodes relative to the brightest", () => {
    const [l1, l2] = nodeLevels(a);
    expect(l1).toHaveLength(16);
    expect(l2).toHaveLength(12);
    expect(Math.max(...l1)).toBeCloseTo(1, 6);
  });

  it("lights the pad cells under the line, where the line is", () => {
    const cells = padCells([[[5, 50], [95, 50]]]);
    // y = 50 on the pad is 7 cells down, the border between rows 6 and 7.
    expect(cells[6 * 14 + 7]).toBeGreaterThan(0.5);
    expect(cells[7 * 14 + 7]).toBeGreaterThan(0.5);
    expect(cells[0]).toBe(0);
    expect(cellsUnder([])).toBeNull();
    expect(cellPaths(WIDE, null)).toEqual(["", "", ""]);
    expect(cellPaths(WIDE, cellsUnder([[[5, 50], [95, 50]]])).join("")).toContain("M");
  });

  it("draws the ink in pad coordinates", () => {
    expect(inkPath(WIDE, [[[0, 0], [100, 100]]])).toBe("M585.0 294.0L725.0 434.0");
    expect(inkPath(WIDE, [[[50, 50]]])).toBe("M655.0 364.0h.1");
  });

  it("draws part of a letter along the pen's path", () => {
    const t = drawing("T");
    expect(drawnPart(t, 0)).toEqual([]);
    expect(drawnPart(t, 1)).toEqual(t);
    // The T is a 68-long bar then a 73-long stem: 141 in all.
    const quarter = drawnPart(t, 0.25);
    expect(quarter).toHaveLength(1);
    expect(quarter[0][1][0]).toBeCloseTo(16 + 141 / 4, 6);
    const half = drawnPart(t, 0.5);
    expect(half).toHaveLength(2);
    expect(half[1][1][1]).toBeCloseTo(15 + 141 / 2 - 68, 6);
  });
});

describe("hero words", () => {
  it("say a or an correctly", () => {
    const say = (n: string) => heroMessage(readDrawing(drawing(n)), IDLE, true);
    expect(say("A")).toMatch(/^It thinks you drew an A\. 99% sure\.$/);
    expect(say("I")).toMatch(/^It thinks you drew an I\./);
    expect(say("T")).toMatch(/^It thinks you drew a T\./);
    expect(say("Circle")).toBe(home.hero.messages.unknown);
  });

  it("have the word before every letter in content", () => {
    for (const letter of ["A", "D", "I", "T", "Y"] as const) expect(home.hero.messages.articles[letter]).toMatch(/^an?$/);
  });

  it("show the idle message until a person draws", () => {
    expect(heroMessage(readDrawing(drawing("A")), IDLE, false)).toBe(home.hero.messages.idle);
    expect(heroMessage(null, IDLE, true)).toBe(home.hero.messages.idle);
    expect(heroMessage(null, { seq: 6, lit: 6 }, false)).toBe(home.hero.messages.finished);
  });

  it("show the guess beside the pad", () => {
    expect(guessText(null)).toEqual({ guess: "", sure: home.hero.padPrompt });
    expect(guessText(readDrawing(drawing("A")))).toEqual({ guess: "A", sure: "99% sure" });
    expect(guessText(readDrawing(drawing("Circle")))).toEqual({ guess: "?", sure: home.hero.notSure });
  });

  it("give the network's real size", () => {
    expect(parameterCount).toBe(3434);
    expect(home.hero.messages.finished).toContain(parameterCount.toLocaleString("en-US"));
  });
});

describe("WIDE_MIN_WIDTH", () => {
  it("matches the wide breakpoint in the theme", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    expect(css).toContain(`--breakpoint-wide: ${WIDE_MIN_WIDTH}px;`);
  });
});
