// GAU's own seals (content/logos.json), taken from GAU's live Thinkific and Kajabi sites.
// Kept apart from content.ts because the header runs in the browser: this file only pulls in the small logo list.

import logosData from "../../content/logos.json";
import { assertPublishable } from "./site-mode";

export interface Logo {
  id: string; // "gau" or a school slug
  title: string;
  nameOnLogo: string;
  placements: string[];
  file: string;
  /** A larger file, for the logos that are also shown big */
  large?: string;
  alt: string;
  original: { url: string; foundOn: string; usedThereAs: string; size: string; retrievedOn: string };
  mask: "circle" | "none";
  note: string | null;
  status: "supplied" | "approved";
}

const allLogos = logosData.logos as unknown as Logo[];

export function getAllLogos(): Logo[] {
  return allLogos;
}

/**
 * The logo for "gau" or a school slug, ready to show, or undefined if GAU has none.
 * A production build stops on a logo that is supplied but not yet approved.
 */
export function logoFor(id: string | null | undefined): (Logo & { src: string }) | undefined {
  const logo = id ? allLogos.find((l) => l.id === id) : undefined;
  if (!logo) return undefined;
  if (logo.status !== "approved") assertPublishable(`logo "${logo.id}" (supplied, not approved)`, "Logo approval");
  return { ...logo, src: `/images/${logo.file}` };
}
