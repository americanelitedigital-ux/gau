# Staff content editor (backend phase B3)

10 Dec 2026 · Status: **built and tested on this computer; waiting for the GitHub sign-in setup below.**

GAU staff can change the website's wording, courses and notices in a web form at
**https://globalallieduniversities.com/admin/**, without a developer. The editor is Decap CMS (free, open source).
It saves each change into the website's GitHub repository, and Vercel rebuilds the site from there.

## Who can edit

Decided 11 Dec 2026: **only super admins and admins can edit.** Nobody else can sign in to the editor, even if
they have access to the GitHub repository.

| Role | Can | Set up as |
| --- | --- | --- |
| **Super admin** | Edit; publish straight to the live site; approve admins' changes; decide who is an admin | Named in `CMS_SUPER_ADMINS` in Vercel; **Admin** role on the GitHub repository |
| **Admin** | Edit; send changes for review. With the approval rule in setup step 5, a super admin approves before it goes live | Named in `CMS_ADMINS` in Vercel; **Write** role on the GitHub repository |

Each person signs in with their own free GitHub account. Sign-in checks both things: the name is on one of the two
lists, and GitHub lets the account write to the repository. Removing someone from the list in Vercel (then
redeploying) closes the editor to them; removing their GitHub access also stops them changing files on GitHub
directly.

## What can be edited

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
3. **Review.** A super admin checks the preview, then fills in the entry's **Approval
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

**3. Name the super admins and admins** in the same place (Production), as GitHub usernames separated by commas:

| Name | Value |
| --- | --- |
| `CMS_SUPER_ADMINS` | For example `username1, username2`. At least one, or sign-in stays off |
| `CMS_ADMINS` | The admins' usernames. Can be left empty |

Then redeploy production (Deployments → latest → Redeploy). Do the same after any change to these lists.

**4. Give each of them access to the repository.** Repository → Settings → Collaborators and teams → Add people:
super admins with the **Admin** role, admins with the **Write** role. Give no one else write access, so the
website's files can only be changed by these two roles (and the developer, while needed).

**5. Recommended: admins' changes need a super admin's approval.** Repository → Settings → Branches → add a rule
for `main`: tick "Require a pull request before merging" with 1 required approval, and leave "Do not allow
bypassing the above settings" unticked so super admins (repository Admins) can still publish directly. An admin's
Publish then works only after a super admin approves the draft's pull request on GitHub. Without this rule, admins
can publish on their own.

## Things to decide

- **Who is a super admin and who is an admin.** Their GitHub usernames, for setup steps 3 and 4.
- **The repository is public.** Anyone can read the website's files on GitHub, and with the editor that includes
  drafts before they are published. If drafts should stay private, make the repository private (GitHub →
  Settings → Danger zone → Change visibility) and add `CMS_GITHUB_SCOPE=repo` in Vercel. Vercel keeps building
  either way.

## Technical notes

| File | Role |
| --- | --- |
| `public/admin/index.html` | The editor page. Loads Decap CMS 3.19.0 from unpkg, pinned with an integrity hash |
| `public/admin/config.yml` | What can be edited, field labels, hints and checks |
| `server/cms-auth.mjs` | Sign-in: GitHub OAuth with a one-time state cookie; only named super admins and admins whose account can write to the repository get a token |
| `api/cms-auth.mjs` | Vercel Function entry (`/api/cms-auth/`) |
| `server/cms-auth.test.mjs` | 16 automated tests (`npm test`); GitHub is replaced by a stand-in |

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
