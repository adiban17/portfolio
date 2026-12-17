import type { Metadata } from "next";
import { LandedList } from "@/components/now/LandedList";
import { NowCards } from "@/components/now/NowCards";
import { now } from "@/content/now";
import { descriptions } from "@/content/page-descriptions";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: pages.now.href,
  title: pages.now.name,
  description: descriptions.now,
});

export default function Page() {
  return (
    <>
      <section className="px-page pt-title-top pb-now-title-bottom">
        <h1 className="m-0 text-now-title">{pages.now.title}</h1>
        <p className="m-0 mt-5.5 text-lead text-muted">{now.intro}</p>
      </section>
      <NowCards label={now.inProgressLabel} items={now.inProgress} />
      <LandedList heading={now.landedHeading} items={now.landed} />
      <section className="px-page pt-away-top pb-page-bottom">
        <p className="m-0 max-w-away font-serif text-away">{now.away}</p>
      </section>
    </>
  );
}
