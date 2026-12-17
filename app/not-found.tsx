import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { StillHero } from "@/components/StillHero";
import { notFoundPage, pages } from "@/content/pages";
import { SCRIBBLE } from "@/lib/scribble";

export const metadata: Metadata = {
  title: notFoundPage.title,
  description: notFoundPage.text,
};

/** Any address without a page. The header and footer come from the root layout. */
export default function NotFound() {
  return (
    <section className="pb-page-bottom">
      <StillHero strokes={SCRIBBLE} label={notFoundPage.drawingAlt}>
        <div className="flex flex-col gap-5 px-page pb-7 btn:max-wide:min-w-0 btn:max-wide:flex-1 btn:max-wide:py-7 btn:max-wide:pr-0 wide:absolute wide:bottom-hero-text-bottom wide:left-hero-text-left wide:w-hero-text wide:p-0">
          <h1 className="m-0 text-hero">{notFoundPage.title}</h1>
          <p className="m-0 max-w-hero-sub text-hero-sub text-muted">{notFoundPage.text}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <Button href={pages.home.href}>{notFoundPage.homeButton}</Button>
            <Button href={pages.projects.href} variant="outline">
              {notFoundPage.projectsButton}
            </Button>
          </div>
        </div>
      </StillHero>
    </section>
  );
}
