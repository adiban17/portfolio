/**
 * The trained ping pong agent, run in plain TypeScript. Its weights (pong-agent/weights.json) come from
 * pong-agent/export.py, which also records moments of play that lib/pong-agent.test.ts checks this file against.
 *
 * The agent sees six numbers, runs them through two tanh layers and a last plain layer, and takes
 * the move with the biggest output: stay, up or down by AGENT_STEP.
 */

import { AGENT_STEP, ANGLE_DIVISOR, BALL_RADIUS, PADDLE, PADDLE_MAX, TABLE, TOP_SPEED, type Game } from "./pong";

/** One layer as stored: a rows × cols matrix (row by row) and cols biases, float32 little-endian in base64. */
export type LayerFile = { rows: number; cols: number; w: string; b: string };
export type AgentFile = { name: string; layers: LayerFile[] };

type Layer = { rows: number; cols: number; w: Float64Array; b: Float64Array };
export type Agent = { name: string; layers: Layer[] };

export const MOVES = [0, -AGENT_STEP, AGENT_STEP] as const;

function floats(base64: string): Float64Array {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const data = new DataView(bytes.buffer);
  const out = new Float64Array(bytes.length / 4);
  for (let i = 0; i < out.length; i++) out[i] = data.getFloat32(i * 4, true);
  return out;
}

export function loadAgent(file: AgentFile): Agent {
  return {
    name: file.name,
    layers: file.layers.map((l) => ({ rows: l.rows, cols: l.cols, w: floats(l.w), b: floats(l.b) })),
  };
}

/** The fastest the ball can move up or down: hit at the very end of a paddle. */
const VY_SCALE = (PADDLE.height / 2 + BALL_RADIUS) / ANGLE_DIVISOR;

/** What the agent on the right sees: ball position and speed, its own paddle, then yours. */
export function observe(g: Game): number[] {
  return [g.ball.x / TABLE.width, g.ball.y / TABLE.height, g.ball.vx / TOP_SPEED, g.ball.vy / VY_SCALE, g.them / PADDLE_MAX, g.you / PADDLE_MAX];
}

/** The network's three outputs, one for each move. */
export function outputs(agent: Agent, inputs: number[]): number[] {
  let h = inputs;
  agent.layers.forEach((l, k) => {
    const next = new Array<number>(l.cols);
    for (let j = 0; j < l.cols; j++) {
      let sum = 0;
      for (let i = 0; i < l.rows; i++) sum += h[i] * l.w[i * l.cols + j];
      const z = sum + l.b[j];
      next[j] = k < agent.layers.length - 1 ? Math.tanh(z) : z;
    }
    h = next;
  });
  return h;
}

/** The most likely move: 0 stay, 1 up, 2 down. */
export function choose(agent: Agent, inputs: number[]): number {
  const out = outputs(agent, inputs);
  let best = 0;
  for (let i = 1; i < out.length; i++) if (out[i] > out[best]) best = i;
  return best;
}

/** How far the agent moves the right paddle this tick. Pass it to step() as `theirMove`. */
export function agentMove(agent: Agent, g: Game): number {
  return MOVES[choose(agent, observe(g))];
}
