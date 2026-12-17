import Link from "next/link";
import { emailButtonLabel, mainNav } from "@/content/navigation";
import { mailto, profile } from "@/content/profile";
import { darkTones, type Tone } from "@/lib/theme";
import { BlockLetters } from "../BlockLetters";
import { Button } from "../Button";

type Props = {
  /** The colour the header sits on. */
  tone?: Tone;
  /** The path of the page being shown, to mark the current nav item. */
  currentPath?: string;
};

const backgrounds: Record<Tone, string> = {
  ground: "bg-ground",
  paper: "bg-paper",
  green: "bg-green",
  ink: "bg-ink",
  blue: "bg-blue",
};

export function isCurrent(href: string, path: string | undefined) {
  return !!path && (path === href || path.startsWith(`${href}/`));
}

export function Header({ tone = "ground", currentPath }: Props) {
  const dark = darkTones.has(tone);
  const text = !dark ? "text-ink hover:text-blue" : tone === "blue" ? "text-paper hover:text-paper" : "text-paper hover:text-green";
  // Green is too faint on blue, so there the underline shows the hover instead.
  const onBlue = tone === "blue";
  const underline = "underline underline-offset-[0.18em] [text-decoration-skip-ink:none]";
  const currentLink = `${underline} decoration-3 ${onBlue ? "hover:decoration-4" : ""}`;
  const otherLink = onBlue ? `no-underline hover:underline decoration-2 underline-offset-[0.18em] [text-decoration-skip-ink:none]` : "no-underline";
  return (
    <header
      className={`flex flex-wrap items-center justify-between gap-x-8 gap-y-1 px-page py-[18px] ${backgrounds[tone]} ${dark ? "on-dark" : ""}`}
    >
      <Link
        href="/"
        className={`inline-flex min-h-11 items-center gap-3 text-body font-semibold no-underline ${text}`}
      >
        <BlockLetters text="A" className="size-[26px]" />
        {profile.name}
      </Link>
      <nav aria-label="Main" className="flex flex-wrap items-center gap-x-header-gap gap-y-1 text-nav">
        {mainNav.map((item) => {
          const current = isCurrent(item.href, currentPath);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={`tap-area inline-flex min-h-11 items-center ${text} ${
                current ? currentLink : otherLink
              }`}
            >
              {item.label}
            </Link>
          );
        })}
        <Button href={mailto} size="header" variant={dark ? "on-dark" : "main"} className="max-btn:hidden">
          {emailButtonLabel}
        </Button>
      </nav>
    </header>
  );
}
