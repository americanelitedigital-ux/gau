import type { Metadata } from "next";
import { ArrowRight, ExternalLink } from "@/components/icons";
import { Monogram } from "@/components/monogram";
import { ImageSlot } from "@/components/image-slot";
import { PageHero } from "@/components/page-hero";
import { site } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Student sign-in",
  description: "Find the right sign-in page for the platform where you enrolled.",
  path: "/sign-in/",
});

export default function SignInPage() {
  const options = [
    {
      slug: "aeu",
      heading: "I enrolled in an American Elite University course",
      body: "These courses are on Kajabi. Sign in from the American Elite University site.",
      href: site.platforms.kajabi.siteUrl,
      cta: "Go to the American Elite University site",
      platform: "Kajabi",
    },
    {
      slug: null,
      heading: "I enrolled in a course from another school",
      body: "These courses, including the weekend intensives, are on Thinkific.",
      href: site.platforms.thinkific.signInUrl,
      cta: "Sign in on Thinkific",
      platform: "Thinkific",
    },
  ];
  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Student sign-in" }]}
        eyebrow="Student sign-in"
        title={
          <>
            Welcome <em>back</em>
          </>
        }
        lead="Your GAU record and certificates are in the student portal. The lessons are on Kajabi or Thinkific, and each of those has its own account."
        aside={
          <div className="hidden w-80 shadow-card overflow-hidden rounded-2xl ring-1 ring-black/5 lg:block">
            <ImageSlot id="sign-in-hero" className="aspect-[4/3]" sizes="320px" priority />
          </div>
        }
      />
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <section aria-labelledby="portal" className="on-dark mb-10 grid gap-6 rounded-2xl bg-indigo-900 p-8 text-white/85 sm:p-10 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="flex items-center gap-3">
              <Monogram slug={null} />
              <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-white">GAU student portal</span>
            </div>
            <h2 id="portal" className="mt-6 text-3xl text-white">
              My GAU record and certificates
            </h2>
            <p className="mt-3 max-w-2xl">
              Create a free account to keep a record of your courses, ask for your certificate of completion, and share a link
              that proves it is genuine. Staff sign in here too.
            </p>
          </div>
          <a
            href={site.portal.url}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 font-semibold text-indigo-900 no-underline transition hover:bg-brand-tint"
          >
            Open the student portal <ArrowRight className="size-4" />
          </a>
        </section>
        <h2 className="mb-5 text-2xl text-ink">Where to take your lessons</h2>
        <ul className="grid gap-5 md:grid-cols-2">
          {options.map((o) => (
            <li key={o.platform} className="flex flex-col rounded-2xl border border-line bg-white p-8 shadow-sm">
              <div className="flex items-center gap-3">
                <Monogram slug={o.slug} />
                <span className="rounded-full bg-paper-deep px-3 py-1 text-sm font-medium text-ink-muted">{o.platform}</span>
              </div>
              <h3 className="mt-6 text-3xl text-ink">{o.heading}</h3>
              <p className="mt-3 text-ink-muted">{o.body}</p>
              <a
                href={o.href}
                rel="noopener"
                className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-ink px-6 font-semibold text-white no-underline transition hover:bg-black"
              >
                {o.cta}
                <ExternalLink className="size-4" />
                <span className="sr-only">(opens the {o.platform} website)</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-center text-ink-muted">
          Not sure where you enrolled? Look for the welcome email from your course. It comes from the platform you used.
        </p>
      </div>
    </>
  );
}
