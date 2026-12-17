import { profile } from "./profile";

/**
 * The Marsh numbers, word for word from the résumé PDF and approved for the site.
 * Each is written only here; every sentence that uses one is built from this list.
 * The yearly figures are estimates, so their sentences say so.
 */
export const marshNumbers = {
  /** Invoice PDFs taken in, split and parsed each year (an estimate). */
  invoices: "12,000+",
  /** Share of the values read that were correct when checked against the database. */
  accuracy: "97.5%",
  /** Saved each year, the cost of one full-time role with benefits (an estimate). */
  saving: "$28,000+",
  /** Client Executives that invoices are routed to. */
  executives: "40+",
  /** How much the hands-on time for each invoice was cut. */
  faster: "78%",
  /** Invoice formats handled. */
  formats: "25+",
} as const;

const n = marshNumbers;

/** The two Marsh bullets in the résumé PDF, word for word. */
export const marshResumeText = [
  `Architected an insurer-agnostic document ETL pipeline in Python integrating automated mail services and internal APIs to ingest, split, and parse ${n.invoices} multi-format invoice PDFs annually, achieving ${n.accuracy} database reconciliation accuracy and saving ${n.saving} per year (1 FTE + benefits).`,
  `Engineered deterministic state-machine routing with a Human-in-the-Loop (HITL) fallback queue to dispatch validated invoices to ${n.executives} Client Executives (CEs) across IMEA, cutting manual processing turnaround time by ${n.faster} and standardizing ingestion across ${n.formats} heterogeneous insurer formats.`,
] as const;

/** The one Marsh number on the home page. */
export const marshHomeSentence = `My automation cut the hands-on time for each invoice by ${n.faster}.`;

export const experience = {
  months: { count: 6, start: "June 2026", end: "December", open: "Your team, next?" },
  role: {
    title: "Data Science Intern, Marsh",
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
      before: "Client data stays private. ",
      link: { label: "Quorum", href: "/projects/quorum" },
      after: " is the public version of the same idea, rebuilt from scratch on SEC filings.",
    },
    results: {
      heading: "What changed",
      items: [
        { value: n.faster, line: "less hands-on time for each invoice.", bars: { before: "Before", after: "After" } },
        { lead: "An estimated", value: n.saving, line: "saved every year, equal to the cost of one full-time role with benefits." },
        { value: n.accuracy, line: "of the values it read were correct when checked against the records." },
      ],
      more: `It handles an estimated ${n.invoices} invoice PDFs a year in ${n.formats} insurer formats, and routes each one to its owner among ${n.executives} Client Executives across India, the Middle East and Africa.`,
    },
  },
  education: profile.education,
  otherRole: {
    title: "Outlier AI",
    text: "I helped build human-feedback (RLHF) datasets and tested frontier language models.",
  },
} as const;
