import { home } from "@/lib/content";

// Dr. Davidson's words of 22 Dec 2026 around the illustration gallery (content/home.json, "gallery"), on the home page
// (h2) and the gallery page (h1). Above the pictures only the heading and his disclaimer, so the pictures come first;
// his three paragraphs follow below them (GalleryStory).

export function GalleryIntro({ as: Heading = "h2", id }: { as?: "h1" | "h2"; id: string }) {
  const g = home().gallery;
  return (
    <div className="mx-auto max-w-7xl px-4 pt-16 text-center sm:px-6 sm:pt-20">
      <Heading id={id} className="text-[clamp(2.1rem,4.6vw,4.5rem)] leading-[1.05] text-white">
        {/* One sentence to a line */}
        {g.heading.split(/(?<=\.) /).map((line) => (
          <span key={line} className="block text-balance">
            {line}{" "}
          </span>
        ))}
      </Heading>
      <div data-gallery-disclaimer="" className="mx-auto mt-6 max-w-4xl">
        <p className="font-display text-lg leading-snug text-balance text-[#ffe9c7] sm:text-xl">{g.disclaimer}</p>
      </div>
    </div>
  );
}

export function GalleryStory() {
  const g = home().gallery;
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="grid gap-x-14 gap-y-5 border-t border-white/15 pt-12 text-lg leading-relaxed text-white/80 lg:grid-cols-2">
        <p>{g.paragraphs[0]}</p>
        <div className="space-y-5">
          {g.paragraphs.slice(1).map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
