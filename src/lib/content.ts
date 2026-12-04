// Typed access to the files in /content.
// Pages never read the JSON directly: they go through these helpers, which apply the
// publication rules (on a production build, only approved items are returned).

import coursesData from "../../content/courses.json";
import schoolsData from "../../content/schools.json";
import disclosuresData from "../../content/disclosures.json";
import siteData from "../../content/site.json";
import mediaData from "../../content/media.json";
import institutionsData from "../../content/institutions.json";
import { isProduction } from "./site-mode";

export type ReviewStatus = "pending" | "approved";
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
  priceUsd: number;
  listingUrl: string;
  altListingUrl?: string;
  checkoutUrlToVerify?: string | null;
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
    checkoutVerifiedOn: string | null;
  };
  source: { checkedOn: string; page: string };
  linkCheck?: { checkedOn: string; listingStatus: number | null; note?: string };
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
  nameInBrief: string | null; // a different spelling used in a GAU brief, to be confirmed
  healthTopic?: boolean;
  profile: { overview: string | null; mission: string | null; faculty: string | null; contact: string | null };
  art: ArtKey;
  classification: string | null;
  status: ReviewStatus;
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
  status: "needed" | "supplied" | "approved";
  source: {
    provider: string;
    id: number | string;
    title: string;
    pageUrl: string;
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

const allCourses = coursesData as unknown as Course[];
const allSchools = schoolsData as unknown as School[];
const allDisclosures = disclosuresData as unknown as DisclosureEntry[];
export const site = siteData;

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
