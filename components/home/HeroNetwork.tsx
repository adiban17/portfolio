"use client";

// The live part of the home hero: the pad, the network and ADITYA, plus the
// message strip. Every answer comes from readDrawing() in lib/letter-net.ts.
// The headline and links arrive as server-rendered children and never re-render.

import { Fragment, memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import fixtures from "@/letter-net/fixtures.json";
import { home } from "@/content/home";
import {
  IDLE,
  NAME,
  NARROW,
  WIDE,
  cellPaths,
  cellsUnder,
  drawnPart,
  edgePaths,
  fillOffset,
  gridPath,
  guessText,
  heroMessage,
  inkPath,
  letterFills,
  nodeLevels,
  nodeX,
  type Geometry,
  type ReadOut,
} from "@/lib/hero-drawing";
import { readDrawing, type Point, type Stroke, type Reading } from "@/lib/letter-net";
import { LETTER_FILL_RULE } from "@/lib/block-letters";

/** The letters of my name, as the test drawings the network was checked against. */
const NAME_STROKES: Stroke[][] = [...NAME].map((ch) =>
  fixtures.cases.find((c) => c.name === ch)!.strokes.map((s) => s.map(([x, y]): Point => [x, y])),
);

const START_DELAY = 900; // ms after load before it reads its own name
const DRAW_MS = 520; // drawing one letter
const PAUSE_MS = 360; // between letters
const HOLD_MS = 1900; // how long "That's me" stays before the pad goes back to normal
const SAME_LETTER_MS = 2600; // a new stroke this soon after the last one adds to the same letter
const MIN_STEP = 1.5; // pen moves shorter than this (pad units) are ignored
const SETTLE_MS = 800; // a drawing counts as finished this long after the last stroke, for screen readers

/**
 * Whether the name has been read by itself yet. Next keeps the home page when someone
 * leaves it and re-runs its effects when they come back, so this lives outside the
 * component: the name is read once per visit, not every time home is shown.
 */
let readOnLoad = false;

/** The pad's grid never changes, so each layout's is drawn once. */
const GRID: Record<Geometry["name"], string> = { wide: gridPath(WIDE), narrow: gridPath(NARROW) };

const stillMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number) => Math.max(0, Math.min(100, v));

type Props = { children: ReactNode };

export function HeroNetwork({ children }: Props) {
  const [strokes, setStrokes] = useState<Stroke[]>(NAME_STROKES[0]);
  const [readOut, setReadOut] = useState<ReadOut>(IDLE);
  const [user, setUser] = useState(false);
  const [status, setStatus] = useState<string>(home.hero.messages.idle);

  // The strokes as the pen leaves them; copied into state once a frame.
  const pen = useRef<Stroke[]>(NAME_STROKES[0]);
  /** The one pointer drawing right now, so a second finger or a palm is ignored. */
  const activePointer = useRef<number | null>(null);
  const lastPen = useRef(0);
  const flushFrame = useRef(0);
  const readTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const readFrame = useRef(0);
  const statusTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** True from the start of a read until "That's me" has gone. */
  const readingName = useRef(false);

  const reading = useMemo(() => readDrawing(strokes), [strokes]);
  const cells = useMemo(() => cellsUnder(strokes), [strokes]);

  /**
   * Says something to screen readers after `delay` ms, even if it's the same words as last time.
   * `say` runs when it's spoken, so it reads the drawing as it is then.
   */
  const announce = useCallback((say: () => string, delay = 0) => {
    clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => {
      setStatus("");
      statusTimer.current = setTimeout(() => setStatus(say()), 60);
    }, delay);
  }, []);

  const stopRead = useCallback(() => {
    clearTimeout(readTimer.current);
    cancelAnimationFrame(readFrame.current);
  }, []);

  const showStrokes = useCallback((next: Stroke[]) => {
    pen.current = next;
    setStrokes(next);
  }, []);

  /** Draws and reads ADITYA one letter at a time. `byPerson` is false for the read on page load. */
  const readName = useCallback(
    (byPerson: boolean) => {
      stopRead();
      clearTimeout(statusTimer.current); // a drawing's pending result no longer applies
      readingName.current = true;
      const still = stillMotion();
      const run = (n: number) => {
        if (n >= NAME_STROKES.length) {
          setReadOut({ seq: 6, lit: 6 });
          if (byPerson) announce(() => home.hero.messages.finished);
          readTimer.current = setTimeout(() => {
            readingName.current = false;
            setReadOut(IDLE);
            setUser(false);
          }, HOLD_MS);
          return;
        }
        const full = NAME_STROKES[n];
        setReadOut({ seq: n, lit: n });
        setUser(false);
        showStrokes([]);
        let start = -1;
        const step = (now: number) => {
          if (start < 0) start = now;
          const share = still ? 1 : Math.min(1, (now - start) / DRAW_MS);
          showStrokes(drawnPart(full, share));
          if (share < 1) readFrame.current = requestAnimationFrame(step);
          else readTimer.current = setTimeout(() => run(n + 1), PAUSE_MS);
        };
        readFrame.current = requestAnimationFrame(step);
      };
      run(0);
    },
    [announce, showStrokes, stopRead],
  );

  // Read the name once by itself after loading, unless motion is reduced.
  useEffect(() => {
    if (!readOnLoad && !stillMotion()) {
      readTimer.current = setTimeout(() => {
        readOnLoad = true;
        readName(false);
      }, START_DELAY);
    }
    return () => {
      stopRead();
      cancelAnimationFrame(flushFrame.current);
      clearTimeout(statusTimer.current);
    };
  }, [readName, stopRead]);

  // Leaving home in the middle of a read stops it (above). Settle into the state a
  // read ends in, so coming back doesn't show half a letter frozen on the pad.
  useLayoutEffect(() => {
    const read = readingName;
    return () => {
      if (!read.current) return;
      read.current = false;
      showStrokes(NAME_STROKES[NAME_STROKES.length - 1]);
      setReadOut(IDLE);
      setUser(false);
    };
  }, [showStrokes]);

  const flush = () => {
    if (flushFrame.current) return;
    flushFrame.current = requestAnimationFrame(() => {
      flushFrame.current = 0;
      setStrokes(pen.current.map((s) => s.slice()));
    });
  };

  const toPad = (el: HTMLElement, x: number, y: number): Point => {
    const b = el.getBoundingClientRect();
    return [clamp(((x - b.left) / b.width) * 100), clamp(((y - b.top) / b.height) * 100)];
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (activePointer.current !== null && activePointer.current !== e.pointerId) return;
    stopRead();
    readingName.current = false;
    clearTimeout(statusTimer.current); // the drawing isn't finished yet
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Some browsers refuse capture for synthetic pointers; drawing still works.
    }
    activePointer.current = e.pointerId;
    const now = Date.now();
    const p = toPad(e.currentTarget, e.clientX, e.clientY);
    const sameLetter = user && readOut.seq < 0 && now - lastPen.current < SAME_LETTER_MS;
    pen.current = sameLetter ? [...pen.current, [p]] : [[p]];
    lastPen.current = now;
    setUser(true);
    setReadOut(IDLE);
    flush();
  };

  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== activePointer.current) return;
    activePointer.current = null;
    lastPen.current = Date.now();
    flush();
    announce(() => heroMessage(readDrawing(pen.current), IDLE, true), SETTLE_MS);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== activePointer.current) return;
    // A mouse or pen with nothing pressed has been let go somewhere we didn't hear about.
    if (e.pointerType !== "touch" && e.buttons === 0) return onUp(e);
    const last = pen.current[pen.current.length - 1];
    if (!last) return;
    const native = e.nativeEvent;
    const events = typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [];
    let moved = false;
    for (const ev of events.length ? events : [native]) {
      const p = toPad(e.currentTarget, ev.clientX, ev.clientY);
      const end = last[last.length - 1];
      if (Math.hypot(end[0] - p[0], end[1] - p[1]) < MIN_STEP) continue;
      last.push(p);
      moved = true;
    }
    if (!moved) return;
    lastPen.current = Date.now();
    flush();
  };

  const clear = () => {
    stopRead();
    readingName.current = false;
    showStrokes([]);
    setReadOut(IDLE);
    setUser(true);
    announce(() => home.hero.messages.idle);
  };

  const message = heroMessage(reading, readOut, user);
  const id = useId().replace(/[^\w-]/g, "");
  const pad = { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp, onLostPointerCapture: onUp };

  return (
    <>
      {/* 600 to 899px: the stacked drawing on the right and the words (children) on the left. */}
      <div className="relative btn:max-wide:flex btn:max-wide:flex-row-reverse btn:max-wide:items-center">
        <Layout g={NARROW} id={`${id}n`} className="wide:hidden btn:max-wide:w-hero-drawing-mid btn:max-wide:shrink-0" strokes={strokes} cells={cells} reading={reading} readOut={readOut} pad={pad} />
        <Layout g={WIDE} id={`${id}w`} className="hidden wide:block" strokes={strokes} cells={cells} reading={reading} readOut={readOut} pad={pad} />
        {children}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-1.5 bg-strip px-page pt-3.5 pb-4">
        <p aria-hidden="true" className="m-0 flex h-strip-message max-w-message basis-full items-center text-message wide:h-strip-message-wide wide:flex-[1_1_300px]">
          {message}
        </p>
        <p role="status" className="sr-only">
          {status}
        </p>
        <div className="flex flex-wrap gap-x-link-gap">
          <button type="button" onClick={() => readName(true)} className={stripButton}>
            {home.hero.readName}
          </button>
          <button type="button" onClick={clear} className={stripButton}>
            {home.hero.clear}
          </button>
        </div>
      </div>
    </>
  );
}

const stripButton =
  "min-h-11 cursor-pointer border-0 bg-transparent p-0 font-sans text-nav font-medium text-blue-dark underline decoration-1 underline-offset-4 hover:text-ink";

type PadHandlers = {
  onPointerDown: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (e: PointerEvent<HTMLDivElement>) => void;
  onLostPointerCapture: (e: PointerEvent<HTMLDivElement>) => void;
};

type LayoutProps = {
  g: Geometry;
  id: string;
  className: string;
  strokes: Stroke[];
  cells: number[] | null;
  reading: Reading | null;
  readOut: ReadOut;
  pad: PadHandlers;
};

/** One of the two layouts. Both are in the page; CSS shows the one that fits. */
function Layout({ g, id, className, strokes, cells, reading, readOut, pad }: LayoutProps) {
  const [px, py, ps] = g.pad;
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <div className={`relative ${className}`}>
      <svg viewBox={`0 0 ${g.width} ${g.height}`} className="block h-auto w-full select-none">
        <Network g={g} reading={reading} readOut={readOut} />
        <Letters g={g} id={id} reading={reading} readOut={readOut} />
        <Nodes g={g} reading={reading} />
        <Pad g={g} strokes={strokes} cells={cells} reading={reading} />
      </svg>
      <div
        {...pad}
        role="img"
        aria-label={home.hero.padLabel}
        className="absolute cursor-crosshair touch-none select-none"
        style={{ left: pct(px, g.width), top: pct(py, g.height), width: pct(ps, g.width), height: pct(ps, g.height) }}
      />
    </div>
  );
}

const Network = memo(function Network({ g, reading, readOut }: { g: Geometry; reading: Reading | null; readOut: ReadOut }) {
  const e = edgePaths(g, reading, readOut);
  return (
    <g fill="none" aria-hidden="true">
      <path d={e.all} className="stroke-slate" strokeWidth={0.6} opacity={0.3} />
      <path d={e.mid} className="stroke-slate" strokeWidth={1} opacity={0.75} />
      <path d={e.input} className="stroke-blue" strokeWidth={1.5} opacity={0.8} />
      <path d={e.hot} className="stroke-ink" strokeWidth={1.5} opacity={0.75} />
      <path d={e.out} className="stroke-line-green" strokeWidth={2.4} />
    </g>
  );
});

const Letters = memo(function Letters({ g, id, reading, readOut }: { g: Geometry; id: string; reading: Reading | null; readOut: ReadOut }) {
  const fills = letterFills(reading, readOut);
  return (
    <g role="img" aria-label={home.hero.lettersAlt}>
      {g.letters.map((L, i) => (
        <Fragment key={i}>
          <clipPath id={`${id}-m${i}`}>
            <rect
              x={L.x - 1}
              y={L.y - 1}
              width={L.width + 2}
              height={122}
              className="transition-transform duration-400 ease-[cubic-bezier(.3,.8,.3,1)]"
              style={{ transform: `translateY(${fillOffset(fills[i]).toFixed(1)}px)` }}
            />
          </clipPath>
          <path transform={`translate(${L.x} ${L.y})`} d={L.path} className="fill-ink" fillRule={LETTER_FILL_RULE} />
          <g clipPath={`url(#${id}-m${i})`}>
            <path transform={`translate(${L.x} ${L.y})`} d={L.path} className="fill-green stroke-green" strokeWidth={1} fillRule={LETTER_FILL_RULE} />
          </g>
        </Fragment>
      ))}
    </g>
  );
});

const Nodes = memo(function Nodes({ g, reading }: { g: Geometry; reading: Reading | null }) {
  const [a, b] = nodeLevels(reading);
  const row = (levels: number[], layer: [number, number, number], fill: string) =>
    levels.map((v, i) => {
      const cx = nodeX(g, i, levels.length, layer);
      return (
        <Fragment key={i}>
          <circle cx={cx} cy={layer[0]} r={layer[2]} className="fill-ground stroke-slate" strokeWidth={1.2} />
          <circle cx={cx} cy={layer[0]} r={layer[2]} className={`${fill} transition-opacity duration-250`} opacity={v.toFixed(2)} />
        </Fragment>
      );
    });
  return (
    <g aria-hidden="true">
      {row(b, g.l2, "fill-ink")}
      {row(a, g.l1, "fill-blue")}
    </g>
  );
});

function Pad({ g, strokes, cells, reading }: { g: Geometry; strokes: Stroke[]; cells: number[] | null; reading: Reading | null }) {
  const [px, py, ps] = g.pad;
  const lit = cellPaths(g, cells);
  const { guess, sure } = guessText(reading);
  return (
    <g aria-hidden="true">
      <rect x={px} y={py} width={ps} height={ps} className="fill-paper" />
      <path d={lit[0]} className="fill-blue" opacity={0.16} />
      <path d={lit[1]} className="fill-blue" opacity={0.38} />
      <path d={lit[2]} className="fill-blue" opacity={0.62} />
      <path d={GRID[g.name]} className="stroke-ground" strokeWidth={0.7} />
      <path d={inkPath(g, strokes)} fill="none" className="stroke-blue" strokeWidth={g.inkWidth} strokeLinecap="round" strokeLinejoin="round" />
      <text x={g.guess.x} y={g.guess.y} fontSize={g.guess.size} className="fill-ink font-serif">
        {guess}
      </text>
      <text x={g.sure.x} y={g.sure.y} fontSize={g.sure.size} className="fill-muted font-sans">
        {sure}
      </text>
    </g>
  );
}
