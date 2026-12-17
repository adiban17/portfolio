"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { buttonClasses } from "@/components/Button";
import { PACKET, packetLayout, packetOffsets, showsLabels, showsTicks } from "@/lib/quorum-packet";

// Quorum's piece, as in design/source/project-quorum.html: Arrives, Splits, Labels, Checks.
// The pages slide apart, the documents get their names, then the six figures are ticked.

/** Text lines on a page: lengths repeat in this order, each page starting one further along. */
const LINE_LENGTHS = [38, 40, 30, 39, 22, 34];
const LINES = 6;
const LABEL_Y = 106;

/** Slides use the design's curve; with reduced motion everything changes at once. */
const slide = "transition-transform duration-500 ease-[cubic-bezier(.6,0,.2,1)] motion-reduce:transition-none";
const fade = "transition-opacity duration-400 motion-reduce:transition-none";

export type QuorumStepsWords = {
  label: string;
  steps: readonly string[];
  captions: readonly string[];
  documents: readonly string[];
  figures: readonly string[];
  packetAlt: string;
};

export function QuorumSteps({ label, steps, captions, documents, figures, packetAlt }: QuorumStepsWords) {
  const [step, setStep] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const { starts, width } = packetLayout();
  const offsets = packetOffsets(step);
  const labelsOn = showsLabels(step);
  const ticksOn = showsTicks(step);

  const go = (i: number) => {
    setStep(i);
    buttons.current[i]?.focus();
  };

  // A toolbar: one tab stop, arrow keys move between the steps.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = steps.length - 1;
    const to: Record<string, number> = {
      ArrowRight: Math.min(step + 1, last),
      ArrowDown: Math.min(step + 1, last),
      ArrowLeft: Math.max(step - 1, 0),
      ArrowUp: Math.max(step - 1, 0),
      Home: 0,
      End: last,
    };
    if (!(e.key in to)) return;
    e.preventDefault();
    go(to[e.key]);
  };

  return (
    <section aria-label={label}>
      <div role="toolbar" aria-label={label} className="flex flex-wrap gap-2.5" onKeyDown={onKeyDown}>
        {steps.map((name, i) => (
          <button
            key={name}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            aria-pressed={i === step}
            tabIndex={i === step ? 0 : -1}
            onClick={() => setStep(i)}
            className={buttonClasses(i === step ? "main" : "on-dark")}
          >
            {name}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="m-0 mt-5.5 mb-8.5 min-h-lh font-serif text-step-caption">
        {captions[step]}
      </p>

      <svg viewBox={`0 0 ${width} ${PACKET.height}`} className="block h-auto w-full" role="img" aria-label={packetAlt}>
        {documents.map((name, d) => (
          <g key={name} className={slide} style={{ transform: `translateX(${offsets[d]}px)` }}>
            <g transform={`translate(${starts[d]} 0)`}>
              {Array.from({ length: PACKET.pages[d] }, (_, p) => {
                const x = p * PACKET.pageStep;
                return (
                  <g key={p}>
                    <rect x={x} y={0} width={PACKET.pageWidth} height={PACKET.pageHeight} className="fill-paper" />
                    {Array.from({ length: LINES }, (_, l) => (
                      <rect
                        key={l}
                        x={x + 9}
                        y={11 + l * 11}
                        width={LINE_LENGTHS[(d + p + l) % LINE_LENGTHS.length]}
                        height={3.5}
                        className="fill-slate"
                      />
                    ))}
                  </g>
                );
              })}
              <text
                y={LABEL_Y}
                className={`fill-ink font-sans text-small font-medium ${fade}`}
                opacity={labelsOn ? 1 : 0}
              >
                {name}
              </text>
            </g>
          </g>
        ))}
      </svg>

      <ul className="m-0 mt-4.5 grid list-none grid-cols-[repeat(auto-fit,minmax(min(190px,100%),1fr))] gap-x-6 p-0">
        {figures.map((f) => (
          <li key={f} className="flex items-center gap-3 py-2.25">
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="shrink-0">
              <rect x="1" y="1" width="18" height="18" className="fill-none stroke-ink" strokeWidth="2" />
              <rect width="20" height="20" className={`fill-ink ${fade}`} opacity={ticksOn ? 1 : 0} />
              <path
                d="M4.5 10.5L8.5 14.5L15.5 6"
                className={`fill-none stroke-green ${fade}`}
                strokeWidth="2.4"
                opacity={ticksOn ? 1 : 0}
              />
            </svg>
            {f}
          </li>
        ))}
      </ul>
    </section>
  );
}
