// A place on the page for a photograph, driven by content/media.json.
// Approved photo -> the photo. Otherwise -> an original GAU illustration, and on staging a "Photo needed" label.

import { getMediaSlot } from "@/lib/content";
import { isStaging } from "@/lib/site-mode";
import { Art } from "./art";

export function ImageSlot({
  id,
  accent,
  className = "",
  labelPosition = "top-left",
}: {
  id: string;
  accent?: string;
  className?: string;
  labelPosition?: "top-left" | "bottom-left";
}) {
  const slot = getMediaSlot(id);
  const approvedPhoto = slot.status === "approved" && slot.file;

  return (
    // Callers may position the slot themselves (e.g. "absolute inset-0"); otherwise it is the positioning parent
    <div className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} overflow-hidden bg-navy-900 ${className}`}>
      {approvedPhoto ? (
        // Static export: images are served as-is from /public/images
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/images/${slot.file}`} alt={slot.alt} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      ) : slot.art ? (
        <Art kind={slot.art} accent={accent} className="absolute inset-0 size-full" />
      ) : null}
      {isStaging && !approvedPhoto ? (
        <span
          className={`review-only absolute ${labelPosition === "top-left" ? "top-3 left-3" : "bottom-3 left-3"} z-10 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur`}
          title={slot.brief}
        >
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-amber-300" />
          <span className="truncate">Illustration · photo needed ({slot.id})</span>
        </span>
      ) : null}
    </div>
  );
}
