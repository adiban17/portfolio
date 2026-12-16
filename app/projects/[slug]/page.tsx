import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaceholderPage } from "@/components/PlaceholderPage";
import { projectsWithPages } from "@/lib/content";

// A simple page for each project, so every card links somewhere. Phase 9 replaces it.

export function generateStaticParams() {
  return projectsWithPages().map((p) => ({ slug: p.slug }));
}

const find = (slug: string) => projectsWithPages().find((p) => p.slug === slug);

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = find((await params).slug);
  return project ? { title: project.title } : {};
}

export default async function Page({ params }: PageProps<"/projects/[slug]">) {
  const project = find((await params).slug);
  if (!project) notFound();
  return <PlaceholderPage title={project.title} lead={project.summary} />;
}
