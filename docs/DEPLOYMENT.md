# Deployment and launch

**Current state (6 Dec 2026):** all website content is approved. Approvals were recorded by Zaka for
Dr. Davidson, who approved Next.js and the website name "Global Allied Universities". `npm run
check:production` reports "Nothing blocks a production build", and the production build passes every QA
check.

The site launches on **Vercel** at **globalallieduniversities.com**. Two things are still to do:

1. Push to `main`. Vercel then builds the production site.
2. Connect the domain in Vercel and Hostinger (steps below).

Until both are done, the domain keeps serving the current WordPress site.

## How Vercel builds the site

| Deployment | Trigger | Build | Search engines |
| --- | --- | --- | --- |
| Production | Push to `main` | `npm run build` sees `VERCEL_ENV=production` and builds **production**: approved content only, no review markers. The build stops if anything unapproved is on a page | Indexed on globalallieduniversities.com and www. Every other address (gau-chi.vercel.app, deployment URLs) gets `X-Robots-Tag: noindex, nofollow` from `vercel.json` |
| Preview | Push to any other branch | **Staging** build (review markers, staging bar, `/review/` page) | Never indexed |

- `SITE_MODE=staging` or `SITE_MODE=production` (a Vercel environment variable) overrides the choice.
- Build settings are in `vercel.json` (framework "Other", `npm run build`, output `out`). They override the
  Vercel dashboard. `api/contact.mjs` runs as a Vercel Function.
- If a production build fails the content gate, Vercel keeps serving the previous deployment. Nothing
  half-built goes live.

## Connecting the domain (one time)

Before you start:

- Back up WordPress in Hostinger (hPanel's Backups section: a full backup of files and database, then download it).
- Take a screenshot of the DNS zone, so the old values can be put back.

### 1. Vercel

1. Open Project → Settings → Domains. Add `globalallieduniversities.com` and `www.globalallieduniversities.com`.
2. Set `www` to **redirect** to `globalallieduniversities.com` (308).
3. Vercel then shows the exact records to create. Use **those** values:
   - an **A** record for `@`
   - a **CNAME** for `www`

   New projects get project-specific values, so do not copy values from elsewhere.

### 2. Hostinger (hPanel → Domains → globalallieduniversities.com → DNS / Nameservers)

1. Turn off the Hostinger **CDN** for the website first (in hPanel, the website's CDN settings). The current
   `ALIAS @` and `CNAME www` records point to the Hostinger CDN.
2. Delete the `ALIAS @` record, and any other `A` or `AAAA` record for `@`.
3. Add the **A** record for `@` with the value Vercel shows. TTL: the lowest offered.
4. Edit the **CNAME** for `www` to the value Vercel shows.
5. If there is a **CAA** record, add `0 issue "letsencrypt.org"`, so Vercel can issue the HTTPS certificate.

**Do not touch the email records.** Titan mail and Brevo depend on them:

- `MX`
- `SPF` (TXT)
- the `titan1` DKIM
- `brevo1` and `brevo2` (CNAME)
- `em`, `r.em` and `img.em` (CNAME)
- `brevo-code` (TXT)
- `_dmarc`

### 3. Check (usually within an hour; DNS can take up to 48 hours)

- Vercel → Domains shows both domains as "Valid Configuration", and the certificate is issued.
- https://globalallieduniversities.com shows the new site, and `www` redirects to it.
- Response headers on the domain have **no** `X-Robots-Tag`. On gau-chi.vercel.app they still do.
- Pages to try: the home page, catalog search, a course page (the Enroll button opens Thinkific or the Kajabi
  offer), a school page, the policy pages, the 404 page.
- Send a test email to `info@globalallieduniversities.com` to confirm mail still arrives.
- Optional: submit `https://globalallieduniversities.com/sitemap.xml` in Google Search Console.

**Rollback:**

- To go back to an earlier version of the site: Vercel → Deployments → pick it → "Promote to Production".
- To go back to WordPress: put the old `ALIAS @` and `CNAME www` values back in Hostinger, and turn the CDN on
  again.

## Before or at launch: decisions and costs

| Item | Detail | Who |
| --- | --- | --- |
| **Vercel plan** | The free Hobby plan allows non-commercial use only. A site that sells courses needs **Vercel Pro** (USD 20 per member per month when last checked; confirm on vercel.com/pricing). Not purchased: needs the account owner's decision | Account owner |
| Mailbox | Make sure `info@globalallieduniversities.com` exists in Titan, so messages and replies to the site's address arrive | Zaka |
| Purchase test | No real purchase has been made on Thinkific or Kajabi. Every link was checked (all answer), and each Kajabi button goes to the offer the store's own card for that course links to. A test purchase of one Thinkific course and one Kajabi course is recommended | Platform owner |
| Legal review | The Terms, Privacy and Refund pages are GAU's own published policies, adapted for this website. Review by a lawyer is recommended; it does not block launch | Dr. Davidson |
| Contact form | Hidden on the public site until it really sends. To switch it on, follow the steps below | Zaka |

## Switching on the contact form

1. In Brevo, make sure a sender on the domain is verified (for example `info@globalallieduniversities.com`).
   The domain is already authenticated in Brevo (the `brevo1`, `brevo2` and `brevo-code` records).
2. In Vercel → Settings → Environment Variables (Production), set:
   - `CONTACT_MODE=live`
   - `BREVO_API_KEY`: create it in Brevo. Paste it only here, never in email, chat or git
   - `CONTACT_TO_EMAIL=info@globalallieduniversities.com`
   - `CONTACT_FROM_EMAIL`: the verified sender
   - `NEXT_PUBLIC_CONTACT_FORM=live`
3. Redeploy production.
4. Send one test message.

Details: docs/BACKEND-PLAN.md (B1).

## Keeping it current

Run `npm run catalog:check -- --update` every week or two, review the diff, then commit and push. It records
three things from the live course sites:

- prices, descriptions and Kajabi offer links;
- a fresh link check;
- the report in `qa-report/catalog/CATALOG.md`.

New courses on the live sites are reported, not added. Each new course needs:

- an entry in `content/courses.json`, with a school;
- an approval record.

`npm run check` warns when the last link check is more than 14 days old.

## Hosting requirements

- Vercel (current). The pages are plain files and the contact form is one small function.
- Node.js 20 or newer on the build machine (24 used here).
- The static `out/` folder also runs on any Apache host (`.htaccess` is written for Hostinger). The contact form
  would then post to the Vercel function (list the host in `CONTACT_ALLOWED_ORIGINS`).

## Backups

| What | How | When |
| --- | --- | --- |
| Website code and content | Git, pushed to GitHub at americanelitedigital-ux/gau (currently public) | Every change |
| Deployed versions | Vercel keeps every deployment; any one can be promoted back | Automatic |
| WordPress before cutover | Hostinger full backup and download | Once, before the DNS change |
| Course and sales data | Kajabi and Thinkific report exports | Monthly |

## Launch checklist

| # | Item | Owner | Status |
| --- | --- | --- | --- |
| 1 | Next.js platform approved | Dr. Davidson | Done (relayed by Zaka, 6 Dec) |
| 2 | Website name | Dr. Davidson | Done: "Global Allied Universities" |
| 3 | Schools: flagship plus five, IUPMBS dropped; live-site names kept; classified as namesake schools | Zaka for Dr. Davidson | Done 6 Dec |
| 4 | Courses approved (143, prices and links from the live sites on 6 Dec) | Zaka for Dr. Davidson | Done 6 Dec |
| 5 | Kajabi offer links matched to courses | Developer | Done: 34 of 34, from the store's own cards |
| 6 | Disclosures, About, FAQ, school profiles, policies (GAU's own wording) | Zaka for Dr. Davidson | Done 6 Dec; legal review recommended |
| 7 | Photos, founder portrait and seals approved | Zaka for Dr. Davidson | Done 6 Dec |
| 8 | Contact details | Zaka | Done: info@globalallieduniversities.com, +1 (310) 766-6600 |
| 9 | `npm run check:production` passes | Developer | Done |
| 10 | `npm run qa` passes on the production build | Developer | Done (25 pages, 3 widths, 0 accessibility issues, 0 broken links) |
| 11 | Push to `main` | Zaka's go-ahead | Waiting |
| 12 | Vercel plan for commercial use | Account owner | Decision needed |
| 13 | WordPress backup, then the DNS change | Zaka (Hostinger access) | Waiting |
| 14 | Post-launch checks (above) | Developer | After DNS |
| 15 | Test purchase on each platform | Platform owner | Recommended |
| 16 | Contact form live (Brevo) | Zaka | Optional, when ready |
