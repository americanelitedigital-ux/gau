# Visual asset inventory

Updated 28 Nov 2026.

## In place

**16 licensed stock photographs** from Pexels, one per image slot, no photo used twice. Since 4 Dec 2026 they
are shown clean, with no label or credit drawn on the photo (the developer's decision, awaiting Dr. Davidson's
approval because his brief asked that stock photos never look like GAU's own; the Pexels License does not
require credit). The **founder portrait** is GAU's own, as published on GAU's Thinkific home page. Sources, photographers, licence and locations are in
[IMAGE-SOURCES.md](IMAGE-SOURCES.md).

| Folder (`public/images/`) | Photos | Used on |
| --- | --- | --- |
| `libraries/` | 2 | Home main image; AAPSM profile |
| `campus/` | 3 | About ("GAU at a glance"); Admissions; Home closing banner |
| `students/` | 2 | Home online-learning card; IUPMBS profile |
| `faculty/` | 1 | Home programs card |
| `online-learning/` | 1 | Online learning page |
| `programs/` | 6 | Programs page; AEU, IULHD, AEIT, AACELA and GUHS profiles |
| `institutions/` | 1 | Institutions page |

Each photo is saved as WebP at two widths (1,600px and 900px); browsers pick the smaller file on phones. Total
for all 32 files: about 2.6 MB. Individual pages load 23 to 313 KB of images.

**Status:** all 16 are `supplied`, not `approved`. They show on staging; a production build refuses them until
Dr. Davidson approves.

## Logos (GAU's own seals)

Since 4 Dec 2026 the site uses GAU's own seals, downloaded read-only from GAU's live Thinkific and Kajabi sites
(register: `content/logos.json`; sources: [LOGO-SOURCES.md](LOGO-SOURCES.md)):

- **GAU seal:** header and footer, replacing the placeholder shield.
- **Seven school seals:** every school badge (Schools menu, school cards, school pages, course pages, About,
  Programs, Institutions, Sign-in), replacing the letter badges. A school without a seal falls back to letters.

`npm run logos` downloads them, trims the background, cuts each to a circle and saves a 192px transparent WebP
(15 to 22 KB each) in `public/images/logos/`. All 8 are `supplied`, not `approved`; a production build refuses
them until Dr. Davidson approves. The AEIT and GUHS seals carry the live-site names that are still to be
confirmed.

**Browser icons (5 Dec 2026):** the same script makes the site's icons from the GAU seal, whose source is the
512px tab icon GAU already uses on Thinkific: `src/app/favicon.ico` (16, 32 and 48px, replacing the default
Next.js icon), `src/app/icon.png` (192px) and `src/app/apple-icon.png` (180px on white, for phone home
screens). Next.js adds the `<link>` tags. They follow the GAU seal's approval.

## Still needed from GAU

| Item | Where | Why |
| --- | --- | --- |
| Vector (SVG) logo files | Header, footer, badges, browser tab | The seals on the live sites are raster images; vectors stay sharp at every size |
| Original IUPMBS seal file | School badge | The Kajabi page shows it from a Google Drive link |
| Permission for the founder portrait | About page | It is taken from GAU's Thinkific site; Dr. Davidson's approval confirms it may be used here |

## Accuracy rules

1. Stock photos are illustrative. They must not be described as GAU's campus, buildings, people or partners,
   in captions, alt text or nearby wording (they no longer carry an on-photo label, so the wording matters more).
2. No photo of a famous or identifiable institution. Candidates showing UCLA, Yale, Oxford, Manchester and
   similar named buildings were rejected; the banner photo was re-cropped to remove carved lettering naming a
   building.
3. Prefer GAU's own photographs when they exist: set the slot's `file` to the new image, record the source as
   GAU, and approve it.

## Changing a photo

1. Pick a free-licence photo and confirm on its page that it is free with no editorial-only restriction.
2. In `content/media.json`, set the slot's `file`, `alt` (what the image shows) and `source` (provider, id,
   page URL, photographer, location, licence, retrieval date). `cropPosition` can keep lettering or logos out
   of frame.
3. Run `npm run photos`. It downloads, crops, writes both WebP sizes and regenerates IMAGE-SOURCES.md.
4. After Dr. Davidson approves, change `status` to `approved`.

## Original illustrations

The six drawn illustrations (`src/components/art.tsx`) remain in the code as a fallback for any future slot
without a photo, but no page uses them now. The quality check (`npm run qa`) fails if one appears.
