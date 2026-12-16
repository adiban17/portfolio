"use client";

// A working test bench for lib/letter-net.ts. Delete before launch, with the /style page.
// Every answer on it comes from readDrawing(); nothing is faked.

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { buttonClasses } from "@/components/Button";
import fixtures from "@/letter-net/fixtures.json";
import { CLASSES, SIZE, readDrawing, shownPercent, type LetterClass, type Point, type Stroke } from "@/lib/letter-net";

type TestDrawing = { name: string; strokes: Stroke[] };
const tests: TestDrawing[] = fixtures.cases.map(({ name, strokes }) => ({
  name,
  strokes: strokes.map((s) => s.map(([x, y]): Point => [x, y])),
}));

// What a person would say each test drawing is. Used for the tick or cross.
const expected: Record<string, LetterClass> = {
  A: "A",
  D: "D",
  I: "I",
  T: "T",
  Y: "Y",
  "I, one line": "I",
  Circle: "other",
  "Letter E": "other",
};

const DRAW_MS = 520; // as long as the hero takes to draw one letter
const MIN_STEP = 1.5; // ignore pen moves shorter than this, as in the hero

/** The first `share` (0 to 1) of a drawing, measured along the pen's path. */
function partOf(strokes: Stroke[], share: number): Stroke[] {
  const len = (s: Stroke) => s.reduce((n, p, i) => (i ? n + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0);
  let left = strokes.reduce((n, s) => n + len(s), 0) * share;
  const out: Stroke[] = [];
  for (const s of strokes) {
    const part: Stroke = [s[0]];
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d <= left) {
        part.push(b);
        left -= d;
      } else {
        const t = d ? left / d : 0;
        part.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        out.push(part);
        return out;
      }
    }
    out.push(part);
  }
  return out;
}

export function LetterNetTest() {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [mark, setMark] = useState<{ name: string; right: boolean } | null>(null);
  const pen = useRef(false);
  const frame = useRef(0);

  const reading = useMemo(() => readDrawing(strokes), [strokes]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const stop = () => {
    cancelAnimationFrame(frame.current);
    setMark(null);
  };

  const toPad = (e: PointerEvent<HTMLDivElement>): Point => {
    const b = e.currentTarget.getBoundingClientRect();
    const c = (v: number) => Math.max(0, Math.min(100, v));
    return [c(((e.clientX - b.left) / b.width) * 100), c(((e.clientY - b.top) / b.height) * 100)];
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    stop();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Some browsers refuse capture for synthetic pointers; drawing still works.
    }
    pen.current = true;
    const p = toPad(e);
    setStrokes((s) => [...s, [p]]);
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!pen.current) return;
    const p = toPad(e);
    setStrokes((s) => {
      const last = s[s.length - 1];
      if (!last) return s;
      const end = last[last.length - 1];
      if (Math.hypot(end[0] - p[0], end[1] - p[1]) < MIN_STEP) return s;
      return [...s.slice(0, -1), [...last, p]];
    });
  };

  const up = () => {
    pen.current = false;
  };

  const clear = () => {
    stop();
    setStrokes([]);
  };

  const play = (t: TestDrawing) => {
    stop();
    const finish = () => {
      setStrokes(t.strokes);
      const r = readDrawing(t.strokes);
      setMark({ name: t.name, right: r?.answer === expected[t.name] });
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    let start = -1;
    const step = (now: number) => {
      if (start < 0) start = now;
      const share = Math.min(1, (now - start) / DRAW_MS);
      if (share >= 1) return finish();
      setStrokes(partOf(t.strokes, share));
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  const hiddenRow = (values: number[] | undefined, n: number, label: string) => {
    const top = values ? Math.max(...values, 1e-9) : 1;
    return (
      <div className="flex flex-col gap-2">
        <span className="text-small text-muted">{label}</span>
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: n }, (_, i) => (
            <span key={i} className="relative block size-6 bg-ground inset-ring-1 inset-ring-edge">
              <span className="absolute inset-0 bg-ink" style={{ opacity: values ? values[i] / top : 0 }} />
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-8" style={{ overflowAnchor: "none" }}>
      <div className="flex flex-wrap items-start gap-8">
        <div className="flex w-full max-w-[360px] flex-col gap-3">
          <span className="text-small text-muted">Draw here</span>
          <div
            className="relative aspect-square w-full cursor-crosshair touch-none bg-paper select-none inset-ring-[1.5px] inset-ring-edge"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onLostPointerCapture={up}
            role="img"
            aria-label="Drawing pad. Draw with a mouse, pen or finger, or use the test drawings below."
          >
            <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true">
              {strokes.map((s, i) =>
                s.length === 1 ? (
                  <circle key={i} cx={s[0][0]} cy={s[0][1]} r={1.6} className="fill-blue" />
                ) : (
                  <polyline
                    key={i}
                    points={s.map((p) => p.join(",")).join(" ")}
                    fill="none"
                    className="stroke-blue"
                    strokeWidth={3.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ),
              )}
            </svg>
          </div>
          <button type="button" onClick={clear} className={`${buttonClasses("outline")} self-start`}>
            Clear
          </button>
        </div>

        <div className="flex w-[196px] flex-col gap-3">
          <span className="text-small text-muted">What the network sees, 14 × 14</span>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="block size-[196px] bg-paper" shapeRendering="crispEdges" role="img" aria-label="The drawing as 14 by 14 cells">
            {(reading?.picture ?? []).map((v, i) =>
              v > 0 ? <rect key={i} x={i % SIZE} y={Math.floor(i / SIZE)} width={1} height={1} className="fill-blue" opacity={v} /> : null,
            )}
          </svg>
        </div>

        <div className="flex min-w-[240px] flex-1 flex-col gap-4" aria-live="polite">
          <span className="text-small text-muted">Answer</span>
          <p className="m-0 flex h-24 items-center font-serif text-section">
            {reading ? reading.answer : <span className="font-sans text-lead text-muted">Draw a letter</span>}
          </p>
          <p className="m-0 h-6 text-small text-muted">
            {reading ? (reading.recognised ? "Recognised" : "Not recognised") : ""}
          </p>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {CLASSES.map((c, i) => {
              const p = reading?.probabilities[i] ?? 0;
              return (
                <li key={c} className="grid grid-cols-[52px_1fr_44px] items-center gap-3">
                  <span>{c}</span>
                  <span className="block h-4 bg-track">
                    <span className="block h-full bg-green" style={{ width: `${p * 100}%` }} />
                  </span>
                  <span className="text-right tabular-nums">{reading ? `${shownPercent(p)}%` : ""}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {hiddenRow(reading?.hidden[0], 16, "First hidden layer, 16 values")}
        {hiddenRow(reading?.hidden[1], 12, "Second hidden layer, 12 values")}
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-small text-muted">Test drawings</span>
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
          {tests.map((t) => {
            const shown = mark?.name === t.name ? mark : null;
            return (
              <li key={t.name}>
                <button type="button" onClick={() => play(t)} className={`${buttonClasses("outline")} gap-2`}>
                  {t.name}
                  <span className="inline-block w-4 text-center" aria-hidden="true">
                    {shown ? (shown.right ? "✓" : "✗") : ""}
                  </span>
                  {shown && <span className="sr-only">{shown.right ? "right" : "wrong"}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
