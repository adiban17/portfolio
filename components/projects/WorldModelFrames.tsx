"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { buttonClasses } from "@/components/Button";
import { stepLabel, WORLD_MODEL_STEPS, type StepWords } from "@/lib/project-page";

// The world model's piece, as in design/source/project-world-model.html: what really
// happened and what the model imagined, side by side, moved together by one slider.
// Nothing moves until Play is pressed or the slider is moved, and frames change
// in single steps with no transition, so reduced motion has nothing to calm.

const FRAMES = WORLD_MODEL_STEPS + 1;
const FRAME_SIZE = 120;
const STEP_MS = 420;
/** The design opens six steps ahead, where the two frames have clearly parted. */
const START = 6;

type Film = { src: string; alt: string; caption: string };

type Props = StepWords & {
  label: string;
  films: readonly [Film, Film];
  play: string;
  pause: string;
  /** The slider's name for screen readers. The visible label shows the step instead. */
  sliderLabel: string;
};

export function WorldModelFrames({ label, films, play, pause, sliderLabel, ...stepWords }: Props) {
  const [k, setK] = useState(START);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const sliderId = useId();

  const stop = () => {
    clearInterval(timer.current);
    setPlaying(false);
  };

  const toggle = () => {
    if (playing) return stop();
    clearInterval(timer.current);
    setPlaying(true);
    timer.current = setInterval(() => setK((o) => (o + 1) % FRAMES), STEP_MS);
  };

  useEffect(() => () => clearInterval(timer.current), []);

  const shift = { transform: `translateX(${(-100 * k) / FRAMES}%)` };
  const text = stepLabel(k, stepWords);

  return (
    <section aria-label={label}>
      <div className="flex flex-wrap gap-x-film-gap gap-y-7">
        {films.map((film) => (
          <figure key={film.src} className="m-0 min-w-0 flex-[1_1_300px]">
            <div className="aspect-film overflow-hidden bg-paper">
              <Image
                src={film.src}
                alt={film.alt}
                width={FRAME_SIZE * FRAMES}
                height={FRAME_SIZE}
                unoptimized
                loading="eager"
                style={shift}
                className="block h-auto w-[1100%] max-w-none [image-rendering:pixelated]"
              />
            </div>
            <figcaption className="mt-3.5 text-body">{film.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-6.5 flex flex-wrap items-center gap-x-7 gap-y-3.5 pt-2">
        <button type="button" onClick={toggle} className={`min-w-27 ${buttonClasses("main")}`}>
          {playing ? pause : play}
        </button>
        <label htmlFor={sliderId} className="min-w-[7.6em] text-body">
          {text}
        </label>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={WORLD_MODEL_STEPS}
          step={1}
          value={k}
          aria-label={sliderLabel}
          aria-valuetext={text}
          onChange={(e) => {
            stop();
            setK(Number(e.target.value));
          }}
          className="h-11 min-w-0 flex-[1_1_260px] accent-blue"
        />
      </div>
    </section>
  );
}
