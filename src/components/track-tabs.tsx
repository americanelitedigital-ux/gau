"use client";

// "Choose your track": the same core topics, written for four audiences. Keyboard: arrow keys move between tabs.

import Link from "next/link";
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { formatPrice } from "@/lib/format";
import { ArrowRight, ArrowUpRight } from "./icons";

export type Track = {
  schoolSlug: string;
  label: string;
  schoolName: string;
  accent: string;
  count: number;
  courses: { slug: string; title: string; priceUsd: number }[];
};

export function TrackTabs({ tracks }: { tracks: Track[] }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const t = tracks[active];

  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + tracks.length) % tracks.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Audience" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {tracks.map((tr, i) => (
          <button
            key={tr.schoolSlug}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            role="tab"
            id={`${base}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${base}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-white/15 px-5 text-sm font-medium text-white/75 transition hover:text-white aria-selected:border-white aria-selected:bg-white aria-selected:text-indigo-950"
          >
            <span aria-hidden="true" className="size-2 rounded-full" style={{ background: tr.accent }} />
            {tr.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${active}`} className="mt-8">
        <p className="text-white/70">
          From <span className="font-semibold text-white">{t.schoolName}</span> · {t.count} courses
        </p>
        {/* Keyed on the tab, so switching tabs fades the new courses in one after another */}
        <ul key={t.schoolSlug} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {t.courses.map((c, i) => (
            <li key={c.slug} className="animate-rise" style={{ "--d": `${i * 60}ms` } as CSSProperties}>
              <Link
                href={`/courses/${c.slug}/`}
                data-spotlight="light"
                className="group relative isolate flex h-full items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-white no-underline transition hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.08] [&>*]:relative"
              >
                <span>
                  <span className="block font-medium leading-snug">{c.title}</span>
                  <span className="mt-2 block text-sm text-white/60">{formatPrice(c.priceUsd)}</span>
                </span>
                <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-white/50 transition group-hover:text-brand" />
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href={`/courses/?school=${t.schoolSlug}`}
          className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-brand no-underline hover:text-brand-soft"
        >
          See all {t.count} {t.label.toLowerCase()} courses
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
