import type { Metadata } from "next";
import { CardOpener } from "@/components/card-open/CardOpener";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/header/SiteHeader";
import { SkipLink } from "@/components/SkipLink";
import { headerTones, knownPaths } from "@/content/header-tones";
import { descriptions } from "@/content/page-descriptions";
import { profile } from "@/content/profile";
import { hanken, newsreader } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: profile.name, template: `%s · ${profile.name}` },
  description: descriptions.home,
  openGraph: { type: "website", siteName: profile.name, locale: "en" },
  twitter: { card: "summary_large_image" },
  // Pages inherit this. Crawling stays open, so search engines can see the noindex.
  robots: profile.siteLive ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${hanken.variable} ${newsreader.variable}`}>
      <body>
        <CardOpener>
          <SkipLink />
          <SiteHeader tones={headerTones} knownPaths={knownPaths} />
          <main id="content" tabIndex={-1} className="focus:outline-none">
            {children}
          </main>
          <Footer />
        </CardOpener>
      </body>
    </html>
  );
}
