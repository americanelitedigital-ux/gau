"use client";

// The illustration gallery as a slow journey through space. The picture in focus hangs at the front of a deep, dark
// room; the next three wait behind it at different depths. Each change is one camera move, and the moves alternate:
//   from the right depth · from the left depth · from in front of the visitor, while the last one sinks away · from above
// Only transform and opacity are animated, and only five pictures are on the page at any time, however many there are.
// The picture takes nearly the whole width of the screen; everything else is kept to one line under it.
// With music on, the room's light follows its loudness and a picture changes on a note (src/lib/music.ts).
// It plays on its own while on screen; it waits for the next picture to be loaded before moving, so nothing flashes.
// With "reduce motion" set it starts paused and pictures simply change. Pattern: WAI-ARIA carousel.

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { GalleryChapter, GalleryPicture } from "@/lib/gallery";
import { ChevronLeft, ChevronRight, ExpandIcon, PauseIcon, PlayIcon } from "./icons";
import { GalleryPlaque } from "./gallery-plaque";
import { MusicButton } from "./music-control";
import { musicLoudness, onNextNote, setGalleryShown } from "@/lib/music";

const INTERVAL = 7000;
const AHEAD = 3; // pictures waiting in the depth

const REDUCE = "(prefers-reduced-motion: reduce)";
const useReducedMotion = () =>
  useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(REDUCE);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );

const large = (p: GalleryPicture) => `/images/${p.file}.webp`;
const small = (p: GalleryPicture) => `/images/${p.file}-640.webp`;

/** The first chapter opens the journey, in its own order; the others follow, woven together evenly so that gardens,
    halls and evening interiors take turns */
function weave(pictures: GalleryPicture[], chapters: GalleryChapter[]): GalleryPicture[] {
  const lead = chapters[0]?.id;
  const seen: Record<string, number> = {};
  const rest = pictures
    .filter((p) => p.chapter !== lead)
    .map((p) => {
      const count = chapters.find((c) => c.id === p.chapter)?.count ?? 1;
      const nth = seen[p.chapter] ?? 0;
      seen[p.chapter] = nth + 1;
      return { p, at: (nth + 0.5) / count };
    })
    .sort((a, b) => a.at - b.at)
    .map((x) => x.p);
  return [...pictures.filter((p) => p.chapter === lead), ...rest];
}

type Move = "right" | "left" | "front" | "above";
const MOVES: Move[] = ["right", "left", "front", "above"];
type Place = { x: number; y: number; ym: number; z: number; ry: number; rx?: number; o: number; fog: number };

/** Where a picture hangs, `d` steps ahead of the one in focus. x and y are percentages of the picture's own size;
    ym replaces y on narrow screens, where the waiting pictures show above and below instead of at the sides. */
function place(d: number, move: Move, next: Move): Place {
  if (d === 0) return { x: 0, y: 0, ym: 0, z: 0, ry: 0, o: 1, fog: 0 };
  if (d < 0)
    // Just left: it sinks into the distance when the next one came from the front, otherwise it passes the visitor
    return next === "front"
      ? { x: 0, y: -16, ym: -46, z: -1500, ry: 0, rx: 8, o: 0, fog: 0.6 }
      : { x: next === "right" ? -34 : next === "left" ? 34 : 0, y: next === "above" ? 18 : 3, ym: 10, z: 520, ry: next === "right" ? 16 : next === "left" ? -16 : 0, o: 0, fog: 0 };
  if (move === "front") return { x: 0, y: 6, ym: 6, z: 560, ry: 0, rx: -6, o: 0, fog: 0 };
  const side = move === "left" ? -1 : 1;
  if (move === "above") return { x: d === 1 ? 8 : 26, y: -44 - d * 5, ym: -78, z: -620 - d * 260, ry: -6, rx: -12, o: d > 2 ? 0.55 : 0.85, fog: 0.3 + d * 0.12 };
  return { x: side * (56 + d * 5), y: d % 2 ? -5 : 9, ym: side * 82, z: -330 - d * 260, ry: side * -(20 + d * 4), o: d > 2 ? 0.6 : 0.95, fog: 0.16 + d * 0.14 };
}

export function GalleryStage({
  pictures,
  chapters,
  tag,
  showId,
  onShown,
}: {
  pictures: GalleryPicture[];
  chapters: GalleryChapter[];
  /** Visible on every picture, so nobody takes it for a photograph of a real place */
  tag: string;
  /** A picture chosen elsewhere on the page; n changes with every choice */
  showId?: { id: string; n: number };
  onShown?: (id: string) => void;
}) {
  const [chapter, setChapter] = useState("all");
  const woven = useMemo(() => weave(pictures, chapters), [pictures, chapters]);
  const list = useMemo(() => (chapter === "all" ? woven : pictures.filter((p) => p.chapter === chapter)), [chapter, woven, pictures]);
  const n = list.length;

  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [focused, setFocused] = useState(false);
  const [near, setNear] = useState(false); // close enough to start loading
  const [inView, setInView] = useState(false);
  const [barInView, setBarInView] = useState(false); // then the floating music switch steps aside
  const [hidden, setHidden] = useState(false);
  const [ready, setReady] = useState<ReadonlySet<string>>(() => new Set()); // large files loaded
  const [canExpand, setCanExpand] = useState(false);
  const reduced = useReducedMotion();
  const paused = userPaused ?? reduced;
  const running = !paused && !focused && inView && !hidden;

  const root = useRef<HTMLElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback((to: number) => setIndex(((to % n) + n) % n), [n]);

  // A picture chosen in the list below the stage: show it within the whole journey, and stay on it
  const [handled, setHandled] = useState(0);
  if (showId && showId.n !== handled) {
    setHandled(showId.n);
    setChapter("all");
    setIndex(Math.max(0, woven.findIndex((p) => p.id === showId.id)));
    setUserPaused(true);
  }

  const current = list[index];
  const nextId = list[(index + 1) % n].id;
  useEffect(() => onShown?.(current.id), [current.id, onShown]);

  // Load the large files of the picture shown, the next two and the previous one
  useEffect(() => {
    if (!near) return;
    let live = true;
    for (const d of [0, 1, 2, -1]) {
      const p = list[(index + d + n) % n];
      const img = new Image();
      const done = () => live && setReady((s) => (s.has(p.id) ? s : new Set(s).add(p.id)));
      img.src = large(p);
      img.decode().then(done, () => {}); // on failure the small file simply stays
    }
    return () => {
      live = false;
    };
  }, [near, index, list, n]);

  // Autoplay: each picture has its full time once it is in focus; a slow connection gets up to 5 seconds more
  const nextReady = ready.has(nextId);
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = 0;
  }, [index, chapter]);
  useEffect(() => {
    if (!running) return;
    const started = performance.now();
    const left = Math.max(300, INTERVAL + (nextReady ? 0 : 5000) - shownAt.current);
    // When its time is over, the picture changes on the next note of the music, within a second and a half
    let cancel = () => {};
    const timer = window.setTimeout(() => {
      cancel = onNextNote(() => go(index + 1), 1500);
    }, left);
    return () => {
      window.clearTimeout(timer);
      cancel();
      shownAt.current += performance.now() - started;
    };
  }, [running, index, nextReady, go]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const soon = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "700px 0px" });
    const view = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    const bar = new IntersectionObserver(([e]) => setBarInView(e.isIntersecting));
    soon.observe(el);
    view.observe(el);
    const barEl = el.querySelector(".gallery-bar [data-music-toggle]");
    if (barEl) bar.observe(barEl);
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    const frame = requestAnimationFrame(() => setCanExpand(Boolean(document.fullscreenEnabled)));
    return () => {
      cancelAnimationFrame(frame);
      soon.disconnect();
      view.disconnect();
      bar.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // The music swells while the pictures are on screen, and the light behind them follows it
  useEffect(() => {
    setGalleryShown(inView);
    return () => setGalleryShown(false);
  }, [inView]);
  useEffect(() => {
    if (!inView || hidden || reduced) return;
    let smooth = 0;
    const timer = window.setInterval(() => {
      smooth += (musicLoudness() - smooth) * 0.45;
      root.current?.style.setProperty("--level", smooth.toFixed(2));
    }, 90);
    return () => window.clearInterval(timer);
  }, [inView, hidden, reduced]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(index + 1);
    else if (e.key === "ArrowLeft") go(index - 1);
    else return;
    e.preventDefault();
  };
  // The room turns very slightly with the mouse
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduced || !rig.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    rig.current.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    rig.current.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const onUp = (e: PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.2) go(index + (dx < 0 ? 1 : -1));
  };

  const moveOf = (i: number) => MOVES[((i % n) + n) % n % MOVES.length];
  const window_ = Array.from({ length: Math.min(n, AHEAD + 2) }, (_, k) => k - 1); // -1 … 3
  const chapterTitle = chapters.find((c) => c.id === current.chapter)?.title;

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Campus illustrations"
      data-gallery=""
      data-in-view={inView ? "" : undefined}
      data-bar-in-view={barInView ? "" : undefined}
      data-running={running ? "true" : "false"}
      data-index={index}
      className="gallery"
      onKeyDown={onKeyDown}
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div
        className="gallery-room"
        onPointerDown={(e) => {
          swipe.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => {
          swipe.current = null;
        }}
      >
        {/* The light in the room takes its colour from the picture in focus */}
        <div aria-hidden="true" className="gallery-air">
          {near
            ? [-1, 0].map((d) => {
                const p = list[(index + d + n) % n];
                // eslint-disable-next-line @next/next/no-img-element
                return <img key={p.id} src={small(p)} alt="" data-on={d === 0 ? "" : undefined} />;
              })
            : null}
        </div>
        <div aria-hidden="true" className="gallery-glow" />
        <div aria-hidden="true" className="gallery-beams" />
        <div aria-hidden="true" className="gallery-dust">
          {Array.from({ length: 16 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 37 + 7) % 100}%`, top: `${(i * 53 + 20) % 100}%`, animationDelay: `${-i * 1.7}s`, animationDuration: `${15 + (i % 5) * 4}s` }} />
          ))}
        </div>

        <div ref={rig} className="gallery-rig" aria-live={running ? "off" : "polite"}>
          {window_.map((d) => {
            const i = (((index + d) % n) + n) % n;
            const p = list[i];
            const at = place(d, moveOf(i), moveOf(i + 1));
            const active = d === 0;
            const style = {
              "--x": `${at.x}%`,
              "--y": `${at.y}%`,
              "--ym": `${at.ym}%`,
              "--z": `${at.z}px`,
              "--ry": `${at.ry}deg`,
              "--rx": `${at.rx ?? 0}deg`,
              "--fog": at.fog,
              opacity: at.o,
              zIndex: active ? 10 : d < 0 ? 11 : 9 - d,
            } as CSSProperties;
            return (
              <figure
                key={p.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}: ${p.name}`}
                aria-hidden={!active}
                data-active={active ? "true" : undefined}
                data-gone={d < 0 ? "" : undefined}
                className="gallery-card"
                style={style}
              >
                <div className="gallery-frame" style={{ background: `linear-gradient(${p.tones.join(", ")})` }}>
                  <div className="gallery-zoom" data-way={i % 2 ? "out" : "in"} data-active={active ? "" : undefined}>
                    {near ? (
                      <>
                        {/* The small file is always underneath; until it arrives, the frame shows the picture's own colours */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={small(p)} alt={active ? p.alt : ""} width={640} height={360} draggable={false} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {ready.has(p.id) ? <img data-double="" src={large(p)} alt="" width={1672} height={941} draggable={false} className="gallery-sharp" /> : null}
                      </>
                    ) : null}
                  </div>
                  <span aria-hidden="true" className="gallery-fog" />
                  {active ? <span key={index} aria-hidden="true" className="gallery-sheen" /> : null}
                  <span aria-hidden="true" className="gallery-tag">
                    {tag}
                  </span>
                </div>
                <GalleryPlaque seal={near} />
                {near ? (
                  <span aria-hidden="true" className="gallery-reflection">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={small(p)} alt="" draggable={false} />
                  </span>
                ) : null}
              </figure>
            );
          })}
        </div>

        <button type="button" onClick={() => go(index - 1)} aria-label="Previous picture" className="gallery-arrow" data-side="left">
          <ChevronLeft className="size-5" />
        </button>
        <button type="button" onClick={() => go(index + 1)} aria-label="Next picture" className="gallery-arrow" data-side="right">
          <ChevronRight className="size-5" />
        </button>
      </div>

      {/* One line under the picture: the music, the picture's name, the controls */}
      <div className="gallery-bar">
        <MusicButton />
        <div data-caption="" className="min-w-0 text-center">
          <p key={current.id} data-picture-name="" title={chapterTitle} className="carousel-caption font-display text-2xl leading-tight text-balance text-white sm:text-3xl">
            {current.name}
          </p>
          <div aria-hidden="true" className="mx-auto mt-2 h-px w-40 overflow-hidden bg-white/20">
            <span
              key={`${chapter}-${index}`}
              className="carousel-progress block h-full bg-brand-soft"
              style={{ animationDuration: `${INTERVAL}ms`, animationPlayState: running ? "running" : "paused" }}
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-3">
          <p className="text-sm whitespace-nowrap text-white/70 tabular-nums">
            {index + 1} of {n}
          </p>
          <button type="button" onClick={() => setUserPaused(!paused)} aria-label={paused ? "Play the gallery" : "Pause the gallery"} className="gallery-round">
            {paused ? <PlayIcon className="size-4" /> : <PauseIcon className="size-4" />}
          </button>
          {canExpand ? (
            <button
              type="button"
              aria-label="Full screen on or off"
              className="gallery-round"
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen();
                else root.current?.requestFullscreen().catch(() => {});
              }}
            >
              <ExpandIcon className="size-4" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-12 sm:px-6">
        <div role="group" aria-label="Choose a chapter" className="gallery-chapters">
          {[{ id: "all", title: "The whole journey", count: pictures.length }, ...chapters].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={chapter === c.id}
              onClick={() => {
                setChapter(c.id);
                setIndex(0);
              }}
            >
              {c.title} <span className="tabular-nums">{c.count}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
