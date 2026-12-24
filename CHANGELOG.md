# Changelog

## 24 Dec 2026: "Website Refinement", the client's instructions carried out

- **Institution nameplate** (`src/components/institution-brand.tsx`): the official seal on the left, "Global Allied Educational
  Institutions" beside it in gold, "Global Educational Alliance" underneath, and "15 Institutions" (counted from
  `content/home.json`). It stands right below the banner and, in the same treatment, heads "The wider family" on the home,
  schools and alliance pages. The seal is GAU's own, in a larger file (`logos/gau-large.webp`, 480px).
- **Pictures behind words**: blue tint 30%, only where words stand; the rest of each picture is clear. The letters carry a
  soft halo. Banner, flagship panel and closing picture. Contrast measured on the pictures: WCAG AA at three screen sizes.
- **Home page order**: banner; institution, introduction and figures; who we are, mission, vision; gallery; universities
  and wider family; the schools that teach today; how we teach; what you can study; topics; tracks; featured courses;
  enrollment; closing; important information. All wording is kept. What was said twice is said once: the three small tiles
  in the banner are now large picture cards under "Find your way in", and the institution count left the row of figures.
- **Gallery**: the picture fills the view under the header (up to 92% of the width, 95% on phones). Music, name and
  controls take one line under it; Dr. Davidson's paragraphs follow below, his disclaimer stays directly above. The list
  on `/gallery/` shows two large pictures to a row instead of three small ones. Picture files are 1,672px wide (were 1,400;
  smaller originals are enlarged with a good filter). The 3D moves, depth, zoom and light are unchanged.
- **Music on by default** on the pages with the gallery, with an ON/OFF switch. Browsers that refuse sound before the first
  click show "Start music" and begin at that click; nothing is downloaded before. "Off" is remembered on the device (local
  storage, no cookie). In step with the gallery: louder while the pictures are on screen, the light follows the music, and
  pictures change on a note.
- `npm run qa`: new checks for the nameplate, the size of the gallery picture, and music in both kinds of browser.

## 24 Dec 2026: the banner picture shows through the blue

- Home page banner: the picture now lies behind the whole section, under a light tint instead of solid blue, so the
  waterfalls, the bridge and the gardens stay in view behind the headline, the buttons and the numbers. Asked for by
  Dr. Davidson. Lighter gold letters and a soft text shadow keep the words readable: contrast measured on the picture at
  five screen sizes, all within WCAG AA (4.5:1, large letters 3:1).

## 24 Dec 2026: the GAU name on every gallery picture

- Every gallery picture now has a plaque along its foot with GAU's seal and "Global Allied Universities"
  (`src/components/gallery-plaque.tsx`), in the carousel and in the list on `/gallery/`. The 110 pictures of 22 Dec show
  "American Elite University" on the buildings; the pictures themselves are unchanged. Asked for by Zaka.
- On phones the floating Music button steps aside while the gallery, which has its own, is on screen.

## 24 Dec 2026: new top banner

- The picture supplied on 24 Dec (the campus with "Global Allied Universities" on its main hall) is the banner of the home
  page. It keeps its own colours; the headline now stands at its foot instead of over the building, on one line on wide
  screens. The earlier dusk picture stays in the gallery.
- The Music button moved from the bottom left to the bottom right, so it no longer covers "Start Learning Today" on
  laptops; on phones Ask GAU now sits lowest, clear of the text; `npm run qa` checks this at eight screen sizes.
- Illustration gallery: a new opening chapter, "Global Allied Universities", with six pictures that carry the GAU name: the
  banner picture, two new ones, and three that were only on other pages (About, Admissions, home page foot). They play
  first; the other chapters follow, mixed as before. 126 in total, in nine chapters.
- Gallery text: "Dedicated to the Betterment of Humanity." now ends with a full stop.

## 23 Dec 2026: new phone number

- Phone is now 213-269-4000 everywhere (it was +1 (310) 766-6600): footer, contact page, school pages, FAQ and policies. The footer shows
  it under "Global Allied Educational Institutions". Given by Zaka.
- The last footer lines are centred, so the Music and Ask GAU buttons no longer cover them; `npm run qa` checks this.

## 23 Dec 2026: six-diamond redesign

From the client's master prompt of 23 Dec 2026.

- **Illustration gallery**: all 110 different pictures from Dr. Davidson's four WhatsApp folders (247 files, most of them
  repeats or phone screenshots) plus the ten of 16 Dec: 120 in total, in eight chapters. 68 carry his own names, read from
  his screenshots; the 42 Grand Halls came without names and have descriptive ones. The list is `content/gallery.json`; web
  files are made by `npm run gallery`. Engineering Plaza and Women Pioneers Garden were only supplied as thumbnails.
- The gallery is now a room with real depth (`src/components/gallery-stage.tsx`): pictures come forward from the right,
  left, above or from in front of the visitor, and sink back or pass by. Only five are on the page at a time. New page
  `/gallery/` lists every picture with its name (menu: About us).
- **Disclaimer**: Dr. Davidson's text of 22 Dec now stands directly above the pictures, as a plaque.
- **Music** (`src/lib/music.ts`): three CC0 piano recordings, off until the visitor turns them on; fades, continues from page
  to page, pauses in a hidden tab, remembered for the session. Sources: `docs/MUSIC-SOURCES.md`.
- **Institutions**: Global Allied Universities is shown as six private universities, American Elite University first as the
  flagship, the others under Leadership, Healthcare, Naturopathic Medicine, PsychoSpiritual Medicine, and Science and
  Technology. School labels now say University, Academy or Institute.
- The exact line "Six of our institutions offer courses online today." replaces the paragraph that repeated the names. On the
  home page the namesake note under the institutions is gone too: the same words are in Important information below.
- **Design**: a full-width illustrated hero, Libre Caslon Display for headings (self-hosted, 24 KB), dark headers on inner
  pages, and quieter section headings. No new packages.
- Checks: the content check covers the gallery; QA has new checks for the gallery, music, disclaimer and statement, checks
  three pages at a time, and can run in two halves (`QA_PART=pages`, `QA_PART=features`).

## 22 Dec 2026: Dr. Davidson's text for the Illustration Gallery

- The home page gallery now uses Dr. Davidson's text of 22 Dec 2026, word for word: "Global Allied Universities",
  the heading "A Vision of Excellence. An Imagination Without Boundaries.", three paragraphs, and his disclaimer
  ("These conceptual artistic renderings … currently operate online."), shown in a note directly under the pictures.
  It replaces the earlier line "AI-generated illustrations of an imagined campus…". Each picture keeps its visible
  "Illustration" tag. The text is in `content/home.json` (`gallery`), editable in the staff editor.

## 20 Dec 2026: link previews, search-engine basics and the enroll-button check

- Link previews: every page now tells WhatsApp, LinkedIn, Facebook and X its title, description and address, with a
  GAU share picture (`public/og/gau-share.png`, made by `npm run og-image` from the approved seal and the client's
  tagline). Built with `pageMeta()` in `src/lib/seo.ts`.
- Search engines: each page names its own canonical address. The home page describes GAU (name, address, logo,
  email, phone: facts already on the site) and the catalog search; each course page describes its course (name,
  description, school, price, online, where to enroll).
- `npm run enroll:check`: read-only check that every Enroll button lands on the right page (the Thinkific course page,
  or a Kajabi checkout at the course's price). Report in `qa-report/enroll/`. First run: 142 of 143 correct; the Kajabi
  offer for "Purpose, Peace, and the Lion Leader Life" answers 404 (not changed here: it needs a decision).
- QA: new check for the preview tags, canonical addresses and structured data.

## 20 Dec 2026: GAU's family of 15 institutions

- New section "Global Allied Educational Institutions" from the client's list of 20 Dec 2026: 15 educational
  institutions so far, as 6 private universities (Global Allied Universities), 6 academies and 3 educational institutes.
  Names are used word for word; only the list numbering was corrected. The text is in `content/home.json`
  (`structure`), editable in the staff editor.
- The section appears on the home page (above "Our global educational alliance"), at the bottom of Our schools, and on
  the Alliance page, so all three always list the same institutions. A note under it repeats that names are namesakes
  only and that GAU is not an accredited university.
- Wording that no longer fitted was updated: the home page now counts 15 educational institutions and says six of them
  offer courses online today (was "six universities and schools"); Our schools is now "Six schools, one alliance";
  the Alliance page no longer says the six schools are the whole alliance; the menu links read "All schools with
  courses" and "All our institutions".
- QA: new check that all institutions are listed on the home, schools and alliance pages.

## 16 Dec 2026: AI disclaimer on the homepage

- At Dr. Davidson's request, the last line of the homepage now reads, word for word: "Some courses on this site were
  compiled with the assistance of artificial intelligence." It is in font size 9 (9pt), below the Important information
  section. The text is in `content/home.json` (`aiNotice`), editable in the staff editor.

## 16 Dec 2026: image sliders and 23 new images

- Home page: new "Imagine the alliance" gallery, a slider of the ten AI-generated campus illustrations supplied on
  16 Dec 2026. Each keeps its visible "Illustration" tag, its alt text says it is an imagined campus, and the text above
  the slider says they are not real buildings and that GAU courses are taught online.
- Online learning page: new "Study where it suits you" slider of six licensed stock photos (Pexels).
- Pictures beside the title on 15 content pages: eight of the new illustrations (alliance, educational philosophy,
  faculty, peace and human development, scholarships, alumni, partnerships, invite our founder) and seven stock photos
  (executive, leadership, AI and healthcare education, career development, corporate training, teach with us).
- The slider (`src/components/image-carousel.tsx`) cross-fades with a slow settle-in zoom, plays every 6 seconds, and has
  arrows, dots with a progress fill, swipe, arrow keys and a Pause button. It pauses while pointed at, while it has
  keyboard focus, when off screen or in a hidden tab, and starts paused for visitors who ask for reduced motion. Only
  the picture shown and its neighbours load.
- Nothing was replaced or removed. Every new image is in `content/media.json` with its source and approval, and listed in
  docs/IMAGE-SOURCES.md. Each stock photo was checked on its Pexels page on 16 Dec 2026 (free under the Pexels License,
  no editorial-only or other restriction).

## 15 Dec 2026: links to the GAU student portal

- The student portal is live at https://portal.globalallieduniversities.com (its own private project, `gau-portal`). The website now links to it from the
  Student center menu, the footer, the Student sign-in page (first, above Kajabi and Thinkific), the help page, and the
  Certificates and Credential verification pages ("Verify a certificate online", https://portal.globalallieduniversities.com/verify).

## 13 Dec 2026: 21 new pages from the client's 60-page content package

- New pages (`content/pages.json`, one template in `src/app/[page]/page.tsx`): founder message, educational philosophy,
  alliance, faculty, peace and human development; executive, leadership, AI and healthcare education; certificates; help,
  career development, scholarships, credential verification, alumni; partnerships, corporate training, teach with us,
  ambassadors, sponsorship, invite our founder.
- Each opens with the client's own sentence. The rest comes from approved facts or is practical guidance. Pages about things
  that do not exist yet (scholarships, alumni association, ambassador and referral programs) say so.
- Inquiry pages open an email with the subject and questions filled in; nothing is stored on the website.
- Four policies are drafted but hidden until approved: academic integrity, quality assurance, nondiscrimination, and
  intellectual property. The content check stops any page with text still in [brackets] from being approved.
- The client's draft frameworks for Terms, Privacy, Refunds and Cookies did not replace the fuller policies already live.
- Menu: new Student center and Partnerships menus. The Schools page is grouped into universities, academies and institutes.
  The Contact page has links by subject. Ask GAU answers questions about the new pages.

## 13 Dec 2026: new homepage text, menu and two new pages from the client's site plan

- Homepage: the client's official homepage content, word for word (`content/home.json`). New headline, "Who we are",
  educational philosophy, global educational alliance, mission, vision, and the closing banner. The new transparency
  statement is the first notice on the Home, About and Disclosures pages; no existing notice was changed or removed.
- Held back until GAU confirms: the list of nine kinds of affiliated organizations, three new institution names, and
  the globalallieduniversities.education address. See docs/SITE-PLAN.md.
- Menu: About us, Our institutions, Our education, Free education, Admissions, Contact us, with the buttons Explore
  courses, Enroll now and Student login.
- New pages: Weekend University (`/weekend-university/`) and Free education (`/free-education/`), built from the catalog.
- About page: the new mission replaces "Our mission is to educate and train the best consultants in the world", and the
  page headline "Practical education for profits, not prestige" is replaced. The first FAQ answer matches.
- docs/SITE-PLAN.md: the status of all 60 planned pages and the questions for Dr. Davidson.

## 12 Dec 2026: "Ask GAU" live in a free version (backend B6)

- The "Ask GAU" button now shows by default. It answers by keyword search of the approved FAQ, policies, notices,
  courses and schools (`server/assistant-search.mjs`), quoting GAU's own wording. No AI, no key, no cost; questions
  are not stored, logged or sent to another company, and the panel does not call it AI.
- Questions about refunds, accreditation, degrees and credit, medical advice, and jobs or income always get GAU's own
  FAQ answer or notice. If nothing matches, it says so and gives GAU's contact details.
- `ASSISTANT_ENABLED`: not set = free version, `off` = hidden, `test` = sample replies, `on` with an API key = AI.
  An API key alone never starts the AI version.
- 9 new tests, including every FAQ question and every course title.

## 11 Dec 2026: AI assistant built, switched off (backend B6)

- New "Ask GAU" chat panel (`src/components/assistant-widget.tsx`) and Vercel Function (`api/assistant.mjs`,
  logic in `server/assistant.mjs`). Claude answers visitors' questions only from the site's approved content
  (`server/assistant-knowledge.mjs`), with fixed rules: no claims beyond the important notices, no promises of
  results, no personal details, links only to real pages of this site.
- Off by default: the button is hidden and nothing is sent anywhere until `ASSISTANT_ENABLED` is set. `test`
  shows the panel with sample replies (no AI call); `on` also needs `ANTHROPIC_API_KEY`. The build passes only
  the mode to the browser.
- Limits: 15 questions per visitor per 10 minutes, 120 per server instance per hour, short answers, last 8
  messages only. The budget cap is the Claude Console workspace's monthly spend limit.
- 19 new tests (Claude is never called); QA checks the button is hidden when off. Setup, cost estimates, test
  questions and draft privacy wording: docs/AI-ASSISTANT.md.
- New dependency: `@anthropic-ai/sdk` 1.20.0 (pinned).

## 11 Dec 2026: course hidden until its Kajabi checkout is fixed

- *Purpose, Peace, and the Lion Leader Life* ($49) is hidden from the live site (status set to pending, with an
  `onHold` note in `content/courses.json`): its Enroll button led to Kajabi's "not found" page. Set the status
  back to approved once GAU fixes the offer in Kajabi. The catalog now shows 142 courses.

## 11 Dec 2026: weekly course sync (backend B2)

- New GitHub Actions job `.github/workflows/catalog-sync.yml`: every Monday it compares the website's courses with
  GAU's public Thinkific and Kajabi pages (read-only) and, when anything differs, opens one pull request with the
  changes and a report for a super admin to review. No API key or paid add-on needed.
- `catalog-check --update` now lists exactly what it changed, checks links 3 at a time and retries a refusal
  after a pause (Kajabi briefly refuses fast requests, which had looked like broken links).

## 11 Dec 2026: only super admins and admins can edit

- The editor at `/admin/` now lets in only GitHub accounts named as super admins (`CMS_SUPER_ADMINS`) or admins
  (`CMS_ADMINS`) in Vercel, and only if GitHub also lets that account write to the repository. Other people with
  repository access are turned away. With no super admin named, sign-in stays off.
- Super admins can publish directly; with the recommended GitHub rule, an admin's change needs a super admin's
  approval. Setup: `docs/STAFF-EDITING.md`. 3 new tests (16 for sign-in).

## 10 Dec 2026: staff content editor (backend B3)

- New editor at `/admin/` (Decap CMS): staff can edit page text, policies, contact details, courses, school pages
  and notices in a web form. Each save is a draft with a preview link; it goes live only when published, and the
  content check still runs before every live build. Guide and setup: `docs/STAFF-EDITING.md`.
- Staff sign-in through GitHub (`api/cms-auth.mjs`, `server/cms-auth.mjs`): one-time state cookie, only accounts
  with write access to the repository are let in, and the token goes only to this site's editor window. 13 new tests.
- `courses.json`, `schools.json` and `disclosures.json` now hold their list under a name, because the editor cannot
  edit a file that is only a list. All scripts read the new form.
- School pages: a blank optional heading or tagline now falls back to the default wording.
- The editor is hidden from search engines. Not live for staff until the GitHub sign-in app is set up.

## 10 Dec 2026: all ten campus illustrations in use, smaller tag

- The other five supplied campus illustrations are now used: the headers of the Schools page, the Course
  catalog, Contact and Student sign-in, and the American Elite University (flagship) page, where it replaces a
  stock photo.
- The tag on every illustration is now a small "Illustration" mark in the corner instead of a sentence. The alt
  text still says each is an illustration and that GAU courses are taught online.
- Schools page: "five schools" in words, as on the home page.

## 10 Dec 2026: new homepage and campus illustrations

- **Homepage rewritten with GAU's copy** (`content/home.json`, approved, word for word).
  - The top third leads with the offerings and benefits: the headline "Learn Today. Lead Tomorrow. Prosper for a
    Lifetime.", GAU's tagline and introduction, three calls to action (Start Learning Today, Explore Our
    Universities, Discover Our Programs), course search, and the figures (143 courses, 6 universities and
    schools, 30 core topics, prices).
  - New sections: Why Global Allied Universities? (8 benefits), Learn on the weekend (with the enrollment
    steps), Our global mission, and Your future begins here.
  - The disclaimers move from the top to an "Important information" section at the bottom (namesake, no credit,
    results vary), linked from the top of the page.
- **Six universities and schools.** The home page said "143 courses across 5 schools" and "the flagship and six
  named schools". Both now say six: American Elite University (the flagship) and five schools. The Schools page
  says the same.
- A school with no course listed yet shows its tagline instead of "0 courses". Courses without a school show
  "Global Allied Universities" instead of "School not yet assigned".
- **Campus illustrations.** Five AI-generated campus pictures, supplied on 10 Dec, replace stock photos on the
  Home page (opening card and closing banner), About, Admissions and Programs.
  - Each shows a visible tag, "Illustration · GAU courses are taught online", and its alt text starts with
    "Illustration". This is because GAU teaches online and has no campus like this.
  - The content check refuses an AI-generated image without its tag (`source.aiGenerated` and `label` in
    `content/media.json`).
  - The originals are in `assets/originals/`. The five stock photos they replace were removed.
  - `npm run photos` accepts a per-image `quality`.

## 6 Dec 2026: new founder portrait

- About page: the founder portrait is replaced with the photo Zaka supplied for Dr. Davidson.
  - The original is kept in `assets/originals/founder-portrait-2026-12-06.jpg`.
  - It is cropped to 4:5 and saved as WebP: 1116px (30 KB) and 900px (23 KB).
- `npm run photos` can now use a supplied local original (`source.localFile` in `content/media.json`), and
  can process one slot (`npm run photos -- founder-portrait`).
- The content check accepts a supplied original as an image's source and verifies the file exists.

## 6 Dec 2026: all content approved, production build ready for the domain

- **Approvals.** Recorded as "Zaka, for Dr. Davidson", 6 Dec 2026, with the basis for each item.
  - Approved: all courses, schools, disclosures, site wording, photos and seals.
  - Dr. Davidson approved Next.js and the name "Global Allied Universities".
  - `npm run check:production` now passes. The approval record is in docs/GAU-DECISIONS-FOR-DR-DAVIDSON.md.
- **Catalog matches the live sites.**
  - New `npm run catalog:check` (read-only) compares `content/courses.json` with the live sites. It reads
    every Thinkific `/collections` page and the Kajabi store.
  - `-- --update` writes the live price, the course's own description, the Kajabi offer link and a fresh
    link check into `courses.json`.
  - Courses: 143. Added 4 new courses: Lion Pride Leadership Certification (free), Commander in Chief,
    Global Leader and Top General.
  - Updated 6 prices.
  - Every link answered on 6 Dec.
- **Kajabi.** All 34 enroll buttons now go to the offer that the store's own card for that course links to. The
  "View on the store" fallback is gone.
- **Free courses.** `formatPrice(0)` shows "Free", and the button reads "Enroll free on Thinkific". The home
  page price range counts paid courses, plus the free ones.
- **Schools.**
  - Flagship plus five schools. IUPMBS is dropped to match GAU's Thinkific site; its data is in
    `content/retired.json` and its seal file is removed (`npm run logos` re-creates it).
  - Profiles use GAU's own school-page wording: tagline, overview, who it is for, outcomes, faculty and
    contact.
  - Live-site names kept for AEIT and GUHS.
- **Pages: every "Content pending" box replaced with GAU's published text.**
  - About: mission, formula, Lion Pride Leadership Philosophy, founder biography and credentials, faculty,
    motto.
  - Admissions: FAQ (14 questions).
  - Contact: email and phone. The form shows on production only when `NEXT_PUBLIC_CONTACT_FORM=live`.
  - Online learning: how courses are taught; student accounts.
  - Course pages: GAU's own description, and the exchange policy for Kajabi courses too.
- **New policy pages.** Terms of Use, Privacy Policy, Refund Policy and Accessibility, at `/legal/[page]/` from
  `content/legal.json`.
  - Adapted from GAU's published policies: hosting by Vercel, form email by Brevo, no cookies, new contact
    details.
  - Linked in the footer and from a side menu.
  - Disclosures: now 11, adding BPPE, educational use and author's background from GAU's Disclosures page.
- **Content files.** New `content/about.json`, `faq.json` and `legal.json`, each with an approval. A
  production build stops if one is unapproved. `site.json` gains `contact` and the operator's legal name.
- **Production gate.**
  - A purchase test is no longer required. Each approved course needs instead:
    - its links to have answered at the last link check;
    - a matched offer, for Kajabi courses.
  - Not blocking, but reported: a link check older than 14 days, and missing purchase tests.
- **Vercel.**
  - `npm run build` builds production on the production deployment (`VERCEL_ENV=production`) and staging on
    previews. `SITE_MODE` overrides this.
  - `vercel.json` sends `X-Robots-Tag: noindex` on every address except globalallieduniversities.com and
    www.
- **QA.**
  - Works on both builds.
  - New checks: the Kajabi offer link, the free course, production indexing and no review markers, footer
    contact and policy links, and the contact page with or without the form.
  - Results: production and staging both pass. 25 pages at 3 widths, 0 accessibility issues; 10,287
    internal links, 0 broken.
- **Docs.** DEPLOYMENT rewritten for launch on Vercel with the Hostinger DNS steps. Decisions document turned
  into the approval record.

## 5 Dec 2026: contact form (backend phase B1), test mode

- New contact form on `/contact/` (`src/components/contact-form.tsx`): name, email, topic, message; instant
  field checks with clear messages; test-mode notice on staging. The "send me updates" box waits for approved
  consent wording; a "Content pending" box for the privacy notice keeps production blocked.
- Server side as a Vercel Function (`api/contact.mjs` → `server/contact.mjs`), chosen over PHP on Hostinger
  because the preview runs on Vercel. Test mode by default: every check runs, nothing is sent, stored or
  logged. Live mode (Brevo email, optional double opt-in) only with `CONTACT_MODE=live` and the Brevo settings.
- Spam and abuse protection: same-site origin check, honeypot, 3-second minimum, size limit, 5 valid messages
  per connection per 10 minutes.
- Shared field rules (`shared/contact-rules.mjs`) for browser and server. 23 tests (`npm test`); new QA check
  submits the real form. The local preview (`npm run preview`) runs the function too, in test mode.
- `vercel.json` now sets the Vercel build ("Other" preset, `npm run build`, output `out`) so functions in
  `api/` run, and keeps the trailing-slash redirect and long-term caching of `/_next/static/`.
- BACKEND-PLAN, DEPLOYMENT, TESTING, README, progress report and Decisions document updated.

## 5 Dec 2026: preview headers, browser icon, page speed

- `vercel.json`: the online preview now gets the same headers as Hostinger's `.htaccess` (`X-Robots-Tag:
  noindex, nofollow`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`). Always no-index; remove
  that line only if the approved site ever launches on Vercel.
- Browser icon: the GAU seal replaces the default Next.js icon. `npm run logos` now also writes
  `src/app/favicon.ico` (16, 32, 48px), `icon.png` (192px) and `apple-icon.png` (180px on white).
- `npm run qa`: new feature check that the three icons are linked and load (11 checks).
- New `npm run speed`: Lighthouse performance test in Edge for five key pages, phone and desktop. First run on
  the preview: phone 77 to 93, desktop 83 to 100; good loading and no layout shift; blocking time on phones
  (271 to 1,064 ms) is the weak point (details in docs/TESTING.md).
- Progress report: test results, page speed and the preview protections updated; Word and PDF rebuilt.

## 5 Dec 2026: online preview and updated reports

- The staging build is online at https://gau-chi.vercel.app/ (Vercel). Checked: staging bar, `noindex` page
  tags, `robots.txt` disallowing all, working 404 page. The `.htaccess` headers do not apply on Vercel.
- Progress report and Decisions document updated for Dr. Davidson: preview link, GitHub repository, 13
  decisions (adds new look, contact form and preview access), Vercel plan and access in the tracker.
- DEPLOYMENT, TESTING, AUDIT and README updated to match.

## 4 Dec 2026: clean photos and founder portrait

- No text on photos: the "Illustrative photo · photographer / Pexels" credit and the staging "Photo pending
  approval" tag are removed from every photo, at the developer's request. None of the photo files themselves
  had a watermark or text. Credits stay in docs/IMAGE-SOURCES.md; approval status stays on the Review page and
  in the production check. Flagged for Dr. Davidson, because his brief asked that stock photos never look like
  GAU's own.
- Founder portrait: GAU's own portrait, downloaded read-only from GAU's Thinkific home page, now fills the
  About page slot (`supplied`; approval also confirms permission). Alt text names him without unverified titles.
- `npm run photos` now handles GAU's own images, never enlarges a smaller original, and lists GAU's images
  apart from the stock photos in IMAGE-SOURCES.md.

## 4 Dec 2026: GAU and school seals

- The GAU seal and all seven school seals, downloaded read-only from GAU's own Thinkific and Kajabi sites
  (nothing on those sites changed). The GAU seal replaces the placeholder shield in the header and footer; the
  school seals replace the letter badges everywhere a school is shown.
- New register `content/logos.json`, new `npm run logos` (download, trim, circle cut, 192px WebP) and
  docs/LOGO-SOURCES.md. The `logo` slot moved out of `content/media.json`.
- All 8 logos are `supplied`, not `approved`: the production check now lists them (17th blocking item) and a
  production build refuses them. The AEIT and GUHS seals carry the live-site names still to be confirmed.
- Review page: new Logos section. `npm run qa` now checks every seal loads and that the Schools menu shows all
  seven.

## 4 Dec 2026: interactive effects

- Pointer spotlight and 3D tilt on course, school and "Start here" cards and the main hero photo
  (`src/components/interactive-effects.tsx`; mouse or trackpad only, off for reduced motion).
- Rotating gradient border on the highlighted card and the course price card; hand-drawn underline under the
  headline; drifting hero glows; slow zoom and scroll parallax on the hero photos.
- Sliding underline on menu links; fade-in of new cards when tabs or catalog filters change.
- Back-to-top button with a scroll-progress ring (`src/components/back-to-top.tsx`); smooth in-page scrolling.
- Verified in Microsoft Edge with motion on and with reduced motion; `npm run qa` passes.

## 2 Dec 2026: animation

- Entrance animations on the home hero and inner page headers; floating photo cards; staggered card reveals;
  self-drawing "How it works" line; header shadow and reading-progress bar on scroll.
- New moving strip of core topics (`src/components/marquee.tsx`) and count-up numbers
  (`src/components/count-up.tsx`).
- Button shine on orange buttons, drifting glows and a slowly shifting gradient on the indigo band.
- Verified in Microsoft Edge: animations run and settle in their final state; with reduced motion everything is
  still and complete. `npm run qa` passes (0 accessibility issues, no sideways scrolling).

## 2 Dec 2026: new colour scheme and styling

- Restyled after softhashsolutions.com at the developer's request: light pages, heavy black headings with
  orange key words, orange buttons, one deep indigo band, soft card shadows, dark footer.
- Fonts: system stack (Segoe UI on Windows) at weight 800 for headings; Instrument Serif and Geist removed, so
  no web fonts are downloaded.
- Colour tokens renamed (`navy-*` to `indigo-*`, `gold*` to `brand*`) and redefined. A deeper orange
  (#a05a0b) carries white text and small text; the reference orange (#dc8215) stays decorative, because it is
  too light for text under WCAG AA.
- Header, page headers, home hero, course and school headers and the 404 page are now light. "Start here"
  cards follow the reference's service-card style. School accent colours retuned to the new palette.
- Fixed two contrast issues found by `npm run qa` (staging bar text, disclosure source notes).
- Flagged for Dr. Davidson: this replaces the palette and serif headings named in his original brief.

## 28 Nov 2026: real photography

- All 16 illustrated image places replaced with licensed photographs from Pexels (verified free under the
  Pexels License on each photo page). New slot `home-cta` so the home banner no longer reuses another
  page's image. No photo is used twice.
- Logo and founder portrait deliberately left without stock substitutes; the portrait slot now says "Photo to come".
- Every photo is credited on the page as "Illustrative photo · photographer / Pexels". Photos of famous, named
  universities were rejected; the banner photo was re-cropped to remove lettering naming a building.
- Images saved as WebP in `public/images/{campus,libraries,students,faculty,online-learning,programs,institutions}/`
  at 1,600px and 900px; `srcset`/`sizes` let browsers choose (23 to 313 KB per page).
- New `npm run photos` (downloads, crops, optimises, writes docs/IMAGE-SOURCES.md). New dev tool: `sharp`.
- `ImageSlot` rebuilt: responsive photo, credit, staging "Photo pending approval" label; a production build
  refuses supplied-but-unapproved photos (16th blocking item).
- `npm run qa` now checks every photo loads, has alt text, and that no illustration remains; covers all 7
  school profiles (22 pages).
- Before-and-after screenshots in docs/screenshots/.
- Fixed text-encoding damage to five files caused by a PowerShell edit (curly quotes, dashes, middle dots).

## 27 Nov 2026: documentation and approval-readiness milestone

- Full audit rerun against a fresh build: all checks pass, documentation matches code (docs/AUDIT.md).
- New review documents for Dr. Davidson: docs/GAU-PROJECT-REVIEW.md and docs/GAU-DECISIONS-FOR-DR-DAVIDSON.md
  (with the approval tracker), plus Word and PDF versions in docs/reports/ (`npm run reports`).
- DEPLOYMENT.md: launch-readiness review added.
- REVIEW-PACKAGE.md marked superseded; its launch-duration estimate removed.
- Added dev tools `docx` and `marked` for report generation.
- First Git checkpoint of the project.

## 27 Nov 2026: completion phase (staging)

**Content and data**
- Found 3 courses on Thinkific catalog page 18 that were missing; the catalog is now 139 courses (34 Kajabi, 105 Thinkific).
- Checked every Thinkific listing link (all HTTP 200) and recorded the date on each course.
- Kajabi offer matching attempted read-only; offer pages do not identify their product to automated checks, so all 34 stay unmatched pending a Kajabi admin export.
- Schools: flagship plus six named schools kept. Two names differ between the live sites and the GAU brief (AEIT "Elite"/"Lead"; GUHS "Health"/"Psychiatric") and are flagged; production is blocked until settled.
- New `institutions.json` directory with relationship types; University of Oxford, University of Karachi and Ilma University recorded as "named in planning only", staging-only.
- New `media.json` image register: 17 slots with shot briefs.

**Website**
- Two-row header with utility links and a Schools menu.
- Home: image mosaic hero, "Start here" pathways, all seven schools, tracks, featured courses, closing banner.
- New pages: Programs (core topics and their audience versions), Online learning, Institutions.
- School profiles rebuilt with Overview, Programs, Faculty, Admissions, Contact and Resources sections.
- About and Admissions: image slots, at-a-glance facts, price summary.
- Six original illustrations fill image slots until photos are approved.

**Quality**
- New `npm run qa`: link check, three-width layout check, axe accessibility scan, feature checks.
- Fixed: Next.js 16 prefetch files 404 on static hosting (build now writes flat copies); two contrast issues; image slots collapsing when positioned absolutely; "$99–$99" price range.

**Safeguards**
- Production check now also blocks school-name conflicts, undocumented institution listings and approved images without file, licence or alt text. Blockers: 15.

## 27 Nov 2026: modern redesign
- New type, colour system, dark hero with search, school colours and badges, tracks, catalog chips, motion.

## 26 Nov 2026: first build
- Next.js static site with 136 course pages, schools, admissions, about, sign-in, contact, disclosures, review status, and the approval system.
