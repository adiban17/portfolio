import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PADDLE, newGame, step, winner, type Game } from "@/lib/pong";

/*
 * Checks that pong-agent/pong.py, the Python copy of the rules the agent trains on, plays exactly
 * the same game as lib/pong.ts. make_parity.py plays games in Python and saves every tick; here the
 * same games are played again in TypeScript and every number is compared.
 */

type SimSpec = { kind: "sim"; seed: number; game: number; delay: number; error: number; speed: number };
type PerfectSpec = { kind: "perfect"; offset: number };
type ParityGame = { name: string; player: SimSpec | PerfectSpec; ticks: number[][]; moves?: number[] };
type Level = { delay: number; error: number; speed: number };

const read = <T,>(name: string): T => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8")) as T;
const parity = read<{ state: string[]; games: ParityGame[] }>("./parity.json");
const levels = read<Record<"beginner" | "average" | "good", Level>>("./levels.json");

type Player = (g: Game, seen: number[]) => number;

/** mulberry32, copied from lib/pong.test.ts. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** averagePlayer, copied from lib/pong.test.ts. */
function simPlayer(random: () => number, { delay = 15, error = 16, speed = 9 } = {}): Player {
  let offset = 0;
  let direction = 0;
  return (g, seen) => {
    const d = Math.sign(g.ball.vx);
    if (d !== direction) {
      direction = d;
      offset = (random() * 2 - 1) * error;
    }
    const y = seen[Math.max(0, seen.length - 1 - delay)];
    const target = y - PADDLE.height / 2 + offset;
    return g.you + Math.max(-speed, Math.min(speed, target - g.you));
  };
}

const state = (g: Game) => [
  g.ball.x, g.ball.y, g.ball.vx, g.ball.vy, g.you, g.them,
  g.score.you, g.score.them, g.rallyHits, g.serves, g.over ? 1 : 0,
];

/** Plays a whole game, like playGame in lib/pong.test.ts, keeping every tick. With `moves`, an agent's
 * recorded choices move the right paddle in place of the stand-in. */
function play(player: Player, moves?: number[]) {
  let g = newGame();
  const seen: number[] = [];
  const ticks: number[][] = [];
  for (let t = 0; t < 200_000 && !g.over; t++) {
    seen.push(g.ball.y);
    if (seen.length > 60) seen.shift();
    g = moves ? step(g, player(g, seen), moves[t]) : step(g, player(g, seen));
    ticks.push(state(g));
  }
  return { game: g, ticks };
}

/** The same game again in TypeScript. Simulated players replay any earlier games from their seed first. */
function replay(spec: SimSpec | PerfectSpec, moves?: number[]) {
  if (spec.kind === "perfect") return play((g) => g.ball.y - PADDLE.height / 2 + spec.offset).ticks;
  const random = seeded(spec.seed);
  let ticks: number[][] = [];
  for (let k = 0; k <= spec.game; k++) ticks = play(simPlayer(random, spec), k === spec.game ? moves : undefined).ticks;
  return ticks;
}

describe("the Python copy of the rules", () => {
  it("uses the same list of numbers", () => {
    expect(parity.state).toEqual(["x", "y", "vx", "vy", "you", "them", "scoreYou", "scoreThem", "rallyHits", "serves", "over"]);
  });

  it("includes games with an agent on the right paddle", () => {
    expect(parity.games.filter((g) => g.moves).length).toBeGreaterThanOrEqual(2);
  });

  it("uses the average player from lib/pong.test.ts", () => {
    expect(levels.average).toEqual({ delay: 15, error: 16, speed: 9 });
  });

  it.each(parity.games.map((g) => [g.name, g] as const))("plays the same game, tick for tick: %s", (_, game) => {
    const ts = replay(game.player, game.moves);
    expect(ts.length).toBe(game.ticks.length);
    let first: string | null = null;
    for (let t = 0; t < ts.length && first === null; t++) {
      for (let i = 0; i < ts[t].length; i++) {
        if (ts[t][i] !== game.ticks[t][i]) {
          first = `tick ${t}, ${parity.state[i]}: TypeScript ${ts[t][i]}, Python ${game.ticks[t][i]}`;
          break;
        }
      }
    }
    expect(first).toBeNull();
  });
});

describe("the simulated players the agent is tested against", () => {
  const winRate = (level: Level, seed: number) => {
    const random = seeded(seed);
    let won = 0;
    for (let i = 0; i < 1000; i++) if (winner(play(simPlayer(random, level)).game) === "you") won++;
    return won / 1000;
  };

  it("a beginner wins about 20% of games against the stand-in", () => {
    const r = winRate(levels.beginner, 20261217);
    expect(r).toBeGreaterThanOrEqual(0.15);
    expect(r).toBeLessThanOrEqual(0.25);
  });

  it("a good player wins about 80% of games against the stand-in", () => {
    const r = winRate(levels.good, 20261217);
    expect(r).toBeGreaterThanOrEqual(0.75);
    expect(r).toBeLessThanOrEqual(0.85);
  });
});
