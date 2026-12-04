# GAU visual direction

## Four-reference analysis

Reviewed 27 Nov 2026 from screenshots of each public home page. Nothing was copied: no layouts, images,
logos or text.

| Reference | What it does well | Taken into GAU |
| --- | --- | --- |
| **UCLA** (ucla.edu) | Two-row navigation (utility links above main menu). Photo mosaic hero: one large story plus two smaller ones, each with a caption card and a short gold accent bar. Strong single institutional colour. | Two-row header with utility links. Hero mosaic of one large and two small image cards with caption cards and gold accent bars. |
| **UC San Diego** (ucsd.edu) | Serif wordmark, deep navy with gold call-to-action buttons. "Attend" section: large panels for each audience (undergraduate, graduate, medical, lifelong learning). Clear, short navigation labels. | "Start here" panels, one per way in (all courses, programs by topic, weekend intensives, already enrolled), in deep palette colours with gold links. |
| **UC San Diego Extended Studies** (extendedstudies.ucsd.edu; `pce.ucsd.edu` did not resolve on 27 Nov 2026) | Search box inside the hero. Two entry cards, "All courses and certificates" and "All educational programs". Program-area cards with photos. Photos framed by offset colour blocks. | Search in the hero with real topic suggestions. Catalog and Programs as the two main entry points. School colours and badges as visual anchors. |
| **University of Oxford** (ox.ac.uk) | Heritage identity: serif typography, deep "Oxford blue", restrained palette, crest, photography of historic libraries and buildings. The site refused automated access, so this summary rests on its long-established public identity, not a fresh capture. | Display serif headings, deep navy base, crest mark, gold detailing, and a library reading-room illustration as the lead image. |

The four references above still shape the **layout** (two-row menu, photo mosaic, "Start here" pathways,
search first, school profiles). The **colour scheme and styling** changed on 2 Dec 2026, see below.

## Colour scheme and styling (since 2 Dec 2026)

Restyled at the developer's request after the look of softhashsolutions.com: light pages, heavy black
headings with key words in orange, orange buttons and highlights, one deep indigo band, soft card shadows.
Only colours, type and component styling were taken; no text, images, logos or layouts were copied.

This replaces the palette named in Dr. Davidson's original brief (navy, antique gold, burgundy, emerald,
academic white) and serif headings, so it needs his approval (see the approval tracker).

| Reference trait | GAU implementation |
| --- | --- |
| White and very light grey sections | `paper` #ffffff, `paper-deep` #f8f8fa, light page headers |
| Heavy black headings, orange key words | Segoe UI / system font at weight 800, `ink` #111827; `<em>` in headings is orange |
| Orange accent #dc8215 | `brand` #dc8215 for decoration; `brand-ink` #a05a0b for buttons and small text (the reference orange is too light for white text under WCAG AA) |
| Deep indigo band with orange and pink glows | `bg-mesh` (#120c40 to #2d2487) on the "Choose your track" section |
| Orange, pink and violet headline gradient | `text-gradient-brand`, used only on the dark band and photo banner |
| Service cards, the first highlighted | "Start here" cards with hexagon icons; the first is filled orange |
| Rounded buttons (not pills), dark secondary buttons | 8px-radius buttons; `ink` dark buttons |
| Dark footer | Near-black footer with orange column headings |

## Design system

- **Type:** the system font stack ("Segoe UI" on Windows, the platform UI font elsewhere), as on the
  reference site. No web fonts are downloaded.
- **Colour tokens** (`src/app/globals.css`): indigo 950 to 700, brand, brand soft, brand ink, brand deep,
  brand press, brand tint, paper, paper deep, ink, ink muted, line. All text pairs meet WCAG 2.2 AA.
- **School accents** (`src/lib/school-style.ts`): orange, violet, blue, indigo, teal, pink and deep indigo,
  each at least 3:1 on white for the large numbers they colour.
- **Components:** light page headers, plain navigation with an orange current page, 16px-radius cards with
  soft shadows, pill filters, stat tiles, caption cards with orange accent bars.
- **Motion** (`globals.css`, `count-up.tsx`, `marquee.tsx`), all switched off for visitors who ask for reduced
  motion, who see every element still and complete:
  - Page load: the home hero text rises in sequence, the photo mosaic zooms in, the two small photo cards
    float; page headers on inner pages rise in.
  - Scroll (CSS scroll timelines, no JavaScript): sections and cards fade up, cards in a row one after another;
    the "How it works" line draws itself; the header gains a shadow; an orange-pink-violet progress bar fills
    under the header.
  - A slowly scrolling strip of core topics under the hero (pauses on hover; hidden from screen readers, as the
    same topics are on the Programs page).
  - Numbers count up when they come into view (home statistics, school course counts); the HTML always holds
    the final number.
  - Orange buttons get a light shine sweep on hover; the indigo band's headline gradient shifts slowly and its
    glows drift; cards lift and icons grow on hover.
  - Interactive (`interactive-effects.tsx`, mouse or trackpad only): a soft glow follows the pointer across
    cards, and cards and the main hero photo tilt gently in 3D.
  - A rotating orange-pink-violet gradient border on the highlighted "Start here" card and the course price card.
  - A hand-drawn gradient underline draws itself under "not prestige."; soft colour glows drift behind the hero;
    the main photo zooms very slowly; the photo mosaic moves at a different speed while scrolling.
  - Menu links get a sliding underline; switching audience tabs or catalog filters fades new cards in one by one.
  - A back-to-top button with a ring that fills as the page scrolls (`back-to-top.tsx`); smooth scrolling for
    in-page links.
- **Imagery:** 16 licensed photographs (Pexels), chosen to combine academic heritage (historic libraries,
  columned and ivy-covered buildings) with modern learning (lecture hall, online lessons, workshops, executive
  presentations). Every photo is unique to its place, cropped to the subject, served as responsive WebP, and
  shown without any label or credit on the photo (since 4 Dec 2026; credits are in IMAGE-SOURCES.md). See
  ASSETS.md.
