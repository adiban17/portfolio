import { describe, expect, it } from "vitest";
import { gridPaths, gridShade, SHADE_BANDS, shadeBand, shadeColour } from "./grid";

describe("gridShade", () => {
  it("starts at ground and reaches ink at n - 1", () => {
    expect(gridShade(0, 0, 17)).toBe(0);
    expect(gridShade(16, 0, 17)).toBe(1);
    expect(gridShade(7, 9, 17)).toBe(1);
  });

  it("wraps around at n, as in design/source/projects.html", () => {
    expect(gridShade(8, 9, 17)).toBe(0);
    expect(gridShade(9, 9, 17)).toBe(1 / 16);
  });

  it("never divides by zero", () => {
    expect(gridShade(3, 4, 1)).toBe(0);
  });
});

describe("shadeColour", () => {
  it("mixes the theme's ink into ground", () => {
    expect(shadeColour(0.5)).toBe("color-mix(in srgb, var(--color-ink) 50%, var(--color-ground))");
  });
});

describe("shadeBand", () => {
  it("leaves the lightest answers as ground", () => {
    expect(shadeBand(0)).toBeUndefined();
    expect(shadeBand(0.12)).toBeUndefined();
  });

  it("steps up to full ink, as in the design", () => {
    expect(shadeBand(0.2)).toBe(0.2);
    expect(shadeBand(0.5)).toBe(0.42);
    expect(shadeBand(0.7)).toBe(0.66);
    expect(shadeBand(1)).toBe(1);
  });
});

describe("gridPaths", () => {
  it("draws one path per band, and every cell but the ground ones", () => {
    const paths = gridPaths(48, 16, 13);
    expect(paths).toHaveLength(SHADE_BANDS.length);
    const cells = paths.join("").match(/M/g)?.length ?? 0;
    let ground = 0;
    for (let r = 0; r < 16; r++) for (let c = 0; c < 48; c++) if (shadeBand(gridShade(r, c, 13)) === undefined) ground++;
    expect(cells).toBe(48 * 16 - ground);
  });

  it("puts the top left cell, whose answer is 0, in no band", () => {
    expect(gridPaths(1, 1, 13).join("")).toBe("");
  });
});
