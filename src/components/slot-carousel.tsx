// A slider of images from content/media.json, with the same rules as ImageSlot: only slots with a photo are shown,
// a production build refuses one that is supplied but not approved, and an AI illustration keeps its visible tag.

import { getMediaSlot } from "@/lib/content";
import { assertPublishable } from "@/lib/site-mode";
import { ImageCarousel, type CarouselSlide } from "./image-carousel";

export function SlotCarousel({
  ids,
  label,
  sizes,
  aspect,
  interval,
}: {
  ids: string[];
  label: string;
  sizes?: string;
  aspect?: string;
  interval?: number;
}) {
  const slides: CarouselSlide[] = ids.flatMap((id) => {
    const slot = getMediaSlot(id);
    if (!slot.file || (slot.status !== "supplied" && slot.status !== "approved")) return [];
    if (slot.status !== "approved") assertPublishable(`photo "${slot.id}" (supplied, not approved)`, "Image approval");
    const full = `/images/${slot.file}`;
    const small = full.replace(/\.webp$/, "-900.webp");
    return [{ id: slot.id, src: full, srcSet: `${small} 900w, ${full} 1600w`, alt: slot.alt, caption: slot.caption, label: slot.label }];
  });
  if (!slides.length) return null;
  return <ImageCarousel slides={slides} label={label} sizes={sizes} aspect={aspect} interval={interval} />;
}
