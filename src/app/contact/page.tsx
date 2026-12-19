import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { ArrowRight } from "@/components/icons";
import { ImageSlot } from "@/components/image-slot";
import { PageHero } from "@/components/page-hero";
import { site } from "@/lib/content";
import { inquiryHref } from "@/lib/inquiry";
import { isStaging } from "@/lib/site-mode";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Contact",
  description: `How to reach ${site.brand.name}: email, phone and the contact form.`,
  path: "/contact/",
});

// The form is shown on the public site only once it really delivers messages (Brevo connected and
// NEXT_PUBLIC_CONTACT_FORM=live set on Vercel; see docs/BACKEND-PLAN.md). Staging always shows it, in test mode.
const showForm = isStaging || process.env.NEXT_PUBLIC_CONTACT_FORM === "live";

// The kinds of inquiry in the client's site plan. All go to the one GAU address, with a subject that says what it is about.
const TOPICS: { label: string; href: string }[] = [
  { label: "Courses and enrollment", href: inquiryHref("Question about a course or enrollment") },
  { label: "Help with a course", href: "/help/" },
  { label: "Institutions and partnerships", href: "/partnerships/" },
  { label: "Teaching and course proposals", href: "/teach-with-us/" },
  { label: "Corporate training", href: "/corporate-training/" },
  { label: "Speaking requests", href: "/invite-our-founder/" },
  { label: "Certificate verification", href: "/credential-verification/" },
  { label: "Media", href: inquiryHref("Media inquiry") },
];

export default function ContactPage() {
  const { email, phone, phoneHref } = site.contact;
  const ways = [
    { label: "Email", value: email, href: `mailto:${email}`, note: "Questions about courses, enrollment, exchanges or your access." },
    { label: "Phone", value: phone, href: phoneHref, note: "Call us with questions about a course or your enrollment." },
  ];
  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact" }]}
        eyebrow="Contact"
        title={
          <>
            Get in <em>touch</em>
          </>
        }
        lead="Write to us and we will reply."
        aside={
          <div className="hidden w-80 shadow-card overflow-hidden rounded-2xl ring-1 ring-black/5 lg:block">
            <ImageSlot id="contact-hero" className="aspect-[4/3]" sizes="320px" priority />
          </div>
        }
      />
      <div
        className={`mx-auto grid max-w-5xl items-start gap-6 px-4 py-16 sm:px-6 ${showForm ? "md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]" : ""}`}
      >
        {showForm ? (
          <div>
            <ContactForm />
            <p className="mt-4 text-sm text-ink-muted">
              We use what you send only to answer you. See our{" "}
              <Link href="/legal/privacy/" className="font-medium text-ink underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        ) : null}
        <div className={`grid gap-5 ${showForm ? "" : "sm:grid-cols-2"}`}>
          {ways.map((w) => (
            <div key={w.label} className="rounded-2xl border border-line bg-white p-6">
              <h2 className="font-sans text-sm font-bold tracking-[0.14em] text-brand-ink uppercase">{w.label}</h2>
              <a href={w.href} className="mt-2 block font-display text-2xl break-all text-ink no-underline hover:underline">
                {w.value}
              </a>
              <p className="mt-2 text-sm text-ink-muted">{w.note}</p>
            </div>
          ))}
          <div className={`rounded-2xl border border-line bg-white p-6 ${showForm ? "" : "sm:col-span-2"}`}>
            <h2 className="font-sans text-sm font-bold tracking-[0.14em] text-brand-ink uppercase">What is it about?</h2>
            <ul className={`mt-3 grid gap-x-6 ${showForm ? "" : "sm:grid-cols-2"}`}>
              {TOPICS.map((t) => {
                const style = "inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline";
                return (
                  <li key={t.label}>
                    {t.href.startsWith("/") ? (
                      <Link href={t.href} className={style}>
                        {t.label} <ArrowRight className="size-4" />
                      </Link>
                    ) : (
                      <a href={t.href} className={style}>
                        {t.label} <ArrowRight className="size-4" />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className={`rounded-2xl bg-paper-deep p-6 ${showForm ? "" : "sm:col-span-2"}`}>
            <h2 className="font-sans text-sm font-bold tracking-[0.14em] text-brand-ink uppercase">Already enrolled?</h2>
            <p className="mt-2 text-ink-muted">
              Your course, progress and certificate are on the platform where you enrolled. Sign in there first.
            </p>
            <Link href="/sign-in/" className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-ink no-underline hover:underline">
              Find your sign-in page <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
