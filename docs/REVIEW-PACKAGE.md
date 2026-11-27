# GAU Website: Review and Approval Package

For Dr. Davidson · 27 Nov 2026

> Superseded by [GAU-PROJECT-REVIEW.md](GAU-PROJECT-REVIEW.md) and
> [GAU-DECISIONS-FOR-DR-DAVIDSON.md](GAU-DECISIONS-FOR-DR-DAVIDSON.md). Kept for the record.

## Progress report

The new GAU website is built and tested on a local computer, and it can't be published until 15 approvals
are given. It has 163 pages: a searchable catalog with 139 course pages, profiles for the flagship and six
schools, and pages for programs, admissions, online learning, institutions and policies.

Since the last update:

- **Catalog corrected to 139 courses.** Thinkific catalog page 18 held 3 courses the earlier count missed:
  34 on Kajabi, 105 on Thinkific.
- **All 105 Thinkific links work** (checked 27 Nov 2026). The 34 Kajabi checkout links still can't be
  matched to their courses without a Kajabi admin.
- **Two school names conflict** between the live sites and the latest brief (decision 2).
- **New design direction** drawing on UCLA, UC San Diego, UC San Diego Extended Studies and Oxford, with
  original illustrations wherever a photograph is still needed.
- **Quality tests pass:** 0 broken links among 8,973, no accessibility issues, layouts that work on phone,
  tablet and desktop.

Nothing was changed on the live sites, payment systems or hosting, and nothing was purchased.

## Decisions needed from you

| # | Decision | What is needed | Recommendation | Status |
|---|---|---|---|---|
| 1 | Next.js platform | Approve replacing the empty WordPress page with this site | Approve. It runs on the existing Hostinger plan at no extra cost | Awaiting your approval |
| 2 | School classifications and names | Classify each of the 7 schools. Confirm two names: "American **Elite**" or "American **Lead** Innovation and Technology Education Institute"; "Global University of **Health** Sciences" or "of **Psychiatric** Sciences" | Keep the names used on the live sites unless you are renaming the schools. A rename must then be made on Kajabi and Thinkific too | Awaiting your approval |
| 3 | Institutions to feature | Name any outside institution with a signed agreement, and supply the document | List none until an agreement exists. Oxford, Karachi and Ilma are recorded as "named in planning only" and never shown publicly | Awaiting your approval |
| 4 | Launch courses | Choose the first courses to publish | Start with 5 to 10 courses whose checkout has been tested | Awaiting your approval |
| 5 | Logo and photography | Supply the official logo and photos, or approve licensed stock photos | Your own photos first. Stock only with a recorded licence and never showing another university | Awaiting external information |
| 6 | Website content | Approve mission, school descriptions, founder biography, faculty, contact details | Send the text; each item is a "Content pending" box on the site today | Awaiting your approval |
| 7 | Legal review | Appoint a reviewer for disclosures, the word "university", refund policy and founder titles | Appoint before launch; no paid service is engaged without your approval | Blocked (no reviewer) |
| 8 | Thinkific payment check | A test purchase on one course, then a refund | The account owner runs it; Kajabi offer links matched at the same time | Blocked (needs account access) |
| 9 | Timeline | Set target dates for approvals, staging review and launch | Set dates once decisions 1 to 8 are complete | Awaiting your approval |

## Work status by phase

| Phase | Task | Status |
|---|---|---|
| 1. Audit | Project inspected; 3 missing courses found; links checked | Completed |
| 2. Design | Four references studied; combined direction documented | Completed (Oxford's site refused automated access; its established identity was used) |
| 3. Imagery | 17 image slots with shot briefs; 6 original illustrations in place | Completed. Photos awaiting external information |
| 4. Website | Header with Schools menu, new home page, Programs, Online learning and Institutions pages, full school profiles | Completed |
| 4. Website | Mission, descriptions, biographies, contact details | Awaiting your approval |
| 5. Integrations | Course list, link checks, platform research, student and live-learning plans | Completed (plans only) |
| 5. Integrations | Kajabi offer matching; Thinkific test purchase | Blocked (needs account access) |
| 5. Integrations | Single sign-on, student dashboard, live classes | Awaiting your approval (plan and budget) |
| 6. Quality | Links, layouts, accessibility, features: all pass | Completed |
| 7. Approval | This package | Completed |
| 8. Launch | Deployment steps, backups, checklist written | Completed. Launch itself awaits approval |

## Course integration

- **One course list** feeds all 139 course pages, the catalog, school pages and programs.
- **Thinkific (105):** every listing link answers. Buttons go to each course's own page.
- **Kajabi (34):** buttons go to the store page. The individual checkout pages don't show which course they
  sell to an automated check, and Kajabi's security service started refusing after 13 checks. A Kajabi
  admin can export the offer list (Sales > Offers) in about 10 minutes, which completes the matching.
- **Payments:** no checkout has been tested. That needs a real purchase by the account owner.

## Approvals blocking publication (15)

| Area | Items | Who approves |
|---|---|---|
| Disclosures | 8 notices, including "not an accredited university", no credit, results vary, health topics, exchange only | Legal reviewer |
| Site wording | Brand name, operator line ("EntireoPathic University"), founder titles, enrollment steps | You and the legal reviewer |
| School names | AEIT and GUHS spellings | You |
| Courses | None approved yet | You, after the checkout test |

The site enforces this list: the public version can't be built while any item is open.

## Images and logo needed

None exist yet. Four are required before launch: the **official logo**, a **home page image**, an
**About page image** and a **founder portrait**. Thirteen more are optional (school profiles, admissions,
online learning, programs). Each has a written shot brief in the project.

## Student accounts and live classes

Today students have separate accounts on Kajabi and Thinkific; the site's sign-in page sends each student
to the right one. Recommended path, each step needing your approval and plan or budget checks:

1. **Live classes:** use Thinkific Live Lessons (Zoom) or Kajabi's Zoom options rather than building video
   conferencing. Needs a Zoom account and confirmed instructors.
2. **Single sign-in:** Thinkific supports custom single sign-on on its Plus plan; Kajabi to be confirmed.
3. **Student dashboard:** later, a GAU portal that reads enrolments from both platforms' APIs.

No AI feature is live. Planned options (course recommendations, an AI assistant answering only from
approved content) are listed in the technical documentation.

## Testing and launch

All automated checks pass on the staging build (details in TESTING.md). Not yet done: a screen-reader
walkthrough and a speed test on the real host. Launch steps: staging subdomain first, WordPress backup,
then cutover on an approved date. The 15-item launch checklist is in DEPLOYMENT.md.
