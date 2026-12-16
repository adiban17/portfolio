import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";
import { pages } from "@/content/pages";

export const metadata: Metadata = { title: pages.projects.name };

export default function Page() {
  return <PlaceholderPage title={pages.projects.title} />;
}
