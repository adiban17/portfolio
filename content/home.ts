import { marshHomeSentence } from "./experience";
import { pages } from "./pages";

/** Words that only the home page uses. Project cards read theirs from projects.ts. */
export const home = {
  hero: {
    label: "Introduction",
    projectsButton: "See the projects",
    emailLink: "Email",
    lettersAlt: "Aditya, in large block letters. Each letter is an output of the network below and fills with green when the network recognises it.",
    padLabel: "Drawing pad. Draw an A, D, I, T or Y here.",
    padPrompt: "Draw here",
    notSure: "Not sure",
    sure: "sure",
    readName: "Let it read my name",
    clear: "Clear the pad",
    messages: {
      idle: "My name is the output layer of a real neural network, running in your browser. Draw an A, D, I, T or Y on the pad.",
      finished: "That’s me. Read one letter at a time by a network of 3,434 numbers.",
      // {article}, {letter} and {percent} are filled in by the hero.
      recognised: "It thinks you drew {article} {letter}. {percent}% sure.",
      /** The word before each letter in "recognised". */
      articles: { A: "an", D: "a", I: "an", T: "a", Y: "a" },
      unknown: "It can’t place that one. It only knows the letters in my name: A, D, I, T and Y.",
    },
  },
  projects: {
    label: "Selected projects",
    heading: "AI that reads, moves, plays and imagines",
    button: { label: "All projects", href: pages.projects.href },
  },
  experience: {
    heading: "Six months inside Marsh’s data science team",
    firstMonth: "June",
    lastMonth: "Dec",
    text: "One block for each month of the internship, spent automating work that arrived by email.",
    result: marshHomeSentence,
    link: { label: "See my experience", href: pages.experience.href },
  },
  now: {
    heading: "Right now I’m writing a research paper and finishing my degree",
    text: "Also reading about vision language models and how to evaluate LLMs properly. I update this page when the answer changes.",
    link: { label: "What I’m up to", href: pages.now.href },
  },
} as const;
