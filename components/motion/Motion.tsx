"use client";

// Pausing what moves by itself: the robot clips and the world model films. Each card (or piece)
// keeps one switch for everything moving in it. With reduced motion it starts paused, and the
// visitor can still choose to play. Until someone presses the button, the browser's own
// reduced-motion handling (CSS and <picture> sources) decides, so it works before JavaScript too.

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import { REDUCED_MOTION, prefersReducedMotion } from "@/lib/reduced-motion";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True when the visitor asks for reduced motion. Always false on the server. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    prefersReducedMotion,
    () => false,
  );
}

export type Motion = {
  /** The visitor asks for reduced motion. */
  reduced: boolean;
  /** Nothing should move. */
  paused: boolean;
  /** The visitor has pressed the button at least once, so their choice wins over the defaults. */
  chosen: boolean;
  toggle: () => void;
};

/** One card's switch. Starts paused with reduced motion, playing otherwise. */
export function useMotionState(): Motion {
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<"paused" | "playing" | null>(null);
  const paused = choice ? choice === "paused" : reduced;
  return { reduced, paused, chosen: choice !== null, toggle: () => setChoice(paused ? "playing" : "paused") };
}

/** Outside a MotionProvider: nobody has chosen, so the browser's defaults apply. */
const auto: Motion = { reduced: false, paused: false, chosen: false, toggle: () => {} };
const MotionContext = createContext<Motion>(auto);

/** Shares one switch with everything moving inside it. Adds nothing to the page. */
export function MotionProvider({ value, children }: { value?: Motion; children: ReactNode }) {
  const own = useMotionState();
  return <MotionContext value={value ?? own}>{children}</MotionContext>;
}

export function useMotion(): Motion {
  return useContext(MotionContext);
}

type ButtonProps = {
  pauseLabel: string;
  playLabel: string;
  /** Where it sits, usually the bottom-left corner of the moving picture. */
  className?: string;
  /** Use this switch instead of the nearest MotionProvider's. */
  motion?: Motion;
};

/**
 * The small round pause button, in the expand icon's style. It always sits on a light picture,
 * so it's ink with a white icon and a blue focus ring. It sits above the card's stretched link,
 * so pressing it never opens the card.
 */
export function PauseButton({ pauseLabel, playLabel, className = "", motion }: ButtonProps) {
  const context = useMotion();
  const { paused, toggle } = motion ?? context;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={paused ? playLabel : pauseLabel}
      className={`z-2 grid size-tap cursor-pointer place-items-center rounded-full border-0 bg-ink p-0 text-paper transition-transform duration-250 [--focus-ring:var(--color-blue)] hover:scale-[1.18] ${className}`.trim()}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        {paused ? (
          <path d="M6.5 3.8L16 10L6.5 16.2Z" fill="currentColor" />
        ) : (
          <path d="M7 4V16M13 4V16" fill="none" stroke="currentColor" strokeWidth="2.6" />
        )}
      </svg>
    </button>
  );
}
