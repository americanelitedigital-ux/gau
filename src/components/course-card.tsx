import Link from "next/link";
import type { Course } from "@/lib/content";
import { formatPrice, platformLabel } from "@/lib/format";
import { accentVars } from "@/lib/school-style";
import { isStaging } from "@/lib/site-mode";
import { ArrowUpRight } from "./icons";

export type CourseSummary = Pick<
  Course,
  "slug" | "title" | "priceUsd" | "platform" | "format" | "typeLabel" | "audience" | "schoolSlug"
> & { schoolName: string | null; flagCount: number };

export function toSummary(c: Course, schoolName: string | null): CourseSummary {
  return {
    slug: c.slug,
    title: c.title,
    priceUsd: c.priceUsd,
    platform: c.platform,
    format: c.format,
    typeLabel: c.typeLabel,
    audience: c.audience ?? null,
    schoolSlug: c.schoolSlug,
    schoolName,
    flagCount: c.flags.length,
  };
}

/** One course in a grid. The whole card is one link, so it is a single tab stop. */
export function CourseCard({ course, headingLevel = 3 }: { course: CourseSummary; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article
      style={accentVars(course.schoolSlug)}
      data-spotlight=""
      data-tilt=""
      className="group relative isolate flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgb(12_26_51/0.04)] transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/40 hover:shadow-[0_18px_40px_-18px_rgb(12_26_51/0.35)] focus-within:-translate-y-1 [&>*]:relative"
    >
      <div aria-hidden="true" className="h-1 w-full bg-[var(--accent)]" />
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-2 text-xs font-medium text-ink-muted">
          <span className="size-2 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          <span className="line-clamp-1">{course.schoolName ?? "Global Allied Universities"}</span>
        </p>
        <H className="mt-3 font-sans text-[1.02rem] leading-snug font-semibold text-ink">
          <Link href={`/courses/${course.slug}/`} className="no-underline after:absolute after:inset-0 after:rounded-2xl">
            {course.title}
          </Link>
        </H>
        <p className="mt-1.5 text-sm text-ink-muted">{course.format}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <p className="flex items-baseline gap-2">
            <span className="text-xl font-semibold tracking-tight text-ink">{formatPrice(course.priceUsd)}</span>
            <span className="rounded-full bg-paper-deep px-2 py-0.5 text-xs font-medium text-ink-muted">{platformLabel(course.platform)}</span>
          </p>
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-full bg-[var(--accent-tint)] text-[var(--accent)] transition group-hover:bg-[var(--accent)] group-hover:text-white"
          >
            <ArrowUpRight className="size-4" />
          </span>
        </div>
        {isStaging && course.flagCount > 0 ? (
          <p className="review-only relative mt-3 border-t border-dashed border-line pt-2.5 text-xs text-ink-muted">
            <span className="claim-pending">
              {course.flagCount} review {course.flagCount === 1 ? "item" : "items"}
            </span>
          </p>
        ) : null}
      </div>
    </article>
  );
}
