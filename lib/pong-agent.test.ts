import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { agentMove, choose, loadAgent, observe, outputs, type AgentFile } from "./pong-agent";
import { newGame, type Game } from "./pong";

/*
 * The website's agent, checked against moments of play recorded in Python (pong-agent/export.py):
 * the same inputs, the same outputs and the same move.
 */

type Moment = {
  tick: number;
  ball: { x: number; y: number; vx: number; vy: number };
  own_paddle: number;
  other_paddle: number;
  inputs: number[];
  outputs: number[];
  action: number;
};

const read = <T,>(path: string): T => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")) as T;
const recorded = read<{ copy: number; moments: Moment[] }>("../pong-agent/moments.json");
const agent = loadAgent(read<AgentFile>("../pong-agent/weights.json"));

/** The game as it was at a recorded moment. */
const gameAt = (m: Moment): Game => ({ ...newGame(), ball: { ...m.ball }, you: m.other_paddle, them: m.own_paddle });

describe("the trained agent in TypeScript", () => {
  it("is the copy trained for 10 million steps, 6 inputs to 64, 64 and 3", () => {
    expect(recorded.copy).toBe(10_000_000);
    expect(agent.layers.map((l) => [l.rows, l.cols])).toEqual([[6, 64], [64, 64], [64, 3]]);
  });

  it("has 20 recorded moments, with every move", () => {
    expect(recorded.moments).toHaveLength(20);
    expect(new Set(recorded.moments.map((m) => m.action)).size).toBe(3);
  });

  it("sees the same inputs, gives the same outputs and picks the same move", () => {
    for (const m of recorded.moments) {
      const g = gameAt(m);
      const inputs = observe(g);
      inputs.forEach((x, i) => expect(Math.abs(x - m.inputs[i]), `tick ${m.tick}, input ${i}`).toBeLessThan(1e-12));
      outputs(agent, inputs).forEach((o, i) => expect(Math.abs(o - m.outputs[i]), `tick ${m.tick}, output ${i}`).toBeLessThan(1e-9));
      expect(choose(agent, inputs), `tick ${m.tick}`).toBe(m.action);
      expect(agentMove(agent, g)).toBe([0, -6, 6][m.action]);
    }
  });
});
