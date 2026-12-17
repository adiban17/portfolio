import type { Metadata } from "next";
import { afterEach, describe, expect, it, vi } from "vitest";

// next/font only works inside Next's compiler.
vi.mock("./fonts", () => ({
  hanken: { variable: "" },
  newsreader: { variable: "" },
}));

const pages = {
  "/": () => import("./page"),
  "/experience": () => import("./experience/page"),
  "/now": () => import("./now/page"),
  "/projects": () => import("./projects/page"),
  "/resume": () => import("./resume/page"),
  "/style": () => import("./style/page"),
  "/projects/quorum": async () => ({
    metadata: await (await import("./projects/[slug]/page")).generateMetadata({ params: Promise.resolve({ slug: "quorum" }) } as never),
  }),
};

/** What a page ends up with: its own `robots` if it sets one, else the root layout's. */
async function robotsFor(path: keyof typeof pages, siteLive: boolean) {
  vi.resetModules();
  vi.doMock("@/content/profile", async (importOriginal) => {
    const real = await importOriginal<typeof import("@/content/profile")>();
    return { ...real, profile: { ...real.profile, siteLive } };
  });
  const layout = await import("./layout");
  const page = (await pages[path]()) as { metadata?: Metadata };
  return { ...layout.metadata, ...page.metadata }.robots;
}

afterEach(() => {
  vi.doUnmock("@/content/profile");
});

const paths = Object.keys(pages) as (keyof typeof pages)[];
const hidden = { index: false, follow: false };

describe("while siteLive is false", () => {
  it.each(paths)("%s is noindex, nofollow", async (path) => {
    expect(await robotsFor(path, false)).toEqual(hidden);
  });
});

describe("when siteLive is true", () => {
  it.each(paths.filter((p) => p !== "/style"))("%s is indexed normally", async (path) => {
    expect(await robotsFor(path, true)).toBeUndefined();
  });

  it("/style stays noindex, nofollow", async () => {
    expect(await robotsFor("/style", true)).toEqual(hidden);
  });
});

describe("the X-Robots-Tag header", () => {
  it("asks search engines to skip every file before launch", async () => {
    const { robotsHeaders } = await import("../next.config");
    expect(robotsHeaders(false)).toEqual([
      { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ]);
  });

  it("goes away once the site is live", async () => {
    const { robotsHeaders } = await import("../next.config");
    expect(robotsHeaders(true)).toEqual([]);
  });
});
