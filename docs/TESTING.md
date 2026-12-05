# Testing

Run after any change:

```bash
npm run build:production && npm run qa   # the build Vercel serves on the domain
npm run build && npm run qa              # staging build (branch previews)
npm test && npm run lint && npx tsc --noEmit
```

`npm run qa` detects which build is in `out/` and runs the matching checks. It uses the Microsoft Edge already
installed on the computer (through `playwright-core`) and `axe-core`. It checks:

1. **Links:** every internal link and in-page anchor on every built page.
2. **Pages:** 25 key pages (all 6 school profiles, a free course and the 5 policy pages) at phone (390px), tablet (820px) and desktop
   (1440px) widths. Each must load with no browser errors and no sideways scrolling, and pass an axe
   accessibility scan against WCAG 2.0, 2.1 and 2.2 A and AA rules. Scans run with reduced motion, so
   sections are measured in their final, fully shown state.
3. **Images** (phone and desktop, after scrolling so lazy images load): every photo and every visible GAU or
   school seal loads, every photo has alt text (seals are decorative beside their names), no drawn
   illustration remains, and the size of the files the browser actually chose.
4. **Features:**
   - 404 page, catalog search, school filter from a link, home search
   - Schools menu: all six school seals, plus the GAU seal in the header
   - Enroll links: Thinkific to the listing; Kajabi to the offer from the store's own card
   - The free course shows "Free"
   - Footer contact and policy links
   - Mobile menu
   - Staging only: review-marks switch, `noindex`, and the contact form in test mode
   - Production only: indexing allowed, `robots.txt` with the sitemap, no review markers, and the contact page
     without the form (until it is live)

## Latest results (6 Dec 2026, content approved)

| Check | Production build | Staging build |
| --- | --- | --- |
| Content gate (`npm run check:production`) | Nothing blocks. 1 warning: no purchase test recorded | n/a |
| Links | 168 pages, 10,287 internal links, 0 broken | 0 broken |
| Pages (25 × 3 widths) | All load, no browser errors, no sideways scroll, 0 accessibility issues | Same |
| Features | 13 of 13 pass | 14 of 14 pass |
| Unit tests, lint, type check | 23 of 23 pass; lint clean; `tsc` clean | — |
| Live catalog (`npm run catalog:check -- --update`) | 143 courses match the live sites; 144 listing and offer links all answered 200 | — |

## Contact form, backend phase B1 (5 Dec 2026)

- `npm test`: **23 of 23 pass**. Field rules; test mode sends nothing; origin check and CORS; content type,
  size and JSON checks; honeypot; minimum fill time; rate limit (failed attempts not counted); live mode with
  a Brevo stand-in (email payload, reply-to, double opt-in only when asked and configured); Brevo refusing or
  unreachable; no names, addresses or messages in logs.
- `npm run qa`: new feature check submits the real form in Edge: 4 field errors for an empty form, focus on
  the first, then accepted in test mode. **12 of 12** feature checks pass; `/contact/` has 0 accessibility
  issues at all three widths.
- Extra axe scans of the form showing errors and after sending, desktop and phone: **0 issues**. After
  sending, focus moves to the confirmation so screen readers announce it. A failed connection shows a clear
  error.
- **On the live preview after deployment (6 Dec, commit 86a8fc1, Vercel "Other" preset): 26 of 26 checks
  pass.** Key pages, robots.txt, icons and seals answer 200; `/about` redirects to `/about/`; unknown
  addresses get the 404 page; no-index and security headers present; pages revalidate while `/_next/static/`
  files are cached for a year; prefetch files served. Contact function: GET 405; POST without Origin or from
  another site 403; empty fields 400 with 4 field messages; the real form in Edge is accepted in test mode.
- Not yet tested: live sending (needs Brevo access and approvals).

## Latest results (5 Dec 2026, with the GAU seal as browser icon)

- `npm run qa`: 161 HTML pages, 9,617 internal links (now including the two new icon links), **0 broken**;
  22 pages × 3 widths with no errors or sideways scrolling; **0 accessibility issues**; feature checks
  **11 of 11** (new: the browser-tab and home-screen icons load).

## Online preview check (5 Dec 2026, https://gau-chi.vercel.app/)

- Home, `/review/`, logos and the founder portrait answer 200; an unknown address answers 404 with the site's
  404 page.
- Pages carry `noindex, nofollow`; `robots.txt` disallows all; the staging bar shows.
- The `.htaccess` headers (`X-Robots-Tag` and three security headers) were absent, because Vercel does not read
  Apache files. `vercel.json` (added 5 Dec) now sends all four; confirmed live on the preview, together with
  the new browser icons. See docs/DEPLOYMENT.md.

## Page speed (5 Dec 2026, online preview)

`npm run speed`: Lighthouse 13, performance only, in Microsoft Edge, one run per page. "Phone" is Lighthouse's
mobile setting (simulated slow 4G and a slower processor). Lab figures: they vary by a few points between runs
and are not field data from real visitors.

| Page | Phone score | Desktop score | Main content shown (LCP), phone | Blocking time (TBT), phone | Layout shift (CLS) |
| --- | --- | --- | --- | --- | --- |
| Home | 84 | 83 | 2.2 s | 523 ms | 0 |
| Catalog | 91 | 100 | 1.8 s | 378 ms | 0 |
| Course page | 77 | 99 | 1.3 s | 1,064 ms | 0 |
| School page (AEU) | 79 | 100 | 1.5 s | 883 ms | 0 |
| About | 93 | 87 | 2.1 s | 271 ms | 0 |

- **Good:** main content appears within 2.2 s on a slow phone (target 2.5 s); nothing shifts while loading;
  pages weigh 291 to 515 KB on phones.
- **Needs work:** blocking time on phones is 271 to 1,064 ms (target 200 ms). Lighthouse attributes it to
  starting Next.js and React (about 150 KB of script) and to style, layout and painting work for the
  continuous animations (drifting glows, the moving topic strip, rotating borders, the shifting gradient). On
  desktop the home and About pages score lower than the others for the same reason.
- **Possible fixes (not made yet):** pause decorative animations on phones and when off screen; load the
  interactive effects after the page settles. This changes how the site moves on phones, so it waits for a
  go-ahead.

## Latest results (4 Dec 2026, staging build with GAU and school seals)

- 161 HTML pages, 9,295 internal links, **0 broken**.
- Seals: the GAU seal and seven school seals load on every page tested; the Schools menu shows all seven.
- Production check: correctly blocked, 17 items (the 8 unapproved seals are the new 17th).

Earlier results (28 Nov 2026), unchanged on 4 Dec unless noted above:
- 22 pages × 3 widths: all load, **no browser errors, no sideways scrolling**.
- Images: **16 photos, all load, all with alt text, 0 illustrations left**. Images loaded per page: 23 to
  313 KB; phones and standard-resolution screens receive the 900px files.
- Accessibility: **0 issues**. Two contrast issues found and fixed during testing: gold link text on the
  green "Already enrolled" panel, and a check that caught cards mid fade-in.
- Feature checks: **10 of 10 pass**.
- Fixed during testing: navigation prefetch files returned 404 because Next.js 16 writes them in nested
  folders. The build now also saves each under the flat name browsers request.
- Fixed during the photo work: the home banner crop showed carved lettering naming a real building (re-cropped);
  staging labels overlapped photo credits on the small home cards (label removed there).
- Before-and-after screenshots: `docs/screenshots/`.

## Not covered by automated tests

- Real purchases on Kajabi or Thinkific: needs the account owner.
- Screen-reader walkthrough with NVDA or VoiceOver: recommended before launch.
- Page speed on the launch host: measured on the Vercel preview (above); rerun `npm run speed -- <address>`
  on Hostinger before launch.
