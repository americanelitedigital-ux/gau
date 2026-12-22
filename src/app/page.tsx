import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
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
  InfoCircle,
  MonitorIcon,
  SearchIcon,
} from "@/components/icons";
import { CountUp } from "@/components/count-up";
import { ImageSlot } from "@/components/image-slot";
import { InstitutionFamily } from "@/components/institution-family";
import { Marquee } from "@/components/marquee";
import { Claim } from "@/components/review";
import { SchoolCard } from "@/components/school-card";
import { SlotCarousel } from "@/components/slot-carousel";
import { TrackTabs, type Track } from "@/components/track-tabs";
import { formatPrice } from "@/lib/format";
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

// Illustration gallery: the ten AI-generated campus illustrations supplied on 16 Dec 2026 (content/media.json).
// Each keeps its visible "Illustration" tag. The text is Dr. Davidson's of 22 Dec 2026 (content/home.json, "gallery"); its
// disclaimer (conceptual renderings, not real campus facilities; GAU operates online) sits directly under the slider.
const GALLERY = [
  "gallery-bridge-hall",
  "gallery-observatory",
  "gallery-conservatory",
  "gallery-colonnade",
  "gallery-gothic-hall",
  "gallery-amphitheatre",
  "gallery-hillside",
  "gallery-glass-atrium",
  "gallery-boathouse",
  "gallery-clock-tower",
];

function numberWord(n: number): string {
  const words = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  return words[n] ?? String(n);
}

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
  const flagship = allSchools.find((s) => s.school.kind === "flagship")?.school;
  const otherSchools = allSchools.length - (flagship ? 1 : 0);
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
      {/* ---------------- Hero: GAU's promise, the three calls to action, search, and the offerings at a glance ---------------- */}
      <section className="bg-hero-light relative overflow-hidden border-b border-line">
        <div aria-hidden="true" className="bg-grid-light pointer-events-none absolute inset-0" />
        {/* Soft drifting colour glows behind the hero */}
        <div
          aria-hidden="true"
          className="animate-drift pointer-events-none absolute -top-40 right-[10%] size-[32rem] rounded-full bg-brand/15 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="animate-drift pointer-events-none absolute -bottom-48 left-[-6rem] size-[30rem] rounded-full bg-violet/15 blur-[120px] [--d:-6s]"
        />
        <div
          aria-hidden="true"
          className="animate-drift pointer-events-none absolute top-1/3 left-1/2 size-[18rem] rounded-full bg-pink/10 blur-[100px] [--d:-11s]"
        />
        <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 lg:pt-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div className="min-w-0">
              <p className="animate-rise inline-flex items-center gap-2 rounded-full bg-brand-tint px-3.5 py-1.5 text-sm font-semibold text-brand-ink">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
                {h.identity}
              </p>
              <h1 className="animate-rise mt-5 text-[2.5rem] leading-[1.05] text-ink [--d:100ms] min-[400px]:text-5xl sm:text-6xl lg:text-[3.6rem]">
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
                    </span>
                  </em>
                </Claim>
              </h1>
              <p className="animate-rise mt-6 text-sm font-bold tracking-[0.08em] text-brand-ink uppercase [--d:150ms]">
                {h.tagline}
              </p>
              <p className="animate-rise mt-3 max-w-xl text-lg leading-relaxed text-ink-muted [--d:200ms]">{h.intro}</p>

              {/* The three calls to action from GAU's copy */}
              <div className="animate-rise mt-8 flex flex-wrap gap-3 [--d:250ms]">
                <CtaLink href="/courses/" primary>
                  {h.ctas.start}
                </CtaLink>
                <CtaLink href="/schools/">{h.ctas.schools}</CtaLink>
                <CtaLink href="/programs/">{h.ctas.programs}</CtaLink>
              </div>

              <form
                action="/courses/"
                method="get"
                role="search"
                aria-label="Search courses"
                className="animate-rise mt-6 max-w-xl [--d:300ms]"
              >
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
                    className="min-h-12 shrink-0 rounded-lg border border-brand-ink px-5 font-semibold text-brand-ink transition hover:bg-brand-tint sm:px-6"
                  >
                    Search
                  </button>
                </div>
              </form>
            </div>

            {/* Image mosaic */}
            <div className="parallax-up grid min-w-0 grid-cols-2 gap-3 sm:gap-4">
              {/* Photos fade in one after another; the main picture slowly zooms and tilts toward the pointer;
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
                <MosaicCard
                  slot="home-online"
                  href="/online-learning/"
                  caption="How online learning works"
                  className="animate-float aspect-[4/3]"
                  small
                  sizes="(min-width: 1024px) 280px, 50vw"
                />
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

          {/* The offerings at a glance */}
          <dl className="mt-12 grid grid-cols-2 gap-y-8 border-t border-line pt-9 md:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className={`px-1 ${i ? "md:border-l md:border-line md:pl-8" : ""}`}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span
                    className={`block font-display text-4xl sm:text-5xl ${i === 0 ? "text-brand-deep" : "text-ink"}`}
                  >
                    {s.count !== undefined ? <CountUp value={s.count} /> : s.value}
                  </span>
                  <span className="mt-1 block text-sm text-ink-muted">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
          {/* The disclaimers sit at the bottom of the page; this link keeps them one step away */}
          <p className="mt-8 text-sm text-ink-muted">
            Online, non-degree professional certificate courses.{" "}
            <a
              href="#important-information"
              className="font-semibold text-ink underline underline-offset-2 hover:text-brand-ink"
            >
              Important information about GAU
            </a>
          </p>
        </div>
      </section>

      {/* ---------------- Who we are: what the education is for ---------------- */}
      <section aria-labelledby="who-heading" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
          <div className="reveal min-w-0">
            <p className="inline-flex rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">
              {site.brand.name}
            </p>
            <h2 id="who-heading" className="mt-3 text-4xl text-ink sm:text-5xl">
              {h.who.heading}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-muted">{h.who.paragraph}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {h.who.goals.map((g, i) => {
              const Icon = GOAL_ICONS[i] ?? CheckCircle;
              return (
                <li key={g} className="reveal shadow-card flex items-start gap-4 rounded-2xl border border-line bg-white p-5">
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand-ink [&_svg]:size-5"
                  >
                    <Icon />
                  </span>
                  <span className="pt-1.5 font-semibold text-ink">{g}</span>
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
          <p className="inline-flex rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">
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
        <InstitutionFamily />
      </div>

      {/* ---------------- The alliance: GAU's universities and schools ---------------- */}
      <section aria-labelledby="schools-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="reveal flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="inline-flex rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">
              {numberWord(allSchools.length)} with courses online today
            </p>
            <h2 id="schools-heading" className="mt-3 text-4xl text-ink sm:text-5xl">
              {h.alliance.heading}
            </h2>
            <p className="mt-4 text-lg text-ink-muted">{h.alliance.objective}</p>
            <p className="mt-3 text-ink-muted">
              {numberWord(allSchools.length)} of our institutions offer courses online today
              {flagship ? `: ${flagship.name}, the flagship, and ${numberWord(otherSchools).toLowerCase()} more` : ""}, each writing for a
              different audience. School names are used as namesakes only.
            </p>
          </div>
          <Link
            href="/schools/"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline"
          >
            {h.ctas.schools} <ArrowRight className="size-4" />
          </Link>
        </div>
        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {allSchools.map(({ school, count }, i) => (
            <li key={school.slug} className={`reveal ${i === 0 ? "md:col-span-2" : ""}`}>
              <SchoolCard school={school} count={count} featured={i === 0} />
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- Illustration gallery ---------------- */}
      <section aria-labelledby="gallery-heading" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="reveal">
          <p className="inline-flex rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">
            {h.gallery.eyebrow}
          </p>
          <p className="mt-4 font-display text-lg font-extrabold text-brand-ink">{h.gallery.brand}</p>
          <h2 id="gallery-heading" className="mt-1 max-w-4xl text-4xl text-ink sm:text-5xl">
            {h.gallery.heading}
          </h2>
          <div className="mt-6 grid gap-x-14 gap-y-4 text-lg text-ink-muted lg:grid-cols-2">
            <p>{h.gallery.paragraphs[0]}</p>
            <div className="space-y-4">
              {h.gallery.paragraphs.slice(1).map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-10">
          <SlotCarousel
            ids={GALLERY}
            label="Campus illustrations"
            sizes="(min-width: 1280px) 1216px, 100vw"
            aspect="aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2/1]"
          />
        </div>
        <p className="mt-6 flex gap-3 rounded-2xl border-l-4 border-brand bg-paper-deep p-5 text-ink">
          <InfoCircle className="mt-0.5 size-5 shrink-0 text-brand-ink" />
          <span>{h.gallery.disclaimer}</span>
        </p>
      </section>

      {/* ---------------- Mission and vision ---------------- */}
      <section aria-label="Mission and vision" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-2">
          {[h.mission, h.vision].map((m) => (
            <div key={m.heading} className="reveal shadow-card rounded-3xl border border-line bg-white p-7 sm:p-10">
              <h2 className="text-3xl text-ink sm:text-4xl">{m.heading}</h2>
              <p className="mt-4 text-lg leading-relaxed text-ink-muted">{m.statement}</p>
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
          <h3 className="mt-16 text-sm font-bold tracking-[0.14em] text-ink-muted uppercase">How enrollment works</h3>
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
              <p className="inline-flex rounded-full bg-brand-tint px-3 py-1 text-xs font-bold tracking-[0.14em] text-brand-ink uppercase">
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
  const style = primary
    ? "btn-shine bg-brand-ink text-white shadow-[0_10px_24px_-10px_rgb(168_95_12/0.9)] hover:bg-brand-press"
    : dark
      ? "border border-white/30 text-white hover:bg-white/10"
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
