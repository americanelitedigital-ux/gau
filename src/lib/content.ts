// Typed access to the files in /content.
// Pages never read the JSON directly: they go through these helpers, which apply the
// publication rules (on a production build, only approved items are returned).

import coursesData from "../../content/courses.json";
import schoolsData from "../../content/schools.json";
import disclosuresData from "../../content/disclosures.json";
import siteData from "../../content/site.json";
import mediaData from "../../content/media.json";
import institutionsData from "../../content/institutions.json";
import aboutData from "../../content/about.json";
import faqData from "../../content/faq.json";
import legalData from "../../content/legal.json";
import homeData from "../../content/home.json";
import pagesData from "../../content/pages.json";
import { assertPublishable, isProduction } from "./site-mode";

export type ReviewStatus = "pending" | "approved";

/** Who approved an item for publication, when, and on what basis. */
export interface Approval {
  by: string;
  on: string;
  basis: string;
}
export type Platform = "kajabi" | "thinkific";

export type FlagId =
  | "university-wording"
  | "format-wording"
  | "certification-label"
  | "school-inferred"
  | "school-unassigned"
  | "kajabi-offer-unmatched"
  | "no-description"
  | "dual-listing";

export interface Course {
  slug: string;
  title: string; // exactly as listed on the live platform
  schoolSlug: string | null;
  platform: Platform;
  typeLabel: string;
  format: string;
  priceUsd: number; // 0 = free
  /** The course's own description on its live listing card, word for word */
  description?: string;
  listingUrl: string;
  altListingUrl?: string;
  /** Kajabi: the checkout offer the store's own card for this course links to */
  offerUrl?: string;
  featuredOnLiveSite?: boolean;
  topicKey?: string | null;
  topic?: string | null;
  audience?: string | null;
  facts: { lessons?: number; accessDays?: number; includes?: string };
  flags: FlagId[];
  review: {
    status: ReviewStatus;
    approvedBy: string | null;
    approvedOn: string | null;
    basis?: string;
    /** Review items accepted as GAU publishes them when the course was approved */
    acceptedFlags?: FlagId[];
    /** A real purchase test on the platform (not required to publish; see docs/DEPLOYMENT.md) */
    checkoutVerifiedOn: string | null;
  };
  source: { checkedOn: string; page: string };
  linkCheck?: { checkedOn: string; listingStatus: number | null; offerStatus?: number | null; note?: string };
}

export type ArtKey = "library" | "campus" | "online" | "globe" | "lecture" | "study";

export interface School {
  slug: string;
  name: string; // as shown on the live sites
  kind: "flagship" | "school";
  role: string;
  audience: string | null;
  platform: Platform;
  liveSchoolPage: string | null;
  listedOn: string[];
  mappingNote: string;
  nameStatus: "matches-live-sites" | "conflict";
  nameInBrief: string | null; // a different spelling used in a GAU brief
  nameDecision?: string;
  healthTopic?: boolean;
  /** GAU's own published wording for this school (its school page on Thinkific, or the Kajabi home page) */
  profile: {
    tagline: string | null;
    overview: string | null;
    mission: string | null;
    whoHeading: string | null;
    whoIntro: string | null;
    whoFor: string[];
    outcomes: string[];
    note: string | null;
    faculty: string | null;
    source: string;
  };
  art: ArtKey;
  classification: string | null;
  status: ReviewStatus;
  approval?: Approval;
}

export interface MediaSlot {
  id: string;
  title: string;
  brief: string;
  placements: string[];
  aspect: string;
  art: ArtKey | null;
  required: boolean;
  file: string | null;
  alt: string;
  /** Visible tag drawn on the image; required for AI-generated illustrations */
  label?: string;
  /** Short caption shown under the image in a slider (src/components/image-carousel.tsx) */
  caption?: string;
  status: "needed" | "supplied" | "approved";
  source: {
    provider: string;
    id: number | string;
    title: string;
    pageUrl: string | null;
    /** A photo GAU supplied directly: the original, kept in assets/originals/ */
    localFile?: string;
    /** Made with an AI image tool: not a photograph of a real place */
    aiGenerated?: boolean;
    replaces?: string;
    photographer: string;
    photographerUrl: string | null;
    location: string;
    license: string;
    licenseUrl: string | null;
    /** GAU's own images: the original file on GAU's site */
    url?: string;
    retrievedOn: string;
    crop?: string;
  } | null;
}

export interface Institution {
  slug: string;
  name: string;
  country: string;
  region: string;
  relationship: string;
  evidence: string | null;
  source: string;
  status: ReviewStatus;
}

export interface DisclosureEntry {
  id: string;
  label: string;
  level: "I" | "II" | "III";
  text: string;
  source: string;
  status: ReviewStatus;
  reviewRef: string;
}

/** Why a course is flagged, in plain words, and where the fix is tracked in the assessment doc. */
export const FLAGS: Record<FlagId, { label: string; ref: string }> = {
  "university-wording": { label: "Title says “Online University Course”", ref: "S7 issue 1" },
  "format-wording": { label: "“Two-Day” title, but sold as self-paced", ref: "S7 issue 8" },
  "certification-label": { label: "Listed as a “Certification”", ref: "S7 issue 6" },
  "school-inferred": { label: "School matched from the web address only", ref: "R-07" },
  "school-unassigned": { label: "Not yet assigned to a school", ref: "R-07" },
  "kajabi-offer-unmatched": { label: "Checkout link not yet matched to this course", ref: "R-04" },
  "no-description": { label: "No description on the live listing", ref: "R-07" },
  "dual-listing": { label: "Sold at two web addresses", ref: "S4" },
};

const allCourses = coursesData.courses as unknown as Course[];
const allSchools = schoolsData.schools as unknown as School[];
const allDisclosures = disclosuresData.disclosures as unknown as DisclosureEntry[];
export const site = siteData;

// ---------- Page text (About, FAQ, legal pages) ----------
// Each file carries one approval for all its text; a production build stops if it is not approved.
function approvedText<T extends { status: string }>(data: T, name: string): T {
  if (data.status !== "approved") assertPublishable(`${name} text`, `content/${name}.json`);
  return data;
}
export const about = () => approvedText(aboutData, "about");
export const faq = () => approvedText(faqData, "faq");
export const home = () => approvedText(homeData, "home");

// ---------- Pages from content/pages.json ----------
export interface PageLink {
  label: string;
  href: string;
}
export interface ContentPage {
  slug: string;
  group: "About" | "Education" | "Students" | "Partnerships" | "Policies";
  status: ReviewStatus;
  /** Page numbers in the client's site plan (docs/SITE-PLAN.md) */
  plan: number[];
  title: string;
  heading: { lead: string; emphasis: string };
  description: string;
  lead: string;
  quote?: "founder";
  image?: string;
  sections: { heading: string; id?: string; paragraphs?: string[]; bullets?: string[]; links?: PageLink[] }[];
  /** Show GAU's family of institutions (all 15, from content/home.json) above the sections */
  family?: boolean;
  courses?: { heading: string; intro?: string; slugs: string[]; more?: PageLink };
  inquiry?: { heading: string; subject: string; include: string[]; note?: string };
  disclosures?: string[];
}
const allPages = pagesData.pages as unknown as ContentPage[];

/** Pages that may appear on this build: all of them on staging, approved ones on production. */
export function getPages(): ContentPage[] {
  return isProduction ? allPages.filter((p) => p.status === "approved") : allPages;
}
export function getPage(slug: string): ContentPage | undefined {
  return getPages().find((p) => p.slug === slug);
}

export type LegalPageId = keyof typeof legalData.pages;
export interface LegalPage {
  title: string;
  lead: string;
  updated: string;
  source: string;
  sections: { heading: string; body: string[] }[];
}
export function getLegalPage(id: string): LegalPage | undefined {
  approvedText(legalData, "legal");
  return (legalData.pages as Record<string, LegalPage>)[id];
}
export const legalPageIds = Object.keys(legalData.pages) as LegalPageId[];

/** The address a course's enroll button goes to: its Kajabi offer, or its listing page on Thinkific. */
export function enrollUrl(c: Course): string {
  return c.offerUrl ?? c.listingUrl;
}

/** Courses that may appear on this build: all of them on staging, approved ones on production. */
export function getCourses(): Course[] {
  return isProduction ? allCourses.filter((c) => c.review.status === "approved") : allCourses;
}

export function getCourse(slug: string): Course | undefined {
  return getCourses().find((c) => c.slug === slug);
}

export function getSchools(): School[] {
  return isProduction ? allSchools.filter((s) => s.status === "approved") : allSchools;
}

export function getSchool(slug: string | null | undefined): School | undefined {
  return slug ? getSchools().find((s) => s.slug === slug) : undefined;
}

export function coursesForSchool(slug: string): Course[] {
  return getCourses().filter((c) => c.schoolSlug === slug);
}

/** The other audience versions of the same core topic (e.g. the GUHS and AEIT versions of one course). */
export function otherVersions(course: Course): Course[] {
  if (!course.topicKey) return [];
  return getCourses().filter((c) => c.topicKey === course.topicKey && c.slug !== course.slug);
}

export function getDisclosure(id: string): DisclosureEntry {
  const d = allDisclosures.find((x) => x.id === id);
  if (!d) throw new Error(`Unknown disclosure id "${id}". Add it to content/disclosures.json.`);
  return d;
}

export function getAllDisclosures(): DisclosureEntry[] {
  return allDisclosures;
}

// ---------- Images ----------
const allMedia = mediaData.slots as unknown as MediaSlot[];

export function getMediaSlot(id: string): MediaSlot {
  const m = allMedia.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown image slot "${id}". Add it to content/media.json.`);
  return m;
}

export function getAllMediaSlots(): MediaSlot[] {
  return allMedia;
}

// ---------- Outside institutions ----------
const relationshipTypes = institutionsData.relationshipTypes as Record<string, { label: string; confirmed: boolean }>;
const allInstitutions = institutionsData.institutions as unknown as Institution[];

export function relationshipLabel(type: string): string {
  return relationshipTypes[type]?.label ?? type;
}

export function isConfirmedRelationship(type: string): boolean {
  return Boolean(relationshipTypes[type]?.confirmed);
}

/** Staging: every entry. Production: only confirmed, documented and approved relationships. */
export function getInstitutions(): Institution[] {
  return isProduction
    ? allInstitutions.filter((i) => isConfirmedRelationship(i.relationship) && i.evidence && i.status === "approved")
    : allInstitutions;
}

// ---------- Programs: courses grouped by core topic ----------
export interface TopicFamily {
  key: string;
  topic: string;
  versions: Course[];
}

/** Core topics offered in several audience versions, in catalog order. */
export function getTopicFamilies(): TopicFamily[] {
  const map = new Map<string, TopicFamily>();
  for (const c of getCourses()) {
    if (!c.topicKey) continue;
    const fam = map.get(c.topicKey) ?? { key: c.topicKey, topic: c.topic ?? c.title, versions: [] };
    // Prefer the general (shortest) title as the family name
    if (c.topic && c.topic.length < fam.topic.length) fam.topic = c.topic;
    fam.versions.push(c);
    map.set(c.topicKey, fam);
  }
  return [...map.values()];
}

export function getAllCoursesForReview(): Course[] {
  return allCourses;
}

export function getAllSchoolsForReview(): School[] {
  return allSchools;
}

export { formatPrice, platformLabel } from "./format";
