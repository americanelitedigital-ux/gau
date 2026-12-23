import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CourseCard, toSummary } from "@/components/course-card";
import { DisclosurePanel } from "@/components/disclosure";
import {
  ArrowRight,
  ArrowUpRight,
  AwardIcon,
  BookIcon,
  BuildingIcon,
  CheckCircle,
  ClockIcon,
  MonitorIcon,
  SearchIcon,
} from "@/components/icons";
import { CountUp } from "@/components/count-up";
import { GalleryIntro } from "@/components/gallery-intro";
import { GalleryStage } from "@/components/gallery-stage";
import { ImageSlot } from "@/components/image-slot";
import { InstitutionFamily } from "@/components/institution-family";
import { Marquee } from "@/components/marquee";
import { Claim } from "@/components/review";
import { SchoolCard } from "@/components/school-card";
import { TrackTabs, type Track } from "@/components/track-tabs";
import { formatPrice } from "@/lib/format";
import { getGallery } from "@/lib/gallery";
import { jsonLd, pageMeta, SITE_URL } from "@/lib/seo";
import { schoolStyle } from "@/lib/school-style";
import { coursesForSchool, getCourses, getSchool, getSchools, getTopicFamilies, home, site } from "@/lib/content";

// Homepage copy: the client's own text (content/home.json, supplied 13 Dec 2026). Layout brief of 10 Dec 2026: lead with
// the educational offerings and benefits in the top third, and put the disclaimers at the bottom, linked from the top.

// The four audience tracks: the same core topics, written for different readers
const TRACKS: { slug: string; label: string }[] = [
  { slug: "iulhd", label: "Leaders and teams" },
  { slug: "guhs", label: "Health services" },
  { slug: "aeit", label: "Tech-enabled teams" },
  { slug: "aacela", label: "Executive administrators" },
];

// One icon per goal in "Who we are" (content/home.json), in the same order
const GOAL_ICONS = [BookIcon, ArrowUpRight, CheckCircle, AwardIcon, MonitorIcon, BuildingIcon];

export const metadata: Metadata = pageMeta({ description: home().intro, path: "/" });

/** Who GAU is, for search engines: only facts already shown on this site (name, address, logo, email, phone). */
function organizationData() {
  const s = site;
  return [
    {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      name: s.brand.name,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon.png`,
      description: home().intro,
      email: s.contact.email,
      telephone: s.contact.phone,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: s.brand.name,
      url: `${SITE_URL}/`,
      potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/courses/?q={search_term_string}`, "query-input": "required name=search_term_string" },
    },
  ];
}

export default function HomePage() {
  const h = home();
  // Headline emphasis split so the hand-drawn underline spans only its last two words
  const emphasisWords = h.headline.emphasis.split(" ");
  const emphasisStart = emphasisWords.slice(0, -2).join(" ");
  const emphasisEnd = emphasisWords.slice(-2).join(" ");
  const courses = getCourses();
  const allSchools = getSchools().map((s) => ({
    school: s,
    count: coursesForSchool(s.slug).length,
  }));
  // All GAU institutions (content/home.json), not only the schools with courses
  const institutionCount = h.structure.groups.reduce((n, g) => n + g.items.length, 0);
  // Featured = the courses the live sites feature today (no new selection is made here)
  const featured = courses.filter((c) => c.featuredOnLiveSite);
  const intensives = courses.filter((c) => c.typeLabel === "Certification").length;
  // Price range of the paid courses; free courses are counted separately
  const prices = courses.map((c) => c.priceUsd).filter((p) => p > 0);
  const freeCount = courses.length - prices.length;
  const steps = site.enrollmentSteps;
  const gallery = getGallery();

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
    {
      value: String(courses.length),
      count: courses.length,
      label: "online courses",
    },
    {
      value: String(institutionCount),
      count: institutionCount,
      label: "educational institutions",
    },
    {
      value: String(families.length),
      count: families.length,
      label: "core topics in several versions",
    },
    {
      value: `${formatPrice(Math.min(...prices))}–${formatPrice(Math.max(...prices))}`,
      label: freeCount ? `price range, plus ${freeCount} free course${freeCount === 1 ? "" : "s"}` : "price range",
    },
  ];

  // Moving strip: the core topics, each marked with a school colour
  const accents = TRACKS.map((t) => schoolStyle(t.slug).accent);
  const marqueeItems = families.slice(0, 16).map((f, i) => ({ label: f.topic, color: accents[i % accents.length] }));

  // Ways in: the offerings, each linking to where it is listed; the first one is highlighted
  const pathways = [
    {
      href: "/courses/",
      title: "All courses",
      text: `Search and filter all ${courses.length} online courses by school and price.`,
      cta: "Browse the catalog",
      icon: <SearchIcon />,
    },
    {
      href: "/programs/",
      title: "Programs by topic",
      text: "See each core topic and the audience versions it comes in.",
      cta: "Explore programs",
      icon: <BookIcon />,
    },
    {
      href: "/weekend-university/",
      title: "Weekend University",
      text: `${intensives} weekend intensive programs, each with a certificate of completion.`,
      cta: "See the intensives",
      icon: <ClockIcon />,
    },
    {
      href: "/free-education/",
      title: "Free education",
      text: "Start without paying: take a free course first, then choose your next one.",
      cta: "Start free",
      icon: <AwardIcon />,
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organizationData()) }} />
      {/* ---------------- Hero: the campus banner, clear at the top so the building and its name are in full view; GAU's
          promise stands at its foot, with the calls to action, search and the offerings at a glance ---------------- */}
      <section className="hero on-dark relative isolate overflow-hidden bg-night text-white">
        <div className="hero-picture absolute inset-x-0 top-0 -z-10 overflow-hidden">
          <ImageSlot id="home-scene" priority sizes="(min-width: 1024px) 120vw, (min-width: 640px) 222vw, 293vw" position="37% 0%" className="hero-scene absolute inset-0" />
          <div aria-hidden="true" className="hero-shade pointer-events-none absolute inset-0" />
        </div>
        <span aria-hidden="true" className="absolute top-3 right-3 rounded bg-night/75 px-2 py-0.5 text-xs text-white">
          AI illustration
        </span>
        <div className="hero-words mx-auto max-w-7xl px-4 pb-10 sm:px-6">
          {/* On wide screens the same words already stand in the bar at the top of the page */}
          <p className="animate-rise text-base font-medium text-white sm:text-lg lg:hidden">{h.identity}</p>
          <h1 className="animate-rise mt-2 text-[clamp(2.1rem,10.6vw,3.75rem)] leading-[1.06] text-balance text-white [--d:100ms] sm:text-6xl xl:text-[3.6rem]">
            <Claim
              status={h.status as "approved" | "pending"}
              reviewRef="Homepage copy supplied by GAU; content/home.json"
            >
              {h.headline.lead} {/* The underline sits under the last two words, which never wrap apart */}
              <em>
                {emphasisStart}{" "}
                <span className="relative inline-block whitespace-nowrap">
                  {emphasisEnd}
                  {/* Hand-drawn underline that draws itself after the headline appears */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 300 14"
                    preserveAspectRatio="none"
                    className="absolute -bottom-2 left-0 h-3 w-full overflow-visible"
                  >
                    <path
                      className="draw-stroke"
                      d="M3 10 C 70 3, 140 2, 200 6 S 280 12, 297 5"
                      fill="none"
                      stroke="var(--color-brand)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      pathLength={100}
                    />
                  </svg>
                </span>
              </em>
            </Claim>
          </h1>
          <div data-hero-main="" className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.45fr_1fr] lg:gap-14">
            <div className="min-w-0">
              <p className="animate-rise text-lg font-semibold text-white [--d:150ms]">{h.tagline}</p>
              <p className="animate-rise mt-2 max-w-3xl text-lg leading-relaxed text-white [--d:200ms]">{h.intro}</p>

              {/* The three calls to action from GAU's copy */}
              <div className="animate-rise mt-6 flex flex-wrap gap-3 [--d:250ms]">
                <CtaLink href="/courses/" primary dark>
                  {h.ctas.start}
                </CtaLink>
                <CtaLink href="/schools/" dark>
                  {h.ctas.schools}
                </CtaLink>
                <CtaLink href="/programs/" dark>
                  {h.ctas.programs}
                </CtaLink>
              </div>
            </div>

            <form
              action="/courses/"
              method="get"
              role="search"
              aria-label="Search courses"
              className="animate-rise max-w-xl [--d:300ms] lg:-mt-2 lg:max-w-none"
            >
              <div className="flex items-center gap-2 rounded-lg bg-white p-1.5 pl-4 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.7)] focus-within:ring-3 focus-within:ring-brand-soft">
                <SearchIcon className="size-5 shrink-0 text-ink-muted" />
                <label htmlFor="hero-q" className="sr-only">
                  Search courses
                </label>
                <input
                  id="hero-q"
                  name="q"
                  type="search"
                  placeholder="What do you want to learn?"
                  className="min-h-12 min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-ink-muted focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-12 shrink-0 rounded-md bg-indigo-900 px-5 font-semibold text-white transition hover:bg-indigo-800 sm:px-6"
                >
                  Search
                </button>
              </div>
            </form>
          </div>

          {/* Three ways in */}
          <ul className="mt-10 grid gap-3 lg:grid-cols-3">
            <HeroTile slot="home-hero" href="/courses/" caption={`Browse all ${courses.length} courses`} delay="[--d:350ms]" />
            <HeroTile slot="home-online" href="/online-learning/" caption="How online learning works" delay="[--d:450ms]" />
            <HeroTile slot="home-programs" href="/programs/" caption="Programs by topic" delay="[--d:550ms]" />
          </ul>

          {/* The offerings at a glance */}
          <dl className="mt-10 grid grid-cols-2 gap-y-8 border-t border-white/35 pt-8 md:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className={`px-1 ${i ? "md:border-l md:border-white/35 md:pl-8" : ""}`}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block font-display text-4xl text-gold-light sm:text-5xl">
                    {s.count !== undefined ? <CountUp value={s.count} /> : s.value}
                  </span>
                  <span className="mt-1 block text-sm font-medium text-white">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
          {/* The disclaimers sit at the bottom of the page; this link keeps them one step away */}
          <p className="mt-8 text-sm text-white">
            Online, non-degree professional certificate courses.{" "}
            <a href="#important-information" className="font-semibold text-white underline underline-offset-2 hover:text-brand-soft">
              Important information about GAU
            </a>
          </p>
        </div>
      </section>

      {/* ---------------- Who we are: what the education is for ---------------- */}
      <section aria-labelledby="who-heading" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
          <div className="reveal min-w-0">
            <p className="text-lg text-brand-ink">
              {site.brand.name}
            </p>
            <h2 id="who-heading" className="mt-3 text-4xl text-ink sm:text-5xl">
              {h.who.heading}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-muted">{h.who.paragraph}</p>
          </div>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {h.who.goals.map((g, i) => {
              const Icon = GOAL_ICONS[i] ?? CheckCircle;
              return (
                <li key={g} className="reveal flex items-start gap-4 border-t border-line py-5">
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand-ink [&_svg]:size-5"
                  >
                    <Icon />
                  </span>
                  <span className="pt-1.5 text-lg leading-snug text-ink">{g}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ---------------- Moving strip of core topics ---------------- */}
      <div className="mt-20">
        <Marquee items={marqueeItems} />
      </div>

      {/* ---------------- Ways in: the educational offerings ---------------- */}
      <section aria-labelledby="start-heading" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="reveal max-w-2xl">
          <p className="text-lg text-brand-ink">
            What you can study
          </p>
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
                  {/* Hexagon icon badge */}
                  <span
                    aria-hidden="true"
                    className={`grid size-16 place-items-center transition duration-300 [clip-path:polygon(25%_6%,75%_6%,100%_50%,75%_94%,25%_94%,0_50%)] group-hover:scale-110 [&_svg]:size-6 ${
                      highlight ? "bg-white text-brand-ink" : "bg-brand-tint text-brand-ink"
                    }`}
                  >
                    {p.icon}
                  </span>
                  <h3 className={`mt-5 text-lg font-bold ${highlight ? "text-white" : "text-ink"}`}>{p.title}</h3>
                  <p className={`mt-2 text-sm leading-relaxed ${highlight ? "text-white" : "text-ink-muted"}`}>
                    {p.text}
                  </p>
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

      {/* ---------------- Illustration gallery: every picture supplied, in one slow journey (content/gallery.json) ---------------- */}
      <section aria-labelledby="gallery-heading" className="on-dark mt-28 bg-night text-white">
        <GalleryIntro id="gallery-heading" />
        <GalleryStage {...gallery} />
        <p className="pb-16 text-center">
          <Link
            href="/gallery/"
            className="inline-flex min-h-12 items-center gap-2 font-semibold text-brand-soft underline underline-offset-4 hover:text-white"
          >
            See all {gallery.pictures.length} pictures by name <ArrowRight className="size-4" />
          </Link>
        </p>
      </section>

      {/* ---------------- Educational philosophy ---------------- */}
      <section aria-labelledby="philosophy-heading" className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="reveal grid grid-cols-1 gap-8 rounded-3xl bg-paper-deep p-6 sm:p-10 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:gap-14">
          <div className="min-w-0">
            <h2 id="philosophy-heading" className="text-4xl text-ink sm:text-5xl">
              {h.philosophy.heading}
            </h2>
            <div className="mt-5 space-y-4 text-lg text-ink-muted">
              {h.philosophy.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </div>
          <p className="shadow-card rounded-2xl border-l-4 border-brand bg-white p-6 font-display text-2xl leading-snug text-ink sm:text-3xl">
            {h.philosophy.roi}
          </p>
        </div>
      </section>

      {/* ---------------- Our family of institutions: the client's list of 20 Dec 2026 (content/home.json) ---------------- */}
      <div className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <InstitutionFamily note={false} />
      </div>

      {/* ---------------- The alliance: GAU's universities and schools ---------------- */}
      <section aria-labelledby="schools-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="reveal flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 id="schools-heading" className="text-4xl text-ink sm:text-5xl">
              {h.alliance.heading}
            </h2>
            <p className="mt-4 text-lg text-ink-muted">{h.alliance.objective}</p>
            <p className="mt-4 text-xl font-semibold text-ink">{h.alliance.online}</p>
          </div>
          <Link
            href="/schools/"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline"
          >
            {h.ctas.schools} <ArrowRight className="size-4" />
          </Link>
        </div>
        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {allSchools.map(({ school, count }, i) => (
            <li key={school.slug} className={`reveal ${i < 2 ? "md:col-span-2" : ""}`}>
              <SchoolCard school={school} count={count} featured={i === 0} />
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- Mission and vision ---------------- */}
      <section aria-label="Mission and vision" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          {[h.mission, h.vision].map((m) => (
            <div key={m.heading} className="reveal border-t-2 border-brand pt-7">
              <h2 className="text-3xl text-ink sm:text-4xl">{m.heading}</h2>
              <p className="mt-4 text-xl leading-relaxed text-ink-muted">{m.statement}</p>
            </div>
          ))}
        </div>
        <Link
          href="/about/"
          className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline"
        >
          About GAU and our founder <ArrowRight className="size-4" />
        </Link>
      </section>

      {/* ---------------- Education for the real world, and how enrollment works ---------------- */}
      <section aria-labelledby="steps-heading" className="border-y border-line bg-paper-deep">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
          <div className="reveal grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:gap-14">
            <div className="min-w-0">
              <h2 id="steps-heading" className="text-4xl text-ink sm:text-5xl">
                {h.realWorld.heading}
              </h2>
              <div className="mt-5 space-y-3 text-lg text-ink-muted">
                {h.realWorld.paragraphs.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </div>
            </div>
            <p className="rounded-2xl border-l-4 border-brand bg-white p-6 font-display text-2xl leading-snug text-ink shadow-card sm:text-3xl">
              {h.realWorld.slogan} <em>{h.realWorld.emphasis}</em>
            </p>
          </div>
          <h3 className="mt-16 font-display text-3xl font-normal text-ink">How enrollment works</h3>
          <ol className="relative mt-8 grid gap-10 md:grid-cols-4 md:gap-6">
            <div
              aria-hidden="true"
              className="draw-line absolute top-6 right-[12%] left-[12%] hidden h-0.5 bg-gradient-to-r from-brand/0 via-brand to-brand/0 md:block"
            />
            {steps.steps.map((step, i) => (
              <li key={step.title} className="reveal relative md:text-center">
                <span
                  aria-hidden="true"
                  className="relative grid size-12 place-items-center rounded-full bg-brand-ink font-display text-xl text-white shadow-[0_8px_18px_-8px_rgb(168_95_12/0.7)] ring-8 ring-paper-deep md:mx-auto"
                >
                  {i + 1}
                </span>
                <h4 className="mt-5 text-lg text-ink">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </h4>
                <p className="mt-2 text-ink-muted">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap gap-3">
            <CtaLink href="/weekend-university/" primary>
              See the weekend intensives
            </CtaLink>
            <CtaLink href="/admissions/">Admissions and FAQ</CtaLink>
          </div>
        </div>
      </section>

      {/* ---------------- Tracks ---------------- */}
      {tracks.length ? (
        <section aria-labelledby="tracks-heading" className="on-dark bg-mesh relative overflow-hidden text-white">
          <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0" />
          {/* Slowly drifting glows */}
          <div
            aria-hidden="true"
            className="animate-drift pointer-events-none absolute -top-24 -left-24 size-[28rem] rounded-full bg-brand/25 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="animate-drift pointer-events-none absolute -right-24 -bottom-32 size-[30rem] rounded-full bg-pink/20 blur-[120px] [--d:-8s]"
          />
          <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6">
            <div className="reveal grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr]">
              <div className="min-w-0">
                <p className="text-lg text-brand-soft">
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
              <p className="text-lg text-brand-ink">
                Featured
              </p>
              <h2 id="featured-heading" className="mt-3 text-4xl text-ink sm:text-5xl">
                Featured <em>courses</em>
              </h2>
            </div>
            <Link
              href="/courses/"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline"
            >
              All {courses.length} courses <ArrowRight className="size-4" />
            </Link>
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

      {/* ---------------- Closing call to action ---------------- */}
      <section className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6">
        <div className="on-dark reveal relative overflow-hidden rounded-3xl text-white">
          <ImageSlot
            id="home-cta"
            className="absolute inset-0"
            sizes="(min-width: 1280px) 1216px, 100vw"
            position="center 40%"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-indigo-950/95 via-indigo-950/80 to-indigo-950/30"
          />
          <div className="relative px-6 py-16 sm:px-12 lg:py-20">
            <h2 className="max-w-2xl text-4xl text-white sm:text-5xl">{h.closing.heading}</h2>
            <div className="mt-5 max-w-xl space-y-2 text-lg text-white/85">
              {h.closing.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
            <p className="mt-6 max-w-xl font-display text-2xl text-gradient-brand">{h.closing.subheading}</p>
            <p className="mt-3 max-w-xl text-sm font-bold tracking-[0.08em] text-white uppercase">{h.closing.slogan}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <CtaLink href="/courses/" primary>
                {h.ctas.start}
              </CtaLink>
              <CtaLink href="/schools/" dark>
                {h.ctas.schools}
              </CtaLink>
              <CtaLink href="/programs/" dark>
                {h.ctas.programs}
              </CtaLink>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Important information: the disclaimers, at the bottom and linked from the hero ---------------- */}
      <section
        id="important-information"
        aria-labelledby="important-heading"
        className="scroll-mt-24 mx-auto max-w-7xl px-4 pb-20 sm:px-6"
      >
        <h2 id="important-heading" className="text-2xl text-ink">
          Important information
        </h2>
        <div className="mt-5 grid gap-4">
          <DisclosurePanel ids={["transparency"]} heading="Our commitment to educational transparency" />
          <DisclosurePanel ids={["namesake", "no-credit", "results"]} heading="What GAU is, and is not" />
        </div>
        <p className="mt-4 text-sm text-ink-muted">
          <Link
            href="/legal/disclosures/"
            className="font-semibold text-ink underline underline-offset-2 hover:text-brand-ink"
          >
            Read all disclosures
          </Link>{" "}
          ·{" "}
          <Link
            href="/legal/terms/"
            className="font-semibold text-ink underline underline-offset-2 hover:text-brand-ink"
          >
            Terms
          </Link>{" "}
          ·{" "}
          <Link
            href="/legal/refunds/"
            className="font-semibold text-ink underline underline-offset-2 hover:text-brand-ink"
          >
            Exchanges and refunds
          </Link>
        </p>
        {/* Dr. Davidson's AI disclaimer (16 Dec 2026): the last line of the homepage, in font size 9 (content/home.json) */}
        <p className="mt-8 text-[9pt] leading-snug text-ink-muted">{h.aiNotice.text}</p>
      </section>
    </>
  );
}

/** A button-style link: primary (gold), outlined on light backgrounds, or outlined on dark ones. */
function CtaLink({
  href,
  children,
  primary = false,
  dark = false,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
  dark?: boolean;
}) {
  const style = primary && dark
    ? "btn-shine bg-brand-soft text-indigo-950 hover:bg-white"
    : primary
    ? "btn-shine bg-brand-ink text-white shadow-[0_10px_24px_-10px_rgb(168_95_12/0.9)] hover:bg-brand-press"
    : dark
      ? "border border-white/45 bg-night/30 text-white hover:border-white hover:bg-white/10"
      : "border border-line bg-white text-ink hover:border-brand-ink hover:text-brand-ink";
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center gap-2 rounded-lg px-5 font-semibold no-underline transition ${style}`}
    >
      {children}
      {primary ? <ArrowRight className="size-4" /> : null}
    </Link>
  );
}

/** One of the three ways in at the foot of the hero: a small picture and where it leads. */
function HeroTile({ slot, href, caption, delay }: { slot: string; href: string; caption: string; delay: string }) {
  return (
    <li className={`animate-rise ${delay}`}>
      <Link
        href={href}
        className="group flex h-full items-center gap-4 rounded-lg border border-white/35 bg-night/45 p-2 pr-5 text-white no-underline backdrop-blur-sm transition hover:border-brand-soft hover:bg-night/80"
      >
        <ImageSlot id={slot} sizes="112px" className="h-18 w-28 shrink-0 rounded-md" />
        <span className="min-w-0 flex-1 leading-snug font-semibold">{caption}</span>
        <ArrowUpRight className="size-5 shrink-0 text-brand-soft transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>
    </li>
  );
}
