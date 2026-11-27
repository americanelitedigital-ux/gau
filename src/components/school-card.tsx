import Link from "next/link";
import type { School } from "@/lib/content";
import { accentVars } from "@/lib/school-style";
import { ArrowUpRight } from "./icons";
import { Monogram } from "./monogram";

export function SchoolCard({ school, count, featured = false }: { school: School; count: number; featured?: boolean }) {
  return (
    <article
      style={accentVars(school.slug)}
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgb(12_26_51/0.4)] focus-within:-translate-y-1 sm:p-7 ${
        featured ? "lg:p-9" : ""
      }`}
    >
      {/* soft accent glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-[var(--accent)] opacity-[0.07] blur-3xl transition-opacity duration-500 group-hover:opacity-[0.16]"
      />
      <div className="relative flex items-start justify-between gap-4">
        <Monogram slug={school.slug} size={featured ? "lg" : "md"} />
        <span className="rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-muted">{school.role}</span>
      </div>
      <h3 className={`relative mt-6 font-display font-normal tracking-tight text-ink ${featured ? "text-4xl sm:text-5xl" : "text-[1.7rem] leading-tight"}`}>
        <Link href={`/schools/${school.slug}/`} className="no-underline after:absolute after:inset-0 after:rounded-3xl">
          {school.name}
        </Link>
      </h3>
      {school.audience ? <p className="relative mt-3 text-ink-muted">For {school.audience.toLowerCase()}</p> : null}
      <div className="relative mt-auto flex items-end justify-between pt-8">
        <p>
          <span className={`block font-display leading-none text-[var(--accent)] ${featured ? "text-6xl" : "text-5xl"}`}>{count}</span>
          <span className="mt-1 block text-sm text-ink-muted">{count === 1 ? "course" : "courses"}</span>
        </p>
        <span
          aria-hidden="true"
          className="grid size-11 place-items-center rounded-full border border-line text-ink transition group-hover:border-transparent group-hover:bg-[var(--accent)] group-hover:text-white"
        >
          <ArrowUpRight className="size-5" />
        </span>
      </div>
    </article>
  );
}
