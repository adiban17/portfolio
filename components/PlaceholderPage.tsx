import { PageContainer } from "./PageContainer";

/** A page that has its title and nothing else yet, so the nav links work. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <PageContainer className="pt-[clamp(48px,6vw,96px)] pb-[clamp(72px,9vw,140px)]">
      <h1 className="m-0 max-w-[12em] text-projects-title">{title}</h1>
    </PageContainer>
  );
}
