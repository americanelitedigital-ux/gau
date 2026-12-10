// A place on the page for a photograph, driven by content/media.json.
//  - Photo supplied or approved -> responsive WebP photo, shown clean: no text is drawn over photos (developer's
//    decision of 4 Dec 2026; credits and approval status are kept in docs/IMAGE-SOURCES.md and on /review/),
//    except an image with a "label" in media.json (AI-generated illustrations), which shows that label.
//  - No photo yet -> an honest placeholder (and, where one exists, an original illustration).
// A production build refuses a photo that is supplied but not yet approved.

import { getMediaSlot } from "@/lib/content";
import { assertPublishable, isStaging } from "@/lib/site-mode";
import { Art } from "./art";

export function ImageSlot({
  id,
  accent,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  position = "center",
}: {
  id: string;
  accent?: string;
  className?: string;
  /** How wide the image is drawn, so the browser picks the right file size */
  sizes?: string;
  /** Load immediately (for the first image on a page) */
  priority?: boolean;
  /** CSS object-position, to keep the subject in frame */
  position?: string;
}) {
  const slot = getMediaSlot(id);
  const hasPhoto = Boolean(slot.file && (slot.status === "supplied" || slot.status === "approved"));
  if (hasPhoto && slot.status !== "approved") assertPublishable(`photo "${slot.id}" (supplied, not approved)`, "Image approval");

  // Callers may position the slot themselves (e.g. "absolute inset-0"); otherwise it is the positioning parent
  const wrapper = `${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} overflow-hidden bg-indigo-900 ${className}`;

  if (hasPhoto) {
    const full = `/images/${slot.file}`;
    const small = full.replace(/\.webp$/, "-900.webp");
    return (
      <div className={wrapper}>
        {/* Static export: plain <img> with srcset (Next image optimisation needs a server) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={full}
          srcSet={`${small} 900w, ${full} 1600w`}
          sizes={sizes}
          alt={slot.alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          className="absolute inset-0 size-full object-cover"
          style={{ objectPosition: position }}
        />
        {/* The one exception to "no text over photos": AI-generated campus illustrations always carry their tag, so
            nobody takes them for a real GAU campus (decision of 10 Dec 2026). The alt text says the same. */}
        {slot.label ? (
          <span
            aria-hidden="true"
            className="absolute top-3 right-3 z-10 max-w-[calc(100%-1.5rem)] rounded-full bg-black/70 px-2.5 py-1 text-[11px] leading-tight font-medium text-white backdrop-blur sm:text-xs"
          >
            {slot.label}
          </span>
        ) : null}
      </div>
    );
  }

  // No photograph yet
  return (
    <div className={wrapper}>
      {slot.art ? (
        <Art kind={slot.art} accent={accent} className="absolute inset-0 size-full" />
      ) : (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-indigo-800 to-indigo-950 p-4 text-center">
          <p className="text-sm text-white/70">
            <span className="block font-display text-2xl text-white/90">Photo to come</span>
            {slot.title} will be supplied by GAU
          </p>
        </div>
      )}
      {isStaging ? (
        <span
          className={`review-only absolute top-3 left-3 z-10 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur`}
          title={slot.brief}
        >
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-amber-300" />
          <span className="truncate">Photo needed ({slot.id})</span>
        </span>
      ) : null}
    </div>
  );
}
