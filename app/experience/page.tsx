import type { Metadata } from "next";
import { MonthBlocks } from "@/components/experience/MonthBlocks";
import { WhatChanged } from "@/components/experience/WhatChanged";
import { StepBlocks } from "@/components/project-page/StepBlocks";
import { TextLink } from "@/components/TextLink";
import { experience } from "@/content/experience";
import { descriptions } from "@/content/page-descriptions";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";
import { shownOtherRole } from "@/lib/content";

export const metadata: Metadata = pageMetadata({
  path: pages.experience.href,
  title: pages.experience.name,
  description: descriptions.experience,
});

export default function Page() {
  const { months, role, education } = experience;
  const other = shownOtherRole(experience);
  return (
    <>
      <section className="px-page pt-title-top pb-title-bottom">
        <h1 className="m-0 max-w-experience-title text-projects-title">{pages.experience.title}</h1>
      </section>

      <section className="px-page">
        <MonthBlocks count={months.count} start={months.start} end={months.end} open={months.open} />
      </section>

      <section className="flex flex-wrap gap-x-role-gap gap-y-7 px-page pt-role-top">
        <div className="min-w-0 flex-[2_1_460px]">
          <h2 className="m-0 text-role-title">{role.title}</h2>
        </div>
        <div className="flex min-w-0 flex-[2_1_420px] flex-col gap-5 font-serif text-role">
          {role.paragraphs.map((p) => (
            <p key={p} className="m-0">
              {p}
            </p>
          ))}
        </div>
      </section>

      <section aria-label={role.stepsLabel} className="px-page pt-steps-top">
        <StepBlocks steps={role.steps} />
        <p className="m-0 mt-5.5 max-w-privacy text-muted">
          {role.privacy.before}
          <TextLink href={role.privacy.link.href}>{role.privacy.link.label}</TextLink>
          {role.privacy.after}
        </p>
      </section>

      <WhatChanged heading={role.results.heading} items={role.results.items} more={role.results.more} />

      <section className="flex flex-wrap gap-2.5 px-page pt-degree-top pb-page-bottom">
        <article className="flex min-w-0 flex-[2_1_520px] flex-col gap-4 bg-paper p-degree">
          <h2 className="m-0 text-degree">{education.degree}</h2>
          <p className="m-0 text-fact">{education.college}</p>
          <p className="m-0 max-w-degree-text text-muted">{education.story}</p>
        </article>
        {other ? (
          <article className="flex min-h-60 min-w-0 flex-[1_1_340px] flex-col justify-between gap-6 bg-slot p-other-role inset-ring-3 inset-ring-green">
            <h2 className="m-0 text-other-role">{other.title}</h2>
            <p className="m-0 text-slot-text">{other.text}</p>
          </article>
        ) : null}
      </section>
    </>
  );
}
