import type { Metadata } from "next";
import Link from "next/link";
import { CourseCard, toSummary } from "@/components/course-card";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { getCourses, getSchool, home, site } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Weekend University",
  description: "GAU's weekend intensive programs: online, self-paced, with a certificate of completion.",
  path: "/weekend-university/",
});

// Page 16 of the client's site plan (13 Dec 2026). The programs listed are the weekend intensives on sale today.
export default function WeekendUniversityPage() {
  const h = home();
  const intensives = getCourses().filter((c) => /weekend intensive/i.test(c.format));

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Weekend University" }]}
        eyebrow="Weekend University"
        title={
          <>
            {h.realWorld.slogan} <em>{h.realWorld.emphasis}</em>
          </>
        }
        lead="Explore focused learning designed for busy professionals."
      />
      <div className="mx-auto max-w-7xl space-y-20 px-4 py-16 sm:px-6">
        <section aria-labelledby="intensives">
          <h2 id="intensives" className="text-4xl text-ink">
            Weekend <em>intensives</em>
          </h2>
          <p className="mt-3 max-w-2xl text-ink-muted">
            Each one is taken online and at your own pace, so you can choose which weekend to study.
          </p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {intensives.map((c) => (
              <li key={c.slug}>
                <CourseCard course={toSummary(c, getSchool(c.schoolSlug)?.name ?? null)} />
              </li>
            ))}
          </ul>
          <Link href="/courses/" className="mt-8 inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
            See all courses <ArrowRight className="size-4" />
          </Link>
        </section>

        <section aria-labelledby="enroll" className="rounded-3xl bg-paper-deep p-6 sm:p-10">
          <h2 id="enroll" className="text-4xl text-ink">
            How to enroll
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {site.enrollmentSteps.steps.map((s, i) => (
              <li key={s.title} className="rounded-2xl bg-white p-6">
                <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-brand-ink font-display text-lg text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg text-ink">
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </h3>
                <p className="mt-1 text-ink-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <DisclosurePanel ids={["namesake", "certificate", "results"]} heading="Before you enroll" />
      </div>
    </>
  );
}
