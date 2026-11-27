"use client";

import Link from "next/link";
import { useState } from "react";
import { isStaging } from "@/lib/site-mode";

/**
 * Floating bar on every page of a staging build, so nobody mistakes the preview for the live site.
 * "Hide review marks" previews the clean design; it resets on the next page load, so marks are on by default.
 */
export function StagingBanner() {
  const [marksOn, setMarksOn] = useState(true);
  if (!isStaging) return null;

  const toggle = () => {
    const next = !marksOn;
    setMarksOn(next);
    document.documentElement.classList.toggle("hide-review", !next);
  };

  return (
    <div
      role="region"
      aria-label="Staging preview"
      className="on-dark fixed bottom-3 left-1/2 z-50 flex w-max max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-x-0.5 rounded-full border border-white/15 bg-burgundy/95 py-1.5 pr-1.5 pl-3.5 text-[0.8rem] text-white shadow-2xl shadow-black/30 backdrop-blur sm:gap-x-1 sm:pl-4 sm:text-sm"
    >
      <span className="flex items-center gap-2 font-semibold">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-300 opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-amber-300" />
        </span>
        Staging preview
      </span>
      <span className="hidden px-1 text-white/70 sm:inline">· not for publication</span>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={!marksOn}
        className="ml-1 min-h-9 rounded-full px-3 font-medium text-white/90 hover:bg-white/10"
      >
        <span className="sm:hidden">{marksOn ? "Hide marks" : "Show marks"}</span>
        <span className="hidden sm:inline">{marksOn ? "Hide review marks" : "Show review marks"}</span>
      </button>
      <Link href="/review/" className="min-h-9 content-center rounded-full bg-white px-3.5 font-semibold text-burgundy no-underline hover:bg-white/90">
        Review status
      </Link>
    </div>
  );
}
