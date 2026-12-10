# GAU Decisions and Approvals

Prepared for Dr. Davidson · 28 November 2026, updated 6 December 2026

## Summary

On 6 December 2026 Zaka gave the approvals below on your behalf, on your instruction that the website should
go live at **globalallieduniversities.com**. You had approved Next.js and the website name "Global Allied
Universities".

Every item that blocked publication is now approved. Each approval is recorded in the website's content
files with:

- the name "Zaka, for Dr. Davidson"
- the date
- the basis for it (in most cases, that the wording is GAU's own, as published on its live sites)

The production build passes. Two steps are left:

- the push to `main`
- the DNS change in Hostinger (docs/DEPLOYMENT.md)

The open points at the end need a decision or an action, but they do not block launch.

## Approval record (6 December 2026)

| # | Item | Decision | Basis |
| --- | --- | --- | --- |
| 1 | Website platform | Next.js, hosted on Vercel | Your approval, relayed by Zaka |
| 2 | Website name | "Global Allied Universities" | Your decision. GAU's Thinkific pages say "Global Allied Universities Online" |
| 3 | Schools | The flagship (American Elite University) plus five schools: AACELA, AEIT, IULHD, GUHS and the American Academy of PsychoSpiritual Medicine. IUPMBS is dropped, matching GAU's Thinkific site; its data is kept in `content/retired.json` so it can return | Zaka's decision |
| 4 | Two school names | The live-site names are kept: American **Elite** Innovation and Technology Education Institute, and Global University of **Health** Sciences. The spellings in the brief are not used | Zaka's decision; these are the names on GAU's sites |
| 5 | School classification | "Namesake school of Global Allied Universities. Offers online, non-degree, non-credit professional certificate courses. Not an accredited or degree-granting institution." | GAU's own disclosures |
| 6 | School profiles | Overview, "who it is for" and outcomes from each school's own page on Thinkific. American Elite University's text is from the Kajabi home page | GAU's own wording |
| 7 | Courses | All 143 courses on GAU's live sites on 6 Dec: 109 on Thinkific and 34 on Kajabi. This includes 4 new ones (Lion Pride Leadership Certification, free; Commander in Chief; Global Leader; Top General). Six prices were updated to the live prices. Titles, prices and descriptions are as listed live | Matches the live listings |
| 8 | Course review items | Accepted as GAU publishes them: 32 titles that say "Online University Course"; 3 "Two-Day" titles sold as self-paced; "Certification" labels; 89 schools matched from the web address; 15 courses with no school (shown without a school); 3 courses sold at two addresses | Zaka's decision |
| 9 | Kajabi enroll buttons | Each goes to the offer that the Kajabi store's own card for that course links to (34 of 34) | Read from the store page, 6 Dec |
| 10 | Disclosures | 11 notices, all in GAU's own published wording. "Not approved by the California BPPE", "Educational use only" and "About the author's background" are added from GAU's Disclosures page | GAU's own wording |
| 11 | Exchange policy for Kajabi courses | The exchange-only policy is shown for every course | GAU's Terms of Use cover all its course websites and name Kajabi |
| 12 | About page | Mission, the formula, the Lion Pride Leadership Philosophy, your biography and credentials (with GAU's note that they are listed for context only), faculty, motto | GAU's Mission, Founder and Faculty pages |
| 13 | FAQ | 14 questions on the Admissions page | GAU's FAQ page |
| 14 | Policies | Terms of Use, Privacy Policy and Refund Policy are GAU's published policies, adapted for this website: its address, the hosting (Vercel), the contact form (Brevo), no cookies, and the new contact details. The Accessibility statement describes this website | GAU's own policies. Legal review recommended, not blocking |
| 15 | Contact details | info@globalallieduniversities.com, +1 (310) 766-6600 | Given by Zaka |
| 16 | Photographs and seals | 16 licensed stock photos (illustrations only, without labels), your portrait, and the GAU seal plus six school seals from GAU's sites | Zaka's decision |
| 17 | Publication check | A purchase test is no longer required to publish. Instead, every course link must have answered at the last link check. A purchase test is still recommended | Zaka's instruction; nothing on this website takes payment |
| 18 | Homepage (10 Dec 2026) | GAU's homepage copy, word for word: the promise, benefits, mission and the three calls to action lead the page; the offerings come first; the disclaimers move to an "Important information" section at the bottom, linked from the top of the page; the site says six universities and schools throughout | GAU's copy and instruction of 10 Dec 2026, relayed by Zaka |
| 19 | Campus illustrations (10 Dec 2026) | All ten AI-generated campus pictures supplied on 10 Dec are used: Home page (2), About, Admissions, Programs, Schools, Course catalog, Contact, Student sign-in and the American Elite University page. Each carries a small visible "Illustration" mark, because GAU teaches online and has no campus like this | Zaka's decision, 10 Dec 2026; the mark was kept small at Zaka's request instead of removed |

## Still open (not blocking launch)

| Item | Why it matters | Who |
| --- | --- | --- |
| Vercel plan | The free plan is for non-commercial use only. A site that sells courses needs Vercel Pro (about USD 20 a month per member). Nothing has been purchased | Account owner |
| Test purchase | One real purchase on Thinkific and one on Kajabi would confirm checkout end to end | Platform owner |
| Legal review | Of the policies, disclosures and "university" naming | A reviewer you appoint |
| Contact form | Built and tested; hidden on the live site until Brevo is connected (steps in docs/DEPLOYMENT.md) | Zaka |
| info@ mailbox | It must exist in Titan for email to reach you | Zaka |
| Vector (SVG) logo files | Sharper seals at large sizes | GAU |
| Institutions | None listed until a signed agreement exists | You |
| Live classes, single sign-in, student dashboard | Future plan and budget | You |

## How to change an approval

1. Say in writing what should change.
2. The developer edits the content file and records who decided, and when.
3. Push to `main`: the site rebuilds in about a minute. The site's own content check (`npm run check`)
   lists anything left unapproved, and an unapproved item never reaches the live site.
