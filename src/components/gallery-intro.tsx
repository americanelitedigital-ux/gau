import { home } from "@/lib/content";

// The words above the illustration gallery: Dr. Davidson's text of 22 Dec 2026 (content/home.json, "gallery"), with his
// disclaimer directly above the pictures. Used on the home page (h2) and on the gallery page (h1).

export function GalleryIntro({ as: Heading = "h2", id }: { as?: "h1" | "h2"; id: string }) {
  const g = home().gallery;
  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
      <p className="text-lg text-brand-soft">{g.brand}</p>
      <Heading id={id} className="mt-3 max-w-5xl text-5xl leading-[1.04] text-white sm:text-6xl lg:text-7xl">
        {/* One sentence to a line */}
        {g.heading.split(/(?<=\.) /).map((line) => (
          <span key={line} className="block">
            {line}{" "}
          </span>
        ))}
      </Heading>
      <div className="mt-8 grid gap-x-14 gap-y-4 text-lg leading-relaxed text-white/80 lg:grid-cols-2">
        <p>{g.paragraphs[0]}</p>
        <div className="space-y-4">
          {g.paragraphs.slice(1).map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
      </div>
      {/* Set like the plaque at the door of an exhibition, not like a warning */}
      <div data-gallery-disclaimer="" className="relative mx-auto mt-16 max-w-4xl px-6 py-9 text-center sm:px-14">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-soft/80 to-transparent" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-soft/80 to-transparent" />
        <p className="font-display text-2xl leading-snug text-balance text-[#ffe9c7] sm:text-[1.75rem]">{g.disclaimer}</p>
      </div>
    </div>
  );
}
