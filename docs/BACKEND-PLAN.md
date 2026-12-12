# Backend plan

4 Dec 2026, updated 11 Dec 2026 · Status: **B1 built, test mode (waiting for Brevo); B2 built (weekly, free);
B3 built (waiting for GitHub sign-in setup); B6 live in its free version, AI version waiting for budget approval; B4 and B5
planned**. Effort figures are estimates.

## Where things stand

The GAU website is a static site: plain files with no server, database or login. Kajabi and Thinkific are the
backend today. They handle checkout, payments, student accounts, course delivery and certificates. The site can
launch like this; the backend pieces below add features, they do not block launch.

Because the site is a static export, backend code cannot live inside Next.js. It has to run beside it.
**Decision, 5 Dec 2026:** backend pieces run as **Vercel Functions** in the same project as the online preview
(`api/` folder), rather than PHP on Hostinger as first planned. The developer chose this because the preview
already runs on Vercel and cannot run PHP, and because the same JavaScript can be tested here. The logic is plain
web-standard code (`server/`), so it can move to another Node host if the launch host changes. Vercel's free
plan is for non-commercial use; the plan for launch is still to be confirmed.

## Phases

| # | Piece | What it does | How | Needs | Effort (estimate) | Cost |
|---|---|---|---|---|---|---|
| B1 | Contact and enquiry form | Visitors send a question; GAU receives it by email; with consent, the person is added to a Brevo list | Form on `/contact/` posting to a Vercel Function (`api/contact.mjs`), which calls the Brevo API | Brevo API key, the inbox that receives enquiries, approved consent wording, a privacy policy | **Built 5 Dec, test mode** | None (Brevo free tier; Vercel plan to confirm) |
| B2 | Course sync | Pulls current titles, prices and links from Thinkific and Kajabi, and flags any change for review instead of publishing it | Weekly GitHub Actions job (`.github/workflows/catalog-sync.yml`) running `npm run catalog:check -- --update` on the public catalog pages; opens one pull request to review | Nothing (public pages; no API key or add-on) | **Built 11 Dec** | None |
| B3 | Content editing for staff | Staff edit text, courses and approvals in a web form instead of code files | Decap CMS at `/admin/`, saving drafts to GitHub for review; sign-in through a Vercel Function (`api/cms-auth.mjs`) | A GitHub OAuth App, Vercel settings naming the super admins and admins, their GitHub accounts | **Built 10 Dec; see [STAFF-EDITING.md](STAFF-EDITING.md)** | None |
| B4 | One GAU login and student dashboard | One account for both platforms; one page showing a student's courses and progress | Identity service with single sign-on into Thinkific (and Kajabi if supported), plus a small server and database for the dashboard | Thinkific Plus plan, Kajabi SSO confirmation, server hosting, a privacy and data-protection review | 2–4 weeks | Plan upgrade and hosting; needs budget approval |
| B5 | Live classes | Scheduled online classes inside courses | Thinkific Live Lessons (Zoom), or Zoom links on Kajabi | A Zoom account, confirmed instructors, a recording-consent policy | 2–3 days to set up | Zoom plan if needed |
| B6 | AI student assistant | Answers visitors' questions from approved site content only, says it is AI, hands off to a person | "Ask GAU" chat panel posting to a Vercel Function (`api/assistant.mjs`) that calls the Claude API with the approved content | Budget approval, an Anthropic API key with a spend limit, approved privacy-policy wording | **Free keyword version live 12 Dec; AI version built 11 Dec, switched off; see [AI-ASSISTANT.md](AI-ASSISTANT.md)** | Free version: none. AI version: per question (estimate $0.01 to $0.11 on Claude Opus 5.5; under a cent on Claude Haiku 5.5) |

## B2 in detail: weekly course sync (built 11 Dec 2026)

**Decision:** the sync reads GAU's **public** catalog pages (Thinkific `/collections`, the Kajabi store and each
checkout link) instead of the platforms' APIs. It needs no API key and avoids the Kajabi API add-on (about
$25/month). It is read-only on both platforms. The APIs are only worth adding if GAU wants data the public pages do
not show (enrollments, sales).

**How it works**

1. Every Monday at 05:00 UTC (and on GitHub → Actions → Catalog sync → **Run workflow**), the job runs
   `node scripts/catalog-check.mjs --update`.
2. It compares every course's price, description and checkout link with the live pages, loads every listing and
   checkout link (3 at a time; a refusal is retried after a pause, because Kajabi briefly refuses fast requests),
   and lists courses that are new on the live sites or missing from them.
3. If anything differs, it opens **one** pull request (branch `bot/catalog-sync`, updated each week while open)
   with the changes to `content/courses.json` and the full report. Vercel builds a preview of it.
4. A super admin reviews and merges it to publish, or closes it. Nothing goes live on its own. New courses are
   never added automatically: each needs a school and approval (add them in the editor).
5. If the organization does not allow GitHub Actions to open pull requests, the job opens an issue instead and
   says how to allow it (Settings → Actions → General).

**First run (11 Dec 2026, on this computer):** 115 Thinkific and 34 Kajabi cards; no price or title differences;
one checkout link broken on Kajabi (*Purpose, Peace, and the Lion Leader Life*, 404; hidden on the website the same day until GAU fixes it); one description updated on
Thinkific (*Lion Pride Leadership Certification*, "10 lessons"); six courses on Thinkific that the website does
not list.

**Note:** GitHub pauses scheduled jobs in a public repository after 60 days without any commits. Run it by hand
to restart.

## B1 in detail: the contact form (built, test mode)

**Why first:** it is the only piece with no cost, it uses a service GAU already has (Brevo), and the Contact page
showed "Content pending".

**Status (5 Dec 2026):** built and tested; runs in **test mode**. Every check runs, then the message is dropped:
nothing is sent, stored or logged, and the form tells the visitor so. The "send me updates" box is not shown yet,
because its consent wording is not written. The page keeps a "Content pending" box for the privacy notice and
consent wording, which also stops a production build until they are approved.

**Files**

| File | Role |
| --- | --- |
| `src/components/contact-form.tsx` | The form on `/contact/`: labels, instant field checks, error messages, test-mode notice |
| `shared/contact-rules.mjs` | Field rules and topics, used by both the browser and the server |
| `server/contact.mjs` | The server logic: standard web Request in, Response out |
| `api/contact.mjs` | Vercel Function entry (`/api/contact/`) |
| `scripts/preview.mjs` | Runs the same function in the local preview |
| `server/contact.test.mjs` | 23 automated tests (`npm test`); Brevo is replaced by a stand-in |

**How it works**

1. The visitor fills in name, email, topic and message (and, once approved, ticks an optional updates box).
2. The browser checks the fields with the shared rules, then posts JSON to `/api/contact/` on the same site.
3. The function checks everything again and blocks spam: requests must come from the site itself (or a site
   listed in `CONTACT_ALLOWED_ORIGINS`), a hidden honeypot field, a 3-second minimum fill time, a size limit,
   and 5 valid messages per connection per 10 minutes. Add Cloudflare Turnstile (free) if spam appears.
4. Live mode emails the enquiry to GAU's inbox through Brevo's transactional email API, with the visitor as
   reply-to.
5. Only if the box was ticked and a list is configured, it starts Brevo's double opt-in: the person joins the
   list only after confirming by email.
6. The visitor sees a confirmation, or a clear error. A fallback email address will be added once GAU's contact
   details are confirmed.

**Settings** (Vercel → Project → Settings → Environment Variables; never in code, git or email):

| Name | What | Needed for |
| --- | --- | --- |
| `CONTACT_MODE` | `live` to send; anything else, or unset, is test mode | Live mode |
| `BREVO_API_KEY` | A Brevo API key created for the website | Live mode |
| `CONTACT_TO_EMAIL` | GAU inbox that receives enquiries | Live mode |
| `CONTACT_FROM_EMAIL` | Sender address verified in Brevo | Live mode |
| `BREVO_LIST_ID`, `BREVO_DOI_TEMPLATE_ID`, `BREVO_DOI_REDIRECT_URL` | Updates list, double opt-in template, page after confirming | Updates box |
| `CONTACT_ALLOWED_ORIGINS` | Other sites allowed to post, comma-separated | Only if site and function are hosted apart |

Live mode switches on only when `CONTACT_MODE=live` and the first four are all set.

**Security and privacy**

- The Brevo key lives only in Vercel's environment variables, never in the website code or git.
- Nothing is stored. The rate limit keeps a hashed fingerprint of the sender's IP address in memory for 10
  minutes. Logs record only error status codes, never names, addresses or messages.
- The consent wording and privacy policy must be approved before live mode (legal review).

**Testing done:** 23 automated tests (rules, spam protection, rate limit, test mode, live mode with a Brevo
stand-in, failures, no personal data in logs) and a browser check in `npm run qa` that submits the real form.

**To go live (in order)**

Done on 6 Dec:

- The Privacy Policy (`/legal/privacy/`) now covers the form and names Brevo. The form links to it.
- The contact page shows the email and phone.
- On the production site the form stays hidden until `NEXT_PUBLIC_CONTACT_FORM=live` is set, so visitors never
  see a test-mode answer. Staging always shows it.

Remaining:

1. GAU creates a Brevo API key for the website and verifies a sender on the domain. Enter the key only in
   Vercel, never in email or chat.
2. Make sure `info@globalallieduniversities.com` exists to receive messages.
3. In Vercel → Environment Variables (Production), set:
   - `CONTACT_MODE=live`
   - `BREVO_API_KEY`
   - `CONTACT_TO_EMAIL`
   - `CONTACT_FROM_EMAIL`
   - `NEXT_PUBLIC_CONTACT_FORM=live`
   - Optional: the double opt-in settings
4. Redeploy production, then send a test message to the real inbox.
5. An optional "send me updates" box needs consent wording first, ideally reviewed by a lawyer.

## Decisions for Dr. Davidson

- Approve B1 (built; no cost on Brevo's free tier) for live use once the consent wording is approved.
- Decide whether to pay for the Thinkific Plus plan (B4). B2 no longer needs the Kajabi API add-on.
- B3: only super admins and admins may edit (decided 11 Dec 2026). Name them (GitHub usernames), and decide whether
  the repository should be private.
- B6 AI version (built, switched off; the free version is live): approve a monthly budget and the model (Claude Opus 5.5, or Claude Haiku 5.5 to save
  money), and the privacy-policy wording in [AI-ASSISTANT.md](AI-ASSISTANT.md).
- Set priorities between B4 and B5.
