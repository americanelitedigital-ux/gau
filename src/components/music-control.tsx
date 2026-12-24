"use client";

// The music ON/OFF switch (src/lib/music.ts). Music is on by default on the pages with the gallery; when the browser
// wants a click first, both buttons say "Start music" instead. MusicButton sits under the gallery's picture; MusicDock
// is the floating one, at the bottom right, shown on the pages with the gallery and wherever the music is on.

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { NoteIcon } from "./icons";
import { arriveWithMusic, getMusic, getServerMusic, subscribeMusic, toggleMusic, TRACKS, type MusicState } from "@/lib/music";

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

/** Icon, "Music" and a small switch that reads ON or OFF; or the invitation to start */
function Face({ m }: { m: MusicState }) {
  if (m.on && m.blocked)
    return (
      <>
        <NoteIcon className="size-5" />
        <span>Start music</span>
      </>
    );
  return (
    <>
      {m.on ? <Bars playing={m.playing} /> : <NoteIcon className="size-5" />}
      <span className="music-word">Music </span>
      <span className="music-switch" data-on={m.on ? "" : undefined}>
        {m.on ? "ON" : "OFF"}
      </span>
      {/* For screen readers and voice control the name begins with the words on the button */}
      <span className="sr-only">, press to turn it {m.on ? "off" : "on"}</span>
    </>
  );
}

export function MusicButton() {
  const m = useMusic();
  const t = TRACKS[m.track];
  return (
    <div className="flex min-w-0 items-center gap-4">
      <button
        type="button"
        data-music-toggle=""
        aria-pressed={m.on && !m.blocked}
        onClick={toggleMusic}
        className="music-button"
        data-invite={m.on && m.blocked ? "" : undefined}
      >
        <Face m={m} />
      </button>
      <p className="hidden min-w-0 truncate text-sm text-white/70 lg:block" aria-live="polite">
        {m.failed ? "The music could not be played." : m.playing ? `${t.by}, ${t.title}` : m.blocked ? "Your browser asks for one click first" : m.on ? "Starting" : ""}
      </p>
    </div>
  );
}

export function MusicDock() {
  const m = useMusic();
  const path = usePathname();
  const galleryPage = path === "/" || path.startsWith("/gallery");
  useEffect(() => arriveWithMusic(galleryPage), [galleryPage]);
  if (!m.on && !galleryPage) return null;
  return (
    <button
      type="button"
      data-music-toggle=""
      data-music-dock=""
      aria-pressed={m.on && !m.blocked}
      onClick={toggleMusic}
      className="music-button fixed right-4 bottom-20 z-30 sm:right-6 sm:bottom-6"
      data-invite={m.on && m.blocked ? "" : undefined}
    >
      <Face m={m} />
    </button>
  );
}
