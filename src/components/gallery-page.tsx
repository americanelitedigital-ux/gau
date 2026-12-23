"use client";

// The whole illustration gallery on one page: the stage, then every picture with its name, chapter by chapter.
// Choosing a picture in the list shows it on the stage.

import { useCallback, useRef, useState } from "react";
import type { GalleryChapter, GalleryPicture } from "@/lib/gallery";
import { GalleryPlaque } from "./gallery-plaque";
import { GalleryStage } from "./gallery-stage";

export function GalleryPage({ pictures, chapters, tag }: { pictures: GalleryPicture[]; chapters: GalleryChapter[]; tag: string }) {
  const [show, setShow] = useState<{ id: string; n: number }>();
  const [current, setCurrent] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const onShown = useCallback((id: string) => setCurrent(id), []);
  return (
    <>
      <div ref={top} className="on-dark scroll-mt-20">
        <GalleryStage pictures={pictures} chapters={chapters} tag={tag} showId={show} onShown={onShown} />
      </div>
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        {chapters.map((c) => (
          <section key={c.id} aria-labelledby={`chapter-${c.id}`} className="mt-20 first:mt-0">
            <h2 id={`chapter-${c.id}`} className="border-b border-line pb-4 text-3xl text-ink sm:text-4xl">
              {c.title}
            </h2>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3">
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
                            alt={p.alt}
                            width={640}
                            height={360}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover transition duration-700 group-hover:scale-105"
                          />
                          <span aria-hidden="true" className="absolute bottom-2 left-2 rounded bg-black/65 px-1.5 py-0.5 text-[11px] leading-tight text-white">
                            {tag}
                          </span>
                        </span>
                        <GalleryPlaque small />
                      </span>
                      <span className="mt-3 block leading-snug font-semibold text-ink group-hover:text-brand-ink">{p.name}</span>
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
