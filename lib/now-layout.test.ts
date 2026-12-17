import { describe, expect, it } from "vitest";
import { DESIGN_ANGLES, LONE_ANGLE, landedColumns, nowCardSpots } from "./now-layout";

describe("nowCardSpots", () => {
  it("reproduces the design with four cards", () => {
    expect(nowCardSpots(4)).toEqual([
      { angle: -2.6, size: "wide" },
      { angle: 3.2, size: "narrow" },
      { angle: 2.2, size: "narrow" },
      { angle: -1.8, size: "wide" },
    ]);
  });

  it.each([1, 2, 3, 4, 5, 6, 7])("tilts every one of %i cards, and cards sharing a row lean opposite ways", (n) => {
    const spots = nowCardSpots(n);
    expect(spots).toHaveLength(n);
    for (const s of spots) expect(s.angle).not.toBe(0);
    for (let i = 0; i + 1 < n; i += 2) {
      if (spots[i + 1].size !== "full") expect(Math.sign(spots[i].angle)).toBe(-Math.sign(spots[i + 1].angle));
    }
  });

  it.each([3, 5])("gives the odd card out of %i the whole last row, tilted gently against the card before", (n) => {
    const spots = nowCardSpots(n);
    const last = spots[n - 1];
    expect(last.size).toBe("full");
    expect(Math.abs(last.angle)).toBe(LONE_ANGLE);
    expect(Math.sign(last.angle)).toBe(-Math.sign(spots[n - 2].angle));
    expect(spots.slice(0, -1).every((s) => s.size !== "full")).toBe(true);
  });

  it("never tilts a lone card more than the design's gentlest", () => {
    expect(LONE_ANGLE).toBeLessThan(Math.min(...DESIGN_ANGLES.map(Math.abs)));
  });
});

describe("landedColumns", () => {
  it("fills one row up to four, then makes even rows", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(landedColumns)).toEqual([1, 2, 3, 4, 3, 3, 4, 4]);
  });
});
