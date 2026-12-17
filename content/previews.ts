import { profile } from "./profile";

/** Words for the link preview images. */
export const previews = {
  homeAlt: `${profile.name}: ADITYA in large block letters with both A’s in green, above the words “${profile.headline}”`,
  /** {title} is filled in with the project's title. */
  projectAlt: `{title}. A project by ${profile.name}.`,
} as const;
