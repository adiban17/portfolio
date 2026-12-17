import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  /**
   * "ink" sits on ground, paper or green; "on-ink" is white with a green hover, for the footer and ink cards;
   * "on-blue" stays white and thickens its underline on hover, because green is too faint on blue.
   */
  tone?: "ink" | "on-ink" | "on-blue";
  className?: string;
};

const tones = {
  ink: "text-ink hover:text-blue",
  "on-ink": "text-paper hover:text-green",
  "on-blue": "text-paper hover:text-paper hover:decoration-2",
};

/** A text link: 1px underline, colour change on hover. */
export function TextLink({ href, children, tone = "ink", className = "" }: Props) {
  const classes = `underline decoration-1 underline-offset-[0.18em] ${tones[tone]} ${className}`.trim();
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={classes}>
      {children}
    </a>
  );
}
