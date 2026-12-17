import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NextProjectBand } from "@/components/project-page/NextProjectBand";
import { bandTones } from "@/components/project-page/tones";
import { projectsWithPages } from "./content";
import { bandTone } from "./next-band";
import { nextProject } from "./project-page";
import { contrastRatio, FOOTER_TONE, themeColour, type Tone } from "./theme";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const allTones: Tone[] = ["ground", "paper", "green", "ink", "blue"];

describe("the Next project band's colour", () => {
  it("is slate for a project the footer's colour, and the project's own colour otherwise", () => {
    for (const t of allTones) expect(bandTone(t)).toBe(t === FOOTER_TONE ? "slate" : t);
  });

  it("never matches the footer, for any project page", () => {
    for (const p of projectsWithPages()) {
      const next = nextProject(p)!;
      expect(bandTone(next.colour ?? "paper")).not.toBe(FOOTER_TONE);
    }
  });

  it("matches the real footer, which is ink", () => {
    expect(FOOTER_TONE).toBe("ink");
    expect(read("components/Footer.tsx")).toMatch(/<footer className="[^"]*\bbg-ink\b/);
  });
});

describe("a slate band", () => {
  const slate = themeColour("slate");
  const ink = themeColour("ink");

  it("has ink text that passes 4.5 to 1", () => {
    expect(contrastRatio(ink, slate)).toBeGreaterThanOrEqual(4.5);
    expect(bandTones.slate.surface).toMatch(/\btext-ink\b/);
    expect(bandTones.slate.surface).toMatch(/\bbg-slate\b/);
  });

  it("uses the ink expand icon", () => {
    expect(bandTones.slate.icon).toBe("ink");
  });

  it("gets an ink focus ring, because the usual blue one is too faint on slate", () => {
    expect(contrastRatio(themeColour("blue"), slate)).toBeLessThan(3);
    expect(contrastRatio(ink, slate)).toBeGreaterThanOrEqual(3);
    expect(bandTones.slate.surface).toMatch(/\bon-slate\b/);
    expect(read("app/globals.css")).toMatch(/\.on-slate\s*\{\s*--focus-ring:\s*var\(--color-ink\);/);
  });
});

describe("the band as drawn", () => {
  const html = (slug: string) =>
    renderToStaticMarkup(createElement(NextProjectBand, { next: projectsWithPages().find((p) => p.slug === slug)! }));

  it("is slate for two robots, and tells the opening layer to finish in ink", () => {
    const h = html("two-robots");
    const band = h.match(/^<a [^>]*class="([^"]*)"/)![1];
    expect(band).toMatch(/\bbg-slate\b/);
    expect(band).not.toMatch(/\bbg-ink\b/);
    // The expand icon is the ink one.
    expect(h).toMatch(/class="[^"]*size-\[46px\][^"]*\bbg-ink text-paper\b/);
    expect(h).toContain(`data-end-colour="${themeColour("ink")}"`);
  });

  it("keeps each other project's colour", () => {
    for (const p of projectsWithPages().filter((x) => x.colour !== FOOTER_TONE)) {
      const h = html(p.slug);
      expect(h).toMatch(new RegExp(`class="[^"]*\\bbg-${p.colour}\\b`));
      expect(h).toContain(`data-end-colour="${themeColour(p.colour!)}"`);
    }
  });
});
