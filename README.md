# GAU website (staging)

The proposed central website for Global Allied Universities Online. Visitors find a course here, then
enroll and pay on Kajabi or Thinkific, which stay in place.

**Status: staging. Not approved for publication.** The staging build is online as a review preview at
https://gau-chi.vercel.app/ (hidden from search engines; `vercel.json` adds the no-index and security headers
there; see docs/DEPLOYMENT.md). The move from WordPress to
this build is pending Dr. Davidson's approval.

## What is in it

- 163 pages: home, catalog, 139 course pages, programs by topic, 7 school profiles, admissions, online
  learning, about, institutions directory, student sign-in, contact, disclosures, and a staging-only
  **Review status** page (`/review/`)
- Course data as listed on the live sites (checked 26 and 27 Nov 2026): 34 Kajabi and 105 Thinkific listings
- 16 licensed stock photographs (Pexels), shown without labels or credits on the photos, recorded in
  docs/IMAGE-SOURCES.md and awaiting Dr. Davidson's approval
- The founder portrait as published on GAU's Thinkific site, awaiting Dr. Davidson's approval
- GAU's own seals (the GAU seal and all seven school seals), taken from GAU's live Thinkific and Kajabi sites,
  recorded in docs/LOGO-SOURCES.md and awaiting Dr. Davidson's approval

Nothing is invented. Unwritten or unapproved text shows as a "Content pending" box naming the task that
tracks it.

## Run it on this computer

Requires Node.js 20 or newer.

```bash
npm install          # first time only
npm run dev          # live-reloading preview at http://localhost:3000
npm run build        # staging build into the "out" folder
npm run preview      # serve the built "out" folder at http://localhost:4173
npm run qa           # links, layout, accessibility and feature checks (uses installed Microsoft Edge)
npm run check        # summary of what is still unapproved
npm run reports      # Word and PDF reports for Dr. Davidson (PDF needs Microsoft Word)
npm run photos       # download, crop and optimise the photos listed in content/media.json
npm run logos        # download and prepare GAU's seals listed in content/logos.json, and the browser icons
npm run speed        # Lighthouse page speed of the online preview (or: npm run speed -- <address>)
npm test             # automated tests for the contact form server (no network, Brevo replaced by a stand-in)
```

## Backend (contact form)

The site's pages are plain files. The one backend piece so far, the contact form (phase B1), runs beside them:

| Folder | Holds |
| --- | --- |
| `api/` | Vercel Functions; Vercel runs each file here (`api/contact.mjs` answers `/api/contact/`) |
| `server/` | The function logic, as standard web Request/Response code, and its tests |
| `shared/` | Rules used by both the browser and the server (contact form fields) |

It runs in **test mode** until its settings are added in Vercel: messages are checked, then dropped, and the
form says so. `npm run preview` runs it locally, also in test mode. See docs/BACKEND-PLAN.md.

## How content is approved

All content lives in `content/`:

| File | Holds |
| --- | --- |
| `courses.json` | Courses: title, school, price, platform link, review flags, link-check date |
| `schools.json` | Schools, profile fields, name check, classification |
| `institutions.json` | Outside institutions and their documented relationship (if any) |
| `disclosures.json` | Disclosure wording and proposed level |
| `media.json` | Image slots, shot briefs, licences |
| `logos.json` | GAU's seals: where each was found, the name on it, approval |
| `site.json` | Brand name, operator line, founder name, enrollment steps |

Each item has a `status` of `pending` or `approved`. To approve one: get written approval from the
named reviewer, change `status` to `approved` (adding who and when), clear resolved `flags`, then run
`npm run check:production`.

## Safety rules built into the code

- **Staging builds** show a staging bar, review markers (a switch can hide them), and send `noindex`.
- **Production builds** (`npm run build:production`) include approved items only, and refuse to run while
  any disclosure, site-wide wording, school name, placeholder or claim on a page is unapproved. Outside
  institutions need a confirmed relationship, a document on file and approval.
- Disclosures come from one file and are built into the page templates.
- Kajabi course buttons go to the store until each offer is matched to its course.

## Documentation

- [docs/GAU-PROJECT-REVIEW.md](docs/GAU-PROJECT-REVIEW.md): progress report for Dr. Davidson
- [docs/GAU-DECISIONS-FOR-DR-DAVIDSON.md](docs/GAU-DECISIONS-FOR-DR-DAVIDSON.md): decisions and approval tracker
- `docs/reports/`: Word and PDF versions of both, rebuilt with `npm run reports`
- [docs/AUDIT.md](docs/AUDIT.md): latest project audit
- [docs/REVIEW-PACKAGE.md](docs/REVIEW-PACKAGE.md): earlier review package (superseded)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): system design, course integration, student and live learning plans, AI
- [docs/BACKEND-PLAN.md](docs/BACKEND-PLAN.md): backend phases B1 to B6; B1 (contact form) built, in test mode
- [docs/DESIGN.md](docs/DESIGN.md): four-reference analysis and design system
- [docs/ASSETS.md](docs/ASSETS.md): visual asset inventory and photo rules
- [docs/IMAGE-SOURCES.md](docs/IMAGE-SOURCES.md): every photo's source, photographer, licence and location
- [docs/LOGO-SOURCES.md](docs/LOGO-SOURCES.md): where each GAU and school seal was found
- `docs/screenshots/`: before-and-after comparisons of the photo replacement
- [docs/TESTING.md](docs/TESTING.md): how to test, latest results
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): hosting, deployment, backups, launch checklist
- [CHANGELOG.md](CHANGELOG.md)

## Built with

Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 4. System fonts (no web fonts downloaded).
Testing: playwright-core with the installed Microsoft Edge, and axe-core.
