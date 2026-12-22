# Global Allied Universities website

The central website for Global Allied Universities, at globalallieduniversities.com. Visitors find a course
here, then enroll and pay on Kajabi or Thinkific, which stay in place.

**Status: approved for launch (6 Dec 2026).** All content is approved (recorded as "Zaka, for Dr. Davidson").
The production build passes the content gate and QA.

The site launches on Vercel:

- Pushing to `main` builds production.
- The domain is connected through Hostinger DNS (docs/DEPLOYMENT.md).
- Branch previews build staging.
- https://gau-chi.vercel.app/ stays hidden from search engines.

## What is in it

- 165 pages in all:
  - home, catalog, 143 course pages, programs by topic, 6 school profiles (the flagship plus five)
  - admissions with an FAQ, online learning, about (mission, philosophy, founder, faculty)
  - institutions directory, student sign-in, contact
  - disclosures, terms, privacy, refunds, accessibility
  - a staging-only **Review status** page (`/review/`)
- Course data from the live sites (checked 6 Dec 2026): 34 Kajabi and 109 Thinkific courses, with each course's
  own description and enroll link
- 16 licensed stock photographs (Pexels), used as illustrations, recorded in docs/IMAGE-SOURCES.md
- The founder portrait, and GAU's seal plus six school seals, from GAU's own sites (docs/LOGO-SOURCES.md)

Nothing is invented. All wording about GAU is GAU's own, from its live sites, or was given by Zaka for
Dr. Davidson.

## Run it on this computer

Requires Node.js 20 or newer.

```bash
npm install          # first time only
npm run dev          # live-reloading preview at http://localhost:3000
npm run build        # staging build into the "out" folder
npm run preview      # serve the built "out" folder at http://localhost:4173
npm run qa           # links, layout, accessibility and feature checks (uses installed Microsoft Edge)
                     # faster in two halves side by side: QA_PART=pages and QA_PART=features
npm run check        # summary of what is still unapproved (check:production lists anything blocking launch)
npm run build:production  # production build (what Vercel builds from main)
npm run catalog:check     # compare the course list with the live sites (add -- --update to record prices and links)
npm run reports      # Word and PDF reports for Dr. Davidson (PDF needs Microsoft Word)
npm run photos       # download, crop and optimise the photos listed in content/media.json
npm run gallery      # web versions of the illustration gallery pictures listed in content/gallery.json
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

All content lives in `content/`. Staff can also edit most of it in the web editor at `/admin/`; see
`docs/STAFF-EDITING.md`. "Ask GAU" (a free keyword search; its AI version is off until approved) uses only the approved content;
see `docs/AI-ASSISTANT.md`.

Files:

| File | Holds |
| --- | --- |
| `courses.json` | Courses (under `courses`): title, school, price, platform link, review flags, link-check date |
| `schools.json` | Schools (under `schools`), profile fields, name check, classification |
| `institutions.json` | Outside institutions and their documented relationship (if any) |
| `disclosures.json` | Disclosure wording (under `disclosures`) and proposed level |
| `media.json` | Image slots, shot briefs, licences |
| `logos.json` | GAU's seals: where each was found, the name on it, approval |
| `site.json` | Brand name, operator line, founder name, contact details, enrollment steps |
| `about.json` | About page: mission, philosophy, founder, faculty, motto |
| `faq.json` | Questions and answers (Admissions page) |
| `legal.json` | Terms, Privacy, Refund and Accessibility pages |
| `retired.json` | Items taken off the site but kept so they can return (IUPMBS) |

Each item has a `status` of `pending` or `approved`. To approve one:

1. Get written approval.
2. Change `status` to `approved`, adding who, when and the basis.
3. For a course, move resolved `flags` into `review.acceptedFlags`, or clear them.
4. Run `npm run check:production`.

## Safety rules built into the code

- **Staging builds** show a staging bar, review markers (a switch can hide them), and send `noindex`.
- **Production builds** (`npm run build:production`) include approved items only, and refuse to run while
  any disclosure, site-wide wording, school name, placeholder or claim on a page is unapproved. Outside
  institutions need a confirmed relationship, a document on file and approval.
- Disclosures come from one file and are built into the page templates.
- Kajabi course buttons go to the offer that the store's own card for that course links to. A Kajabi course
  without a matched offer cannot be published.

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
