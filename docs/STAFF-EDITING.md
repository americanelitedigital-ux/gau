# Staff content editor (backend phase B3)

10 Dec 2026 · Status: **built and tested on this computer; waiting for the GitHub sign-in setup below.**

GAU staff can change the website's wording, courses and notices in a web form at
**https://globalallieduniversities.com/admin/**, without a developer. The editor is Decap CMS (free, open source).
It saves each change into the website's GitHub repository, and Vercel rebuilds the site from there.

## What staff can edit

| In the editor | What it changes |
| --- | --- |
| Page text → Home page | Every line of the homepage copy and its three button labels |
| Page text → About page | Mission, formula, leadership philosophy, founder profile, faculty, motto |
| Page text → Frequently asked questions | Questions, answers and the link under each answer |
| Page text → Contact details and enrollment steps | Email, phone, and the "How enrollment works" steps |
| Page text → Policies | Terms, Privacy, Refunds and Accessibility pages |
| Courses, schools and notices → Courses | Title, price, school, description, enroll links, featured switch, review status; add a course |
| Courses, schools and notices → Universities and schools | Each school page's wording |
| Courses, schools and notices → Important notices | The accreditation, credit and results notices |

Not in the editor (ask the developer): photos and logos, adding or removing a school, page layout and design. Prices
and checkout links must first be changed on Thinkific or Kajabi; the website only shows them.

## How a change goes live

1. **Edit and save.** Saving creates a **draft**. Nothing changes on the live site.
2. **Preview.** About a minute later the draft gets a private preview link (top of the editor). It shows the whole
   site with the change, and search engines are told to ignore it.
3. **Review.** The approver (Zaka, or Dr. Davidson) checks the preview, then fills in the entry's **Approval
   record** (approved by, date, basis) and sets it to **Ready** in the **Workflow** tab.
4. **Publish.** Clicking **Publish** makes the change live. The site rebuilds in about a minute.
5. **Safety net.** Every rebuild runs the content check. If something is wrong or not approved, the rebuild stops
   and the live site **keeps the previous version**. Vercel's deployment page shows the reason.

A course whose review status is **Pending** is hidden on the live site; switch it to **Approved** only once its
title, price and link match Thinkific or Kajabi. Page text set to **Pending** stops publishing until it is approved.

The editor may reorder the fields inside a file when it saves. This does not change the site. Review a change in
the preview, not in the raw file on GitHub.

## Setup (once, by the repository owner)

**1. Create the sign-in app on GitHub** (free):

- GitHub → the **americanelitedigital-ux** organization → **Settings** → **Developer settings** → **OAuth Apps**
  → **New OAuth App**.
- Application name: `GAU website editor`
- Homepage URL: `https://globalallieduniversities.com`
- Authorization callback URL: `https://globalallieduniversities.com/api/cms-auth/`
- Click **Register application**, then **Generate a new client secret**.

**2. Add two settings in Vercel** (Project **gau** → Settings → Environment Variables → Production). Enter the
secret only here, never in email, chat or the code:

| Name | Value |
| --- | --- |
| `CMS_GITHUB_CLIENT_ID` | The app's Client ID |
| `CMS_GITHUB_CLIENT_SECRET` | The client secret |

Then redeploy production (Deployments → latest → Redeploy).

**3. Add each editor.** Each person needs a free GitHub account. In the repository: Settings → Collaborators and
teams → Add people → role **Write**. Only accounts with write access can sign in to the editor; everyone else is
turned away at sign-in.

**4. Recommended: require approval before publishing.** Repository → Settings → Branches → add a rule for `main`:
"Require a pull request before merging" with 1 approval. Then a staff member cannot publish their own change: the
approver approves the draft's pull request on GitHub first. Without this rule, anyone with Write access can
publish.

## Things to decide

- **Who may edit, and who approves.** Names and GitHub accounts.
- **The repository is public.** Anyone can read the website's files on GitHub, and with the editor that includes
  drafts before they are published. If drafts should stay private, make the repository private (GitHub →
  Settings → Danger zone → Change visibility) and add `CMS_GITHUB_SCOPE=repo` in Vercel. Vercel keeps building
  either way.

## Technical notes

| File | Role |
| --- | --- |
| `public/admin/index.html` | The editor page. Loads Decap CMS 3.19.0 from unpkg, pinned with an integrity hash |
| `public/admin/config.yml` | What can be edited, field labels, hints and checks |
| `server/cms-auth.mjs` | Sign-in: GitHub OAuth with a one-time state cookie; only accounts with write access get a token |
| `api/cms-auth.mjs` | Vercel Function entry (`/api/cms-auth/`) |
| `server/cms-auth.test.mjs` | 13 automated tests (`npm test`); GitHub is replaced by a stand-in |

- `courses.json`, `schools.json` and `disclosures.json` now hold their list under a name (`{"courses": [...]}`),
  because the editor cannot edit a file that is only a list.
- Fields not shown in the editor (sources, link checks, review flags) are kept when an entry is saved. Tested: an
  edit through the editor changed only the edited value in each file.
- Sign-in works only on globalallieduniversities.com (the callback address GitHub allows). Preview links are for
  viewing drafts.
- The editor page and the sign-in page tell search engines not to index them.
- **Testing on this computer** without GitHub: run `npx decap-server` in the project folder, serve the site
  (`npm run build`, then `npm run preview`) and open `http://localhost:4173/admin/`. It edits the files on this
  computer directly; drafts and review need the GitHub setup.
