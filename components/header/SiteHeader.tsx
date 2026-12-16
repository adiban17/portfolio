"use client";

import { usePathname } from "next/navigation";
import { headerTones } from "@/content/navigation";
import { Header } from "./Header";

/** The header for the current page: marks where you are and takes the page's colour. */
export function SiteHeader() {
  const path = usePathname();
  return <Header tone={headerTones[path] ?? "ground"} currentPath={path} />;
}
