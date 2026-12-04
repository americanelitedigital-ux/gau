import type { ReactNode } from "react";
import { logoFor } from "@/lib/logos";
import { schoolStyle } from "@/lib/school-style";

/**
 * A school's badge: its seal (from GAU's live sites, content/logos.json), or its initials in its accent colour
 * when there is no seal. Decorative; the school name is always shown beside it.
 */
export function Monogram({ slug, size = "md" }: { slug: string | null; size?: "sm" | "md" | "lg" }) {
  const logo = logoFor(slug);
  const px = { sm: 36, md: 48, lg: 80 }[size];

  if (logo) {
    return (
      <span aria-hidden="true" className="relative inline-grid shrink-0 rounded-full shadow-md" style={{ width: px, height: px }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-logo src={logo.src} alt="" width={px} height={px} loading="lazy" decoding="async" className="size-full rounded-full" />
      </span>
    );
  }

  const s = schoolStyle(slug);
  const dims = { sm: "size-9 text-[0.65rem]", md: "size-12 text-xs", lg: "size-20 text-base" }[size];
  return (
    <span
      aria-hidden="true"
      className={`relative grid ${dims} shrink-0 place-items-center rounded-2xl font-sans font-bold tracking-wider text-white shadow-lg ring-1 ring-white/20`}
      style={{ background: `linear-gradient(140deg, ${s.accent}, color-mix(in oklab, ${s.accent} 55%, #070f1e))` }}
    >
      {s.code}
    </span>
  );
}

/** The GAU seal beside the wordmark in the header and footer; the shield placeholder if there is no seal. */
export function BrandMark({ size = 44, fallback }: { size?: number; fallback: ReactNode }) {
  const logo = logoFor("gau");
  if (!logo) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img data-logo src={logo.src} alt="" aria-hidden="true" width={size} height={size} decoding="async" className="shrink-0 rounded-full" style={{ width: size, height: size }} />
  );
}
