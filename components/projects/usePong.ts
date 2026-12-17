"use client";

// Everything that makes ping pong run, shared by the home card (PongGame) and the project page
// (PongPlay): the clock, the pointer and arrow keys, pausing off screen and stopping on Back.
// The rules are in lib/pong.ts and the opponent is the trained agent (lib/pong-agent.ts).

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { KEY_STEP, PADDLE, START, TABLE, TICKS_PER_SECOND, clampPaddle, newGame, step, winner, type Game } from "@/lib/pong";
import { agentMove, type Agent } from "@/lib/pong-agent";
import type { AgentStatus } from "./usePongAgent";

const TICK_MS = 1000 / TICKS_PER_SECOND;
/** If the page stalls, catch up at most this many ticks at once rather than jumping the ball. */
const MAX_TICKS_PER_FRAME = 5;
/** Share of the table that has to be on screen for the game to keep running. */
const VISIBLE_SHARE = 0.25;

export type Phase = "ready" | "playing" | "over";

export type PongWords = {
  play: string;
  stop: string;
  again: string;
  you: string;
  agent: string;
  won: string;
  lost: string;
  to: string;
  tableAlt: string;
  loading: string;
  failed: string;
  retry: string;
};

/** Keys pressed in a text field belong to the field, not the game. */
function typing(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

type Options = {
  /** The box around the table: watched to pause the game when it scrolls away. */
  tableRef: RefObject<HTMLDivElement | null>;
  agent?: Agent;
  status: AgentStatus;
  retry: () => void;
  words: PongWords;
};

export function usePong({ tableRef, agent, status, retry, words }: Options) {
  const [game, setGame] = useState<Game>(() => newGame());
  const [phase, setPhase] = useState<Phase>("ready");
  const [visible, setVisible] = useState(false);

  const gameRef = useRef(game);
  /** Where the player wants their paddle's top edge. */
  const target = useRef<number>(START.you);
  const keys = useRef({ up: false, down: false });
  const agentRef = useRef(agent);
  useEffect(() => {
    agentRef.current = agent;
  }, [agent]);

  const running = phase === "playing" && visible && agent !== undefined;

  // Leaving the page stops a game, as Stop does. Next keeps the page and re-runs the
  // clock's effect when someone comes back, which would otherwise carry on mid-rally.
  useLayoutEffect(() => () => setPhase((p) => (p === "playing" ? "ready" : p)), []);

  // Pause when the table scrolls out of view.
  useEffect(() => {
    const el = tableRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= VISIBLE_SHARE), {
      threshold: [0, VISIBLE_SHARE, 1],
    });
    io.observe(el);
    return () => io.disconnect();
  }, [tableRef]);

  // The clock: fixed 60 Hz ticks, only while running. The agent moves the right paddle every
  // tick, always its most likely move, and never gives up on a rally.
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last: number | null = null;
    let owed = 0;
    const tick = (now: number) => {
      owed += last === null ? 0 : now - last;
      last = now;
      let g = gameRef.current;
      let ticks = 0;
      const a = agentRef.current;
      while (a && owed >= TICK_MS && ticks < MAX_TICKS_PER_FRAME && !g.over) {
        const k = keys.current;
        if (k.up !== k.down) target.current = clampPaddle(target.current + (k.down ? KEY_STEP : -KEY_STEP));
        g = step(g, target.current, agentMove(a, g));
        owed -= TICK_MS;
        ticks++;
      }
      if (ticks === MAX_TICKS_PER_FRAME) owed = 0;
      if (ticks > 0) {
        gameRef.current = g;
        setGame(g);
      }
      if (g.over) {
        setPhase("over");
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  // Arrow keys steer only while the game is running and on screen; otherwise they scroll the page as normal.
  useEffect(() => {
    if (!running) return;
    const held = keys.current;
    const set = (e: KeyboardEvent, down: boolean) => {
      if (typing(e.target)) return;
      if (e.key === "ArrowUp") held.up = down;
      else if (e.key === "ArrowDown") held.down = down;
      else return;
      e.preventDefault();
    };
    const onDown = (e: KeyboardEvent) => set(e, true);
    const onUp = (e: KeyboardEvent) => set(e, false);
    // A key released in another window never sends keyup here, so let go of everything on blur.
    const onBlur = () => {
      held.up = false;
      held.down = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
      held.up = false;
      held.down = false;
    };
  }, [running]);

  const steer = useCallback(
    (e: PointerEvent<SVGSVGElement>) => {
      if (phase !== "playing") return;
      const r = e.currentTarget.getBoundingClientRect();
      target.current = clampPaddle(((e.clientY - r.top) / r.height) * TABLE.height - PADDLE.height / 2);
    },
    [phase],
  );

  /** A finger (or held mouse) keeps steering even when it slides off the table. */
  const grab = (e: PointerEvent<SVGSVGElement>) => {
    if (phase === "playing") {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Some pointers can't be captured; steering still works over the table.
      }
    }
    steer(e);
  };

  const start = () => {
    if (phase === "playing") {
      setPhase("ready");
      return;
    }
    if (!agent) return;
    const g = newGame(target.current);
    gameRef.current = g;
    setGame(g);
    setPhase("playing");
    // The game waits while the table is off screen, so bring it into view rather than seem stuck.
    if (!visible) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      tableRef.current?.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "auto" });
    }
  };

  const failed = status === "failed";
  const button = {
    label: failed ? words.retry : phase === "playing" ? words.stop : phase === "over" ? words.again : words.play,
    onClick: failed ? retry : start,
    disabled: !failed && agent === undefined,
  };

  const { you, them } = game.score;
  const score = failed
    ? words.failed
    : agent === undefined
      ? status === "loading"
        ? words.loading
        : ""
      : phase === "playing"
        ? `${words.you} ${you}, ${words.agent} ${them}`
        : phase === "over"
          ? winner(game) === "you"
            ? `${words.won} ${you} ${words.to} ${them}`
            : `${words.lost} ${them} ${words.to} ${you}`
          : "";

  return { game, phase, steer, grab, button, score };
}
