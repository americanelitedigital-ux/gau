# Changelog

## 27 Nov 2026: documentation and approval-readiness milestone

- Full audit rerun against a fresh build: all checks pass, documentation matches code (docs/AUDIT.md).
- New review documents for Dr. Davidson: docs/GAU-PROJECT-REVIEW.md and docs/GAU-DECISIONS-FOR-DR-DAVIDSON.md
  (with the approval tracker), plus Word and PDF versions in docs/reports/ (`npm run reports`).
- DEPLOYMENT.md: launch-readiness review added.
- REVIEW-PACKAGE.md marked superseded; its launch-duration estimate removed.
- Added dev tools `docx` and `marked` for report generation.
- First Git checkpoint of the project.

## 27 Nov 2026: completion phase (staging)

**Content and data**
- Found 3 courses on Thinkific catalog page 18 that were missing; the catalog is now 139 courses (34 Kajabi, 105 Thinkific).
- Checked every Thinkific listing link (all HTTP 200) and recorded the date on each course.
- Kajabi offer matching attempted read-only; offer pages do not identify their product to automated checks, so all 34 stay unmatched pending a Kajabi admin export.
- Schools: flagship plus six named schools kept. Two names differ between the live sites and the GAU brief (AEIT "Elite"/"Lead"; GUHS "Health"/"Psychiatric") and are flagged; production is blocked until settled.
- New `institutions.json` directory with relationship types; University of Oxford, University of Karachi and Ilma University recorded as "named in planning only", staging-only.
- New `media.json` image register: 17 slots with shot briefs.

**Website**
- Two-row header with utility links and a Schools menu.
- Home: image mosaic hero, "Start here" pathways, all seven schools, tracks, featured courses, closing banner.
- New pages: Programs (core topics and their audience versions), Online learning, Institutions.
- School profiles rebuilt with Overview, Programs, Faculty, Admissions, Contact and Resources sections.
- About and Admissions: image slots, at-a-glance facts, price summary.
- Six original illustrations fill image slots until photos are approved.

**Quality**
- New `npm run qa`: link check, three-width layout check, axe accessibility scan, feature checks.
- Fixed: Next.js 16 prefetch files 404 on static hosting (build now writes flat copies); two contrast issues; image slots collapsing when positioned absolutely; "$99–$99" price range.

**Safeguards**
- Production check now also blocks school-name conflicts, undocumented institution listings and approved images without file, licence or alt text. Blockers: 15.

## 27 Nov 2026: modern redesign
- New type, colour system, dark hero with search, school colours and badges, tracks, catalog chips, motion.

## 26 Nov 2026: first build
- Next.js static site with 136 course pages, schools, admissions, about, sign-in, contact, disclosures, review status, and the approval system.
