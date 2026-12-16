import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BlockLetters } from "@/components/BlockLetters";
import { Button } from "@/components/Button";
import { ExpandIcon } from "@/components/ExpandIcon";
import { Header } from "@/components/header/Header";
import { PageContainer } from "@/components/PageContainer";
import { TextLink } from "@/components/TextLink";
import { mailto } from "@/content/profile";
import { FOOTER_GAP, HERO_GAP } from "@/lib/block-letters";
import { colours, type Tone } from "@/lib/theme";
import { LetterNetTest } from "./LetterNetTest";

// A working page for checking the design foundation. Delete before launch.
// Its words are labels for us, not site content, so they live here.
export const metadata: Metadata = {
  title: "Style",
  robots: { index: false, follow: false },
};

// The six colour jobs, as in design-language.png.
const roles = [
  { name: "Input", text: "You. Anything you press, draw or play.", value: "#2F55FF", cls: "on-dark bg-blue text-paper", flex: 1.3 },
  { name: "Output", text: "Answers, goals and what comes next.", value: "#8EEA93", cls: "bg-green text-ink", flex: 1.3 },
  { name: "Hidden", text: "Work happening in between.", value: "#8799AE", cls: "bg-slate text-ink", flex: 1.3 },
  { name: "Ink", text: "Words and the name.", value: "#15243B", cls: "on-dark bg-ink text-paper", flex: 1.8 },
  { name: "Paper", text: "Anything you read closely.", value: "#FFFFFF", cls: "bg-paper text-ink", flex: 1 },
  { name: "Ground", text: "Everything sits on it.", value: "#E8EDF0", cls: "inset-ring-[1.5px] inset-ring-edge text-ink", flex: 1 },
];

// Swatch classes written out in full so Tailwind finds them.
const swatchBg: Record<string, string> = {
  ground: "bg-ground inset-ring-[1.5px] inset-ring-edge",
  paper: "bg-paper inset-ring-[1.5px] inset-ring-edge",
  ink: "bg-ink",
  slate: "bg-slate",
  green: "bg-green",
  blue: "bg-blue",
  "blue-dark": "bg-blue-dark",
  "table-blue": "bg-table-blue",
  muted: "bg-muted",
  strip: "bg-strip",
  track: "bg-track",
  slot: "bg-slot inset-ring-3 inset-ring-green",
  "slot-text": "bg-slot-text",
  "line-green": "bg-line-green",
  "footer-letters": "bg-footer-letters",
  "on-ink": "bg-on-ink",
  "on-blue": "bg-on-blue",
  "on-green": "bg-on-green",
  edge: "bg-edge",
  "step-1": "bg-step-1",
  "step-4-2": "bg-step-4-2",
  "step-5-2": "bg-step-5-2",
  "step-5-3": "bg-step-5-3",
};

const typeScale = [
  { name: "text-hero", font: "font-serif", cls: "text-hero", sample: "I build AI systems, then work out why they get things wrong." },
  { name: "text-section", font: "font-serif", cls: "text-section", sample: "AI that reads, moves, plays and imagines" },
  { name: "text-projects-title", font: "font-serif", cls: "text-projects-title", sample: "Everything I've built" },
  { name: "text-project-title", font: "font-serif", cls: "text-project-title", sample: "One policy, two robots" },
  { name: "text-project-section", font: "font-serif", cls: "text-project-section", sample: "What went wrong" },
  { name: "text-story", font: "font-serif", cls: "text-story", sample: "Story text is set in Newsreader with optical sizing on, so it reads well at this size." },
  { name: "text-footer-title", font: "font-serif", cls: "text-footer-title", sample: "Hiring, or stuck on something interesting?" },
  { name: "text-footer-email", font: "font-sans", cls: "text-footer-email", sample: "Large email link" },
  { name: "text-lead", font: "font-sans", cls: "text-lead", sample: "Lead text, 20px Hanken Grotesk." },
  { name: "text-body", font: "font-sans", cls: "text-body", sample: "Body text, 18px Hanken Grotesk, line height 1.5." },
  { name: "text-nav", font: "font-sans", cls: "text-nav", sample: "Navigation, 17px." },
  { name: "text-small", font: "font-sans", cls: "text-small text-muted", sample: "Side note, 16px muted. The smallest text anywhere." },
];

const headerTones: Tone[] = ["ground", "paper", "green", "ink", "blue"];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-7">
      <h2 className="m-0 text-project-section">{title}</h2>
      {children}
    </section>
  );
}

export default function StylePage() {
  return (
    <>
      <PageContainer className="flex flex-col gap-20 pt-16 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
          <h1 className="m-0 max-w-[8em] text-projects-title">Blue goes in, green comes out</h1>
          <p className="m-0 mb-2.5 max-w-[400px] text-lead text-muted">
            The design foundation in one place: colours, type, block letters and shared parts. Not for search engines; delete before launch.
          </p>
        </div>

        <Section title="Letter network test">
          <LetterNetTest />
        </Section>

        <Section title="Colours">
          <div className="flex max-wide:flex-col">
            {roles.map((r) => (
              <div
                key={r.name}
                className={`flex h-[250px] min-w-0 flex-col justify-between p-[26px] max-wide:h-40 ${r.cls}`}
                style={{ flex: r.flex }}
              >
                <span className="font-serif text-[34px] leading-[1.05]">{r.name}</span>
                <span className="text-[17px] leading-[1.4]">
                  {r.text}
                  <br />
                  {r.value}
                </span>
              </div>
            ))}
          </div>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-card-gap p-0">
            {colours.map((c) => (
              <li key={c.name} className="flex flex-col bg-paper">
                <span className={`block h-16 ${swatchBg[c.name]}`} />
                <span className="flex flex-col gap-1 p-4">
                  <span className="font-semibold">{c.name}</span>
                  <span className="text-small text-muted">
                    {c.value} · {c.use}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Type">
          <div className="flex flex-wrap gap-16">
            <div className="min-w-0 flex-[1.35_1_320px]">
              <p className="m-0 font-serif text-[92px] leading-none tracking-[-0.025em] max-wide:text-section">Newsreader</p>
              <p className="mt-5 mb-0 font-serif text-story">
                Regular, <em>italic</em>, and <span className="font-medium">500 for step titles</span>.
              </p>
            </div>
            <div className="min-w-0 flex-[1_1_280px]">
              <p className="m-0 text-[64px] leading-[1.16] font-medium tracking-[-0.02em] max-wide:text-section">Hanken Grotesk</p>
              <p className="mt-5 mb-0">
                400 regular, <span className="font-medium">500 medium</span>, <span className="font-semibold">600 semibold</span>.
              </p>
            </div>
          </div>
          <dl className="m-0 flex flex-col gap-8">
            {typeScale.map((t) => (
              <div key={t.name} className="flex flex-col gap-1">
                <dt className="text-small text-muted">{t.name}</dt>
                <dd className={`m-0 ${t.font} ${t.cls}`} style={{ textWrap: "balance" }}>
                  {t.sample}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Block letters">
          <BlockLetters text="ADITYA" gap={HERO_GAP} label="Aditya" className="block h-auto w-full text-ink" />
          <BlockLetters text="BANERJEE" gap={FOOTER_GAP} label="Banerjee" className="block h-auto w-full text-ink" />
          <div className="flex flex-wrap items-end gap-8">
            <BlockLetters text="A" className="block size-[120px] text-ink" />
            <BlockLetters text="A" className="block size-[26px] text-ink" />
            <BlockLetters text="BDR" gap={24} className="block h-[120px] w-auto bg-paper text-blue" />
          </div>
          <p className="m-0 text-small text-muted">The holes in A, B, D and R show what&apos;s behind them.</p>
        </Section>

        <Section title="Buttons and links">
          <div className="flex flex-wrap items-center gap-6">
            <Button href="/projects">Main button</Button>
            <Button href="/projects" variant="outline">
              Outline button
            </Button>
            <Button href={mailto} size="header">
              Header size, 44
            </Button>
            <TextLink href="/projects">Text link</TextLink>
          </div>
          <div className="on-dark flex flex-wrap items-center gap-6 bg-ink p-8">
            <Button href={mailto} variant="on-dark" size="header">
              Email me
            </Button>
            <TextLink href="/resume" tone="on-ink">
              Text link on ink
            </TextLink>
            <span className="text-small text-on-ink">Tab here: the focus ring is white on ink.</span>
          </div>
          <div className="on-dark flex flex-wrap items-center gap-6 bg-blue p-8">
            <Button href={mailto} variant="on-dark">
              On blue
            </Button>
            <span className="text-small text-on-blue">The focus ring is white on blue too.</span>
          </div>
        </Section>

        <Section title="Expand icon">
          <div className="grid grid-cols-2 gap-card-gap max-btn:grid-cols-1">
            {(
              [
                { bg: "bg-green text-ink", icon: "ink", label: "Green card, ink icon" },
                { bg: "bg-paper text-ink", icon: "ink", label: "White card, ink icon" },
                { bg: "on-dark bg-ink text-paper", icon: "paper", label: "Ink card, white icon" },
                { bg: "on-dark bg-blue text-paper", icon: "paper", label: "Blue card, white icon" },
              ] as const
            ).map((c) => (
              <div key={c.label} className={`group relative h-48 p-6 ${c.bg}`}>
                <span className="font-serif text-project-section">{c.label}</span>
                <ExpandIcon tone={c.icon} className="absolute right-[clamp(14px,1.5vw,24px)] bottom-[clamp(14px,1.5vw,24px)]" />
              </div>
            ))}
          </div>
          <p className="m-0 text-small text-muted">Hover a card: the icon grows to 1.18.</p>
        </Section>

        <Section title="Page container">
          <p className="m-0 text-muted">
            Everything on this page sits inside the side padding, clamp(20px, 4.55vw, 73px). The strip below runs edge to edge; its text is back inside the padding.
          </p>
        </Section>
      </PageContainer>

      <div className="bg-strip">
        <PageContainer className="py-4 text-small">Inside a PageContainer on a full-width strip.</PageContainer>
      </div>

      <PageContainer className="pt-20 pb-6">
        <h2 className="m-0 text-project-section">Header on each colour</h2>
      </PageContainer>
      <div className="flex flex-col gap-card-gap pb-24">
        {headerTones.map((tone) => (
          <div key={tone}>
            <p className="m-0 px-page pb-2 text-small text-muted">{tone}</p>
            <Header tone={tone} currentPath="/projects" />
          </div>
        ))}
      </div>
    </>
  );
}
