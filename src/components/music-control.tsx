"use client";

// The music ON/OFF button (src/lib/music.ts). MusicButton sits in the gallery; MusicDock is the small floating one,
// (bottom right on phones, clear of the buttons on the left), always shown on the pages with the gallery and, on every other page, for as long as the music is on.

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { NoteIcon } from "./icons";
import { getMusic, getServerMusic, restoreMusic, subscribeMusic, toggleMusic, TRACKS } from "@/lib/music";

const useMusic = () => useSyncExternalStore(subscribeMusic, getMusic, getServerMusic);

/** Four small bars that dance while music plays */
function Bars({ playing }: { playing: boolean }) {
  return (
    <span aria-hidden="true" className="music-bars" data-playing={playing ? "" : undefined}>
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

export function MusicButton() {
  const m = useMusic();
  const t = TRACKS[m.track];
  return (
    <div className="flex min-w-0 items-center gap-3">
      <button
        type="button"
        data-music-toggle=""
        aria-pressed={m.on}
        onClick={toggleMusic}
        className={`inline-flex min-h-11 shrink-0 items-center gap-3 rounded-full border px-5 text-sm font-semibold transition ${
          m.on ? "border-brand-soft bg-brand-soft text-indigo-950" : "border-brand-soft/60 text-brand-soft hover:bg-brand-soft/10"
        }`}
      >
        {m.on ? <Bars playing={m.playing} /> : <NoteIcon className="size-5" />}
        {m.on ? "Music on" : "Music off"}
      </button>
      <p className="hidden min-w-0 truncate text-sm text-white/70 md:block" aria-live="polite">
        {m.failed ? "The music could not be played." : m.playing ? `${t.by}, ${t.title}` : m.on ? "Starting…" : "Turn on gentle piano"}
      </p>
    </div>
  );
}

export function MusicDock() {
  const m = useMusic();
  const path = usePathname();
  useEffect(() => restoreMusic(), []);
  if (!m.on && path !== "/" && !path.startsWith("/gallery")) return null;
  return (
    <button
      type="button"
      data-music-toggle=""
      data-music-dock=""
      aria-pressed={m.on}
      aria-label={m.on ? "Background music is on. Turn it off" : "Background music is off. Turn it on"}
      onClick={toggleMusic}
      className={`fixed right-4 bottom-20 z-30 inline-flex h-12 min-w-12 items-center justify-center gap-2.5 rounded-full text-sm sm:px-4 font-semibold shadow-[0_12px_28px_-10px_rgb(17_24_39/0.55)] ring-1 transition hover:-translate-y-0.5 sm:right-6 sm:bottom-6 sm:w-26 ${
        m.on ? "bg-brand-soft text-indigo-950 ring-brand-soft" : "bg-indigo-950 text-white ring-white/20"
      }`}
    >
      {m.on ? <Bars playing={m.playing} /> : <NoteIcon className="size-5" />}
      <span aria-hidden="true" className="hidden sm:inline">{m.on ? "On" : "Music"}</span>
    </button>
  );
}
