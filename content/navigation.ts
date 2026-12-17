import { pages } from "./pages";

export const mainNav = [pages.projects, pages.experience, pages.resume, pages.now].map(
  ({ href, name }) => ({ href, label: name }),
);

export const emailButtonLabel = "Email me";
export const skipLinkLabel = "Skip to content";
export const githubLabel = "GitHub";
export const linkedinLabel = "LinkedIn";
