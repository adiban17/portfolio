import { PageContainer } from "./PageContainer";

type Props = {
  title: string;
  /** One line under the title, when there is one. */
  lead?: string;
};

/** A page that has its title (and maybe one line) and nothing else yet, so links to it work. */
export function PlaceholderPage({ title, lead }: Props) {
  return (
    <PageContainer className="pt-[clamp(48px,6vw,96px)] pb-[clamp(72px,9vw,140px)]">
      <h1 className="m-0 max-w-[12em] text-projects-title">{title}</h1>
      {lead ? <p className="m-0 mt-8 max-w-home-text text-lead text-muted">{lead}</p> : null}
    </PageContainer>
  );
}
