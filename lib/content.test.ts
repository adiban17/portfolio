import { describe, expect, it } from "vitest";
import { projects, type Project } from "@/content/projects";
import { cardLink, chosenFilter, filterHref, missingCardParts, projectsIn, publishedProjects, shownOtherRole, visibleCategories } from "./content";

const project = (over: Partial<Project>): Project => ({
  slug: "a",
  title: "A project",
  category: "learning",
  summary: "What it does.",
  tools: [],
  facts: [],
  sections: [],
  results: [],
  ...over,
});

describe("publishedProjects", () => {
  it("hides a project with no name", () => {
    expect(publishedProjects([project({ title: " " })])).toEqual([]);
  });

  it("hides a project with no description", () => {
    expect(publishedProjects([project({ summary: "" })])).toEqual([]);
  });

  it("keeps a project that is only missing a date, link or sections", () => {
    const p = project({});
    expect(publishedProjects([p])).toEqual([p]);
  });
});

describe("visibleCategories", () => {
  it("leaves out a category with nothing in it", () => {
    expect(visibleCategories([project({})]).map((c) => c.id)).toEqual(["learning"]);
  });

  it("leaves out a category whose only project is unpublished", () => {
    expect(visibleCategories([project({ title: "" })])).toEqual([]);
  });
});

describe("missingCardParts", () => {
  it("names a card field that is empty or absent", () => {
    const withGap = projects.map((p) =>
      p.slug === "two-robots" ? { ...p, demo: { ...p.demo, armClip: " " } } : p.slug === "quorum" ? { ...p, home: { summary: "x" } } : p,
    );
    expect(missingCardParts(withGap)).toEqual(["two-robots.demo.armClip", "quorum.home.score"]);
  });

  it("names a card whose project is unpublished", () => {
    const hidden = projects.map((p) => (p.slug === "ping-pong" ? { ...p, title: "" } : p));
    expect(missingCardParts(hidden)).toEqual(["ping-pong"]);
  });
});

describe("chosenFilter, as /projects uses it", () => {
  /** The categories /projects shows: the visible ones. */
  const shown = (all: readonly Project[] = projects) => visibleCategories(all).map((c) => c.id);

  it("picks a category that has projects", () => {
    expect(chosenFilter("learning", shown())).toBe("learning");
    expect(chosenFilter("machine-learning", shown())).toBe("machine-learning");
  });

  it("shows everything for no type, an unknown one or a near miss", () => {
    for (const t of [undefined, null, "", "nonsense", "Learning", "all"]) expect(chosenFilter(t, shown())).toBe("all");
  });

  it("shows everything for a category that is hidden because it is empty", () => {
    expect(chosenFilter("hackathons", shown([project({ category: "learning" })]))).toBe("all");
  });
});

describe("filterHref", () => {
  it("keeps the filter in the address", () => {
    expect(filterHref("all")).toBe("/projects");
    expect(filterHref("learning")).toBe("/projects?type=learning");
  });
});

describe("projectsIn", () => {
  it("keeps content order and leaves out unpublished projects", () => {
    const list = [project({ slug: "x" }), project({ slug: "y", title: "" }), project({ slug: "z" }), project({ slug: "w", category: "hackathons" })];
    expect(projectsIn("learning", list).map((p) => p.slug)).toEqual(["x", "z"]);
  });
});

describe("cardLink", () => {
  it("opens the project's own page when it has one", () => {
    expect(cardLink(project({ slug: "grokking", page: { lead: "l", next: "quorum" }, link: "https://x.test" }))).toEqual({ kind: "page", href: "/projects/grokking" });
  });

  it("goes to the outside link when there is no page", () => {
    expect(cardLink(project({ link: "https://example.com" }))).toEqual({ kind: "external", href: "https://example.com" });
  });

  it("goes nowhere with neither", () => {
    expect(cardLink(project({ link: " " }))).toEqual({ kind: "none" });
    expect(cardLink(projects.find((p) => p.slug === "kaze")!)).toEqual({ kind: "none" });
  });
});

describe("shownOtherRole", () => {
  it("shows a role that has been filled in", () => {
    expect(shownOtherRole({ otherRole: { title: "Tutor", text: "Taught maths." } })).toEqual({ title: "Tutor", text: "Taught maths." });
  });
  it("hides a missing, blank, TODO or bracketed role", () => {
    expect(shownOtherRole({})).toBeUndefined();
    expect(shownOtherRole({ otherRole: { title: " ", text: "x" } })).toBeUndefined();
    expect(shownOtherRole({ otherRole: { title: "Club", text: "TODO" } })).toBeUndefined();
    expect(shownOtherRole({ otherRole: { title: "[Another role]", text: "x" } })).toBeUndefined();
  });
});
