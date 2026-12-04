import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CourseCard, toSummary } from "@/components/course-card";
import { DisclosurePanel, DisclosureText } from "@/components/disclosure";
import { AlertTriangle, AwardIcon, BookIcon, ClockIcon, ExternalLink, MonitorIcon } from "@/components/icons";
import { Monogram } from "@/components/monogram";
import { Pending, ReviewTag } from "@/components/review";
import { FLAGS, formatPrice, getCourse, getCourses, getSchool, otherVersions, platformLabel, site } from "@/lib/content";
import { accentVars } from "@/lib/school-style";
import { isStaging } from "@/lib/site-mode";

// One page per course in content/courses.json, built ahead of time. Unknown addresses show the 404 page.
export const dynamicParams = false;

export function generateStaticParams() {
  const courses = getCourses();
  if (!courses.length) throw new Error("No course is approved for publication yet (S6 lead offers). Nothing to build.");
  return courses.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) return {};
  return {
    title: course.title,
    description: `${course.format}. ${formatPrice(course.priceUsd)}, enrollment on ${platformLabel(course.platform)}.`,
  };
}

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();

  const school = getSchool(course.schoolSlug);
  const versions = otherVersions(course);
  const isKajabi = course.platform === "kajabi";

  // Every course page carries these notices, using the wording each platform uses today.
  // (The certificate-of-completion wording comes from the Thinkific site, so Kajabi courses do not get it.)
  const notices = isKajabi ? ["skills-only", "no-credit"] : ["certificate", "results", "no-credit"];
  if (school?.healthTopic) notices.push("health");

  // Until a Kajabi checkout link is matched to its course, the button goes to the store, never to a guessed offer.
  const enrollLabel = isKajabi ? "View on the store" : "Enroll on Thinkific";

  // Only facts read on the live listing are shown
  // (`chip` is the wording used in the hero, where there is no label beside the value)
  const facts: { icon: ReactNode; label: string; value: string; chip: string }[] = [
    { icon: <MonitorIcon />, label: "Format", value: course.format, chip: course.format },
    ...(course.facts.lessons
      ? [{ icon: <BookIcon />, label: "Lessons", value: String(course.facts.lessons), chip: `${course.facts.lessons} lessons` }]
      : []),
    ...(course.facts.accessDays
      ? [{ icon: <ClockIcon />, label: "Access", value: `${course.facts.accessDays} days`, chip: `${course.facts.accessDays} days of access` }]
      : []),
    ...(!isKajabi
      ? [{ icon: <AwardIcon />, label: "You receive", value: "Certificate of completion", chip: "Certificate of completion" }]
      : []),
  ];

  return (
    <div style={accentVars(course.schoolSlug)}>
      {/* Hero band */}
      <section className="bg-hero-light relative overflow-hidden border-b border-line">
        <div aria-hidden="true" className="bg-grid-light pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 -left-20 size-[30rem] rounded-full bg-[var(--accent)] opacity-10 blur-[110px]" />
        <div className="relative mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:pb-28">
          <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/courses/", label: "Courses" }, { label: course.title }]} />
          <div className="mt-10 max-w-3xl lg:max-w-[calc(100%-26rem)]">
            {school ? (
              <Link href={`/schools/${school.slug}/`} className="group inline-flex items-center gap-3 text-ink-muted no-underline hover:text-ink">
                <Monogram slug={school.slug} size="sm" />
                <span className="text-sm font-semibold group-hover:underline">{school.name}</span>
              </Link>
            ) : (
              <p className="inline-flex rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">
                {course.typeLabel === "Certification" ? "Weekend intensive" : "Course"}
              </p>
            )}
            <h1 className="animate-rise mt-6 text-[2.4rem] text-ink sm:text-5xl lg:text-[3.4rem]">{course.title}</h1>
            {course.audience && course.audience !== "General" ? (
              <p className="mt-5 text-lg text-ink-muted">A version of this course for {course.audience.toLowerCase()}.</p>
            ) : null}
            <ul className="animate-rise mt-8 flex flex-wrap gap-2 [--d:150ms]">
              {facts.map((f) => (
                <li key={f.label} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm text-ink">
                  <span className="text-brand-ink [&_svg]:size-4">{f.icon}</span>
                  {f.chip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 pb-24 sm:px-6 lg:grid-cols-[1fr_24rem]">
        {/* Enrollment card: overlaps the hero on wide screens */}
        <aside aria-label="Enrollment" className="-mt-8 lg:sticky lg:top-24 lg:order-2 lg:-mt-64 lg:self-start xl:top-32">
          <div className="glow-border relative overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_70px_-30px_rgb(17_24_39/0.35)]">
            <div aria-hidden="true" className="h-1.5 bg-gradient-to-r from-brand to-brand-soft" />
            <div className="p-7">
              <p className="text-sm text-ink-muted">Price</p>
              <p className="mt-1 font-display text-6xl leading-none text-ink">{formatPrice(course.priceUsd)}</p>
              <a
                href={course.listingUrl}
                rel="noopener"
                className="mt-7 flex min-h-13 w-full items-center justify-center gap-2 btn-shine rounded-lg bg-brand-ink px-5 text-center font-semibold text-white no-underline shadow-[0_10px_24px_-10px_rgb(168_95_12/0.8)] transition hover:bg-brand-press"
              >
                {enrollLabel}
                <ExternalLink className="size-4 shrink-0" />
                <span className="sr-only">(opens the {platformLabel(course.platform)} website)</span>
              </a>
              <p className="mt-4 text-center text-sm text-ink-muted">
                Payment happens on {isKajabi ? site.platforms.kajabi.label : site.platforms.thinkific.label}, with its own
                account.
              </p>
              <div className="mt-6 border-t border-line pt-5">
                <h2 className="font-sans text-sm font-semibold text-ink">Exchanges and refunds</h2>
                {isKajabi ? (
                  // The exchange wording was read on Thinkific pages; Kajabi's own terms have not been checked yet
                  <div className="mt-3">
                    <Pending what="refund and exchange terms for Kajabi courses" reviewRef="S7 issue 5; R-04" />
                  </div>
                ) : (
                  <DisclosureText id="exchange" className="mt-1.5 text-sm text-ink-muted" />
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Main column */}
        <div className="min-w-0 pt-4 lg:order-1 lg:pt-14">
          <h2 className="text-4xl text-ink">About this course</h2>
          <p className="mt-4 text-lg text-ink-muted">
            Lessons and outcomes are listed on the course’s page on {platformLabel(course.platform)}.
            <span className="review-only"> Descriptions will be added here once each course’s details are recorded (R-07).</span>
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-3 sm:gap-4">
            {[...facts, { icon: null, label: "School", value: school?.name ?? "Not yet assigned", chip: "" }].map((f) => (
              <div key={f.label} className="rounded-2xl border border-line bg-white p-5">
                <dt className="flex items-center gap-2 text-sm text-ink-muted">
                  {f.icon ? <span className="text-[var(--accent)] [&_svg]:size-4">{f.icon}</span> : null}
                  {f.label}
                </dt>
                <dd className="mt-1.5 font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10">
            <DisclosurePanel ids={notices} />
          </div>

          {isStaging ? <ReviewPanel courseSlug={course.slug} /> : null}
        </div>
      </div>

      {versions.length ? (
        <section aria-labelledby="versions-heading" className="border-t border-line bg-paper-deep">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
            <p className="inline-flex rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">Same topic, other audiences</p>
            <h2 id="versions-heading" className="mt-3 text-4xl text-ink">
              Other versions of <em>this course</em>
            </h2>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {versions.map((v) => (
                <li key={v.slug}>
                  <CourseCard course={toSummary(v, getSchool(v.schoolSlug)?.name ?? null)} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </div>
  );
}

/** Staging only: what still has to happen before this course can be published. */
function ReviewPanel({ courseSlug }: { courseSlug: string }) {
  const course = getCourse(courseSlug)!;
  return (
    <section aria-labelledby="review-heading" className="review-only pending-box mt-10 rounded-2xl p-6">
      <div className="flex flex-wrap items-center gap-2">
        <AlertTriangle className="size-5 text-review-line" />
        <h2 id="review-heading" className="font-sans text-base font-semibold tracking-normal text-ink">
          Before this course can be published
        </h2>
        <ReviewTag label={course.review.status === "approved" ? "Approved" : "Not approved"} />
      </div>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink">
        <li>
          Checkout tested: {course.review.checkoutVerifiedOn ? `yes, on ${course.review.checkoutVerifiedOn}` : "not yet (R-04)"}
        </li>
        {course.flags.map((f) => (
          <li key={f}>
            {FLAGS[f].label} ({FLAGS[f].ref})
          </li>
        ))}
        {course.checkoutUrlToVerify ? (
          <li>
            Possible checkout link to confirm: <span className="break-all">{course.checkoutUrlToVerify}</span>
          </li>
        ) : null}
        {course.altListingUrl ? (
          <li>
            Also sold at: <span className="break-all">{course.altListingUrl}</span>
          </li>
        ) : null}
        <li>
          Listing checked on {course.source.checkedOn}:{" "}
          <a href={course.source.page} className="break-all underline">
            {course.source.page}
          </a>
        </li>
      </ul>
    </section>
  );
}
