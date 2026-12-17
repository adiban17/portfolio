import { describe, expect, it } from "vitest";
import { projectsWithPages } from "@/lib/content";
import { homeLayout, insideSafeArea, OG_SIZE, projectLayout, SAFE, toneColours } from "@/lib/og";
import { themeColour } from "@/lib/theme";
import * as home from "./opengraph-image";
import * as project from "./projects/[slug]/opengraph-image";

/** Width and height from a PNG's header, or null if it isn't a PNG. */
async function pngSize(res: Response) {
  const b = Buffer.from(await res.arrayBuffer());
  if (b.subarray(1, 4).toString() !== "PNG") return null;
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe("the main link preview", () => {
  it("is a 1200 × 630 PNG with alt text", async () => {
    expect(home.size).toEqual({ width: 1200, height: 630 });
    expect(home.contentType).toBe("image/png");
    expect(home.alt.length).toBeGreaterThan(20);
    expect(await pngSize(await home.default())).toEqual(OG_SIZE);
  }, 20_000);

  it("keeps ADITYA and the headline inside the safe area", () => {
    const l = homeLayout();
    expect(insideSafeArea(l.letters)).toBe(true);
    expect(insideSafeArea(l.headline)).toBe(true);
  });

  it("colours both A's green and nothing else", () => {
    const l = homeLayout();
    expect(l.word.glyphs.map((g) => g.letter).join("")).toBe("ADITYA");
    expect(l.green).toEqual([true, false, false, false, false, true]);
  });
});

describe("project link previews", () => {
  const all = projectsWithPages();

  it("exist for every project page and no other", () => {
    expect(project.generateStaticParams()).toEqual(all.map((p) => ({ slug: p.slug })));
  });

  it.each(all.map((p) => p.slug))("%s is a 1200 × 630 PNG named after the project", async (slug) => {
    const p = all.find((x) => x.slug === slug)!;
    const [meta] = await project.generateImageMetadata(params(slug));
    expect(meta.size).toEqual(OG_SIZE);
    expect(meta.contentType).toBe("image/png");
    expect(meta.alt).toContain(p.title);
    expect(await pngSize(await project.default(params(slug)))).toEqual(OG_SIZE);
  }, 20_000);

  it("sit on their project's colour, with white text only on ink and blue", () => {
    for (const p of all) {
      const c = toneColours(p.colour!);
      expect(c.background).toBe(themeColour(p.colour!));
      expect(c.text).toBe(themeColour(p.colour === "ink" || p.colour === "blue" ? "paper" : "ink"));
    }
  });

  it("keep my name and the title inside the safe area", () => {
    const l = projectLayout();
    expect(insideSafeArea(l.name)).toBe(true);
    expect(insideSafeArea(l.title)).toBe(true);
  });

  it("answer 404 for an unknown project", async () => {
    expect((await project.default(params("nope"))).status).toBe(404);
  });
});

describe("the safe area", () => {
  it("leaves a margin on every side", () => {
    expect(SAFE.x).toBeGreaterThanOrEqual(64);
    expect(SAFE.y).toBeGreaterThanOrEqual(48);
  });
});
