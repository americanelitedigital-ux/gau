"use client";

// The whole illustration gallery on one page: the stage, Dr. Davidson's words about it (children), then every picture
// with its name, chapter by chapter, two to a row and nearly as wide as the screen.
// Choosing a picture in the list shows it on the stage.

import { useCallback, useRef, useState, type ReactNode } from "react";
import type { GalleryChapter, GalleryPicture } from "@/lib/gallery";
import { GalleryPlaque } from "./gallery-plaque";
import { GalleryStage } from "./gallery-stage";

export function GalleryPage({ pictures, chapters, tag, children }: { pictures: GalleryPicture[]; chapters: GalleryChapter[]; tag: string; children: ReactNode }) {
  const [show, setShow] = useState<{ id: string; n: number }>();
  const [current, setCurrent] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const onShown = useCallback((id: string) => setCurrent(id), []);
  return (
    <>
      <div ref={top} className="on-dark scroll-mt-20">
        <GalleryStage pictures={pictures} chapters={chapters} tag={tag} showId={show} onShown={onShown} />
      </div>
      <div className="on-dark bg-night text-white">{children}</div>
      <div className="mx-auto max-w-[110rem] px-4 py-20 sm:px-6 lg:px-10">
        <nav aria-label="Chapters" className="mb-16 flex flex-wrap gap-x-7 gap-y-1">
          {chapters.map((c) => (
            <a key={c.id} href={`#chapter-${c.id}`} className="inline-flex min-h-11 items-center font-semibold text-ink underline decoration-line underline-offset-4 hover:text-brand-ink hover:decoration-brand-ink">
              {c.title}
            </a>
          ))}
        </nav>
        {chapters.map((c) => (
          <section key={c.id} aria-labelledby={`chapter-${c.id}`} className="mt-24 first-of-type:mt-0">
            <h2 id={`chapter-${c.id}`} className="scroll-mt-32 text-4xl text-ink sm:text-5xl">
              {c.title}
            </h2>
            <ul className="mt-9 grid gap-x-8 gap-y-12 sm:grid-cols-2">
              {pictures
                .filter((p) => p.chapter === c.id)
                .map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      aria-current={current === p.id ? "true" : undefined}
                      onClick={() => {
                        setShow((s) => ({ id: p.id, n: (s?.n ?? 0) + 1 }));
                        top.current?.scrollIntoView({ block: "start" });
                      }}
                      className="group block w-full text-left"
                    >
                      <span className="shadow-card block overflow-hidden rounded-md ring-1 ring-black/10 group-aria-[current=true]:ring-3 group-aria-[current=true]:ring-brand-ink">
                        <span style={{ background: `linear-gradient(${p.tones.join(", ")})` }} className="relative block aspect-video overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`/images/${p.file}-640.webp`}
                            srcSet={`/images/${p.file}-640.webp 640w, /images/${p.file}.webp 1672w`}
                            sizes="(min-width: 1760px) 840px, (min-width: 640px) 48vw, 100vw"
                            alt={p.alt}
                            width={640}
                            height={360}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover transition duration-700 group-hover:scale-105"
                          />
                          <span aria-hidden="true" className="absolute bottom-2 left-2 rounded bg-black/65 px-1.5 py-0.5 text-xs leading-tight text-white">
                            {tag}
                          </span>
                        </span>
                        <GalleryPlaque />
                      </span>
                      <span className="mt-4 block font-display text-2xl leading-snug text-ink group-hover:text-brand-ink">{p.name}</span>
                    </button>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
