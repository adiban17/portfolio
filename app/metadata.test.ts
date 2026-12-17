import type { Metadata } from "next";
import { describe, expect, it, vi } from "vitest";
import { experience } from "@/content/experience";
import { notFoundPage } from "@/content/pages";
import { profile } from "@/content/profile";
import { projectsWithPages, isFilledIn } from "@/lib/content";
import { mainPreview } from "@/lib/seo";

// next/font only works inside Next's compiler.
vi.mock("./fonts", () => ({ hanken: { variable: "" }, newsreader: { variable: "" } }));

const slugs = projectsWithPages().map((p) => p.slug);

/** Each public page's metadata, by path. */
async function metadataFor(path: string): Promise<Metadata> {
  const fixed: Record<string, () => Promise<{ metadata: Metadata }>> = {
    "/": () => import("./page"),
    "/projects": () => import("./projects/page"),
    "/experience": () => import("./experience/page"),
    "/resume": () => import("./resume/page"),
    "/now": () => import("./now/page"),
  };
  if (fixed[path]) return (await fixed[path]()).metadata;
  const slug = path.replace("/projects/", "");
  const { generateMetadata } = await import("./projects/[slug]/page");
  return generateMetadata({ params: Promise.resolve({ slug }) } as never);
}

const titleOf = (m: Metadata) => {
  const t = m.title;
  if (typeof t === "string") return t;
  if (t && typeof t === "object" && "absolute" in t) return t.absolute;
  throw new Error("No title");
};

const paths = ["/", "/projects", "/experience", "/resume", "/now", ...slugs.map((s) => `/projects/${s}`)];

describe("every public page", () => {
  it("is all here: five pages and the five project pages", () => {
    expect(slugs).toEqual(["quorum", "world-model", "two-robots", "ping-pong", "grokking"]);
  });

  it.each(paths)("%s has a filled-in title and description", async (path) => {
    const m = await metadataFor(path);
    expect(isFilledIn(titleOf(m))).toBe(true);
    expect(isFilledIn(m.description ?? "")).toBe(true);
    expect(m.description!.length).toBeLessThanOrEqual(160);
  });

  it.each(paths)("%s has its own preferred address, also used for link previews", async (path) => {
    const m = await metadataFor(path);
    const url = path === "/" ? profile.siteUrl : `${profile.siteUrl}${path}`;
    expect(m.alternates?.canonical).toBe(url);
    expect((m.openGraph as { url?: string }).url).toBe(url);
    expect(m.openGraph?.title).toBeTruthy();
    expect(m.openGraph?.description).toBe(m.description);
  });

  it.each(paths)("%s has a link preview image", async (path) => {
    const m = await metadataFor(path);
    const own = path === "/" || path.startsWith("/projects/");
    // Home and project pages have an opengraph-image file next to them; the rest name the main one.
    expect(m.openGraph?.images).toEqual(own ? undefined : [mainPreview]);
  });

  it("titles and descriptions are all different", async () => {
    const all = await Promise.all(paths.map(metadataFor));
    expect(new Set(all.map(titleOf)).size).toBe(paths.length);
    expect(new Set(all.map((m) => m.description)).size).toBe(paths.length);
  });

  it("the home page title is just my name", async () => {
    expect((await metadataFor("/")).title).toEqual({ absolute: profile.name });
  });

  it("project pages use the project's title and one-line summary", async () => {
    for (const p of projectsWithPages()) {
      const m = await metadataFor(`/projects/${p.slug}`);
      expect(m.title).toBe(p.title);
      expect(m.description).toBe(p.summary);
    }
  });

  it("/experience takes its number from the experience content", async () => {
    expect((await metadataFor("/experience")).description).toContain(experience.role.results.items[0].value);
  });

  it("an unknown project gets the 404 page's title and text", async () => {
    expect(await metadataFor("/projects/not-a-project")).toEqual({ title: notFoundPage.title, description: notFoundPage.text });
  });
});

describe("the 404 page", () => {
  it("has the agreed title and text", async () => {
    const { metadata } = await import("./not-found");
    expect(metadata.title).toBe("I can’t place this one");
    expect(metadata.description).toBe("The page may have moved, or the link has a typo.");
    expect(notFoundPage.homeButton).toBe("Go home");
    expect(notFoundPage.projectsButton).toBe("See the projects");
  });
});

describe("the site address", () => {
  it("is one absolute https address with no slash at the end", () => {
    expect(profile.siteUrl).toMatch(/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/);
    expect(profile.siteUrl).not.toMatch(/PASTE|LINK-HERE|example/i);
  });

  it("is the base for every relative link in the root metadata", async () => {
    const { metadata } = await import("./layout");
    expect(String(metadata.metadataBase)).toBe(`${profile.siteUrl}/`);
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
  });
});
