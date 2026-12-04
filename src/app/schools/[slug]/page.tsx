import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CourseCard, toSummary } from "@/components/course-card";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { ImageSlot } from "@/components/image-slot";
import { Monogram } from "@/components/monogram";
import { Claim, Pending, ReviewTag } from "@/components/review";
import { coursesForSchool, getSchool, getSchools, platformLabel, site } from "@/lib/content";
import { formatPrice } from "@/lib/format";
import { accentVars, schoolStyle } from "@/lib/school-style";
import { isStaging } from "@/lib/site-mode";

export const dynamicParams = false;

export function generateStaticParams() {
  const schools = getSchools();
  if (!schools.length) throw new Error("No school is approved for publication yet (Q2). Nothing to build.");
  return schools.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/schools/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const school = getSchool(slug);
  return school ? { title: school.name, description: `Profile, programs and courses of ${school.name}.` } : {};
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
    ["Learning platform", courses.length ? platformLabel(school.platform) : "Not yet assigned"],
    ["Formats", formats.length ? formats.join(", ") : "To be confirmed"],
  ];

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
              {school.audience ? <p className="mt-5 text-xl text-ink-muted">Courses for {school.audience.toLowerCase()}.</p> : null}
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
              <Pending what="school overview, mission and academic focus" reviewRef="S5 page requirements; Q2">
                Written once Dr. Davidson confirms this school’s classification and approves its description.
              </Pending>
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
          <div className="space-y-4">
            {courses.length ? (
              <p className="text-ink-muted">
                The current course listings name{" "}
                <Claim status={site.founder.status as "pending"} reviewRef={site.founder.reviewRef}>
                  {site.founder.name}
                </Claim>{" "}
                as the instructor.
              </p>
            ) : null}
            <Pending what="faculty profiles, titles and credentials" reviewRef="R-10 credential verification" />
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
          <Pending what="school contact details" reviewRef="S5 sitemap; to be confirmed by Dr. Davidson" />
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
            <ReviewTag label="Reviewer note" /> {school.mappingNote} Listed on: {school.listedOn.join(", ")}.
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
