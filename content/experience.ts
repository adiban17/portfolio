import { profile } from "./profile";

export const experience = {
  months: { count: 6, start: "June 2026", end: "December", open: "Your team, next?" },
  role: {
    title: "Data Scientist Intern, Marsh",
    paragraphs: [
      "For six months I worked with the data science team on one stubborn problem: invoices that arrive by email and have to be read, typed up and checked by hand.",
      "I built an automation that does the reading, and leaves the judgement calls to people.",
    ],
    stepsLabel: "How the automation works",
    steps: [
      { title: "Read", text: "Picks up emails and attachments as they arrive." },
      { title: "Split", text: "Sorts invoices and separates PDFs that hold several." },
      { title: "Extract", text: "Pulls out the fields someone used to type by hand." },
      { title: "Check", text: "Compares each value with the records it should match." },
      { title: "Hand over", text: "Sends every item to the person who owns it." },
    ],
    privacy: {
      before: "Client data and internal details stay private. ",
      link: { label: "Quorum", href: "/projects/quorum" },
      after: " is the public version of the same idea, rebuilt from scratch on SEC filings.",
    },
  },
  education: profile.education,
} as const;
