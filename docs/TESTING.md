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
2. **Pages:** 17 key pages at phone (390px), tablet (820px) and desktop (1440px) widths. Each must load
   with no browser errors and no sideways scrolling, and pass an axe accessibility scan against WCAG
   2.0, 2.1 and 2.2 A and AA rules. Scans run with reduced motion, so sections are measured in their
   final, fully shown state.
3. **Features:** 404 page, catalog search, school filter from a link, home search, Schools menu,
   review-marks switch, enroll links (Thinkific to the listing, Kajabi to the store), `noindex` on
   staging, mobile menu.

## Latest results (27 Nov 2026, staging build)

- 161 HTML pages, 8,973 internal links, **0 broken**.
- 17 pages × 3 widths: all load, **no browser errors, no sideways scrolling**.
- Accessibility: **0 issues**. Two contrast issues found and fixed during testing: gold link text on the
  green "Already enrolled" panel, and a check that caught cards mid fade-in.
- Feature checks: **10 of 10 pass**.
- Fixed during testing: navigation prefetch files returned 404 because Next.js 16 writes them in nested
  folders. The build now also saves each under the flat name browsers request.

## Not covered by automated tests

- Real purchases on Kajabi or Thinkific: needs the account owner.
- Screen-reader walkthrough with NVDA or VoiceOver: recommended before launch.
- Page-speed measurement on the real host: run after upload to the staging subdomain.
