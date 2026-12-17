import { afterEach, describe, expect, it, vi } from "vitest";
import { profile } from "@/content/profile";
import sitemap from "./sitemap";

const base = profile.siteUrl;

describe("the site map", () => {
  it("lists every public page by its preferred address, and nothing else", () => {
    expect(sitemap().map((e) => e.url)).toEqual([
      base,
      `${base}/projects`,
      `${base}/experience`,
      `${base}/resume`,
      `${base}/now`,
      `${base}/projects/quorum`,
      `${base}/projects/world-model`,
      `${base}/projects/two-robots`,
      `${base}/projects/ping-pong`,
      `${base}/projects/grokking`,
    ]);
  });

  it("has no filters, working pages or invented dates", () => {
    for (const e of sitemap()) {
      expect(e.url).not.toMatch(/[?#]|\/style|kaze/);
      expect(e.lastModified).toBeUndefined();
    }
  });
});

async function robotsWith(siteLive: boolean) {
  vi.resetModules();
  vi.doMock("@/content/profile", async (importOriginal) => {
    const real = await importOriginal<typeof import("@/content/profile")>();
    return { ...real, profile: { ...real.profile, siteLive } };
  });
  return (await import("./robots")).default();
}

afterEach(() => {
  vi.doUnmock("@/content/profile");
});

describe("robots.txt", () => {
  it("lets crawlers in before launch, so they can read the noindex, but offers no site map", async () => {
    const r = await robotsWith(false);
    expect(r.rules).toEqual({ userAgent: "*", allow: "/" });
    expect(r.sitemap).toBeUndefined();
  });

  it("points to the site map once the site is live", async () => {
    expect((await robotsWith(true)).sitemap).toBe(`${base}/sitemap.xml`);
  });
});
