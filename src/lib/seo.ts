import type { Metadata } from "next";
import { site } from "./content";

// What search engines and link previews (WhatsApp, LinkedIn, Facebook, X) read about each page.
// Every page builds its metadata with pageMeta(), so each one gets its own canonical address and preview card.
// A page that sets openGraph replaces the site-wide one completely, so the shared parts live here.

export const SITE_URL = "https://globalallieduniversities.com";

/** The preview picture (made by scripts/og-image.mjs) */
const SHARE_IMAGE = {
  url: "/og/gau-share.png",
  width: 1200,
  height: 630,
  alt: "Global Allied Universities seal, with the tagline Transforming Education into Practical Global Success!",
};

export const shareDefaults = {
  openGraph: { type: "website", siteName: site.brand.name, locale: "en_US", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", images: [SHARE_IMAGE.url] },
} satisfies Metadata;

/**
 * Metadata for one page. `path` is the page's address on this site, with the trailing slash the site uses ("/about/").
 * Leave `title` out on the home page, so it shows the site name alone.
 */
export function pageMeta({ title, description, path, type = "website" }: { title?: string; description?: string; path: string; type?: "website" | "article" }): Metadata {
  if (!path.startsWith("/") || !path.endsWith("/")) throw new Error(`pageMeta: "${path}" must start and end with "/"`);
  const shareTitle = title ?? site.brand.name;
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: { canonical: path },
    openGraph: { ...shareDefaults.openGraph, type, title: shareTitle, url: path, ...(description ? { description } : {}) },
    twitter: { ...shareDefaults.twitter, title: shareTitle, ...(description ? { description } : {}) },
  };
}

/** Structured data for search engines, as a JSON string that is safe inside a <script> element. */
export function jsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
