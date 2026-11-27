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

**Combined identity:** a heritage base (serif, navy, crest, library) delivered with a modern online
learning experience (search first, filters, school colour system, motion). GAU keeps its own palette from
the brief (navy, antique gold, burgundy, emerald, academic white), not any reference's colours.

## Design system

- **Type:** Instrument Serif for display headings, Geist for interface and body text.
- **Colour tokens** (`src/app/globals.css`): navy 950 to 700, gold, gold soft, gold ink (text on light),
  burgundy, emerald, paper, ink, ink muted, line. All text pairs meet WCAG 2.2 AA.
- **School accents** (`src/lib/school-style.ts`): each school has an accent and monogram inside the
  palette families.
- **Components:** page hero band, pill navigation, rounded cards (16 to 32px radius), chips, stat tiles,
  caption cards with gold accent bars.
- **Motion:** scroll fade-ins with CSS scroll timelines (no JavaScript), hover lifts; all switched off for
  visitors who ask for reduced motion.
- **Imagery:** see ASSETS.md. Until approved photographs exist, six original illustrations (library, campus,
  online lesson, globe, lecture room, study desk) fill every image slot. Each is labelled "photo needed"
  on staging.
