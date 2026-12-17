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
