"use client";

import { useState, useSyncExternalStore } from "react";
import { buttonClasses } from "@/components/Button";
import { RobotClip } from "./RobotClip";

// The two robots' piece, as in design/source/project-two-robots.html: both clips
// side by side with their captions, then the line saying they were picked by hand.
// With reduced motion both show their stills, and a Play button starts the clips.

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True when the visitor asks for reduced motion. Always false on the server, so the button only appears in the browser. */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

type Clip = { name: string; note: string; clip: string; still: string; alt: string };

type Props = {
  label: string;
  clips: readonly [Clip, Clip];
  caption: string;
  play: string;
  pause: string;
};

export function RobotClips({ label, clips, caption, play, pause }: Props) {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  // Without reduced motion the clips always loop; with it, only once Play is pressed.
  const forced = reduced && playing;

  return (
    <section aria-label={label}>
      <div className="flex flex-wrap gap-x-2.5 gap-y-7">
        {clips.map((c) => (
          <figure key={c.clip} className="m-0 min-w-0 flex-[1_1_320px]">
            <div className="aspect-clip w-full overflow-hidden">
              <RobotClip clip={c.clip} still={c.still} alt={c.alt} play={forced} />
            </div>
            <figcaption className="pt-4.5">
              <span className="block font-serif text-clip-title">{c.name}</span>
              <span className="mt-1 block text-on-ink">{c.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {reduced ? (
        <button
          type="button"
          aria-pressed={playing}
          onClick={() => setPlaying((p) => !p)}
          className={`mt-6.5 min-w-27 ${buttonClasses("on-dark")}`}
        >
          {playing ? pause : play}
        </button>
      ) : null}
      <p className="m-0 mt-6.5 max-w-clip-note text-on-ink">{caption}</p>
    </section>
  );
}
