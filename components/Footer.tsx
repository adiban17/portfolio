import { githubLabel, linkedinLabel } from "@/content/navigation";
import { pages } from "@/content/pages";
import { mailto, profile } from "@/content/profile";
import { BlockLetters } from "./BlockLetters";
import { FOOTER_GAP } from "@/lib/block-letters";
import { TextLink } from "./TextLink";

const sideLinks = [
  { href: profile.github, label: githubLabel },
  ...(profile.linkedin ? [{ href: profile.linkedin, label: linkedinLabel }] : []),
  { href: pages.resume.href, label: pages.resume.name },
];

export function Footer() {
  return (
    <footer className="on-dark overflow-hidden bg-ink text-paper">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-12 px-page pt-[clamp(56px,7vw,104px)] pb-[clamp(56px,6vw,88px)]">
        <div className="min-w-0 flex-[1_1_520px]">
          <h2 className="m-0 max-w-[17em] text-footer-title">{profile.footer.heading}</h2>
          <TextLink
            href={mailto}
            tone="on-ink"
            className="tap-area mt-7 inline-block text-footer-email [overflow-wrap:anywhere]"
          >
            {profile.email}
          </TextLink>
        </div>
        <div className="flex flex-[0_1_300px] flex-col text-body">
          {sideLinks.map((l) => (
            <TextLink key={l.href} href={l.href} tone="on-ink" className="flex min-h-11 items-center">
              {l.label}
            </TextLink>
          ))}
          <p className="mt-3.5 mb-0 text-on-ink">{profile.location}</p>
        </div>
      </div>
      <div className="px-page pb-page">
        <BlockLetters text="BANERJEE" gap={FOOTER_GAP} className="block h-auto w-full text-footer-letters" />
      </div>
    </footer>
  );
}
