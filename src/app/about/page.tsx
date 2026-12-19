import type { Metadata } from "next";
import Link from "next/link";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight, CheckCircle } from "@/components/icons";
import { ImageSlot } from "@/components/image-slot";
import { Monogram } from "@/components/monogram";
import { PageHero } from "@/components/page-hero";
import { about, coursesForSchool, getCourses, getSchools, home, site } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "About",
  description: "Our mission, the Lion Pride Leadership Philosophy, our founder, and what Global Allied Universities is and is not.",
  path: "/about/",
});

// Text: who we are, mission, vision and educational philosophy come from content/home.json (the client's text of
// 13 Dec 2026); everything else from content/about.json (GAU's own published wording).
export default function AboutPage() {
  const a = about();
  const h = home();
  const courses = getCourses();
  const schools = getSchools();
  const glance: [string, string][] = [
    ["Online courses", String(courses.length)],
    ["Schools", `${schools.length}`],
    ["Learning platforms", "Kajabi and Thinkific"],
    ["Enrollment", "Open online, no application"],
  ];

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "About" }]}
        eyebrow={`About ${site.brand.name}`}
        title={
          <>
            One global <em>educational alliance</em>
          </>
        }
        lead={`${h.intro} ${site.operator.text}.`}
      />

      <div className="mx-auto max-w-7xl space-y-24 px-4 py-16 sm:px-6">
        {/* Mission */}
        <section aria-labelledby="mission" className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <ImageSlot id="about-hero" className="aspect-[16/11] rounded-2xl shadow-[0_30px_60px_-30px_rgb(12_26_51/0.45)]" priority />
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-[0.14em] text-brand-ink uppercase">Our mission</p>
            <h2 id="mission" className="mt-3 scroll-mt-32 text-3xl leading-snug text-ink sm:text-4xl">
              {h.mission.statement}
            </h2>
            <div className="mt-6 space-y-4 text-lg text-ink-muted">
              {a.mission.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
              <p className="font-semibold text-ink">{a.mission.closing}</p>
            </div>
            <dl className="mt-8 grid grid-cols-2 gap-3">
              {glance.map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-line bg-white p-4">
                  <dt className="text-sm text-ink-muted">{k}</dt>
                  <dd className="mt-1 font-display text-2xl leading-tight text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Vision and educational philosophy */}
        <section aria-label="Vision and educational philosophy" className="grid gap-5 lg:grid-cols-2">
          <div className="shadow-card rounded-3xl border border-line bg-white p-7 sm:p-10">
            <h2 id="vision" className="scroll-mt-32 text-4xl text-ink">
              {h.vision.heading}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">{h.vision.statement}</p>
            <p className="mt-6 text-lg leading-relaxed text-ink-muted">{h.alliance.objective}</p>
          </div>
          <div className="shadow-card rounded-3xl border border-line bg-white p-7 sm:p-10">
            <h2 id="educational-philosophy" className="scroll-mt-32 text-4xl text-ink">
              {h.philosophy.heading}
            </h2>
            <div className="mt-4 space-y-4 text-lg leading-relaxed text-ink-muted">
              {h.philosophy.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
            <p className="mt-6 font-display text-2xl leading-snug text-ink">{h.philosophy.roi}</p>
          </div>
        </section>

        {/* Values */}
        <section aria-labelledby="values" className="grid grid-cols-1 gap-6 lg:grid-cols-[20rem_1fr]">
          <h2 id="values" className="scroll-mt-32 text-4xl text-ink">
            {a.values.heading}
          </h2>
          <p className="font-display text-2xl leading-snug text-ink">{a.values.statement}</p>
        </section>

        {/* The formula */}
        <section aria-labelledby="formula">
          <p className="text-sm font-bold tracking-[0.14em] text-brand-ink uppercase">The formula</p>
          <h2 id="formula" className="mt-3 max-w-3xl text-4xl text-ink">
            {a.formula.heading}
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {a.formula.items.map((f) => (
              <li key={f.title} className="rounded-2xl border border-line bg-white p-6">
                <h3 className="text-xl text-ink">{f.title}</h3>
                <p className="mt-2 text-ink-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Philosophy */}
        <section aria-labelledby="philosophy" className="rounded-3xl bg-paper-deep p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[22rem_1fr]">
            <div>
              <h2 id="philosophy" className="text-4xl text-ink">
                {a.philosophy.name}
              </h2>
              <p className="mt-4 text-ink-muted">{a.philosophy.intro}</p>
            </div>
            <ol className="grid gap-3 sm:grid-cols-2">
              {a.philosophy.themes.map((t, i) => (
                <li key={t.title} className="flex gap-4 rounded-2xl bg-white p-5">
                  <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-ink font-display text-lg text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-lg text-ink">{t.title}</h3>
                    <p className="mt-1 text-ink-muted">{t.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Founder */}
        <section aria-labelledby="founder" className="grid grid-cols-1 gap-10 lg:grid-cols-[20rem_1fr]">
          <div>
            <ImageSlot id="founder-portrait" className="aspect-[4/5] rounded-2xl shadow-card" sizes="(min-width: 1024px) 320px, 100vw" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-[0.14em] text-brand-ink uppercase">Founder</p>
            <h2 id="founder" className="mt-3 text-4xl text-ink">
              {a.founder.name}
            </h2>
            <p className="mt-2 text-lg text-ink-muted">{a.founder.tagline}</p>
            <div className="mt-6 space-y-4 text-ink-muted">
              {a.founder.bio.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
            <blockquote className="mt-8 border-l-4 border-brand pl-5 font-display text-xl leading-snug text-ink">
              “{a.founder.quote}”
            </blockquote>

            <h3 className="mt-10 text-2xl text-ink">The training behind the courses</h3>
            <p className="mt-2 text-ink-muted">{a.founder.trainingIntro}</p>
            <ul className="mt-5 space-y-2.5">
              {a.founder.credentials.map((c) => (
                <li key={c} className="flex gap-3 text-ink">
                  <CheckCircle className="mt-0.5 size-5 shrink-0 text-emerald" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-ink-muted">{a.founder.recognition}</p>
            <div className="mt-6">
              <DisclosurePanel ids={["author"]} heading="About this background" />
            </div>
          </div>
        </section>

        {/* Faculty */}
        <section aria-labelledby="faculty" className="grid grid-cols-1 gap-6 lg:grid-cols-[20rem_1fr]">
          <h2 id="faculty" className="text-4xl text-ink">
            Faculty
          </h2>
          <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
            <p className="text-sm font-bold tracking-[0.14em] text-brand-ink uppercase">{a.faculty.heading}</p>
            <p className="mt-3 text-lg text-ink">{a.faculty.intro}</p>
            <p className="mt-3 text-ink-muted">{a.faculty.method}</p>
            <Link href="/courses/" className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
              Browse his courses <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        {/* Motto */}
        <section aria-labelledby="motto" className="on-dark rounded-3xl bg-[#0e0e14] p-8 text-white/80 sm:p-12">
          <h2 id="motto" className="sr-only">
            Motto
          </h2>
          <p className="max-w-3xl font-display text-3xl leading-snug text-white">“{a.motto.text}”</p>
          <p className="mt-4 max-w-3xl">{a.motto.framework}</p>
          <p className="mt-4 text-sm text-white/60">{a.motto.note}</p>
        </section>

        {/* Legal status */}
        <section aria-labelledby="status">
          <h2 id="status" className="text-4xl text-ink">
            What we are, and <em>are not</em>
          </h2>
          <div className="mt-8 grid gap-4">
            <DisclosurePanel ids={["transparency"]} heading="Our commitment to educational transparency" />
            <DisclosurePanel ids={["namesake", "bppe", "no-credit"]} heading="Legal status" />
          </div>
        </section>

        {/* Schools */}
        <section aria-labelledby="schools-h">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="schools-h" className="text-4xl text-ink">
              Our <em>schools</em>
            </h2>
            <Link href="/schools/" className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
              All schools <ArrowRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {schools.map((s) => (
              <li key={s.slug}>
                <Link href={`/schools/${s.slug}/`} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 no-underline transition hover:shadow-md">
                  <Monogram slug={s.slug} />
                  <span>
                    <span className="block font-semibold text-ink">{s.name}</span>
                    <span className="block text-sm text-ink-muted">
                      {s.role}
                      {coursesForSchool(s.slug).length ? ` · ${coursesForSchool(s.slug).length} courses` : ""}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
