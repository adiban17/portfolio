import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { ProjectMosaic } from "@/components/home/ProjectMosaic";
import { RestOfHome } from "@/components/home/RestOfHome";
import { descriptions } from "@/content/page-descriptions";
import { pages } from "@/content/pages";
import { jsonLdText, pageMetadata, personJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: pages.home.href,
  title: pages.home.name,
  description: descriptions.home,
  absoluteTitle: true,
  ownPreview: true,
});

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(personJsonLd()) }} />
      <Hero />
      <ProjectMosaic />
      <RestOfHome />
    </>
  );
}
