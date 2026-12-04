"use client";

// Mouse-driven card effects for any element marked data-spotlight (a soft glow that follows the pointer)
// or data-tilt (a gentle 3D tilt). One listener for the whole page. Runs only with a precise pointer (mouse
// or trackpad) and when the visitor has not asked for reduced motion; otherwise cards simply stay flat.

import { useEffect } from "react";

const MAX_TILT_X = 5; // degrees, up and down
const MAX_TILT_Y = 7; // degrees, left and right

export function InteractiveEffects() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let active: HTMLElement | null = null;
    let frame = 0;

    const reset = (el: HTMLElement) => {
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    };

    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-spotlight], [data-tilt]") ?? null;
      if (active && active !== el) reset(active);
      active = el;
      if (!el) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        el.style.setProperty("--mx", `${x}px`);
        el.style.setProperty("--my", `${y}px`);
        if (el.hasAttribute("data-tilt")) {
          el.style.setProperty("--rx", `${((y / r.height) - 0.5) * -2 * MAX_TILT_X}deg`);
          el.style.setProperty("--ry", `${((x / r.width) - 0.5) * 2 * MAX_TILT_Y}deg`);
        }
      });
    };
    const onLeave = () => {
      if (active) reset(active);
      active = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
