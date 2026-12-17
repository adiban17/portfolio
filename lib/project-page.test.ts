import { describe, expect, it } from "vitest";
import { projects, type Project } from "@/content/projects";
import {
  angleOf,
  barWidth,
  modGridReady,
  nextProject,
  quorumStepsReady,
  robotClipsReady,
  resultsFor,
  stepBasis,
  stepColours,
  tallyLayout,
  stepLabel,
  visibleFacts,
  worldModelFramesReady,
} from "./project-page";
import { packetLayout, packetOffsets, showsLabels, showsTicks } from "./quorum-packet";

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

const quorum = projects.find((p) => p.slug === "quorum")!;

describe("stepColours", () => {
  it("follows the spec for 3, 4 and 5 steps", () => {
    expect(stepColours(3).map((c) => c.background)).toEqual(["bg-step-1", "bg-slate", "bg-ink"]);
    expect(stepColours(4).map((c) => c.background)).toEqual(["bg-step-1", "bg-step-4-2", "bg-slate", "bg-ink"]);
    expect(stepColours(5).map((c) => c.background)).toEqual([
      "bg-step-1",
      "bg-step-5-2",
      "bg-step-5-3",
      "bg-slate",
      "bg-ink",
    ]);
  });

  it("puts white text only on ink", () => {
    for (const n of [1, 2, 3, 4, 5, 7]) {
      for (const c of stepColours(n)) expect(c.text === "text-paper").toBe(c.background === "bg-ink");
    }
  });

  it("always gives one colour per step, ending in ink", () => {
    for (const n of [1, 2, 6, 7]) {
      const list = stepColours(n);
      expect(list).toHaveLength(n);
      expect(list.at(-1)!.background).toBe("bg-ink");
    }
    expect(stepColours(0)).toEqual([]);
  });
});

describe("nextProject", () => {
  it("follows the order Quorum, world model, two robots, ping pong, grokking, Quorum", () => {
    const order = ["quorum"];
    for (let i = 0; i < 5; i++) order.push(nextProject(projects.find((p) => p.slug === order.at(-1))!)!.slug);
    expect(order).toEqual(["quorum", "world-model", "two-robots", "ping-pong", "grokking", "quorum"]);
  });

  it("is nothing when the next project is unpublished or has no page", () => {
    const a = project({ page: { lead: "Lead.", next: "b" } });
    expect(nextProject(a, [a, project({ slug: "b", title: "", page: { lead: "x", next: "a" } })])).toBeUndefined();
    expect(nextProject(a, [a, project({ slug: "b" })])).toBeUndefined();
    expect(nextProject(a, [a])).toBeUndefined();
  });
});

describe("visibleFacts", () => {
  it("hides facts with no value and links with no address", () => {
    const p = project({
      facts: [
        { label: "Built", value: "2026" },
        { label: "Data", value: " " },
        { label: "Code", value: "On GitHub", href: "#" },
        { label: "Paper", value: "Here", href: "" },
      ],
    });
    expect(visibleFacts(p).map((f) => f.label)).toEqual(["Built"]);
  });

  it("keeps all four of Quorum's", () => {
    expect(visibleFacts(quorum)).toHaveLength(4);
  });
});

describe("resultsFor", () => {
  it("returns the groups for one section only, without empty ones", () => {
    const p = project({
      results: [
        { section: "One", items: [{ label: "x", value: "1%" }] },
        { section: "Two", items: [{ label: "y", value: "2%" }] },
        { section: "One", items: [] },
      ],
    });
    expect(resultsFor(p, "One")).toEqual([{ section: "One", items: [{ label: "x", value: "1%" }] }]);
    expect(resultsFor(p, "Three")).toEqual([]);
  });

  it("marks one highlighted bar in each group that has one", () => {
    for (const p of projects) {
      for (const r of p.results) expect(r.items.filter((i) => i.highlight).length).toBeLessThanOrEqual(1);
    }
  });
});

describe("tallyLayout", () => {
  it("matches Quorum's page: 118 squares, 30 to a row, in a 656 × 84 drawing", () => {
    const t = tallyLayout(118, 30, 18, 22);
    expect(t.squares).toHaveLength(118);
    expect(t.width).toBe(656);
    expect(t.height).toBe(84);
    expect(t.squares[30]).toEqual({ x: 0, y: 22 });
    expect(t.squares[117]).toEqual({ x: 594, y: 66 });
  });

  it("is empty for no squares", () => {
    expect(tallyLayout(0, 30, 18, 22)).toEqual({ width: 0, height: 0, squares: [] });
  });
});

describe("Quorum's packet", () => {
  it("starts each document where the design does, and spreads to 788 wide", () => {
    expect(packetLayout()).toEqual({ starts: [0, 244, 305, 366, 488], width: 788 });
  });

  it("sits in the middle when it arrives, then spreads 30 apart", () => {
    expect(packetOffsets(0)).toEqual([60, 60, 60, 60, 60]);
    for (const step of [1, 2, 3]) expect(packetOffsets(step)).toEqual([0, 30, 60, 90, 120]);
  });

  it("names the documents from Labels and ticks the figures at Checks", () => {
    expect([0, 1, 2, 3].map(showsLabels)).toEqual([false, false, true, true]);
    expect([0, 1, 2, 3].map(showsTicks)).toEqual([false, false, false, true]);
  });
});

describe("quorumStepsReady", () => {
  it("is true for Quorum as written", () => {
    expect(quorumStepsReady(quorum)).toBe(true);
  });

  it("is false when any of its words is missing", () => {
    const without = (key: string, value: string | readonly string[]) =>
      quorumStepsReady({ ...quorum, demo: { ...quorum.demo, [key]: value } });
    expect(without("label", "")).toBe(false);
    expect(without("packetAlt", " ")).toBe(false);
    expect(without("steps", ["Arrives", "Splits", "Labels"])).toBe(false);
    expect(without("captions", ["a", "b", "", "d"])).toBe(false);
    expect(without("documents", ["10-K"])).toBe(false);
    expect(without("figures", [])).toBe(false);
  });
});

describe("barWidth", () => {
  it("reads a percentage", () => {
    expect(barWidth("67.5%")).toBe(67.5);
    expect(barWidth(" 1.3 % ")).toBe(1.3);
    expect(barWidth("100%")).toBe(100);
  });

  it("is nothing for anything else", () => {
    expect(barWidth("0.92 F1")).toBeUndefined();
    expect(barWidth("")).toBeUndefined();
  });
});

const worldModel = projects.find((p) => p.slug === "world-model")!;

describe("worldModelFramesReady", () => {
  it("is true for the world model as written", () => {
    expect(worldModelFramesReady(worldModel)).toBe(true);
  });

  it("is false when any of its words is missing", () => {
    const without = (key: string) => worldModelFramesReady({ ...worldModel, demo: { ...worldModel.demo, [key]: " " } });
    expect(without("realStrip")).toBe(false);
    expect(without("stepsAhead")).toBe(false);
    expect(without("imaginedAlt")).toBe(false);
    expect(without("sliderLabel")).toBe(false);
    expect(worldModelFramesReady({ ...worldModel, demo: undefined })).toBe(false);
  });
});

describe("stepLabel", () => {
  const words = { startingFrame: "Starting frame", stepAhead: "step ahead", stepsAhead: "steps ahead" };
  it("names the starting frame, one step, and many steps", () => {
    expect(stepLabel(0, words)).toBe("Starting frame");
    expect(stepLabel(1, words)).toBe("1 step ahead");
    expect(stepLabel(6, words)).toBe("6 steps ahead");
    expect(stepLabel(10, words)).toBe("10 steps ahead");
  });
});

describe("angleOf", () => {
  it("reads an angle in degrees", () => {
    expect(angleOf("7.0°")).toBe(7);
    expect(angleOf(" 36.2 ° ")).toBe(36.2);
    expect(angleOf("60.2°")).toBe(60.2);
  });

  it("is nothing for anything else", () => {
    expect(angleOf("60.2")).toBeUndefined();
    expect(angleOf("")).toBeUndefined();
  });

  it("reads every angle on the world model page", () => {
    const figures = worldModel.sections.flatMap((s) => s.blocks).flatMap((b) => (b.kind === "figures" ? b.items : []));
    expect(figures.map((f) => angleOf(f.value))).toEqual([7, 36.2, 60.2]);
  });
});

const twoRobots = projects.find((p) => p.slug === "two-robots")!;

describe("robotClipsReady", () => {
  it("is true for the two robots as written", () => {
    expect(robotClipsReady(twoRobots)).toBe(true);
  });

  it("is false when any of its words is missing", () => {
    const without = (key: string) => robotClipsReady({ ...twoRobots, demo: { ...twoRobots.demo, [key]: "" } });
    expect(without("armClip")).toBe(false);
    expect(without("pusherStill")).toBe(false);
    expect(without("caption")).toBe(false);
    expect(without("play")).toBe(false);
  });
});

describe("stepBasis", () => {
  it("pairs four steps and keeps others in a row", () => {
    expect(stepBasis(4)).toBe("pair");
    expect(stepBasis(3)).toBe("row");
    expect(stepBasis(5)).toBe("row");
  });
});

describe("two robots results", () => {
  it("come after the words, with the best of each group in ink", () => {
    expect(twoRobots.results.map((r) => r.place)).toEqual(["after", "after"]);
    expect(twoRobots.results.map((r) => r.items.find((i) => i.highlight)?.value)).toEqual(["68.0%", "22.7%"]);
  });
});

describe("modGridReady", () => {
  const grokking = projects.find((p) => p.slug === "grokking")!;

  it("is true for grokking as written", () => {
    expect(modGridReady(grokking)).toBe(true);
  });

  it("is false when any of its words is missing", () => {
    const without = (key: string) => modGridReady({ ...grokking, demo: { ...grokking.demo, [key]: "" } });
    expect(without("label")).toBe(false);
    expect(without("gridAlt")).toBe(false);
    expect(without("slider")).toBe(false);
    expect(without("sliderLabel")).toBe(false);
  });
});
