# GAU platform architecture

Status key: **Operational** (works today) · **Built, staging only** (in this repo, not published) ·
**Planned** (designed, not built) · **Needs decision** (waiting on Dr. Davidson).

## 1. What runs today

| Layer | What | Status |
| --- | --- | --- |
| Course sales and delivery | Kajabi (34 courses, American Elite University) and Thinkific (105 courses) | Operational, outside this repo |
| Central website (this repo) | Next.js 16 static site: catalog, schools, programs, admissions, policies | Built, staging only |
| Main domain | globalallieduniversities.com shows a default WordPress page | Operational, unchanged |
| Email and social | Brevo, Metricool | Operational, not connected to this site |

Students sign in on the platform where they enrolled. Progress, certificates and records stay on that
platform. Nothing in this repo stores student data.

## 2. This website

**Stack:** Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind CSS 4. The build produces
plain files in `out/`, so it runs on ordinary hosting with no server, database or login.

**Content source of truth** (`content/`):

| File | Holds |
| --- | --- |
| `courses.json` | 139 courses: title, school, platform, price, listing link, facts, review flags, link-check date |
| `schools.json` | Flagship plus six schools, with profile fields, name check and classification |
| `institutions.json` | Outside institutions and relationship types (confirmed, proposed, named in planning, authority) |
| `disclosures.json` | Disclosure wording with proposed level (I, II, III) |
| `media.json` | 18 image slots: file, alt text, source, photographer, licence, crop and approval status |
| `site.json` | Brand, operator line, founder name, enrollment steps |

Every page reads content through `src/lib/content.ts`, which applies the publication rules.

**Routes** (163 pages): `/`, `/courses/` and 139 course pages, `/programs/`, `/schools/` and 7 school
profiles, `/admissions/`, `/online-learning/`, `/about/`, `/institutions/`, `/sign-in/`, `/contact/`,
`/legal/disclosures/`, `/review/` (staging only), 404, `robots.txt`, `sitemap.xml`.

**Approval safeguards** (unchanged, extended):

- Staging builds show review markers and a staging bar, and send `noindex`.
- `npm run build:production` refuses to run while anything is unapproved: 16 items today (including the
  16 stock photos, counted as one item).
- Pages enforce it a second time: a pending claim, placeholder or disclosure throws during a production build.
- New in this phase: outside institutions appear publicly only with a confirmed relationship, a document on
  file and approval; school-name conflicts block production; approved images need a file, licence and alt text.

**Key components:** `PageHero`, `CourseCard`, `SchoolCard`, `CatalogBrowser`, `TrackTabs`, `DisclosurePanel`,
`Claim` / `Pending` / `ReviewTag`, `ImageSlot` (responsive WebP photo with no text over it, or a placeholder;
refuses an unapproved photo on production), `Monogram` / `BrandMark` (school and GAU seals from
`src/lib/logos.ts`; refuse an unapproved seal on production), `art.tsx` (original illustrations, kept only as a
fallback), `SiteHeader` (utility row, main menu, Schools menu). Photos are prepared by `scripts/photos.mjs`,
seals by `scripts/logos.mjs`.

## 3. Course integration

| Item | Status |
| --- | --- |
| One course list for all platforms (`courses.json`) | Built, staging only |
| One page per course | Built (139) |
| Thinkific listing links (105) | All answered HTTP 200 on 27 Nov 2026 |
| Thinkific checkout works and pays out | **Blocked.** Needs a test purchase by the account owner (R-04) |
| Kajabi offer-to-course match (34) | **Blocked.** Offer pages do not show the product name to automated checks, and Kajabi's security service started refusing them after 13 requests. Needs a Kajabi admin to export the offer list (Sales > Offers). Until then, buttons go to the store page. |
| 3 courses found on catalog page 18 | Added (The Promotion-Ready Leader, Executive Decision-Making & Strategic Leadership, Lead by Reflection) |

**Recommended next step (Planned):** a script that reads both platforms' APIs and refreshes
`courses.json` (titles, prices, links), so the catalog never drifts from what is sold. Both platforms
have APIs, but plan limits need checking first (R-05):

- Thinkific: Admin REST API and webhooks authenticated with an API key; custom SSO (JWT or OpenID
  Connect, no SAML) is documented as a Thinkific Plus feature.
- Kajabi: Public API at `api.kajabi.com/v1`, included with the Pro plan or as a paid add-on; plans
  without API access can use inbound and outbound webhooks.

## 4. Student experience: requirements

Nothing below is built. The site must not present any of it as available until it works.

| Need | Today | Recommended route | Status |
| --- | --- | --- | --- |
| Registration and login | Separate accounts on Kajabi and Thinkific | Keep platform accounts. Add a "where did you enrol?" router (built: `/sign-in/`) | Router built; SSO planned |
| Single sign-on | None | Thinkific custom SSO (Plus plan) with GAU as the identity provider; Kajabi equivalent to be confirmed | Planned, needs plan check and budget decision |
| Student dashboard | Each platform's own | Later: a GAU portal that reads enrolments from both APIs | Planned (Phase 6+) |
| Enrollment | Platform checkout | Keep; hub links to the listing | Operational |
| Progress and learning history | Each platform's own | Read through APIs into the portal | Planned |
| Certificates | Thinkific certificates of completion | Keep on platform. Wording under legal review (S7 issue 6) | Operational on Thinkific; wording pending |
| Student records | Split across platforms | Unified record only after a data-protection review and privacy policy | Planned, needs decision |
| Notifications | Platform emails, Brevo | Brevo for GAU-level messages, with recorded consent | Planned |

## 5. Live online learning: plan

Use existing services instead of building video conferencing.

| Option | Fits | Notes |
| --- | --- | --- |
| Thinkific Live Lessons (Zoom) | Thinkific courses | Schedule Zoom meetings or webinars inside a course. Needs a Zoom account; all teachers share one connected Zoom account, so sessions cannot overlap. Plan requirements to confirm. |
| Kajabi events or coaching with Zoom links | Kajabi courses | To be confirmed against the Kajabi plan |
| A separate webinar tool linked from course pages | Either | Simplest, but attendance is not recorded on the platform |

Recordings: publish only with consent from everyone recorded, and state the retention period.
Decision needed: which tool, the paid plan, and who teaches (no faculty list is verified yet).

## 6. Unified ecosystem: target design

Built in modules, each added only when needed and approved:

1. **Catalog hub** (this site). Built.
2. **Institution registry** (`schools.json`, `institutions.json`): supports many schools, academies and
   outside institutions, each with a relationship type and evidence. Built.
3. **Sync service:** scheduled job that pulls courses and enrolments from platform APIs into the catalog. Planned.
4. **Identity:** one GAU login (OpenID Connect) passed to platforms by SSO. Planned.
5. **Role-based portals:** student, instructor, school administrator, GAU administrator. Planned.
6. **Standards:** LTI 1.3 to launch tools inside courses, and xAPI to send learning records to a
   central learning record store if a portal is built. Planned. Confirm platform support first.
7. **Backups:** the site and its content are files in git (see DEPLOYMENT.md). Platform data stays with
   each platform; export enrolment and sales reports monthly. The export routine is planned.

## 7. AI capabilities

| Capability | Status | Condition |
| --- | --- | --- |
| Course recommendations from the catalog data (topic and audience matching) | Planned | Rules-based first; no personal data |
| AI student assistant on the site | Planned | Answers only from approved site content; says it is AI; hands off to a person |
| AI drafting of course descriptions | Planned | Every draft goes through the existing approval flags before publication |
| Marketing support (post drafts, UTM tagging) | Planned | Same claims review as the site |
| Administrative help (catalog checks, link audits) | Operational in this repo | `npm run check`, `npm run qa` |

No AI feature is live on the site.

## 8. Security

- Static site: no database, login form or server code to attack.
- `.htaccess` (written by the build): no folder listings, `X-Content-Type-Options`,
  `Referrer-Policy`, `X-Frame-Options`; staging adds `X-Robots-Tag: noindex`.
- No API keys, passwords or student data are stored in this repo. Future API keys belong in the host's
  environment settings, never in git.
