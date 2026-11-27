import Link from "next/link";
import { CourseCard, toSummary } from "@/components/course-card";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight, ArrowUpRight, SearchIcon } from "@/components/icons";
import { ImageSlot } from "@/components/image-slot";
import { Claim, ReviewTag } from "@/components/review";
import { SchoolCard } from "@/components/school-card";
import { TrackTabs, type Track } from "@/components/track-tabs";
import { formatPrice } from "@/lib/format";
import { schoolStyle } from "@/lib/school-style";
import { coursesForSchool, getCourses, getSchool, getSchools, getTopicFamilies, site } from "@/lib/content";

// The four audience tracks: the same core topics, written for different readers
const TRACKS: { slug: string; label: string }[] = [
  { slug: "iulhd", label: "Leaders and teams" },
  { slug: "guhs", label: "Health services" },
  { slug: "aeit", label: "Tech-enabled teams" },
  { slug: "aacela", label: "Executive administrators" },
];

// Search suggestions are real topics from the catalog (not a popularity ranking)
const SUGGESTIONS = ["Decision rights", "Handoffs", "After-action reviews", "Cash flow"];

function numberWord(n: number): string {
  const words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  return words[n] ?? String(n);
}

export default function HomePage() {
  const courses = getCourses();
  const allSchools = getSchools().map((s) => ({ school: s, count: coursesForSchool(s.slug).length }));
  const schoolsWithCourses = allSchools.filter((s) => s.count > 0).length;
  // Featured = the courses the live sites feature today (no new selection is made here)
  const featured = courses.filter((c) => c.featuredOnLiveSite);
  const intensives = courses.filter((c) => c.typeLabel === "Certification").length;
  const prices = courses.map((c) => c.priceUsd);
  const steps = site.enrollmentSteps;

  const tracks: Track[] = TRACKS.flatMap(({ slug, label }) => {
    const school = getSchool(slug);
    const list = coursesForSchool(slug);
    if (!school || !list.length) return [];
    return [
      {
        schoolSlug: slug,
        label,
        schoolName: school.name,
        accent: schoolStyle(slug).accent,
        count: list.length,
        courses: list.slice(0, 6).map((c) => ({ slug: c.slug, title: c.title, priceUsd: c.priceUsd })),
      },
    ];
  });

  const stats = [
    { value: String(courses.length), label: "online courses" },
    { value: String(allSchools.length), label: "named schools" },
    { value: String(getTopicFamilies().filter((f) => f.versions.length > 1).length), label: "core topics in several versions" },
    { value: `${formatPrice(Math.min(...prices))}–${formatPrice(Math.max(...prices))}`, label: "price range" },
  ];

  const pathways = [
    { href: "/courses/", title: "All courses", text: `Search and filter all ${courses.length} courses by school and price.`, cta: "Browse the catalog", tone: "bg-navy-900" },
    { href: "/programs/", title: "Programs by topic", text: "See each core topic and the audience versions it comes in.", cta: "Explore programs", tone: "bg-[#173563]" },
    { href: "/courses/?q=weekend", title: "Weekend intensives", text: `${intensives} longer programs, each with a certificate of completion.`, cta: "See the intensives", tone: "bg-[#5a1724]" },
    { href: "/sign-in/", title: "Already enrolled", text: "Find the sign-in page for the platform where you enrolled.", cta: "Student sign-in", tone: "bg-[#0b4a38]" },
  ];

  return (
    <>
      {/* ---------------- Hero: text and search, with an image mosaic ---------------- */}
      <section className="on-dark bg-mesh relative overflow-hidden text-white">
        <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-12 sm:px-6 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-sm text-white/85 backdrop-blur">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
                <Claim status={site.brand.status as "pending"} reviewRef={site.brand.reviewRef}>
                  {site.brand.name}
                </Claim>
              </p>
              <h1 className="mt-7 text-[2.9rem] text-white min-[400px]:text-[3.4rem] sm:text-7xl lg:text-[5.2rem]">
                <Claim status="pending" reviewRef="Tagline from the live site; S7 review">
                  Practical education for profits, <em className="text-gradient-gold pr-1">not prestige.</em>
                </Claim>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
                {courses.length} online courses across {schoolsWithCourses} schools, for leaders, administrators, health
                services and tech-enabled teams. Find your course here, then enroll on Kajabi or Thinkific.
              </p>

              <form action="/courses/" method="get" role="search" aria-label="Search courses" className="mt-9 max-w-xl">
                <div className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-[0_20px_60px_-15px_rgb(0_0_0/0.6)] ring-1 ring-white/20">
                  <SearchIcon className="size-5 shrink-0 text-ink-muted" />
                  <label htmlFor="hero-q" className="sr-only">
                    Search courses
                  </label>
                  <input
                    id="hero-q"
                    name="q"
                    type="search"
                    placeholder="What do you want to learn?"
                    className="min-h-12 min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-ink-muted/80 focus:outline-none"
                  />
                  <button type="submit" className="min-h-12 shrink-0 rounded-full bg-navy-900 px-5 font-semibold text-white transition hover:bg-navy-700 sm:px-6">
                    Search
                  </button>
                </div>
              </form>
              <p className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-2 text-sm text-white/60">
                <span className="mr-1">Try:</span>
                {SUGGESTIONS.map((s) => (
                  <Link
                    key={s}
                    href={`/courses/?q=${encodeURIComponent(s.toLowerCase())}`}
                    className="inline-flex min-h-8 items-center rounded-full border border-white/15 px-3 text-white/80 no-underline transition hover:border-white/40 hover:text-white"
                  >
                    {s}
                  </Link>
                ))}
              </p>
            </div>

            {/* Image mosaic (illustrations until approved photographs exist) */}
            <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4">
              <MosaicCard slot="home-hero" href="/courses/" caption={`Browse all ${courses.length} courses`} className="col-span-2 aspect-[16/10]" />
              <MosaicCard slot="home-online" href="/online-learning/" caption="How online learning works" className="aspect-[4/3]" small />
              <MosaicCard slot="home-programs" href="/programs/" caption="Programs by topic" className="aspect-[4/3]" small />
            </div>
          </div>

          {/* Stats */}
          <dl className="mt-14 grid grid-cols-2 gap-y-8 border-t border-white/10 pt-10 md:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className={`px-1 ${i ? "md:border-l md:border-white/10 md:pl-8" : ""}`}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block font-display text-4xl text-white sm:text-5xl">{s.value}</span>
                  <span className="mt-1 block text-sm text-white/60">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-12">
            <DisclosurePanel ids={["namesake", "no-credit"]} heading="What GAU is, and is not" tone="dark" />
          </div>
        </div>
      </section>

      {/* ---------------- Start here: pathways ---------------- */}
      <section aria-labelledby="start-heading" className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="reveal max-w-2xl">
          <p className="text-sm font-medium tracking-[0.16em] text-gold-ink uppercase">Start here</p>
          <h2 id="start-heading" className="mt-3 text-5xl text-ink sm:text-6xl">
            Find your <em>way in</em>
          </h2>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pathways.map((p, i) => (
            <li key={p.href} className="reveal">
              <Link
                href={p.href}
                className={`on-dark group relative flex h-full min-h-64 flex-col overflow-hidden rounded-3xl ${p.tone} p-7 text-white no-underline transition hover:-translate-y-1`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full opacity-40 blur-[2px] transition-transform duration-500 group-hover:scale-110"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${["#c9a45c", "#5f8fd6", "#c86a7a", "#3fa37f"][i]} 0 2px, transparent 2.5px) 0 0/9px 9px`,
                  }}
                />
                <h3 className="relative font-display text-4xl font-normal tracking-tight text-white">{p.title}</h3>
                <p className="relative mt-3 text-white/75">{p.text}</p>
                <span className="relative mt-auto inline-flex items-center gap-2 pt-8 text-sm font-semibold text-gold-soft">
                  {p.cta}
                  <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- Schools ---------------- */}
      <section aria-labelledby="schools-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="reveal flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium tracking-[0.16em] text-gold-ink uppercase">Our schools</p>
            <h2 id="schools-heading" className="mt-3 text-5xl text-ink sm:text-6xl">
              {numberWord(allSchools.length)} schools, <em>one catalog</em>
            </h2>
            <p className="mt-4 text-lg text-ink-muted">
              The flagship and six named schools, each writing for a different audience. School names are used as
              namesakes only.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ReviewTag label="School list pending classification" reviewRef="Q2; S2 register" />
            <Link href="/schools/" className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
              All schools <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {allSchools.map(({ school, count }, i) => (
            <li key={school.slug} className={`reveal ${i === 0 ? "md:col-span-2" : ""}`}>
              <SchoolCard school={school} count={count} featured={i === 0} />
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- Tracks ---------------- */}
      {tracks.length ? (
        <section aria-labelledby="tracks-heading" className="on-dark relative overflow-hidden bg-navy-950 text-white">
          <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
          <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-0 size-[36rem] rounded-full bg-emerald/30 blur-[120px]" />
          <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6">
            <div className="reveal grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr]">
              <div className="min-w-0">
                <p className="text-sm font-medium tracking-[0.16em] text-gold uppercase">Choose your track</p>
                <h2 id="tracks-heading" className="mt-3 text-5xl text-white sm:text-6xl">
                  One topic, <em className="text-gradient-gold pr-1">written for you</em>
                </h2>
                <p className="mt-5 text-lg text-white/70">
                  Many core topics come in versions for different audiences. Pick yours to see the courses written for
                  your work.
                </p>
              </div>
              <TrackTabs tracks={tracks} />
            </div>
          </div>
        </section>
      ) : null}

      {/* ---------------- Featured ---------------- */}
      {featured.length ? (
        <section aria-labelledby="featured-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <div className="reveal flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-sm font-medium tracking-[0.16em] text-gold-ink uppercase">Featured</p>
              <h2 id="featured-heading" className="mt-3 text-5xl text-ink sm:text-6xl">
                Featured <em>courses</em>
              </h2>
            </div>
            <ReviewTag label="Same picks as the live sites; lead offers not yet chosen" reviewRef="S6 sequence" />
          </div>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((c) => (
              <li key={c.slug} className="reveal">
                <CourseCard course={toSummary(c, getSchool(c.schoolSlug)?.name ?? null)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ---------------- How it works ---------------- */}
      <section aria-labelledby="steps-heading" className="border-y border-line bg-paper-deep">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <div className="reveal flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-sm font-medium tracking-[0.16em] text-gold-ink uppercase">How it works</p>
              <h2 id="steps-heading" className="mt-3 text-5xl text-ink sm:text-6xl">
                From the weekend to <em>Monday morning</em>
              </h2>
            </div>
            {steps.status !== "approved" ? <ReviewTag label="Wording from the live site, pending review" reviewRef="S7" /> : null}
          </div>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
            <div aria-hidden="true" className="absolute top-6 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-gold/0 via-gold to-gold/0 md:block" />
            {steps.steps.map((step, i) => (
              <li key={step.title} className="reveal relative md:text-center">
                <span
                  aria-hidden="true"
                  className="relative grid size-12 place-items-center rounded-full bg-navy-900 font-display text-xl text-gold ring-8 ring-paper-deep md:mx-auto"
                >
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg text-ink">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-2 text-ink-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- Closing call to action ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="on-dark reveal relative overflow-hidden rounded-[2rem] text-white">
          <ImageSlot id="institutions-hero" className="absolute inset-0" labelPosition="bottom-left" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/30" />
          <div className="relative px-6 py-16 sm:px-12 lg:py-20">
            <h2 className="max-w-2xl text-5xl text-white sm:text-6xl">
              Find the course <em className="text-gradient-gold pr-1">for your work</em>
            </h2>
            <p className="mt-5 max-w-xl text-lg text-white/75">Browse all {courses.length} courses by school, topic and price.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/courses/"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-7 font-semibold text-navy-950 no-underline transition hover:bg-gold-soft"
              >
                Browse the catalog <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/admissions/"
                className="inline-flex min-h-12 items-center rounded-full border border-white/25 px-7 font-semibold text-white no-underline transition hover:bg-white/10"
              >
                How enrollment works
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/** A picture with a caption card and gold accent bar, linking to a section of the site. */
function MosaicCard({ slot, href, caption, className, small = false }: { slot: string; href: string; caption: string; className?: string; small?: boolean }) {
  return (
    <Link href={href} className={`group relative block overflow-hidden rounded-3xl no-underline ring-1 ring-white/10 ${className}`}>
      <ImageSlot id={slot} className="absolute inset-0 transition duration-700 group-hover:scale-[1.03]" />
      <span
        className={`absolute right-3 bottom-3 left-3 flex items-center justify-between gap-3 rounded-2xl bg-white/95 text-ink shadow-lg backdrop-blur ${
          small ? "px-4 py-3 text-sm" : "px-5 py-4"
        }`}
      >
        <span className="relative font-semibold">
          <span aria-hidden="true" className="absolute -top-2 left-0 h-1 w-10 rounded-full bg-gold" />
          {caption}
        </span>
        <ArrowUpRight className="size-4 shrink-0 text-gold-ink transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  );
}
