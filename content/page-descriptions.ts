import { marshNumbers } from "./experience";
import { now } from "./now";
import { profile } from "./profile";

/** "What I’m up to as of 17 December 2026: writing a research paper, … and looking for …", from the Now page. */
function nowDescription() {
  const asOf = now.intro.split(". ")[0];
  const items = now.inProgress.map((i) => i.title.charAt(0).toLowerCase() + i.title.slice(1));
  const list = items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : items.join("");
  return `${asOf}: ${list}.`;
}

/** What search engines and link previews show for each page. */
export const descriptions = {
  home: `${profile.headline} ${profile.subline}`,
  projects: "Everything I’ve built, sorted by why I built it: machine learning, AI engineering, hackathons and learning.",
  experience: `Six months as a data science intern at Marsh, building an automation that cut the hands-on time for each invoice by ${marshNumbers.faster}.`,
  resume: "The one page version: my experience at Marsh, my projects, education and skills.",
  now: nowDescription(),
} as const;
