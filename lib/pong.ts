/**
 * The rules of ping pong, with no page code: a 960 × 240 table, first to three.
 * The game moves in fixed ticks of 1/60 s; the page calls step() once a tick.
 *
 * Numbers come from design/SPEC.md and design/source/home.html, apart from the
 * stand-in opponent's settings, which were tuned so an average player wins about
 * half their games (see lib/pong.test.ts).
 */

export const TABLE = { width: 960, height: 240 } as const;
export const PADDLE = { width: 14, height: 64, yourX: 24, theirX: 922 } as const;
export const BALL_RADIUS = 10;
/** Highest a paddle's top edge can go: it stops at the bottom of the table. */
export const PADDLE_MAX = TABLE.height - PADDLE.height;

export const TICKS_PER_SECOND = 60;
export const POINTS_TO_WIN = 3;
export const SERVE_SPEED = 6;
/** Each serve's vertical speed, in turn, so no paddle position meets every serve. */
export const SERVE_VY = [1.3, -1.3, 2.4, -2.4, 0.5] as const;
export const SPEED_UP = 1.06;
export const TOP_SPEED = 17;
/** Where on a paddle the ball lands sets its new vertical speed: offset from the centre ÷ this. */
export const ANGLE_DIVISOR = 5;
/** How far the arrow keys move your paddle each tick. */
export const KEY_STEP = 8;

/*
 * The stand-in: a simple opponent that follows the ball, used by the tests and as one of the
 * agent's training opponents (the site plays the trained agent, through step's `theirMove`).
 * It moves at most STAND_IN_SPEED a tick and meets the ball STAND_IN_AIM off-centre, on the
 * side that sends it away from you. After RALLY_LIMIT hits in one rally it stops chasing, so
 * every rally ends.
 */
export const STAND_IN_SPEED = 6;
export const STAND_IN_AIM = 4;
export const RALLY_LIMIT = 16;

/** How far a trained agent moves the right paddle each tick (see pong-agent/). It never tires. */
export const AGENT_STEP = 6;

export const START = { you: 88, them: 70 } as const;

const CENTRE = { x: TABLE.width / 2, y: TABLE.height / 2 };
/** The ball's centre touches your paddle's face here, and theirs here. */
const YOUR_FACE = PADDLE.yourX + PADDLE.width + BALL_RADIUS;
const THEIR_FACE = PADDLE.theirX - BALL_RADIUS;

export type Ball = { x: number; y: number; vx: number; vy: number };

export type Game = {
  ball: Ball;
  /** Top edge of each paddle, 0 to PADDLE_MAX. */
  you: number;
  them: number;
  score: { you: number; them: number };
  /** Paddle hits in the rally being played. */
  rallyHits: number;
  /** Serves so far, which picks the next one from SERVE_VY. */
  serves: number;
  over: boolean;
};

export const clampPaddle = (top: number) => Math.max(0, Math.min(PADDLE_MAX, top));
const clampMove = (v: number, max: number) => Math.max(-max, Math.min(max, v));

/** A ball in the centre, heading towards `toward`, using the next serve in the cycle. */
function serve(toward: "you" | "them", serves: number): Ball {
  return {
    x: CENTRE.x,
    y: CENTRE.y,
    vx: toward === "you" ? -SERVE_SPEED : SERVE_SPEED,
    vy: SERVE_VY[serves % SERVE_VY.length],
  };
}

/** A fresh game: the first serve comes to you. */
export function newGame(you: number = START.you): Game {
  return {
    ball: serve("you", 0),
    you: clampPaddle(you),
    them: START.them,
    score: { you: 0, them: 0 },
    rallyHits: 0,
    serves: 1,
    over: false,
  };
}

/** True when the ball's centre is close enough to a paddle (top edge `top`) to hit it. */
const meets = (y: number, top: number) => y > top - BALL_RADIUS && y < top + PADDLE.height + BALL_RADIUS;

/** The ball's speed after a hit: 6% faster, up to TOP_SPEED. */
const faster = (vx: number) => Math.min(TOP_SPEED, Math.abs(vx) * SPEED_UP);

/** Where the stand-in wants its paddle's top edge this tick. */
function standInTarget(ballY: number, you: number) {
  // You're in the top half, so send the ball down, and the other way round.
  const away = you + PADDLE.height / 2 < CENTRE.y ? -1 : 1;
  return ballY - PADDLE.height / 2 - away * STAND_IN_AIM;
}

/**
 * One tick of play. `yourTop` is where you want your paddle's top edge. `theirMove`, when given,
 * moves the right paddle by that much (an agent's choice) in place of the stand-in. A finished game doesn't change.
 */
export function step(game: Game, yourTop: number, theirMove?: number): Game {
  if (game.over) return game;

  const you = clampPaddle(yourTop);
  const prevX = game.ball.x;
  let { x, y, vx, vy } = game.ball;
  x += vx;
  y += vy;

  // Walls.
  if (y < BALL_RADIUS) {
    y = BALL_RADIUS;
    vy = Math.abs(vy);
  } else if (y > TABLE.height - BALL_RADIUS) {
    y = TABLE.height - BALL_RADIUS;
    vy = -Math.abs(vy);
  }

  const agent = theirMove !== undefined;
  const tired = !agent && game.rallyHits >= RALLY_LIMIT;
  let them = game.them;
  if (agent) them = clampPaddle(them + theirMove);
  else if (!tired) them = clampPaddle(them + clampMove(standInTarget(y, you) - them, STAND_IN_SPEED));

  // Paddles. The ball has to cross a paddle's face during this tick, so even at top speed it can't jump past one.
  let rallyHits = game.rallyHits;
  if (vx < 0 && prevX >= YOUR_FACE && x < YOUR_FACE && meets(y, you)) {
    vx = faster(vx);
    vy = (y - you - PADDLE.height / 2) / ANGLE_DIVISOR;
    x = YOUR_FACE;
    rallyHits++;
  } else if (vx > 0 && prevX <= THEIR_FACE && x > THEIR_FACE && meets(y, them) && !tired) {
    vx = -faster(vx);
    vy = (y - them - PADDLE.height / 2) / ANGLE_DIVISOR;
    x = THEIR_FACE;
    rallyHits++;
  }

  // A miss: the ball is fully off the table.
  const outLeft = x < -2 * BALL_RADIUS;
  const outRight = x > TABLE.width + 2 * BALL_RADIUS;
  if (outLeft || outRight) {
    const score = outLeft ? { ...game.score, them: game.score.them + 1 } : { ...game.score, you: game.score.you + 1 };
    const over = score.you >= POINTS_TO_WIN || score.them >= POINTS_TO_WIN;
    // The next serve goes to whoever just won the point.
    return {
      ball: serve(outLeft ? "them" : "you", game.serves),
      you,
      them,
      score,
      rallyHits: 0,
      serves: game.serves + 1,
      over,
    };
  }

  return { ball: { x, y, vx, vy }, you, them, score: game.score, rallyHits, serves: game.serves, over: false };
}

export type Winner = "you" | "them" | null;
export const winner = (g: Game): Winner => (!g.over ? null : g.score.you > g.score.them ? "you" : "them");
