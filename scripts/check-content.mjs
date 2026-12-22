// Content check. Run:  npm run check              (staging report)
//                      npm run check:production   (fails if anything blocks a production build)
//
// It reads the files in /content and reports what is still unapproved. It changes nothing.

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const load = (f) => JSON.parse(readFileSync(path.join(root, "content", f), "utf8"));
// A link check older than this is reported (not blocking): run "npm run catalog:check -- --update"
const MAX_LINK_CHECK_AGE_DAYS = 14;

export function checkContent({ production = false, today = new Date() } = {}) {
  const { courses } = load("courses.json");
  const { schools } = load("schools.json");
  const { disclosures } = load("disclosures.json");
  const site = load("site.json");
  const errors = []; // data problems: always fail
  const blockers = []; // unapproved items: fail only for production

  // --- Data integrity ---
  const slugs = new Set();
  const schoolSlugs = new Set(schools.map((s) => s.slug));
  for (const c of courses) {
    if (slugs.has(c.slug)) errors.push(`Duplicate course slug: ${c.slug}`);
    slugs.add(c.slug);
    if (!/^[a-z0-9-]+$/.test(c.slug)) errors.push(`Course slug has invalid characters: ${c.slug}`);
    if (!(typeof c.priceUsd === "number" && c.priceUsd >= 0)) errors.push(`Course ${c.slug} has no valid price`);
    if (!/^https:\/\//.test(c.listingUrl)) errors.push(`Course ${c.slug} listing link is not https`);
    if (c.platform === "kajabi" && c.offerUrl && !/^https:\/\/[^/]+\/offers\//.test(c.offerUrl))
      errors.push(`Course ${c.slug} Kajabi offer link is not an https /offers/ address`);
    if (c.schoolSlug && !schoolSlugs.has(c.schoolSlug)) errors.push(`Course ${c.slug} names unknown school ${c.schoolSlug}`);
  }

  // --- Publication gates ---
  const warnings = [];
  const approvedCourses = courses.filter((c) => c.review?.status === "approved");
  let staleLinks = 0;
  for (const c of approvedCourses) {
    if (c.flags.length) blockers.push(`Course ${c.slug} is approved but still has review items: ${c.flags.join(", ")}`);
    if (!c.review.approvedBy || !c.review.approvedOn) blockers.push(`Course ${c.slug}: approval has no name or date`);
    if (c.platform === "kajabi" && !c.offerUrl) blockers.push(`Course ${c.slug}: no Kajabi offer link matched (R-04)`);
    // The links people click must have answered when last checked
    const lc = c.linkCheck;
    if (!lc || lc.listingStatus !== 200 || (c.offerUrl && lc.offerStatus !== 200))
      blockers.push(`Course ${c.slug}: its listing or enroll link did not answer at the last link check (run npm run catalog:check -- --update)`);
    else if ((today - new Date(lc.checkedOn)) / 86_400_000 > MAX_LINK_CHECK_AGE_DAYS) staleLinks++;
    const school = schools.find((s) => s.slug === c.schoolSlug);
    if (school && school.status !== "approved") blockers.push(`Course ${c.slug}: its school ${school.slug} is not approved`);
  }
  if (approvedCourses.length === 0) blockers.push("No course is approved for publication yet (S6: choose the lead offers first)");
  if (staleLinks)
    warnings.push(`${staleLinks} course links were last checked more than ${MAX_LINK_CHECK_AGE_DAYS} days ago: run "npm run catalog:check -- --update"`);
  const untested = approvedCourses.filter((c) => !c.review.checkoutVerifiedOn).length;
  if (untested)
    warnings.push(`${untested} courses have no recorded purchase test on Thinkific or Kajabi (R-04; recommended, not required to publish)`);

  for (const d of disclosures)
    if (d.status !== "approved") blockers.push(`Disclosure "${d.id}" (Level ${d.level}) pending: ${d.reviewRef}`);
  for (const key of ["brand", "operator", "founder", "contact", "enrollmentSteps"])
    if (site[key]?.status !== "approved") blockers.push(`Site wording "${key}" pending: ${site[key]?.reviewRef ?? "S7"}`);
  for (const f of ["home.json", "about.json", "faq.json", "legal.json"])
    if (load(f).status !== "approved") blockers.push(`Page text content/${f} is not approved`);
  // Pages from content/pages.json: an approved page must be complete and point only at things that exist
  const { pages } = load("pages.json");
  const seenPages = new Set();
  for (const p of pages) {
    if (!/^[a-z0-9-]+$/.test(p.slug) || seenPages.has(p.slug)) errors.push(`Page ${p.slug}: invalid or repeated address`);
    seenPages.add(p.slug);
    if (p.status !== "approved") continue;
    if (/\[(GAU|Legal adviser) to confirm/.test(JSON.stringify(p))) blockers.push(`Page ${p.slug} is approved but still has text to confirm in [brackets]`);
    for (const slug of p.courses?.slugs ?? []) if (!slugs.has(slug)) errors.push(`Page ${p.slug} names unknown course ${slug}`);
    for (const id of p.disclosures ?? []) if (!disclosures.some((d) => d.id === id)) errors.push(`Page ${p.slug} names unknown disclosure ${id}`);
  }
  const waiting = pages.filter((p) => p.status !== "approved").length;
  if (waiting) warnings.push(`${waiting} pages in content/pages.json wait for approval and are left out of the live site`);
  for (const s of schools) {
    if (s.status === "approved" && !s.classification) blockers.push(`School ${s.slug} approved without a classification (Q2)`);
    if (s.nameStatus === "conflict")
      blockers.push(`School ${s.slug}: name to confirm. Live sites say "${s.name}", a GAU brief says "${s.nameInBrief}"`);
  }

  // Outside institutions: a public listing needs a confirmed relationship, a document on file, and approval
  const inst = load("institutions.json");
  for (const i of inst.institutions) {
    const type = inst.relationshipTypes[i.relationship];
    if (!type) errors.push(`Institution ${i.slug} has unknown relationship "${i.relationship}"`);
    if (i.status === "approved" && (!type?.confirmed || !i.evidence))
      blockers.push(`Institution ${i.slug} is approved but has no confirmed, documented relationship`);
  }

  // Images: every photo in use needs a file on disk, alt text and a recorded licence or rights note; supplied
  // photos need approval
  const media = load("media.json");
  const supplied = [];
  for (const m of media.slots) {
    const inUse = m.status === "supplied" || m.status === "approved";
    // The source is a web page, or for a photo GAU supplied directly, the original kept in assets/originals/
    if (inUse && (!m.file || !m.alt || !m.source?.license || !(m.source?.pageUrl || m.source?.localFile)))
      errors.push(`Image ${m.id} is in use but is missing its file, alt text, licence or source`);
    // An AI-generated picture must carry a visible tag, so it is never taken for a real GAU place
    if (inUse && m.source?.aiGenerated && (!m.label || !/^illustration/i.test(m.alt)))
      errors.push(`Image ${m.id} is AI-generated but has no visible label, or its alt text does not start with "Illustration"`);
    if (inUse && m.source?.localFile && !existsSync(path.join(root, m.source.localFile)))
      errors.push(`Image ${m.id}: supplied original ${m.source.localFile} not found`);
    if (inUse && m.file && !existsSync(path.join(root, "public", "images", m.file)))
      errors.push(`Image ${m.id}: file public/images/${m.file} not found (run npm run photos)`);
    if (m.status === "supplied") supplied.push(m.id);
    if (m.required && !inUse) warnings.push(`Image ${m.id} (${m.title}) still needed`);
  }
  if (supplied.length) {
    const own = media.slots.filter((m) => m.status === "supplied" && m.source?.provider === "GAU").length;
    blockers.push(
      `${supplied.length} photos (${supplied.length - own} licensed stock, shown without labels; ${own} GAU's own) are in place but not yet approved by Dr. Davidson (${supplied.join(", ")})`,
    );
  }

  // Illustration gallery: every picture has its name, its alt text, a visible tag and both web files
  const gallery = load("gallery.json");
  const pictures = gallery.chapters.flatMap((c) => c.items);
  if (gallery.status !== "approved") blockers.push("The illustration gallery (content/gallery.json) is not approved");
  if (!/illustration/i.test(gallery.tag ?? "")) errors.push("The illustration gallery has no visible AI illustration tag");
  if (new Set(pictures.map((p) => p.id)).size !== pictures.length) errors.push("The illustration gallery repeats a picture id");
  for (const p of pictures) {
    if (!p.name || !/^illustration/i.test(p.alt ?? "")) errors.push(`Gallery picture ${p.id} has no name, or its alt text does not start with "Illustration"`);
    for (const f of [`${p.file}.webp`, `${p.file}-640.webp`])
      if (!existsSync(path.join(root, "public", "images", f))) errors.push(`Gallery picture ${p.id}: public/images/${f} not found (run npm run gallery)`);
  }
  console.log(`Illustration gallery: ${pictures.length} pictures in ${gallery.chapters.length} chapters`);

  // Logos: GAU's own seals from its live sites; each needs a file, alt text and a recorded source, and approval
  const { logos } = load("logos.json");
  const schoolIds = new Set(["gau", ...schoolSlugs]);
  for (const l of logos) {
    if (!schoolIds.has(l.id)) errors.push(`Logo ${l.id} is not "gau" or a known school`);
    if (!l.file || !l.alt || !l.original?.url || !l.original?.foundOn)
      errors.push(`Logo ${l.id} is missing its file, alt text or source`);
    else if (!existsSync(path.join(root, "public", "images", l.file)))
      errors.push(`Logo ${l.id}: file public/images/${l.file} not found (run npm run logos)`);
  }
  const logosSupplied = logos.filter((l) => l.status !== "approved").map((l) => l.id);
  if (logosSupplied.length)
    blockers.push(`${logosSupplied.length} logos from GAU's live sites are in place but not yet approved by Dr. Davidson (${logosSupplied.join(", ")})`);

  // --- Report ---
  const pendingCourses = courses.length - approvedCourses.length;
  console.log(`Courses: ${courses.length} (${approvedCourses.length} approved, ${pendingCourses} pending)`);
  console.log(
    `Links answering at the last check: ${courses.filter((c) => c.linkCheck?.listingStatus === 200 && (!c.offerUrl || c.linkCheck?.offerStatus === 200)).length} of ${courses.length}; purchase tests recorded: ${courses.filter((c) => c.review?.checkoutVerifiedOn).length}`,
  );
  console.log(`Disclosures approved: ${disclosures.filter((d) => d.status === "approved").length} of ${disclosures.length}`);
  console.log(`Schools approved: ${schools.filter((s) => s.status === "approved").length} of ${schools.length}`);

  console.log(
    `Images: ${media.slots.length} slots, ${supplied.length} photos supplied, ${media.slots.filter((m) => m.status === "approved").length} approved, ${media.slots.filter((m) => m.status === "needed").length} still needed`,
  );
  console.log(`Logos: ${logos.length} (${logos.length - logosSupplied.length} approved, ${logosSupplied.length} awaiting approval)`);
  if (warnings.length) {
    console.log(`\nWarnings (${warnings.length}, not blocking):`);
    warnings.forEach((w) => console.log("  ! " + w));
  }
  if (errors.length) {
    console.log(`\nData errors (${errors.length}):`);
    errors.forEach((e) => console.log("  x " + e));
  }
  if (production) {
    if (blockers.length) {
      console.log(`\nBlocking a production build (${blockers.length}):`);
      blockers.forEach((b) => console.log("  - " + b));
    } else {
      console.log("\nNothing blocks a production build.");
    }
  } else {
    console.log(`\n${blockers.length} items would block a production build. Run "npm run check:production" to list them.`);
  }
  return errors.length === 0 && (!production || blockers.length === 0);
}

// Run directly
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const ok = checkContent({ production: process.argv.includes("--production") });
  process.exit(ok ? 0 : 1);
}
