/** The media query for visitors who ask for less motion. The one place it's written. */
export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** True when the visitor asks for less motion. Browser only. */
export const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;
