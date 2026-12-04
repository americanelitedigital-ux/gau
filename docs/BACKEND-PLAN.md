# Backend plan

4 Dec 2026 · Status: **planned, nothing built**. Effort figures are estimates.

## Where things stand

The GAU website is a static site: plain files with no server, database or login. Kajabi and Thinkific are the
backend today. They handle checkout, payments, student accounts, course delivery and certificates. The site can
launch like this; the backend pieces below add features, they do not block launch.

Because the site is a static export, backend code cannot live inside Next.js. It has to run beside it. The
existing Hostinger hosting already runs PHP (it serves the current WordPress page), so small backend pieces can
run there with no new subscription.

## Phases

| # | Piece | What it does | How | Needs | Effort (estimate) | Cost |
|---|---|---|---|---|---|---|
| B1 | Contact and enquiry form | Visitors send a question; GAU receives it by email; with consent, the person is added to a Brevo list | Form on `/contact/` posting to a small PHP endpoint on the same Hostinger account, which calls the Brevo API | Brevo API key, the inbox that receives enquiries, approved consent wording, a privacy policy | 1–2 days | None (Brevo free tier, existing hosting) |
| B2 | Course sync | Pulls current titles, prices and links from Thinkific and Kajabi, and flags any change for review instead of publishing it | A script run on demand or on a schedule that updates `content/courses.json` and lists the differences | Thinkific API key; Kajabi Public API (Pro plan or $25/month add-on) | 2–3 days | Possibly the Kajabi add-on |
| B3 | Content editing for staff | Staff edit text, courses and approvals in a web form instead of code files | A git-based editor (for example Decap CMS) on a private repository | Private Git hosting (for example GitHub, free) and a decision on who can edit | 1–2 days | None |
| B4 | One GAU login and student dashboard | One account for both platforms; one page showing a student's courses and progress | Identity service with single sign-on into Thinkific (and Kajabi if supported), plus a small server and database for the dashboard | Thinkific Plus plan, Kajabi SSO confirmation, server hosting, a privacy and data-protection review | 2–4 weeks | Plan upgrade and hosting; needs budget approval |
| B5 | Live classes | Scheduled online classes inside courses | Thinkific Live Lessons (Zoom), or Zoom links on Kajabi | A Zoom account, confirmed instructors, a recording-consent policy | 2–3 days to set up | Zoom plan if needed |
| B6 | AI student assistant | Answers visitors' questions from approved site content only, says it is AI, hands off to a person | Hosted AI API behind a small endpoint, limited to approved content | Budget approval, approved answer sources, a usage policy | 1–2 weeks | AI usage fees |

## B1 in detail: the contact form (recommended first)

**Why first:** it is the only piece with no cost, it uses services GAU already has (Hostinger and Brevo), and
the Contact page currently shows "Content pending".

**How it works**

1. The visitor fills in name, email, topic and message, and ticks an optional box to receive updates.
2. The browser checks the fields, then sends them to `/api/contact.php` on the same domain.
3. The PHP endpoint checks everything again. It blocks spam with a hidden honeypot field, a minimum fill time
   and a per-address rate limit, plus Cloudflare Turnstile if spam appears (free).
4. It emails the enquiry to GAU's inbox through Brevo's transactional email API.
5. Only if the box was ticked, it adds the person to a Brevo list with double opt-in, so they confirm by email.
6. The visitor sees a confirmation, or a clear error with the GAU email address as a fallback.

**Security and privacy**

- The Brevo API key lives in a config file outside the public web folder, never in the website code or git.
- Nothing is stored on the server except a short rate-limit log, deleted after 24 hours.
- The consent wording and privacy policy must be approved before the form goes live (legal review).

**Testing:** automated checks for validation, spam rules and error messages; test submissions on a staging
address, confirming the email arrives and the double opt-in works. No real visitor data is used.

**Before work starts, GAU needs to provide**

1. Access to the Brevo account (or an API key created for this purpose).
2. The email address that should receive enquiries.
3. The consent wording and privacy policy, approved by the legal reviewer.
4. Agreement to add one PHP file to the Hostinger hosting at launch.

## Decisions for Dr. Davidson

- Approve B1 (no cost) once the consent wording is approved.
- Decide whether to pay for the Kajabi API add-on (B2) and the Thinkific Plus plan (B4).
- Set priorities among B3 to B6.
