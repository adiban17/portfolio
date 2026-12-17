/** The colour of an in‑progress card. It stays with the card, wherever the card lands. */
export type NowTone = "paper" | "ink" | "now-slate" | "green";

export const now: {
  intro: string;
  inProgressLabel: string;
  inProgress: readonly { tone: NowTone; title: string; text: string }[];
  landedHeading: string;
  landed: readonly { title: string; text: string }[];
  away: string;
} = {
  intro: "What I’m up to as of 17 December 2026. The tilted ones aren’t finished.",
  inProgressLabel: "In progress",
  inProgress: [
    { tone: "paper", title: "Writing a research paper", text: "My final‑year project. Can a person’s mind be read using just 2 electrodes?" },
    { tone: "now-slate", title: "Reading about LLM evals", text: "And vision language models. Mostly: how do you know a model got better?" },
    { tone: "green", title: "Looking for my first full‑time role", text: "Machine learning engineer, AI engineer or data scientist. If that’s you hiring, my email is below." },
  ],
  landedHeading: "Just landed",
  landed: [
    { title: "Internship at Marsh", text: "Wrapped up in December" },
    { title: "Ping pong agent", text: "December" },
    { title: "Quorum", text: "December" },
    { title: "Grokking reproduction", text: "December" },
    { title: "World model", text: "November" },
    { title: "Two‑robot policy", text: "November, after 30 runs" },
  ],
  away: "Away from the screen, I’m at the gym, playing football, cooking, or listening to music.",
};
