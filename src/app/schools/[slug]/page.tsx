import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CourseCard, toSummary } from "@/components/course-card";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight, ArrowUpRight, CheckCircle } from "@/components/icons";
import { ImageSlot } from "@/components/image-slot";
import { Monogram } from "@/components/monogram";
import { Claim, ReviewTag } from "@/components/review";
import { coursesForSchool, getSchool, getSchools, platformLabel, site } from "@/lib/content";
import { formatPrice } from "@/lib/format";
import { accentVars, schoolStyle } from "@/lib/school-style";
import { isStaging } from "@/lib/site-mode";
import { pageMeta } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  const schools = getSchools();
  if (!schools.length) throw new Error("No school is approved for publication yet (Q2). Nothing to build.");
  return schools.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/schools/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const school = getSchool(slug);
  return school
    ? pageMeta({ title: school.name, description: school.profile.overview ?? `Profile, programs and courses of ${school.name}.`, path: `/schools/${school.slug}/` })
    : {};
}

const SECTIONS = [
  ["overview", "Overview"],
  ["programs", "Programs"],
  ["faculty", "Faculty"],
  ["admissions", "Admissions"],
  ["contact", "Contact"],
  ["resources", "Resources"],
] as const;

export default async function SchoolPage({ params }: PageProps<"/schools/[slug]">) {
  const { slug } = await params;
  const school = getSchool(slug);
  if (!school) notFound();
  const courses = coursesForSchool(school.slug);
  const prices = courses.map((c) => c.priceUsd);
  const formats = [...new Set(courses.map((c) => c.format))];
  const accent = schoolStyle(school.slug).accent;

  // Facts drawn only from the course data and the live listings
  const facts: [string, string][] = [
    ["Role", school.role],
    ["Audience", school.audience ?? "To be confirmed"],
    ["Courses listed", String(courses.length)],
    [
      prices.length && Math.min(...prices) === Math.max(...prices) ? "Price" : "Price range",
      !prices.length
        ? "No courses listed yet"
        : Math.min(...prices) === Math.max(...prices)
          ? formatPrice(prices[0])
          : `${formatPrice(Math.min(...prices))}–${formatPrice(Math.max(...prices))}`,
    ],
    ["Learning platform", platformLabel(school.platform)],
    ["Formats", formats.length ? formats.join(", ") : "Self-paced online courses"],
  ];
  const p = school.profile;

  return (
    <div style={accentVars(school.slug)}>
      {/* Hero */}
      <section className="bg-hero-light relative overflow-hidden border-b border-line">
        <div aria-hidden="true" className="bg-grid-light pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-0 size-[34rem] rounded-full bg-[var(--accent)] opacity-10 blur-[120px]" />
        <div className="relative mx-auto max-w-7xl px-4 pt-8 pb-14 sm:px-6">
          <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/schools/", label: "Schools" }, { label: school.name }]} />
          <div className="mt-10 grid grid-cols-1 items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div className="min-w-0">
              <div className="flex items-center gap-4">
                <Monogram slug={school.slug} size="lg" />
                <span className="rounded-full bg-brand-tint px-3 py-1 text-sm font-semibold text-brand-ink">{school.role}</span>
              </div>
              <h1 className="animate-rise mt-8 text-4xl text-ink sm:text-5xl lg:text-[3.4rem]">
                <Claim status={school.status} reviewRef="Q2 classification; S2 register">
                  {school.name}
                </Claim>
              </h1>
              {p.tagline ? <p className="mt-5 font-display text-2xl text-ink">{p.tagline}</p> : null}
              {school.audience ? <p className="mt-3 text-lg text-ink-muted">Courses for {school.audience.toLowerCase()}.</p> : null}
              {isStaging && school.nameStatus === "conflict" ? (
                <p className="review-only mt-5 inline-flex flex-wrap items-center gap-2 rounded-xl border border-review-line/40 bg-review px-4 py-2 text-sm text-ink">
                  Name to confirm: a GAU brief spells this “{school.nameInBrief}”. The live sites use the name above.
                </p>
              ) : null}
            </div>
            <ImageSlot
              id={`school-${school.slug}`}
              accent={accent}
              priority
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="shadow-card animate-zoom-in aspect-[16/10] rounded-2xl ring-1 ring-black/5 [--d:150ms]"
            />
          </div>
        </div>
      </section>

      {/* Section menu */}
      <nav aria-label="On this page" className="sticky top-[4.5rem] z-30 border-b border-line bg-white/95 backdrop-blur xl:top-[6.8rem]">
        <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6">
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap text-ink-muted no-underline hover:bg-brand-tint hover:text-brand-ink">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-16 sm:px-6">
        {/* Overview */}
        <section id="overview" aria-labelledby="overview-h" className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div className="min-w-0">
            <h2 id="overview-h" className="text-4xl text-ink">
              Overview
            </h2>
            <div className="mt-6 space-y-5">
              {p.overview ? <p className="text-lg text-ink">{p.overview}</p> : null}
              {p.mission ? <p className="text-ink-muted">{p.mission}</p> : null}
              <DisclosurePanel ids={school.healthTopic ? ["namesake", "health"] : ["namesake"]} />
            </div>
          </div>
          <dl className="grid h-max grid-cols-2 gap-3">
            {facts.map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-line bg-white p-4">
                <dt className="text-xs font-medium tracking-wide text-ink-muted uppercase">{k}</dt>
                <dd className="mt-1 font-semibold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Who it is for, and outcomes (GAU's school page) */}
        {p.whoFor?.length || p.outcomes?.length ? (
          <section aria-labelledby="who-h" className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {p.whoFor?.length ? (
              <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                <h2 id="who-h" className="text-3xl text-ink">
                  {p.whoHeading || "Who it is for"}
                </h2>
                {p.whoIntro ? <p className="mt-3 text-ink-muted">{p.whoIntro}</p> : null}
                <ul className="mt-5 space-y-2.5">
                  {p.whoFor.map((w) => (
                    <li key={w} className="flex gap-3 text-ink">
                      <CheckCircle className="mt-0.5 size-5 shrink-0 text-[var(--accent)]" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
                {p.note ? <p className="mt-5 rounded-xl bg-paper-deep p-4 text-sm font-medium text-ink">{p.note}</p> : null}
              </div>
            ) : null}
            {p.outcomes?.length ? (
              <div className="rounded-2xl bg-paper-deep p-6 sm:p-8">
                <h2 className="text-3xl text-ink">Outcomes you can take back to work</h2>
                <p className="mt-3 text-ink-muted">These are skills and work products, not promised promotions, raises, revenue, licenses, or clinical results. Results vary.</p>
                <ul className="mt-5 space-y-2.5">
                  {p.outcomes.map((o) => (
                    <li key={o} className="flex gap-3 text-ink">
                      <ArrowRight className="mt-1 size-4 shrink-0 text-[var(--accent)]" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        ) : null}

        {/* Programs */}
        <section id="programs" aria-labelledby="programs-h">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="programs-h" className="text-4xl text-ink">
              Programs and <em>courses</em>
            </h2>
            {courses.length ? (
              <Link href={`/courses/?school=${school.slug}`} className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
                Search these in the catalog <ArrowRight className="size-4" />
              </Link>
            ) : null}
          </div>
          {courses.length ? (
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => (
                <li key={c.slug}>
                  <CourseCard course={toSummary(c, school.name)} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-line bg-white p-10 text-center">
              <p className="font-display text-3xl text-ink">No courses listed yet</p>
              <p className="mt-2 text-ink-muted">No course in the current catalog is assigned to this school.</p>
            </div>
          )}
        </section>

        {/* Faculty */}
        <section id="faculty" aria-labelledby="faculty-h" className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
          <h2 id="faculty-h" className="text-4xl text-ink">
            Faculty
          </h2>
          <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
            <p className="text-sm font-bold tracking-[0.14em] text-brand-ink uppercase">Founder and lead author</p>
            <p className="mt-2 font-display text-2xl text-ink">
              <Claim status={site.founder.status as "pending"} reviewRef={site.founder.reviewRef}>
                {site.founder.titleAsShownOnLiveSites}
              </Claim>
            </p>
            {p.faculty ? <p className="mt-3 text-ink-muted">{p.faculty}</p> : null}
            <Link href="/about/#founder" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
              About the founder <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        {/* Admissions */}
        <section id="admissions" aria-labelledby="admissions-h" className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
          <h2 id="admissions-h" className="text-4xl text-ink">
            Admissions
          </h2>
          <div className="rounded-2xl bg-paper-deep p-6 sm:p-8">
            <p className="text-lg text-ink">Enrollment is open online. There is no application.</p>
            <p className="mt-2 text-ink-muted">
              {courses.length
                ? `Each course page links to its enrollment page on ${platformLabel(school.platform)}, where payment takes place.`
                : "Enrollment details will be added when this school lists courses."}
            </p>
            <Link href="/admissions/" className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
              How admissions work <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" aria-labelledby="contact-h" className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
          <h2 id="contact-h" className="text-4xl text-ink">
            Contact
          </h2>
          <div className="rounded-2xl bg-paper-deep p-6 sm:p-8">
            <p className="text-ink">All schools share one contact point.</p>
            <ul className="mt-3 space-y-1">
              <li>
                <a href={`mailto:${site.contact.email}`} className="inline-flex min-h-11 items-center font-semibold break-all text-ink underline underline-offset-2">
                  {site.contact.email}
                </a>
              </li>
              <li>
                <a href={site.contact.phoneHref} className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-2">
                  {site.contact.phone}
                </a>
              </li>
            </ul>
            <Link href="/contact/" className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
              Contact page <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        {/* Resources */}
        <section id="resources" aria-labelledby="resources-h">
          <h2 id="resources-h" className="text-4xl text-ink">
            Resources
          </h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["/programs/", "Programs by topic"],
              ["/online-learning/", "How online learning works"],
              ["/sign-in/", "Student sign-in"],
              ["/legal/disclosures/", "Disclosures"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5 font-semibold text-ink no-underline hover:shadow-md">
                  {label}
                  <ArrowUpRight className="size-4 text-[var(--accent)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {isStaging ? (
          <p className="review-only text-sm text-ink-muted">
            <ReviewTag label="Reviewer note" /> {school.mappingNote} Listed on: {school.listedOn.join(", ")}. Text source: {p.source}.
            {school.nameDecision ? ` ${school.nameDecision}` : ""}
            {school.approval ? ` Approved by ${school.approval.by} on ${school.approval.on}.` : ""}
            {school.liveSchoolPage ? (
              <>
                {" "}
                Current page:{" "}
                <a href={school.liveSchoolPage} className="break-all underline">
                  {school.liveSchoolPage}
                </a>
              </>
            ) : null}
          </p>
        ) : null}
      </div>
    </div>
  );
}
