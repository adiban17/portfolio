import { describe, expect, it } from "vitest";
import { gridShade, shadeColour } from "./grid";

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
