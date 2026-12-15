"use client";

// Image slider. The pictures cross-fade, each settling from a slight zoom, and change on their own every few seconds.
// It pauses while the pointer is over it, while it has keyboard focus, while it is scrolled out of view or the tab is
// hidden, and whenever the visitor presses Pause. Arrows, dots, swiping and the arrow keys move it by hand. With
// "reduce motion" set on the device it starts paused and nothing zooms. Only the picture shown, its neighbours and
// pictures already seen are loaded, so ten slides cost about as much as three.
// Built to the WAI-ARIA carousel pattern: https://www.w3.org/WAI/ARIA/apg/patterns/carousel/

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, PauseIcon, PlayIcon } from "./icons";

export type CarouselSlide = {
  id: string;
  src: string;
  srcSet: string;
  alt: string;
  caption?: string;
  /** Visible tag on the picture (AI-generated illustrations carry "Illustration") */
  label?: string;
};

const REDUCE = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function ImageCarousel({
  slides,
  label,
  interval = 6000,
  sizes = "100vw",
  aspect = "aspect-[4/3] sm:aspect-[16/9]",
}: {
  slides: CarouselSlide[];
  /** What the slider shows, for screen readers, e.g. "Campus illustrations" */
  label: string;
  /** Milliseconds each slide stays */
  interval?: number;
  sizes?: string;
  /** Tailwind aspect-ratio classes for the picture area */
  aspect?: string;
}) {
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set([0]));
  // null until the visitor presses Pause or Play; until then the device's motion setting decides
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCE).matches, () => false);

  const paused = userPaused ?? reducedMotion;
  const running = n > 1 && !paused && !hovered && !focused && inView && !tabHidden;

  const root = useRef<HTMLElement>(null);
  const remaining = useRef(interval);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback(
    (to: number) => {
      const next = (to + n) % n;
      setIndex(next);
      setSeen((s) => (s.has(next) ? s : new Set(s).add(next)));
    },
    [n],
  );

  // Each new slide gets the full interval
  useEffect(() => {
    remaining.current = interval;
  }, [index, interval]);

  // Autoplay. Pausing keeps the time left, so the slide resumes where it stopped (in step with the progress dot).
  useEffect(() => {
    if (!running) return;
    const started = performance.now();
    const timer = window.setTimeout(() => go(index + 1), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (performance.now() - started));
    };
  }, [running, index, go]);

  // Play only while on screen and while the tab is visible
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(index + 1);
    else if (e.key === "ArrowLeft") go(index - 1);
    else return;
    e.preventDefault();
  };

  const onPointerDown = (e: PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) go(index + (dx < 0 ? 1 : -1));
  };

  // Load the slide shown, the ones either side of it, and any already seen
  const shouldLoad = (i: number) => seen.has(i) || i === index || i === (index + 1) % n || i === (index - 1 + n) % n;
  const current = slides[index];
  const pad = String(n).length;

  if (!n) return null;

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label={label}
      data-carousel=""
      data-running={running ? "true" : "false"}
      onKeyDown={onKeyDown}
      // Keyboard focus pauses it (as the WAI-ARIA pattern asks); a mouse click or tap on an arrow does not
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
    >
      <div
        className={`shadow-card relative overflow-hidden rounded-3xl bg-indigo-950 ring-1 ring-black/5 select-none touch-pan-y ${aspect}`}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          swipe.current = null;
        }}
      >
        {/* The slides. Announced politely when the visitor moves them by hand, silently while they play. */}
        <div aria-live={running ? "off" : "polite"} className="absolute inset-0">
          {slides.map((s, i) => {
            const active = i === index;
            return (
              <div
                key={s.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}${s.caption ? `: ${s.caption}` : ""}`}
                aria-hidden={!active}
                inert={!active}
                data-active={active ? "true" : undefined}
                className={`absolute inset-0 transition-opacity duration-[1100ms] ease-out ${active ? "z-10 opacity-100" : "opacity-0"}`}
              >
                {shouldLoad(i) ? (
                  // Static export: plain <img> with srcset (Next image optimisation needs a server)
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={s.src}
                    srcSet={s.srcSet}
                    sizes={sizes}
                    alt={s.alt}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className={`absolute inset-0 size-full object-cover ${active ? "carousel-zoom" : ""}`}
                  />
                ) : null}
                {s.label ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-3 z-10 rounded bg-black/50 px-1.5 py-0.5 text-[10px] leading-tight font-medium tracking-wide text-white/90 uppercase backdrop-blur-sm"
                  >
                    {s.label}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Soft shade at the foot of the picture, behind the arrows on small screens */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />

        {n > 1 ? (
          <>
            <ArrowButton side="left" onClick={() => go(index - 1)} label="Previous slide" />
            <ArrowButton side="right" onClick={() => go(index + 1)} label="Next slide" />
          </>
        ) : null}
      </div>

      {/* Caption, slide number, dots and the pause button */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p key={current.id} className="carousel-caption flex min-w-0 items-baseline gap-3 text-ink">
          <span className="shrink-0 font-display text-lg text-brand-ink tabular-nums" aria-hidden="true">
            {String(index + 1).padStart(pad, "0")}
            <span className="text-ink-muted"> / {String(n).padStart(pad, "0")}</span>
          </span>
          {current.caption ? <span className="truncate font-semibold">{current.caption}</span> : null}
        </p>
        {n > 1 ? (
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="flex flex-wrap items-center">
              {slides.map((s, i) => {
                const active = i === index;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Show slide ${i + 1} of ${n}${s.caption ? `: ${s.caption}` : ""}`}
                    aria-current={active ? "true" : undefined}
                    className="group/dot grid h-8 min-w-6 place-items-center px-1 focus-visible:rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-ink"
                  >
                    <span
                      className={`relative block h-2 overflow-hidden rounded-full transition-all duration-500 ${
                        active ? "w-9 bg-brand/25" : "w-2 bg-ink/20 group-hover/dot:bg-ink/45"
                      }`}
                    >
                      {active ? (
                        paused ? (
                          // Paused by the visitor (or by the motion setting): the dot is shown full, not part-filled
                          <span key="full" className="absolute inset-0 rounded-full bg-brand-ink" />
                        ) : (
                          <span
                            key={index}
                            className="carousel-progress absolute inset-0 rounded-full bg-brand-ink"
                            style={{ animationDuration: `${interval}ms`, animationPlayState: running ? "running" : "paused" }}
                          />
                        )
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                // Play starts the slide's time afresh, in step with its progress dot, which starts empty again
                if (paused) remaining.current = interval;
                setUserPaused(!paused);
              }}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-brand-ink hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink"
            >
              {paused ? <PlayIcon className="size-4" /> : <PauseIcon className="size-4" />}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function ArrowButton({ side, onClick, label }: { side: "left" | "right"; onClick: () => void; label: string }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`absolute top-1/2 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg ring-1 ring-black/5 backdrop-blur transition duration-300 hover:scale-105 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:size-12 ${
        side === "left" ? "left-3 sm:left-4" : "right-3 sm:right-4"
      }`}
    >
      <Icon className="size-5" />
    </button>
  );
}
