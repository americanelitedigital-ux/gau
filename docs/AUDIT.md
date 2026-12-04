# Project audit

27 Nov 2026 · every check below was rerun on this date against the current code and a fresh staging build.

> **Update, 28 Nov 2026:** the 16 illustrated image places now hold licensed photographs, and the production
> gate counts 16 blocking items (photo approval added). **Update, 4 Dec 2026:** GAU and school seals added (17th
> blocking item), founder portrait added, labels removed from photos. Current test results are in TESTING.md.
> **Update, 5 Dec 2026:** the staging build is online at https://gau-chi.vercel.app/. The page tags and
> `robots.txt` protect it; the `.htaccess` headers do not apply there (see DEPLOYMENT.md).

## Result

The project matches its documentation. Every automated check passes, and the public build is still
correctly refused. One wording fix was needed (the page count, below). No code defects were found.

## What was verified

| Area | Check | Result |
| --- | --- | --- |
| Build | `npm run build` (staging) | 163 routes: 161 HTML pages (including the 404 page) plus `robots.txt` and `sitemap.xml` |
| Code quality | `npx eslint src scripts` and `npx tsc --noEmit` | 0 errors, 0 warnings |
| Courses | Data against built pages | 139 in `courses.json`, 139 course pages, none missing |
| Platforms | Count by platform | 34 Kajabi, 105 Thinkific |
| Schools | Data against built pages | 7 profiles (flagship plus six). Courses: AEU 34, IULHD 30, AEIT 30, AACELA 29, GUHS 5, AAPSM 0, IUPMBS 0; 11 courses not assigned to a school |
| School names | Name check | AEIT and GUHS flagged as conflicts with the brief; the other five match the live sites |
| Institutions | Directory data | Oxford, Karachi, Ilma: "named in planning only", pending. California BPPE: authority (context only). None shown publicly |
| Prices | Count by price | $49 (1), $99 (100), $1,499 (1), $1,797 (1), $1,997 (1), $1,999 (32), $2,000 (3) |
| Search-engine protection | Every HTML page | 161 of 161 carry `noindex, nofollow`; `robots.txt` disallows all; `.htaccess` adds `X-Robots-Tag: noindex` |
| Staging bar | Every HTML page | 161 of 161 |
| Unapproved content | Pages holding a "Content pending" box | 46 (includes the 34 Kajabi course pages, whose refund terms are not yet checked) |
| Forms | Every form on the site | 2, both course search (GET to `/courses/`). No form collects personal data |
| Outside links | Hosts linked | Only the Thinkific and Kajabi sites |
| Links | `npm run qa` | 8,973 internal links, 0 broken |
| Layout | 17 key pages at 390, 820 and 1440px | All load, no errors, no sideways scrolling |
| Accessibility | axe-core, WCAG 2.0 to 2.2 A and AA | 0 issues on all 17 pages |
| Features | 10 scripted checks | 10 of 10 pass |
| Production gate | `npm run check:production` | Refuses (exit 1), 15 blocking items; 4 non-blocking image warnings |

## Review flags on courses

| Flag | Courses | Tracked under |
| --- | --- | --- |
| Kajabi checkout link not matched to its course | 34 | Kajabi offer export |
| Title says "Online University Course" | 32 | Legal review |
| School matched from the web address only | 89 | School classification |
| Not assigned to a school | 11 | School classification |
| "Two-Day" title but sold as self-paced | 3 | Legal review |
| Listed as a "Certification" | 3 | Legal review |
| Sold at two web addresses | 3 | Catalog clean-up |
| No description on the live listing | 1 | Catalog clean-up |

## Documentation compared with code

| Document | Finding | Action |
| --- | --- | --- |
| README, ARCHITECTURE | "163 pages" counts routes, not HTML pages | Clarified here: 161 HTML pages plus 2 files |
| TESTING | Results current; rerun today with the same outcome | Date confirmed |
| DEPLOYMENT | Checklist current | Launch-readiness review added |
| REVIEW-PACKAGE | Contained a launch-duration estimate, which the latest brief rules out | Estimate removed; file kept and marked superseded by the two new review documents |
| CHANGELOG | Lives at the project root, not in `docs/` | Left in place (conventional location) |

## Not verifiable from here

- Whether Thinkific checkout takes payment (needs a test purchase).
- Which Kajabi checkout page belongs to which course (needs a Kajabi admin export).
- The content of the private disclosure policy (not shared).
- Hostinger plan details and DNS settings (need account access).
