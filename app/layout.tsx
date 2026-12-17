import type { Metadata } from "next";
import { CardOpener } from "@/components/card-open/CardOpener";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/header/SiteHeader";
import { SkipLink } from "@/components/SkipLink";
import { profile } from "@/content/profile";
import { hanken, newsreader } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: profile.name, template: `%s · ${profile.name}` },
  // Pages inherit this. Crawling stays open, so search engines can see the noindex.
  robots: profile.siteLive ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${hanken.variable} ${newsreader.variable}`}>
      <body>
        <CardOpener>
          <SkipLink />
          <SiteHeader />
          <main id="content" tabIndex={-1} className="focus:outline-none">
            {children}
          </main>
          <Footer />
        </CardOpener>
      </body>
    </html>
  );
}
