"use client";

import { useId, useState } from "react";
import { gridPaths, SHADE_BANDS, shadeColour } from "@/lib/grid";
import { MOD_GRID } from "@/lib/project-page";

// Grokking's piece, as in design/source/project-grokking.html: the addition table
// shaded by (row + column) mod n, and a slider that changes n. The native range
// input gives arrow, Page and Home/End keys, touch and mouse. Nothing moves on its
// own, so reduced motion has nothing to calm.

type Props = {
  label: string;
  alt: string;
  /** "Wraps around at", followed by the number. */
  slider: string;
  /** The slider's name for screen readers. The visible label shows the number instead. */
  sliderLabel: string;
};

export function ModGrid({ label, alt, slider, sliderLabel }: Props) {
  const [n, setN] = useState<number>(MOD_GRID.start);
  const sliderId = useId();
  const paths = gridPaths(MOD_GRID.columns, MOD_GRID.rows, n);
  const text = `${slider} ${n}`;
  return (
    <section aria-label={label}>
      <svg
        viewBox={`0 0 ${MOD_GRID.columns} ${MOD_GRID.rows}`}
        className="block h-auto w-full bg-ground"
        role="img"
        aria-label={alt}
      >
        {paths.map((d, i) => (
          <path key={SHADE_BANDS[i]} d={d} style={{ fill: shadeColour(SHADE_BANDS[i]) }} />
        ))}
      </svg>
      <div className="mt-5.5 flex flex-wrap items-center gap-x-7 gap-y-2.5">
        <label htmlFor={sliderId} className="min-w-[9.5em] text-body">
          {text}
        </label>
        <input
          id={sliderId}
          type="range"
          min={MOD_GRID.min}
          max={MOD_GRID.max}
          step={1}
          value={n}
          aria-label={sliderLabel}
          aria-valuetext={text}
          onChange={(e) => setN(Number(e.target.value))}
          className="h-11 min-w-0 flex-[1_1_260px] accent-blue"
        />
      </div>
    </section>
  );
}
