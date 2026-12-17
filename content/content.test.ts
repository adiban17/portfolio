import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { missingCardParts, projectsWithPages, publishedProjects, visibleCategories } from "@/lib/content";
import { mosaicCards } from "@/lib/mosaic";
import { home } from "./home";
import * as navigation from "./navigation";
import { experience } from "./experience";
import { now } from "./now";
import { pages } from "./pages";
import * as profile from "./profile";
import { filterAll, pongPractice, projectLabels, projects } from "./projects";
import { resume } from "./resume";

const published = publishedProjects();
const content = {
  home,
  navigation: { ...navigation },
  experience,
  now,
  pages,
  profile: { ...profile },
  projects: published,
  categories: visibleCategories(),
  filterAll,
  pongPractice,
  projectLabels,
  resume,
};

type Found = { path: string; key: string; value: string };

function strings(value: unknown, path: string, key = ""): Found[] {
  if (typeof value === "string") return [{ path, key, value }];
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([k, v]) => strings(v, `${path}.${k}`, k));
}

const all = strings(content, "content");
const linkKeys = new Set(["href", "repo", "link", "github", "linkedin", "email", "mailto"]);
const failing = (bad: (f: Found) => boolean) => all.filter(bad).map((f) => `${f.path}: ${f.value}`);

describe("published content", () => {
  it("is actually being read", () => {
    expect(all.length).toBeGreaterThan(200);
  });

  it("has no square brackets", () => {
    expect(failing((f) => /[[\]]/.test(f.value))).toEqual([]);
  });

  it("has no TODO", () => {
    expect(failing((f) => /\bTODO\b/i.test(f.value))).toEqual([]);
  });

  it('never says "Marsh McLennan"', () => {
    expect(failing((f) => /marsh[\s\p{P}&]*(and\s+)?mclennan/iu.test(f.value))).toEqual([]);
  });

  it("has no empty links", () => {
    expect(failing((f) => linkKeys.has(f.key) && ["", "#", "mailto:"].includes(f.value.trim()))).toEqual([]);
  });
});

describe("projects", () => {
  it("each have their own slug", () => {
    const slugs = projects.map((p) => p.slug);
    expect(slugs.filter((s, i) => slugs.indexOf(s) !== i)).toEqual([]);
  });

  it("only link on to a published project that has a page", () => {
    const withPage = new Set(published.filter((p) => p.page).map((p) => p.slug));
    const broken = published.filter((p) => p.page && !withPage.has(p.page.next));
    expect(broken.map((p) => `${p.slug} -> ${p.page?.next}`)).toEqual([]);
  });

  it("put every result under a section that exists", () => {
    for (const p of published) {
      const headings = p.sections.map((s) => s.heading);
      for (const r of p.results) expect(headings).toContain(r.section);
    }
  });
});

describe("home page cards", () => {
  it("each open a project that has its own page", () => {
    const withPage = new Set(projectsWithPages().map((p) => p.slug));
    expect(mosaicCards.map((c) => c.id).filter((id) => !withPage.has(id))).toEqual([]);
  });

  it("have every part they show filled in", () => {
    expect(missingCardParts()).toEqual([]);
  });

  it("draw Quorum's squares from the same numbers its sentence gives", () => {
    const quorum = projects.find((p) => p.slug === "quorum")!;
    const { right, blank } = quorum.home!.score!;
    const sentence = String(quorum.demo!.homeScore);
    for (const n of [right + blank, right, blank]) expect(sentence).toContain(String(n));
  });

  it("only point at media that exists", () => {
    const media = all.filter((f) => f.value.startsWith("/media/")).map((f) => f.value);
    expect(media.length).toBeGreaterThan(0);
    expect(media.filter((m) => !existsSync(new URL(`../public${m}`, import.meta.url)))).toEqual([]);
  });
});
