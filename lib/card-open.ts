/**
 * Opening a card (design/SPEC.md "Opening a card"): the rules, without the DOM.
 * components/card-open/CardOpener.tsx runs them: a full-colour layer starts on
 * the card, grows to fill the window, the page changes under it, and the layer
 * goes once the new page is there.
 */

/** How long the layer takes to grow. */
export const OPEN_MS = 500;
/** If the new page still isn't there this long after asking for it, open the link normally. */
export const GIVE_UP_MS = 8000;

/** A plain rectangle with four points, for cards that aren't cut into a shape. */
export const RECT = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";

/**
 * The shape the layer starts in and the one it grows into. A card cut into a
 * T (the wide home mosaic) morphs into its `end`, which has the same number of
 * points. Anything else (`none`) is a rectangle growing into a rectangle.
 */
export function openShapes(computedClip: string, end: string | undefined): { from: string; to: string } {
  if (computedClip.trim().startsWith("polygon(") && end) return { from: computedClip, to: end };
  return { from: RECT, to: RECT };
}

export type OpenState =
  | { phase: "idle" }
  /** The layer is growing. `from` is the path the card was opened on. */
  | { phase: "growing"; href: string; from: string }
  /** The layer fills the window and the new page has been asked for. */
  | { phase: "waiting"; href: string; from: string };

export const IDLE: OpenState = { phase: "idle" };

export type OpenEvent =
  | { type: "start"; href: string; from: string }
  /** The layer has finished growing. */
  | { type: "grown" }
  /** The address changed to `path`. */
  | { type: "path"; path: string }
  /** Back or Forward was pressed. */
  | { type: "history" }
  /** The new page took too long. */
  | { type: "give-up" };

/** What the opener has to do after a step. */
export type OpenEffect = "none" | "push" | "arrive" | "clear" | "load-normally";

export function openStep(state: OpenState, event: OpenEvent): { state: OpenState; effect: OpenEffect } {
  const stay = { state, effect: "none" as const };
  switch (event.type) {
    case "start":
      // A second click while one is already opening does nothing.
      return state.phase === "idle"
        ? { state: { phase: "growing", href: event.href, from: event.from }, effect: "none" }
        : stay;
    case "grown":
      return state.phase === "growing" ? { state: { ...state, phase: "waiting" }, effect: "push" } : stay;
    case "path":
      if (state.phase === "idle" || event.path === state.from) return stay;
      if (event.path === state.href && state.phase === "waiting") return { state: IDLE, effect: "arrive" };
      // Somewhere else entirely: stop and get out of the way.
      return { state: IDLE, effect: "clear" };
    case "history":
      return state.phase === "idle" ? stay : { state: IDLE, effect: "clear" };
    case "give-up":
      return state.phase === "waiting" ? { state: IDLE, effect: "load-normally" } : stay;
  }
}
