import { Button } from "@/components/Button";
import { TextLink } from "@/components/TextLink";
import { githubLabel, linkedinLabel } from "@/content/navigation";
import { home } from "@/content/home";
import { pages } from "@/content/pages";
import { mailto, profile } from "@/content/profile";
import { HeroNetwork } from "./HeroNetwork";

const links = [
  { href: profile.github, label: githubLabel },
  ...(profile.linkedin ? [{ href: profile.linkedin, label: linkedinLabel }] : []),
  { href: mailto, label: home.hero.emailLink },
];

/** The top of the home page. overflow-anchor stops the page jumping while someone draws. */
export function Hero() {
  return (
    <section aria-label={home.hero.label} className="[overflow-anchor:none]">
      <HeroNetwork>
        <div className="flex flex-col gap-5 px-page pb-7 btn:max-wide:min-w-0 btn:max-wide:flex-1 btn:max-wide:py-7 btn:max-wide:pr-0 wide:absolute wide:bottom-hero-text-bottom wide:left-hero-text-left wide:w-hero-text wide:p-0">
          <h1 className="m-0 text-hero">{profile.headline}</h1>
          <p className="m-0 max-w-hero-sub text-hero-sub text-muted">{profile.subline}</p>
          <div className="flex flex-wrap items-center gap-x-link-gap gap-y-3">
            <Button href={pages.projects.href}>{home.hero.projectsButton}</Button>
            <span className="flex gap-link-gap">
              {links.map((l) => (
                <TextLink key={l.href} href={l.href} className="inline-flex min-h-11 items-center">
                  {l.label}
                </TextLink>
              ))}
            </span>
          </div>
        </div>
      </HeroNetwork>
    </section>
  );
}
