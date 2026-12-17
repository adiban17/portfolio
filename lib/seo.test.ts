import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import { absoluteUrl, jsonLdText, personJsonLd } from "./seo";

describe("structured data", () => {
  const [person, site] = personJsonLd()["@graph"];

  it("says who I am, with my GitHub and LinkedIn", () => {
    expect(person["@type"]).toBe("Person");
    expect(person.name).toBe(profile.name);
    expect(person.url).toBe(profile.siteUrl);
    expect(person.sameAs).toEqual([profile.github, profile.linkedin]);
  });

  it("lists my college as an affiliation, not as a place I graduated from", () => {
    expect(person).toHaveProperty("affiliation", { "@type": "CollegeOrUniversity", name: profile.education.college });
    expect(person).not.toHaveProperty("alumniOf");
  });

  it("names the site's author", () => {
    expect(site.author).toEqual({ "@id": person["@id"] });
  });

  it("is valid JSON that can't close its script tag", () => {
    const text = jsonLdText({ a: "</script><b>" });
    expect(text).not.toContain("<");
    expect(JSON.parse(text)).toEqual({ a: "</script><b>" });
  });
});

describe("absoluteUrl", () => {
  it("joins paths onto the site address", () => {
    expect(absoluteUrl("/")).toBe(profile.siteUrl);
    expect(absoluteUrl("/now")).toBe(`${profile.siteUrl}/now`);
  });
});
