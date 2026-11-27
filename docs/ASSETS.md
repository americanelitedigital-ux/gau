# Visual asset inventory

**Available today:** none supplied by GAU. No official logo files, photographs or brand guidelines were
found in the project or provided.

**In use instead:**

- A placeholder shield mark (`Crest` in `src/components/icons.tsx`) where the logo goes.
- Six original illustrations drawn in code (`src/components/art.tsx`): library reading room, academic
  building (generic, not a real campus), online lesson, globe with connections, lecture room, study desk.
  They show no real institution, person or place.

**Slots waiting for photographs:** 17, listed with shot briefs in `content/media.json` and on the
staging `/review/` page. Four are marked required:

| Slot | Where | Brief |
| --- | --- | --- |
| `logo` | Header, footer, browser tab | Vector logo (SVG) and square icon |
| `home-hero` | Home page | Academic heritage with online learning; GAU's own or licensed; no identifiable buildings of another institution |
| `about-hero` | About page | GAU's own people or work, or clearly generic licensed imagery |
| `founder-portrait` | About page | Portrait supplied by GAU with permission to publish |

The other 13 cover home feature cards, admissions, online learning, programs, institutions, and one per
school profile.

## Rules for adding photos

1. Use GAU's own photographs first. Licensed stock is acceptable only with a recorded licence, and
   only after Dr. Davidson approves using stock.
2. Never use photographs of another university's buildings, libraries or people in a way that suggests
   they are GAU's.
3. Put the file in `public/images/` (JPG or WebP, at least 2000px wide for heroes), then in
   `media.json` set `file`, `alt` (what the image shows), `credit`, `license`, and change `status` to
   `approved` after sign-off.
4. A production build refuses an approved slot without a file, licence or alt text.
