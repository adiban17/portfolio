"use client";

// Ping pong, playable inside its card. The rules are in lib/pong.ts; this file
// only draws the table, runs the clock and reads the pointer and arrow keys.
// It renders two cells of the card: the top one (title, button, score) and the table.

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { MosaicCell, textCell } from "@/components/home/MosaicCell";
import {
  BALL_RADIUS,
  KEY_STEP,
  PADDLE,
  START,
  TABLE,
  TICKS_PER_SECOND,
  clampPaddle,
  newGame,
  step,
  winner,
  type Game,
} from "@/lib/pong";

const TICK_MS = 1000 / TICKS_PER_SECOND;
/** If the page stalls, catch up at most this many ticks at once rather than jumping the ball. */
const MAX_TICKS_PER_FRAME = 5;
/** Share of the table that has to be on screen for the game to keep running. */
const VISIBLE_SHARE = 0.25;

type Phase = "ready" | "playing" | "over";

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
};

type Props = {
  title: ReactNode;
  icon: ReactNode;
  words: PongWords;
  /** Shown under the table while the opponent is a stand-in. */
  note?: string;
  areas: { top: string; table: string };
};

/** Keys pressed in a text field belong to the field, not the game. */
function typing(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

export function PongGame({ title, icon, words, note, areas }: Props) {
  const [game, setGame] = useState<Game>(() => newGame());
  const [phase, setPhase] = useState<Phase>("ready");
  const [visible, setVisible] = useState(false);

  const gameRef = useRef(game);
  /** Where the player wants their paddle's top edge. */
  const target = useRef<number>(START.you);
  const keys = useRef({ up: false, down: false });
  const tableRef = useRef<HTMLDivElement>(null);

  const running = phase === "playing" && visible;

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
  }, []);

  // The clock: fixed 60 Hz ticks, only while running.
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
      while (owed >= TICK_MS && ticks < MAX_TICKS_PER_FRAME && !g.over) {
        const k = keys.current;
        if (k.up !== k.down) target.current = clampPaddle(target.current + (k.down ? KEY_STEP : -KEY_STEP));
        g = step(g, target.current);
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

  const press = () => {
    if (phase === "playing") {
      setPhase("ready");
      return;
    }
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

  const label = phase === "playing" ? words.stop : phase === "over" ? words.again : words.play;
  const { you, them } = game.score;
  const score =
    phase === "playing"
      ? `${words.you} ${you}, ${words.agent} ${them}`
      : phase === "over"
        ? winner(game) === "you"
          ? `${words.won} ${you} ${words.to} ${them}`
          : `${words.lost} ${them} ${words.to} ${you}`
        : "";

  const { x, y } = game.ball;

  return (
    <>
      <MosaicCell area={areas.top} shape="full" className={`${textCell} @container relative justify-between gap-3.5`}>
        {title}
        {/* Beside the expand icon when there's room; above it when the cell is too narrow for both. */}
        {/* Only the button sits above the card link, so the space around it still opens the project. */}
        <div className="pointer-events-none relative z-2 flex flex-wrap items-center gap-x-4 gap-y-2.5 pr-14 @max-pong-controls:mb-14 @max-pong-controls:pr-0">
          <button
            type="button"
            onClick={press}
            className="pointer-events-auto inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-paper px-6 font-sans text-small leading-none font-medium whitespace-nowrap text-ink transition-colors hover:bg-on-blue"
          >
            {label}
          </button>
          <span aria-live="polite" className="text-caption">
            {score}
          </span>
        </div>
        {icon}
      </MosaicCell>
      <MosaicCell area={areas.table} shape="full" className="relative z-2 flex min-h-table flex-col px-table-x py-table-y">
        <div ref={tableRef} className="flex min-h-table-court flex-1 flex-col">
          <svg
            viewBox={`0 0 ${TABLE.width} ${TABLE.height}`}
            preserveAspectRatio="none"
            className={`block min-h-0 w-full flex-1 ${phase === "playing" ? "touch-none" : "touch-pan-y"}`}
            role="img"
            aria-label={words.tableAlt}
            onPointerMove={steer}
            onPointerDown={grab}
          >
            <rect x={0} y={0} width={TABLE.width} height={TABLE.height} className="fill-table-blue" />
            <path d={`M${TABLE.width / 2} 0V${TABLE.height}`} className="stroke-paper" strokeOpacity={0.5} strokeWidth={3} />
            <path d={`M0 ${TABLE.height / 2}H${TABLE.width}`} className="stroke-paper" strokeOpacity={0.25} strokeWidth={2} />
            <rect x={PADDLE.yourX} y={game.you} width={PADDLE.width} height={PADDLE.height} className="fill-paper" />
            <rect x={PADDLE.theirX} y={game.them} width={PADDLE.width} height={PADDLE.height} className="fill-green" />
            {/* A round dot that stays round however the table is stretched. */}
            <path
              d={`M${x.toFixed(1)} ${y.toFixed(1)}h.01`}
              className="stroke-paper"
              strokeWidth={BALL_RADIUS * 2}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        {note ? <p className="m-0 mt-2.5 text-small text-on-blue">{note}</p> : null}
      </MosaicCell>
    </>
  );
}
