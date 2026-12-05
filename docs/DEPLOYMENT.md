# Deployment and launch readiness

**Current state:** the **staging** build is online as a review preview at https://gau-chi.vercel.app/
(Vercel). It is not the launch: the GAU domain, the live WordPress, Kajabi and Thinkific sites, the payment
systems and DNS are unchanged. A production deployment needs Dr. Davidson's written approval.

## Online preview (Vercel)

Checked 5 Dec 2026:

| Check | Result |
| --- | --- |
| Build served | Staging (staging bar on every page, Review status page at `/review/`), including the 4 Dec seals, portrait and unlabelled photos |
| Search engines | `noindex, nofollow` meta tag on pages; `robots.txt` disallows all |
| Unknown address | Returns the site's 404 page with status 404 |
| HTTPS | Yes, with HSTS (Vercel default) |
| `.htaccess` rules | Vercel ignores Apache files, so on 5 Dec the `X-Robots-Tag: noindex` header and the three security headers were missing. **Fixed 5 Dec:** `vercel.json` now sends the same four headers on every address (always including no-index); confirmed live on the preview |
| Access | Open to anyone with the link. Password protection on Vercel needs a paid option |

Notes:
- Vercel's free (Hobby) plan is limited to non-commercial use. The Vercel plan in use is unconfirmed; launch is
  planned on the existing Hostinger plan.
- The Vercel project is linked to the GitHub repository: every push to `main` redeploys the preview within
  about a minute (confirmed 5 Dec with commit 2be8fb4). So anything pushed to `main` is visible to anyone
  with the link; push only staging builds there.
- A production build must never be deployed to the preview address: the production gate refuses unapproved
  content, and the staging restrictions stay in place until Dr. Davidson approves launch.
- **Build settings live in `vercel.json` (from 5 Dec, for the contact form):** framework preset "Other"
  (`"framework": null`), build command `npm run build`, output folder `out`, plus the trailing-slash redirect
  and long-term caching of `/_next/static/` that the Next.js preset used to provide. Vercel serves `out/` as
  plain files and runs `api/contact.mjs` as a function. These settings override the Vercel dashboard.
  Deployed 6 Dec (commit 86a8fc1) and checked: pages, redirects, 404, headers, caching and the form all
  behave as before or as intended (docs/TESTING.md).
- The contact form function stays in test mode unless its environment variables are set (see
  docs/BACKEND-PLAN.md, B1). None are set.
- `vercel.json` always sends `X-Robots-Tag: noindex`. If the approved site is ever launched on Vercel instead
  of Hostinger, that line must be removed at launch, or search engines will not list the site.
- `scripts/build.mjs` writes the same headers into `.htaccess` for Hostinger; keep the two in step.

## Hosting requirements

- Any web host that serves static files. The existing Hostinger plan is enough; no new purchase is needed.
- Apache with `.htaccess` support (Hostinger default) for the 404 page and security headers.
- HTTPS certificate on the domain (Hostinger provides one).
- Build machine: Node.js 20 or newer (24 used here). The pages need no Node.js on the host; the contact form
  function does (Vercel provides it). If the site launches on Hostinger, the form can keep posting to the Vercel
  function (list the domain in `CONTACT_ALLOWED_ORIGINS`) or move to any Node host.

## Deploying (after approval)

1. `npm ci` then `npm run check:production`. It must report "Nothing blocks a production build."
2. `npm run build:production` builds into `out/`, including `.htaccess`.
3. `npm run preview` and spot-check the production build at http://localhost:4173.
4. **Staging first:** upload the contents of `out/` to a staging subdomain (for example
   `staging.globalallieduniversities.com`) protected by a password set in Hostinger. Review it there.
5. **Cutover (approved date):** back up the current WordPress install (Hostinger backup, plus export of
   files and database). Then upload `out/` to the domain's `public_html`, replacing WordPress files only
   after the backup is confirmed.
6. Check the live site: home, catalog search, three course pages, a school page, sign-in links and the 404 page.

**Rollback:** restore the Hostinger backup from step 5. Because the new site is plain files, the previous
upload can also be put back by re-uploading the earlier `out/` folder.

## Backups

| What | How | When |
| --- | --- | --- |
| Website code and content | Git repository (this folder), pushed to GitHub at americanelitedigital-ux/gau (currently public) | Every change |
| Built site | Zip of `out/` named with the date | Every release |
| WordPress before cutover | Hostinger full backup and download | Once, before cutover |
| Course and sales data | Kajabi and Thinkific report exports | Monthly |

## Launch readiness review (27 Nov 2026)

Status key: **Completed** · **Ready for approval** · **Awaiting external access** · **Not implemented** ·
**Not authorized for publication**.

| Area | Finding | Status |
| --- | --- | --- |
| Hostinger hosting requirements | Static files plus Apache `.htaccess` support. Any current Hostinger web plan qualifies; the exact plan is unconfirmed | Awaiting external access |
| Next.js build configuration | `output: "export"`, `trailingSlash: true`, unoptimized images, no server features; production mode set by the build script | Completed |
| Static deployment compatibility | Built and served as plain files locally (`npm run preview`); prefetch files copied to the names browsers request | Completed |
| Domain configuration | Domain currently serves WordPress from Hostinger. No DNS change is needed if files replace WordPress in the same hosting; a staging subdomain needs creating | Awaiting external access |
| HTTPS | Hostinger's certificate must be active on the domain and staging subdomain; not verifiable without the account | Awaiting external access |
| Backup strategy | Git checkpoint taken; release zip and pre-cutover WordPress backup steps written | Ready for approval |
| Environment variables | Build: `NEXT_PUBLIC_SITE_MODE` (set by `scripts/build.mjs`) and optional `NEXT_PUBLIC_CONTACT_ENDPOINT`. Contact function: `CONTACT_MODE`, Brevo key and addresses (docs/BACKEND-PLAN.md), none set yet. No API keys or secrets exist in the project or git | Completed |
| Security checks | One small function (the contact form; origin check, spam rules, rate limit, size limit, no storage); no database or login; `.htaccess` sets no folder listings and three security headers; outside links go only to Kajabi and Thinkific | Completed |
| SEO and indexing | Staging: `noindex` on all 161 pages, `robots.txt` disallows all, `X-Robots-Tag` header (`.htaccess` on Apache, `vercel.json` on the Vercel preview). Production: indexing allowed, sitemap of 157 URLs | Completed (staging); not authorized for publication |
| Online preview | Staging build on Vercel at gau-chi.vercel.app; open to anyone with the link | Completed (staging); access decision pending |
| Course links | Thinkific: 105 listing links answer. Kajabi: buttons go to the store until offers are matched | Awaiting external access |
| Forms | Two search forms, plus the contact form (B1): built, running as a Vercel Function in test mode (nothing sent or stored). Live mode needs consent wording, a privacy notice, Brevo access and approval | Built (test mode); not authorized for live use |
| Student login | Sign-in page routes students to Kajabi or Thinkific. No GAU account, SSO or dashboard | Not implemented |
| Legal disclosures | 8 notices built into page templates; all pending legal review | Not authorized for publication |
| Images | 16 licensed photos (WebP, two sizes, alt text; no on-photo labels), founder portrait and 8 seals from GAU's own sites; vector logos outstanding | Not authorized for publication |
| Final approval | 17 items block the production build; the gate was tested and refuses | Not authorized for publication |

## Launch checklist

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 1 | Next.js platform approved | Dr. Davidson | Awaiting approval |
| 2 | School classifications and two name conflicts settled | Dr. Davidson | Awaiting approval |
| 3 | Institutions to feature confirmed with documents | Dr. Davidson | Awaiting approval |
| 4 | Launch courses chosen and marked approved | Dr. Davidson | Awaiting approval |
| 5 | Thinkific test purchase completed and refunded | Platform owner | Blocked |
| 6 | Kajabi offer links matched to courses | Kajabi admin | Awaiting external information |
| 7 | Disclosure wording and "university" naming reviewed | Legal reviewer | Blocked (no reviewer assigned) |
| 8 | Founder and faculty credentials verified | Dr. Davidson | Awaiting external information |
| 9 | Stock photographs, founder portrait and the 8 seals approved; vector logos supplied | Dr. Davidson and GAU | Awaiting approval and assets |
| 10 | Contact details, mission and school descriptions approved | Dr. Davidson | Awaiting approval |
| 11 | Privacy, terms, refund and accessibility policies written and approved | Legal reviewer | Blocked |
| 12 | `npm run check:production` passes | Developer | Blocked by items 1 to 11 |
| 13 | `npm run qa` passes on the production build | Developer | Ready (passes on staging) |
| 14 | Preview review signed off (gau-chi.vercel.app now; a protected Hostinger address for the final check) | Dr. Davidson | Preview online; review not started |
| 15 | WordPress backup taken, then cutover | Developer | Not started |
