import { FOOTER_TONE, type Tone } from "./theme";

/** The colours a "Next project" band can be: a project's own, or slate. */
export type BandTone = Tone | "slate";

/**
 * The "Next project" band sits right on top of the footer. A project the same
 * colour as the footer (ink) would run into it, so its band is slate instead,
 * with ink text. Every other band keeps its project's colour. The project's card
 * and page keep their real colour; only the band changes.
 */
export function bandTone(projectTone: Tone): BandTone {
  return projectTone === FOOTER_TONE ? "slate" : projectTone;
}
