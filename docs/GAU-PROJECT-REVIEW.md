# GAU Website Project: Progress Report

Prepared for Dr. Davidson · 28 November 2026, updated 5 December 2026

## Summary

The new GAU website is built, tested and saved, and it is ready for your review. A preview is online at
**https://gau-chi.vercel.app/**, so you can open it in any browser.

The preview is not the launch. Every page shows a "Staging preview · not for publication" bar, search engines
are told not to list it, and it is not on the GAU domain. Anyone with the link can open it, so please share it
only with people involved in the review. Its **Review status** page (https://gau-chi.vercel.app/review/) lists
every item still awaiting approval.

The official website cannot be published until you and a legal reviewer approve 17 items. Nothing on the live
GAU websites, the payment systems or the Hostinger hosting has been changed.

## 1. Work completed

| Area | What was done | Status |
| --- | --- | --- |
| Assessment | Public websites reviewed; products, disclosures and risks recorded | Completed |
| Website | 161-page site built and redesigned (139 course pages, 7 school profiles and the main pages) | Completed |
| Course data | All 139 live listings recorded in one course list; 105 Thinkific links checked | Completed |
| Photography | 16 licensed photographs in place of the illustrations, recorded with their sources; your portrait from GAU's Thinkific site | Completed (awaiting your approval) |
| Logos | The GAU seal and all seven school seals, from GAU's own Thinkific and Kajabi sites | Completed (awaiting your approval) |
| Safeguards | Unapproved content is marked and cannot be published | Completed |
| Testing | Links, layouts, accessibility and features tested in Microsoft Edge | Completed |
| Online preview | Staging version online at https://gau-chi.vercel.app/ (Vercel), hidden from search engines | Completed (open to anyone with the link) |
| Documentation | Architecture, design, assets, testing, deployment and this report | Completed |
| Version control | Work saved in the GitHub repository americanelitedigital-ux/gau (currently public; it can be made private) | Completed |

## 2. What the original assessment found

- **GAU is already selling.** 139 priced courses are listed: 34 on Kajabi (mostly $1,999) and 105 on Thinkific
  (mostly $99, plus three $2,000 weekend intensives).
- **The main domain is empty.** globalallieduniversities.com shows only a default WordPress page.
- **Payments are unverified.** Thinkific's payment connection was reported incomplete; no checkout has been tested.
- **The word "university" is the main legal risk.** Course titles say "Online University Course" while the same
  sites say the schools are "not legitimate degree-granting universities".
- **No outside partner is evidenced.** Every school on the live sites is described as a namesake.

## 3. Why Next.js was proposed

The WordPress install held no content, so replacing it loses nothing. Next.js was proposed for four reasons:

- **One course list builds every course page**, so titles and prices stay consistent across 139 pages.
- **Disclosures are built into every course and school page**, so none can be left off by mistake.
- **Nothing goes live without approval:** the public build refuses to run while any item is unapproved.
- **It runs as plain files on the existing Hostinger plan**, with no server, database or new subscription.

Kajabi and Thinkific stay in place for checkout and course delivery.

## 4. What the new website contains

| Section | Contents |
| --- | --- |
| Home | Search, picture mosaic, "Start here" pathways, all seven schools, audience tracks, featured courses |
| Courses | Searchable catalog with school and price filters; 139 individual course pages |
| Programs | 30 core topics, each with its audience versions, plus weekend intensives and flagship programs |
| Schools | Profiles of the flagship and six schools: overview, programs, faculty, admissions, contact, resources |
| Admissions | How enrollment works, a price summary, what students receive, the exchange policy |
| Online learning | How courses are delivered today; live classes and student accounts shown as not yet available |
| About | GAU at a glance, legal status, mission, founder and faculty (pending your text) |
| Institutions | GAU's schools; outside institutions only when a signed agreement is on file |
| Sign-in, Contact, Disclosures | Routes each student to the right platform; contact details pending; all notices in one place |

## 5. How the redesign improves the presentation

The layout combines the strongest traits of four institutions without copying any of them:

- **UCLA:** a two-row menu and a picture mosaic with caption bars.
- **UC San Diego:** large "Start here" panels for each way into the site.
- **UC San Diego Extended Studies:** search at the top of the home page, with courses and programs as the main
  entry points.
- **University of Oxford:** a crest and library imagery.

**Colour scheme (changed 2 December 2026, needs your approval).** The site now uses a clean, light style: white
pages, heavy black headings with key words in orange, orange buttons, one deep indigo section and soft card
shadows. This replaces the navy, antique gold, burgundy and emerald palette and the serif headings named in the
original brief. All colours still meet the WCAG 2.2 AA accessibility standard. Each school keeps its own colour
and badge.

**Photography.** Sixteen licensed photographs now replace the drawn illustrations: historic libraries,
academic buildings, a lecture hall, online lessons, workshops and executive presentations. Each is free for
commercial use under the Pexels License and recorded with its photographer and source. Photos of famous, named
universities were deliberately avoided. Since 4 December the photos are shown clean, with no "Illustrative
photo" label or credit on them (the licence does not require credit). Please note that this departs from your
brief, which asked that stock photos never look like GAU's own campus or people; it needs your approval, or the
labels can be restored. Your portrait, as published on GAU's Thinkific site, is now on the About page.

**Logos.** The GAU seal now appears in the header and footer and as the browser-tab icon, and each school's
seal replaces its letter badge.
All eight were taken from GAU's own Thinkific and Kajabi sites without changing them. The AEIT and GUHS seals
carry the live-site names you are still to confirm. Vector (SVG) versions would keep them sharp at every size.

## 6. Testing completed

All tests were rerun on 5 December 2026 against the current build.

| Test | Result |
| --- | --- |
| Internal links | 9,617 checked, 0 broken |
| Pages at phone, tablet and desktop widths | 22 key pages: all load, no errors, no sideways scrolling |
| Photographs and logos | All load, all photographs have descriptions for screen readers, no illustration left; the Schools menu shows all seven seals; the GAU seal shows as the browser-tab icon |
| Accessibility (WCAG 2.2 AA rules) | 0 issues |
| Features (search, filters, menus, enroll links, search-engine blocking, browser icons) | 11 of 11 pass |
| Code checks | 0 errors |
| Public build safeguard | Correctly refuses to run (17 items open) |
| Online preview | Shows the current version with the staging bar; every page tells search engines not to list it; the robots file blocks all search engines; unknown addresses show the "page not found" page |
| Page speed (Google Lighthouse, on the preview) | Phone scores 77 to 93, desktop 83 to 100. Main content appears within 2.2 seconds on a slow phone connection, and nothing jumps while pages load |

**Page speed in more detail.** Pages appear quickly. On phones they then stay busy for up to about one second
while scripts and animations start; Google's target is a fifth of a second. Toning down the decorative
animations on phones would fix this. It changes how the site moves on phones, so it has not been done yet.

**Preview protections.** On 5 December the preview was found to lack three security settings and an extra "do
not list" signal, because they were written in a settings file that only Hostinger's server reads. A Vercel
settings file with the same four protections has been added.

Not yet tested: a real purchase on either platform, a screen-reader walkthrough, and page speed on the host
chosen for launch.

## 7. What remains incomplete

| Item | Status | Depends on |
| --- | --- | --- |
| Thinkific payment test | Blocked | Thinkific account owner |
| Kajabi checkout links matched to courses | Awaiting external information | Kajabi administrator's offer export |
| Disclosure wording and "university" naming | Blocked | Legal reviewer (not yet appointed) |
| Two school names | Awaiting Dr. Davidson's decision | Dr. Davidson |
| Mission, school descriptions, founder biography, faculty, contact details | Awaiting Dr. Davidson's approval | Dr. Davidson |
| Approval of the 16 stock photographs (now shown without labels) and your portrait | Awaiting Dr. Davidson's approval | Dr. Davidson |
| Approval of the GAU seal and seven school seals | Awaiting Dr. Davidson's approval | Dr. Davidson |
| Vector (SVG) logo files and the original IUPMBS seal file | Awaiting external information | GAU |
| Privacy, terms, refund and accessibility policies | Blocked | Legal reviewer |
| Contact form | Built; runs in test mode (messages are checked, not sent or stored) | Your approval, the legal reviewer's approval of the privacy notice and consent wording, and Brevo access |
| Preview access: open link or password protection | Awaiting Dr. Davidson's decision | Dr. Davidson; Vercel account holder |
| Faster loading on phones (lighter animations) | Not implemented | Go-ahead to change how the site moves on phones |
| Live classes, single sign-in, student dashboard | Not implemented (planned) | Plan and budget approval |

## 8. Approvals required

Seventeen items block publication: 8 disclosure notices, 4 pieces of site-wide wording (brand name, operator line,
founder titles, enrollment steps), 2 school names, the choice of launch courses, approval of the photographs
(16 stock and your portrait), and approval of the 8 seals. The site enforces this list; the public version cannot be built while any item is open.

## 9. Information and access needed

| From | What |
| --- | --- |
| Dr. Davidson | Decisions in the companion document; approved text for mission, schools, biography, faculty and contact |
| Thinkific account owner | One test purchase and refund |
| Kajabi administrator | Export of the offer list (Sales, then Offers) |
| Legal reviewer | Review of disclosures, naming, titles and policies |
| GAU | Vector logo files and the original IUPMBS seal; any own photographs to replace stock ones |
| Hostinger account holder | Confirmation of the plan; upload access for launch; optionally, a password-protected review address |
| Vercel account holder | Confirmation of the plan, and preview protection if you choose it. Vercel's free plan is for non-commercial use, so the preview is temporary; launch is planned on the existing Hostinger plan |

## 10. Decisions for Dr. Davidson

Thirteen decisions are set out in **GAU Decisions and Approvals**, with options and a recommendation for each:
platform, new look, two school names, school classifications, launch courses, logos and photography, legal
reviewer, payment checks, contact form, preview access, timeline, institutions to feature, and website content.
