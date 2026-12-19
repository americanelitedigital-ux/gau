import type { Metadata } from "next";
import Link from "next/link";
import { CourseCard, toSummary } from "@/components/course-card";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { getCourses, getSchool } from "@/lib/content";
import { formatPrice } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Free education",
  description: "GAU courses you can take without paying, and where to go next.",
  path: "/free-education/",
});

// Page 15 of the client's site plan (13 Dec 2026). Lists every approved course priced at $0, so it grows by itself
// when GAU adds free courses.
export default function FreeEducationPage() {
  const courses = getCourses();
  const free = courses.filter((c) => c.priceUsd === 0);
  const lowest = Math.min(...courses.map((c) => c.priceUsd).filter((p) => p > 0));
  // Next step: the lowest-priced leadership courses, the same subject as the free certification
  const next = courses.filter((c) => c.priceUsd === lowest && c.schoolSlug === "iulhd").slice(0, 3);
  const card = (c: (typeof courses)[number]) => (
    <li key={c.slug}>
      <CourseCard course={toSummary(c, getSchool(c.schoolSlug)?.name ?? null)} />
    </li>
  );

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Free education" }]}
        eyebrow="Free education"
        title={
          <>
            Start <em>free</em>
          </>
        }
        lead="Begin exploring practical learning through complimentary resources and eligible free courses."
      />
      <div className="mx-auto max-w-7xl space-y-20 px-4 py-16 sm:px-6">
        <section aria-labelledby="free">
          <h2 id="free" className="text-4xl text-ink">
            Free <em>{free.length === 1 ? "course" : "courses"}</em>
          </h2>
          {free.length ? (
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{free.map(card)}</ul>
          ) : (
            <p className="mt-4 text-ink-muted">There is no free course in the catalog at the moment.</p>
          )}
        </section>

        {next.length ? (
          <section aria-labelledby="next">
            <h2 id="next" className="text-4xl text-ink">
              Your <em>next step</em>
            </h2>
            <p className="mt-3 max-w-2xl text-ink-muted">Leadership courses at the lowest price in the catalog, {formatPrice(lowest)} each.</p>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{next.map(card)}</ul>
            <Link href="/courses/" className="mt-8 inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
              See all courses <ArrowRight className="size-4" />
            </Link>
          </section>
        ) : null}

        <DisclosurePanel ids={["certificate", "no-credit"]} heading="About certificates and credit" />
      </div>
    </>
  );
}
