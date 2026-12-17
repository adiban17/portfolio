import { describe, expect, it } from "vitest";
import {
  AGENT_STEP,
  BALL_RADIUS,
  PADDLE,
  PADDLE_MAX,
  POINTS_TO_WIN,
  RALLY_LIMIT,
  TABLE,
  TOP_SPEED,
  newGame,
  step,
  winner,
  type Ball,
  type Game,
} from "./pong";

/** A player: given the game and the ball's recent heights (newest last), where they put their paddle's top edge. */
type Player = (g: Game, seen: number[]) => number;

const MAX_TICKS = 200_000;

/** Plays a whole game. Returns the final state and the longest rally (in hits). */
function playGame(player: Player, start?: number) {
  let g = newGame(start);
  const seen: number[] = [];
  let longest = 0;
  for (let t = 0; t < MAX_TICKS && !g.over; t++) {
    seen.push(g.ball.y);
    if (seen.length > 60) seen.shift();
    const before = g.rallyHits;
    g = step(g, player(g, seen));
    longest = Math.max(longest, before, g.rallyHits);
  }
  return { game: g, longest };
}

/** A game with the ball and paddles placed by hand. */
const placed = (ball: Partial<Ball>, over: Partial<Game> = {}): Game => {
  const g = newGame();
  return { ...g, ball: { ...g.ball, ...ball }, ...over };
};

/** Small seeded random numbers (mulberry32), so the fairness test gives the same answer every run. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * An average player: reacts a quarter of a second (15 ticks) late, aims a little off
 * (up to 16 units, chosen fresh each time the ball changes direction) and moves at
 * most 9 units a tick.
 */
function averagePlayer(random: () => number, { delay = 15, error = 16, speed = 9 } = {}): Player {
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

describe("walls", () => {
  it("bounce the ball off the top", () => {
    const g = step(placed({ x: 480, y: BALL_RADIUS + 1, vx: 6, vy: -3 }), 88);
    expect(g.ball.y).toBe(BALL_RADIUS);
    expect(g.ball.vy).toBe(3);
  });

  it("bounce the ball off the bottom", () => {
    const g = step(placed({ x: 480, y: TABLE.height - BALL_RADIUS - 1, vx: 6, vy: 3 }), 88);
    expect(g.ball.y).toBe(TABLE.height - BALL_RADIUS);
    expect(g.ball.vy).toBe(-3);
  });
});

describe("paddles", () => {
  const yourFace = PADDLE.yourX + PADDLE.width + BALL_RADIUS;
  const theirFace = PADDLE.theirX - BALL_RADIUS;

  it("send the ball back from your side, 6% faster, angled by where it landed", () => {
    const g = step(placed({ x: yourFace + 4, y: 120, vx: -10, vy: 0 }), 88);
    expect(g.ball.vx).toBeCloseTo(10.6);
    expect(g.ball.vy).toBeCloseTo((120 - 88 - 32) / 5);
    expect(g.rallyHits).toBe(1);
  });

  it("send the ball back from the stand-in's side", () => {
    const g = step(placed({ x: theirFace - 4, y: 120, vx: 10, vy: 0 }, { them: 88 }), 88);
    expect(g.ball.vx).toBeCloseTo(-10.6);
    expect(g.rallyHits).toBe(1);
  });

  it("never speed the ball past the top speed", () => {
    const g = step(placed({ x: yourFace + 4, y: 120, vx: -TOP_SPEED, vy: 0 }), 88);
    expect(g.ball.vx).toBe(TOP_SPEED);
  });

  it("catch the ball even at top speed, when one tick would jump past the paddle", () => {
    // Starts 1 unit before the face; a tick at 17 would carry it right through the paddle.
    const g = step(placed({ x: yourFace + 1, y: 120, vx: -TOP_SPEED, vy: 0 }), 88);
    expect(g.ball.vx).toBeGreaterThan(0);
  });

  it("let the ball past when it misses the paddle", () => {
    const g = step(placed({ x: yourFace + 4, y: 200, vx: -10, vy: 0 }), 0);
    expect(g.ball.vx).toBe(-10);
  });

  it("stay on the table", () => {
    expect(step(newGame(), -50).you).toBe(0);
    expect(step(newGame(), 999).you).toBe(PADDLE_MAX);
  });
});

describe("an agent on the right paddle", () => {
  const theirFace = PADDLE.theirX - BALL_RADIUS;

  it("moves by the agent's choice, and stays on the table", () => {
    const g = placed({ x: 480, vx: 6, vy: 0 }, { them: 100 });
    expect(step(g, 88, -AGENT_STEP).them).toBe(94);
    expect(step(g, 88, AGENT_STEP).them).toBe(106);
    expect(step(g, 88, 0).them).toBe(100);
    expect(step(placed({ x: 480, vx: 6, vy: 0 }, { them: 2 }), 88, -AGENT_STEP).them).toBe(0);
  });

  it("never gives up, however long the rally", () => {
    const g = step(placed({ x: theirFace - 4, y: 120, vx: 10, vy: 0 }, { them: 88, rallyHits: RALLY_LIMIT + 20 }), 88, 0);
    expect(g.ball.vx).toBeCloseTo(-10.6);
  });

  it("leaves the stand-in alone when no move is given", () => {
    const g = placed({ x: 480, y: 120, vx: 6, vy: 0 });
    expect(step(g, 88)).toEqual(step(g, 88, undefined));
    expect(step(g, 88).them).not.toBe(g.them);
  });
});

describe("scoring", () => {
  it("gives the stand-in a point when you miss, and serves again from the centre", () => {
    const g = step(placed({ x: -2 * BALL_RADIUS + 1, y: 120, vx: -6, vy: 0 }), 0);
    expect(g.score).toEqual({ you: 0, them: 1 });
    expect(g.ball.x).toBe(TABLE.width / 2);
    expect(g.ball.vx).toBeGreaterThan(0);
    expect(g.rallyHits).toBe(0);
  });

  it("gives you a point when the stand-in misses", () => {
    const g = step(placed({ x: TABLE.width + 2 * BALL_RADIUS - 1, y: 120, vx: 6, vy: 0 }), 88);
    expect(g.score).toEqual({ you: 1, them: 0 });
    expect(g.ball.vx).toBeLessThan(0);
  });

  it("ends the game at three, and nothing moves after that", () => {
    const g = step(placed({ x: -2 * BALL_RADIUS + 1, y: 120, vx: -6, vy: 0 }, { score: { you: 1, them: POINTS_TO_WIN - 1 } }), 0);
    expect(g.over).toBe(true);
    expect(winner(g)).toBe("them");
    expect(step(g, 50)).toBe(g);
  });
});

describe("whole games", () => {
  it("always end the rally, even against a perfect player", () => {
    // A player who always meets the ball, at every spot on the paddle.
    for (let offset = -41; offset <= 41; offset++) {
      const { game, longest } = playGame((g) => g.ball.y - PADDLE.height / 2 + offset);
      expect(game.over, `offset ${offset}`).toBe(true);
      expect(longest, `offset ${offset}`).toBeLessThanOrEqual(RALLY_LIMIT + 1);
    }
  });

  it("are lost by a player who never moves, wherever they stand", () => {
    for (let top = 0; top <= PADDLE_MAX; top++) {
      const { game } = playGame(() => top, top);
      expect(winner(game), `standing at ${top}`).toBe("them");
    }
  });

  it("are won about half the time by an average player", () => {
    const random = seeded(20261217);
    const games = 1000;
    let won = 0;
    for (let i = 0; i < games; i++) {
      if (winner(playGame(averagePlayer(random)).game) === "you") won++;
    }
    expect(won / games).toBeGreaterThanOrEqual(0.4);
    expect(won / games).toBeLessThanOrEqual(0.6);
  });
});
