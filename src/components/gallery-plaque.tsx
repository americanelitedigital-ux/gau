// The plaque along the foot of every gallery picture: GAU's seal and name, so each picture is seen as part of Global
// Allied Universities, whichever institution's name stands on the building. It hangs below the picture and covers none
// of it. Decorative for screen readers: the page and each picture's alt text already say whose gallery this is.

import site from "../../content/site.json";

export function GalleryPlaque({ seal = true, small = false }: { seal?: boolean; small?: boolean }) {
  return (
    <span aria-hidden="true" className="gallery-plaque" data-small={small ? "" : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {seal ? <img src="/images/logos/gau.webp" alt="" width={192} height={192} loading="lazy" decoding="async" draggable={false} /> : <i />}
      <span>{site.brand.name}</span>
    </span>
  );
}
