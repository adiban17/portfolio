import type { BandTone } from "@/lib/next-band";
import type { Tone } from "@/lib/theme";

/** How each project colour is dressed: the surface, its secondary text, its links and its expand icon. */
export const projectTones: Record<
  Tone,
  { surface: string; secondary: string; link: "ink" | "on-ink" | "on-blue"; icon: "ink" | "paper" }
> = {
  ground: { surface: "bg-ground text-ink hover:text-ink", secondary: "text-muted", link: "ink", icon: "ink" },
  paper: { surface: "bg-paper text-ink hover:text-ink", secondary: "text-muted", link: "ink", icon: "ink" },
  green: { surface: "bg-green text-ink hover:text-ink", secondary: "text-on-green", link: "ink", icon: "ink" },
  ink: { surface: "on-dark bg-ink text-paper hover:text-paper", secondary: "text-on-ink", link: "on-ink", icon: "paper" },
  blue: { surface: "on-dark bg-blue text-paper hover:text-paper", secondary: "text-on-blue", link: "on-blue", icon: "paper" },
};

/**
 * How a "Next project" band is dressed. Slate is for projects the footer's colour
 * (lib/next-band.ts): ink text, the ink expand icon, and an ink focus ring, since
 * the usual blue ring is too faint on slate.
 */
export const bandTones: Record<BandTone, { surface: string; icon: "ink" | "paper" }> = {
  ...projectTones,
  slate: { surface: "on-slate bg-slate text-ink hover:text-ink", icon: "ink" },
};
