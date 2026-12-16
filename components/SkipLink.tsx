import { skipLinkLabel } from "@/content/navigation";
import { buttonClasses } from "./Button";

/** The first thing a keyboard user reaches. Hidden until it has focus. */
export function SkipLink() {
  return (
    <a
      href="#content"
      className={`${buttonClasses("main")} sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-6`}
    >
      {skipLinkLabel}
    </a>
  );
}
