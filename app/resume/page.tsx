import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";
import { pages } from "@/content/pages";

export const metadata: Metadata = { title: pages.resume.name };

export default function Page() {
  return <PlaceholderPage title={pages.resume.title} />;
}
