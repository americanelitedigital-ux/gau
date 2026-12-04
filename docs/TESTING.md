# Testing

Run after any change:

```bash
npm run build     # staging build
npm run qa        # quality checks; writes qa-report/REPORT.md and screenshots
npx eslint src scripts
```

`npm run qa` uses the Microsoft Edge already installed on the computer (through `playwright-core`) and
`axe-core`. It checks:

1. **Links:** every internal link and in-page anchor on every built page.
2. **Pages:** 22 key pages (including all 7 school profiles) at phone (390px), tablet (820px) and desktop
   (1440px) widths. Each must load with no browser errors and no sideways scrolling, and pass an axe
   accessibility scan against WCAG 2.0, 2.1 and 2.2 A and AA rules. Scans run with reduced motion, so
   sections are measured in their final, fully shown state.
3. **Images** (phone and desktop, after scrolling so lazy images load): every photo and every visible GAU or
   school seal loads, every photo has alt text (seals are decorative beside their names), no drawn
   illustration remains, and the size of the files the browser actually chose.
4. **Features:** 404 page, catalog search, school filter from a link, home search, Schools menu (with all seven
   school seals and the GAU seal in the header),
   review-marks switch, enroll links (Thinkific to the listing, Kajabi to the store), `noindex` on
   staging, mobile menu.

## Online preview check (5 Dec 2026, https://gau-chi.vercel.app/)

- Home, `/review/`, logos and the founder portrait answer 200; an unknown address answers 404 with the site's
  404 page.
- Pages carry `noindex, nofollow`; `robots.txt` disallows all; the staging bar shows.
- The `.htaccess` headers (`X-Robots-Tag` and three security headers) are absent, because Vercel does not read
  Apache files. See docs/DEPLOYMENT.md.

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
- Page-speed measurement on the real host: run after upload to the staging subdomain.
