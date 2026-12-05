import Link from "next/link";
import type { CSSProperties } from "react";
import { CourseCard, toSummary } from "@/components/course-card";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight, ArrowUpRight, AwardIcon, BookIcon, MonitorIcon, SearchIcon } from "@/components/icons";
import { CountUp } from "@/components/count-up";
import { ImageSlot } from "@/components/image-slot";
import { Marquee } from "@/components/marquee";
import { Claim, ReviewTag } from "@/components/review";
import { SchoolCard } from "@/components/school-card";
import { TrackTabs, type Track } from "@/components/track-tabs";
import { formatPrice } from "@/lib/format";
import { schoolStyle } from "@/lib/school-style";
import { about, coursesForSchool, getCourses, getSchool, getSchools, getTopicFamilies, site } from "@/lib/content";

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
  // Price range of the paid courses; free courses are counted separately
  const prices = courses.map((c) => c.priceUsd).filter((p) => p > 0);
  const freeCount = courses.length - prices.length;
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

  const families = getTopicFamilies().filter((f) => f.versions.length > 1);
  const stats: { value: string; count?: number; label: string }[] = [
    { value: String(courses.length), count: courses.length, label: "online courses" },
    { value: String(allSchools.length), count: allSchools.length, label: "named schools" },
    { value: String(families.length), count: families.length, label: "core topics in several versions" },
    {
      value: `${formatPrice(Math.min(...prices))}–${formatPrice(Math.max(...prices))}`,
      label: freeCount ? `price range, plus ${freeCount} free course${freeCount === 1 ? "" : "s"}` : "price range",
    },
  ];

  // Moving strip: the core topics, each marked with a school colour
  const accents = TRACKS.map((t) => schoolStyle(t.slug).accent);
  const marqueeItems = families.slice(0, 16).map((f, i) => ({ label: f.topic, color: accents[i % accents.length] }));

  // "Start here" cards in the reference site's service-card style; the first one is highlighted
  const pathways = [
    { href: "/courses/", title: "All courses", text: `Search and filter all ${courses.length} courses by school and price.`, cta: "Browse the catalog", icon: <SearchIcon /> },
    { href: "/programs/", title: "Programs by topic", text: "See each core topic and the audience versions it comes in.", cta: "Explore programs", icon: <BookIcon /> },
    { href: "/courses/?q=weekend", title: "Weekend intensives", text: `${intensives} longer programs, each with a certificate of completion.`, cta: "See the intensives", icon: <AwardIcon /> },
    { href: "/sign-in/", title: "Already enrolled", text: "Find the sign-in page for the platform where you enrolled.", cta: "Student sign-in", icon: <MonitorIcon /> },
  ];

  return (
    <>
      {/* ---------------- Hero: text and search, with an image mosaic ---------------- */}
      <section className="bg-hero-light relative overflow-hidden border-b border-line">
        <div aria-hidden="true" className="bg-grid-light pointer-events-none absolute inset-0" />
        {/* Soft drifting colour glows behind the hero */}
        <div aria-hidden="true" className="animate-drift pointer-events-none absolute -top-40 right-[10%] size-[32rem] rounded-full bg-brand/15 blur-[120px]" />
        <div aria-hidden="true" className="animate-drift pointer-events-none absolute -bottom-48 left-[-6rem] size-[30rem] rounded-full bg-violet/15 blur-[120px] [--d:-6s]" />
        <div aria-hidden="true" className="animate-drift pointer-events-none absolute top-1/3 left-1/2 size-[18rem] rounded-full bg-pink/10 blur-[100px] [--d:-11s]" />
        <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-12 sm:px-6 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div className="min-w-0">
              <p className="animate-rise inline-flex items-center gap-2 rounded-full bg-brand-tint px-3.5 py-1.5 text-sm font-semibold text-brand-ink">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
                <Claim status={site.brand.status as "pending"} reviewRef={site.brand.reviewRef}>
                  {site.brand.name}
                </Claim>
              </p>
              <h1 className="animate-rise mt-6 text-[2.6rem] text-ink [--d:100ms] min-[400px]:text-5xl sm:text-6xl lg:text-[3.75rem]">
                <Claim status={about().status as "approved" | "pending"} reviewRef="Tagline from GAU's Mission page; content/about.json">
                  Practical education for profits,{" "}
                  <em className="relative inline-block">
                    not prestige.
                    {/* Hand-drawn underline that draws itself after the headline appears */}
                    <svg aria-hidden="true" viewBox="0 0 300 14" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full overflow-visible">
                      <defs>
                        <linearGradient id="underline-g" x1="0" x2="1">
                          <stop offset="0" stopColor="#dc8215" />
                          <stop offset="0.6" stopColor="#ff5c9d" />
                          <stop offset="1" stopColor="#b57bff" />
                        </linearGradient>
                      </defs>
                      <path
                        className="draw-stroke"
                        d="M3 10 C 70 3, 140 2, 200 6 S 280 12, 297 5"
                        fill="none"
                        stroke="url(#underline-g)"
                        strokeWidth="5"
                        strokeLinecap="round"
                        pathLength={100}
                      />
                    </svg>
                  </em>
                </Claim>
              </h1>
              <p className="animate-rise mt-6 max-w-xl text-lg leading-relaxed text-ink-muted [--d:200ms]">
                {courses.length} online courses across {schoolsWithCourses} schools, for leaders, administrators, health
                services and tech-enabled teams. Find your course here, then enroll on Kajabi or Thinkific.
              </p>

              <form action="/courses/" method="get" role="search" aria-label="Search courses" className="animate-rise mt-9 max-w-xl [--d:300ms]">
                <div className="shadow-card flex items-center gap-2 rounded-xl border border-line bg-white p-1.5 pl-4 transition focus-within:border-brand-ink">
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
                  <button
                    type="submit"
                    className="min-h-12 shrink-0 btn-shine rounded-lg bg-brand-ink px-5 font-semibold text-white shadow-[0_8px_18px_-8px_rgb(168_95_12/0.7)] transition hover:bg-brand-press sm:px-6"
                  >
                    Search
                  </button>
                </div>
              </form>
              <p className="animate-rise mt-4 flex flex-wrap items-center gap-x-1 gap-y-2 text-sm text-ink-muted [--d:400ms]">
                <span className="mr-1">Try:</span>
                {SUGGESTIONS.map((s) => (
                  <Link
                    key={s}
                    href={`/courses/?q=${encodeURIComponent(s.toLowerCase())}`}
                    className="inline-flex min-h-8 items-center rounded-full border border-line bg-white px-3 text-ink-muted no-underline transition hover:border-brand-ink hover:text-brand-ink"
                  >
                    {s}
                  </Link>
                ))}
              </p>
            </div>

            {/* Image mosaic (illustrations until approved photographs exist) */}
            <div className="parallax-up grid min-w-0 grid-cols-2 gap-3 sm:gap-4">
              {/* Photos fade in one after another; the main photo slowly zooms and tilts toward the pointer;
                  the two small cards float gently */}
              <div className="animate-zoom-in col-span-2 [--d:150ms]">
                <MosaicCard
                  slot="home-hero"
                  href="/courses/"
                  caption={`Browse all ${courses.length} courses`}
                  className="aspect-[16/10]"
                  priority
                  tilt
                  kenburns
                  sizes="(min-width: 1024px) 560px, 100vw"
                />
              </div>
              <div className="animate-zoom-in [--d:320ms]">
                <MosaicCard slot="home-online" href="/online-learning/" caption="How online learning works" className="animate-float aspect-[4/3]" small sizes="(min-width: 1024px) 280px, 50vw" />
              </div>
              <div className="animate-zoom-in [--d:460ms]">
                <MosaicCard
                  slot="home-programs"
                  href="/programs/"
                  caption="Programs by topic"
                  className="animate-float aspect-[4/3]"
                  style={{ animationDelay: "-3.5s" }}
                  small
                  sizes="(min-width: 1024px) 280px, 50vw"
                />
              </div>
            </div>
          </div>

          {/* Stats */}
          <dl className="mt-14 grid grid-cols-2 gap-y-8 border-t border-line pt-10 md:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className={`px-1 ${i ? "md:border-l md:border-line md:pl-8" : ""}`}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className={`block font-display text-4xl sm:text-5xl ${i === 0 ? "text-brand-deep" : "text-ink"}`}>
                    {s.count !== undefined ? <CountUp value={s.count} /> : s.value}
                  </span>
                  <span className="mt-1 block text-sm text-ink-muted">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-12">
            <DisclosurePanel ids={["namesake", "no-credit"]} heading="What GAU is, and is not" />
          </div>
        </div>
      </section>

      {/* ---------------- Moving strip of core topics ---------------- */}
      <Marquee items={marqueeItems} />

      {/* ---------------- Start here: pathways ---------------- */}
      <section aria-labelledby="start-heading" className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="reveal max-w-2xl">
          <p className="inline-flex rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">Start here</p>
          <h2 id="start-heading" className="mt-3 text-4xl text-ink sm:text-5xl">
            Find your <em>way in</em>
          </h2>
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pathways.map((p, i) => {
            const highlight = i === 0;
            return (
              <li key={p.href} className="reveal">
                <Link
                  href={p.href}
                  data-spotlight={highlight ? "light" : ""}
                  data-tilt=""
                  className={`group relative isolate flex h-full flex-col items-center rounded-2xl border p-7 text-center no-underline duration-300 hover:-translate-y-1 [&>*]:relative ${
                    highlight
                      ? "glow-border border-brand-ink bg-brand-ink text-white shadow-[0_24px_44px_-20px_rgb(168_95_12/0.8)]"
                      : "shadow-card border-line bg-white text-ink hover:border-brand/60"
                  }`}
                >
                  {/* Hexagon icon badge, as on the reference site's service cards */}
                  <span
                    aria-hidden="true"
                    className={`grid size-16 place-items-center transition duration-300 [clip-path:polygon(25%_6%,75%_6%,100%_50%,75%_94%,25%_94%,0_50%)] group-hover:scale-110 [&_svg]:size-6 ${
                      highlight ? "bg-white text-brand-ink" : "bg-brand-tint text-brand-ink"
                    }`}
                  >
                    {p.icon}
                  </span>
                  <h3 className={`mt-5 text-lg font-bold ${highlight ? "text-white" : "text-ink"}`}>{p.title}</h3>
                  <p className={`mt-2 text-sm leading-relaxed ${highlight ? "text-white" : "text-ink-muted"}`}>{p.text}</p>
                  <span className="mt-auto pt-6">
                    <span
                      className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition ${
                        highlight ? "bg-white text-brand-ink" : "bg-brand-ink text-white group-hover:bg-brand-press"
                      }`}
                    >
                      {p.cta}
                      <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ---------------- Schools ---------------- */}
      <section aria-labelledby="schools-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="reveal flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="inline-flex rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">Our schools</p>
            <h2 id="schools-heading" className="mt-3 text-4xl text-ink sm:text-5xl">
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
        <section aria-labelledby="tracks-heading" className="on-dark bg-mesh relative overflow-hidden text-white">
          <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
          {/* Slowly drifting glows */}
          <div aria-hidden="true" className="animate-drift pointer-events-none absolute -top-24 -left-24 size-[28rem] rounded-full bg-brand/25 blur-[110px]" />
          <div aria-hidden="true" className="animate-drift pointer-events-none absolute -right-24 -bottom-32 size-[30rem] rounded-full bg-pink/20 blur-[120px] [--d:-8s]" />
          <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6">
            <div className="reveal grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr]">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-soft uppercase">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-400" />
                  Choose your track
                </p>
                <h2 id="tracks-heading" className="mt-3 text-4xl text-white sm:text-5xl">
                  One topic, <em className="text-gradient-brand pr-1">written for you</em>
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
              <p className="inline-flex rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">Featured</p>
              <h2 id="featured-heading" className="mt-3 text-4xl text-ink sm:text-5xl">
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
              <p className="inline-flex rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">How it works</p>
              <h2 id="steps-heading" className="mt-3 text-4xl text-ink sm:text-5xl">
                From the weekend to <em>Monday morning</em>
              </h2>
            </div>
            {steps.status !== "approved" ? <ReviewTag label="Wording from the live site, pending review" reviewRef="S7" /> : null}
          </div>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
            <div aria-hidden="true" className="draw-line absolute top-6 right-[12%] left-[12%] hidden h-0.5 bg-gradient-to-r from-brand/0 via-brand to-brand/0 md:block" />
            {steps.steps.map((step, i) => (
              <li key={step.title} className="reveal relative md:text-center">
                <span
                  aria-hidden="true"
                  className="relative grid size-12 place-items-center rounded-full bg-brand-ink font-display text-xl text-white shadow-[0_8px_18px_-8px_rgb(168_95_12/0.7)] ring-8 ring-paper-deep md:mx-auto"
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
        <div className="on-dark reveal relative overflow-hidden rounded-3xl text-white">
          <ImageSlot id="home-cta" className="absolute inset-0" sizes="(min-width: 1280px) 1216px, 100vw" position="center 40%" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-indigo-950/95 via-indigo-950/80 to-indigo-950/30" />
          <div className="relative px-6 py-16 sm:px-12 lg:py-20">
            <h2 className="max-w-2xl text-4xl text-white sm:text-5xl">
              Find the course <em className="text-gradient-brand pr-1">for your work</em>
            </h2>
            <p className="mt-5 max-w-xl text-lg text-white/75">Browse all {courses.length} courses by school, topic and price.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/courses/"
                className="inline-flex min-h-12 items-center gap-2 btn-shine rounded-lg bg-brand-ink px-7 font-semibold text-white no-underline shadow-[0_10px_24px_-10px_rgb(168_95_12/0.9)] transition hover:bg-brand-press"
              >
                Browse the catalog <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/admissions/"
                className="inline-flex min-h-12 items-center rounded-lg border border-white/30 px-7 font-semibold text-white no-underline transition hover:bg-white/10"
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
function MosaicCard({
  slot,
  href,
  caption,
  className,
  small = false,
  priority = false,
  sizes,
  style,
  tilt = false,
  kenburns = false,
}: {
  slot: string;
  href: string;
  caption: string;
  className?: string;
  small?: boolean;
  priority?: boolean;
  sizes?: string;
  style?: CSSProperties;
  /** Gentle 3D tilt toward the pointer (not combined with the float animation, which also moves the card) */
  tilt?: boolean;
  /** Very slow zoom on the photo */
  kenburns?: boolean;
}) {
  return (
    <Link
      href={href}
      style={style}
      data-tilt={tilt ? "" : undefined}
      className={`shadow-card group relative block overflow-hidden rounded-2xl no-underline ring-1 ring-black/5 ${className}`}
    >
      <ImageSlot
        id={slot}
        priority={priority}
        sizes={sizes}
        className={`absolute inset-0 transition duration-700 group-hover:scale-[1.03] ${kenburns ? "kenburns" : ""}`}
      />
      <span
        className={`absolute right-3 bottom-3 left-3 flex items-center justify-between gap-3 rounded-xl bg-white/95 text-ink shadow-lg backdrop-blur ${
          small ? "px-4 py-3 text-sm" : "px-5 py-4"
        }`}
      >
        <span className="relative font-semibold">
          <span aria-hidden="true" className="absolute -top-2 left-0 h-1 w-10 rounded-full bg-brand" />
          {caption}
        </span>
        <ArrowUpRight className="size-4 shrink-0 text-brand-ink transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  );
}
