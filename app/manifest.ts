import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { themeColour } from "@/lib/theme";

/** Lets phones put the block A on the home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: profile.name,
    short_name: profile.name,
    description: profile.headline,
    start_url: "/",
    display: "browser",
    background_color: themeColour("ground"),
    theme_color: themeColour("ground"),
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
