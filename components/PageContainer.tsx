import type { ElementType, ReactNode } from "react";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
};

/** Holds content inside the page's side padding: clamp(20px, 4.55vw, 73px). */
export function PageContainer({ as: Tag = "div", children, className = "" }: Props) {
  return <Tag className={`px-page ${className}`.trim()}>{children}</Tag>;
}
