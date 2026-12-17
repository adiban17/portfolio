import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@/components/Button";
import { ResumeText } from "@/components/resume/ResumeText";
import { descriptions } from "@/content/page-descriptions";
import { pages } from "@/content/pages";
import { pageMetadata } from "@/lib/seo";
import { mailto } from "@/content/profile";
import { resume } from "@/content/resume";

export const metadata: Metadata = pageMetadata({
  path: pages.resume.href,
  title: pages.resume.name,
  description: descriptions.resume,
});

export default function Page() {
  const { pdf } = resume;
  return (
    <div className="flex flex-wrap items-start gap-x-resume-gap gap-y-10 px-page pt-title-top pb-page-bottom">
      <div className="min-w-0 flex-[1_1_280px]">
        <h1 className="m-0 text-resume-title">{pages.resume.title}</h1>
        <p className="m-0 mt-6 mb-7 max-w-resume-intro text-muted">{resume.intro}</p>
        <div className="flex flex-wrap gap-3">
          {pdf ? (
            <Button href={pdf.file} download>
              {pdf.downloadLabel}
            </Button>
          ) : null}
          <Button href={mailto} variant="outline">
            {resume.emailLabel}
          </Button>
        </div>
      </div>

      <div className="min-w-0 max-w-resume flex-[999_1_min(100%,640px)]">
        {pdf ? (
          <>
            <div className="on-dark flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 bg-ink px-resume-bar py-2.5 text-caption text-paper">
              <span>{pdf.name}</span>
              <a href={pdf.file} className="inline-flex min-h-11 items-center text-paper hover:text-green">
                {pdf.openLabel}
              </a>
            </div>
            {/* Wide screens see the real pages; phones get the text, because phone browsers show PDFs badly.
                The text stays for screen readers on wide screens too. */}
            <div className="hidden flex-col gap-2.5 wide:flex" aria-hidden="true">
              {pdf.pages.map((p) => (
                <Image
                  key={p.src}
                  src={p.src}
                  width={p.width}
                  height={p.height}
                  alt=""
                  sizes="(min-width: 900px) 940px, 1px"
                  className="block h-auto w-full bg-paper"
                />
              ))}
            </div>
            <ResumeText className="wide:sr-only" />
          </>
        ) : (
          <ResumeText />
        )}
      </div>
    </div>
  );
}
