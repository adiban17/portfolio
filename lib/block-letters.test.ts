import { describe, expect, it } from "vitest";
import { layoutWord, LETTER_FILL_RULE } from "./block-letters";

describe("layoutWord", () => {
  it("lays out ADITYA with the hero gap", () => {
    const w = layoutWord("ADITYA", 34);
    expect(w.width).toBe(800);
    expect(w.height).toBe(120);
    expect(w.glyphs.map((g) => g.x)).toEqual([0, 154, 308, 372, 526, 680]);
  });

  it("lays out BANERJEE to the footer's 1020 wide viewBox", () => {
    const w = layoutWord("BANERJEE", 24);
    expect(w.width).toBe(1020);
    expect(w.glyphs.map((g) => g.x)).toEqual([0, 132, 276, 420, 544, 682, 796, 920]);
  });

  it("lays out a single letter", () => {
    expect(layoutWord("A").width).toBe(120);
    expect(layoutWord("i").glyphs[0].letter).toBe("I");
  });

  it("refuses letters it doesn't have", () => {
    expect(() => layoutWord("ADX")).toThrow(/X/);
    expect(() => layoutWord("")).toThrow();
  });

  it("uses evenodd so the holes in A, B, D and R stay open", () => {
    expect(LETTER_FILL_RULE).toBe("evenodd");
  });
});
