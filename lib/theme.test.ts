import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { colours } from "./theme";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

describe("theme colours", () => {
  it("match @theme in globals.css exactly, both ways", () => {
    const inCss = Object.fromEntries(
      [...css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [m[1], m[2].toUpperCase()]),
    );
    const inList = Object.fromEntries(colours.map((c) => [c.name, c.value.toUpperCase()]));
    expect(inCss).toEqual(inList);
  });

  it("switch off Tailwind's default palette", () => {
    expect(css).toMatch(/--color-\*:\s*initial;/);
  });
});
