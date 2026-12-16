import { describe, expect, it } from "vitest";
import type { Project } from "@/content/projects";
import { publishedProjects, visibleCategories } from "./content";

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
