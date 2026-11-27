import { schoolStyle } from "@/lib/school-style";

/** A school's badge: its initials in its accent colour. Decorative; the school name is always shown beside it. */
export function Monogram({ slug, size = "md" }: { slug: string | null; size?: "sm" | "md" | "lg" }) {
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
