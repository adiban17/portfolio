import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "main" | "outline" | "on-dark";
type Size = "default" | "header";

const base =
  "inline-flex items-center justify-center rounded-full px-6 font-sans text-small leading-none font-medium whitespace-nowrap no-underline cursor-pointer transition-[color,background-color]";

const variants: Record<Variant, string> = {
  main: "bg-blue text-paper hover:bg-blue-dark hover:text-paper",
  outline: "bg-transparent text-ink inset-ring-[1.5px] inset-ring-ink hover:bg-ink hover:text-paper",
  // On ink and blue: a white pill with ink text, as in the coloured project headers.
  "on-dark": "bg-paper text-ink hover:bg-on-blue hover:text-ink",
};

const sizes: Record<Size, string> = {
  default: "min-h-12",
  header: "min-h-11",
};

export function buttonClasses(variant: Variant = "main", size: Size = "default") {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}

type Props = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** Ask the browser to save the file instead of opening it. */
  download?: boolean;
};

/** A pill link. Internal paths use next/link; mailto and external use <a>. */
export function Button({ href, children, variant = "main", size = "default", className = "", download = false }: Props) {
  const classes = `${buttonClasses(variant, size)} ${className}`.trim();
  if (href.startsWith("/") && !download) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={classes} download={download || undefined}>
      {children}
    </a>
  );
}
