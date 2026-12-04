import type { Metadata } from "next";
import Link from "next/link";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight, AwardIcon, ClockIcon, MonitorIcon } from "@/components/icons";
import { ImageSlot } from "@/components/image-slot";
import { PageHero } from "@/components/page-hero";
import { Pending } from "@/components/review";
import { getCourses } from "@/lib/content";

export const metadata: Metadata = {
  title: "Online learning",
  description: "How GAU courses are delivered today, and what you need to take one.",
};

export default function OnlineLearningPage() {
  const courses = getCourses();
  const kajabi = courses.filter((c) => c.platform === "kajabi").length;
  const thinkific = courses.length - kajabi;

  // Only what was read on the live platforms is stated here
  const facts = [
    { icon: <MonitorIcon />, title: "Fully online", text: `All ${courses.length} courses are delivered online: ${kajabi} on Kajabi and ${thinkific} on Thinkific.` },
    { icon: <ClockIcon />, title: "At your own pace", text: "Kajabi courses are listed as self-paced. Thinkific course pages checked so far show 365 days of access." },
    { icon: <AwardIcon />, title: "Certificate of completion", text: "Thinkific courses state that you receive a certificate of completion when you finish." },
  ];

  return (
    <>
      <PageHero
        crumbs={[{ href: "/", label: "Home" }, { label: "Online learning" }]}
        eyebrow="Online learning"
        title={
          <>
            Learn online, <em>at your pace</em>
          </>
        }
        lead="How courses are delivered today, and what to expect when you enroll."
      />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <ImageSlot id="online-learning-hero" className="aspect-[16/10] rounded-2xl shadow-[0_30px_60px_-30px_rgb(12_26_51/0.45)]" priority />
          <div className="min-w-0">
            <h2 className="text-4xl text-ink">
              How courses <em>work today</em>
            </h2>
            <ul className="mt-8 space-y-5">
              {facts.map((f) => (
                <li key={f.title} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-emerald-tint text-emerald [&_svg]:size-5">{f.icon}</span>
                  <div>
                    <h3 className="text-lg text-ink">{f.title}</h3>
                    <p className="mt-1 text-ink-muted">{f.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses/" className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-ink px-6 font-semibold text-white no-underline hover:bg-black">
                Browse courses <ArrowRight className="size-4" />
              </Link>
              <Link href="/sign-in/" className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-6 font-semibold text-ink no-underline hover:border-ink-muted/50">
                Student sign-in
              </Link>
            </div>
          </div>
        </div>

        <section aria-labelledby="live" className="mt-20 grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
          <h2 id="live" className="text-4xl text-ink">
            Live classes
          </h2>
          <Pending what="live online classes, scheduled sessions and recordings" reviewRef="Live learning plan (docs/ARCHITECTURE.md); Dr. Davidson to approve">
            No live classes are offered on this site today. This section stays hidden from the public until a live
            learning service is chosen, tested and approved.
          </Pending>
        </section>

        <section aria-labelledby="student" className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
          <h2 id="student" className="text-4xl text-ink">
            Student accounts
          </h2>
          <div className="space-y-4">
            <p className="text-ink-muted">
              Today each platform has its own student account. Your sign-in, progress and certificates stay on the
              platform where you enrolled.
            </p>
            <Pending what="single student account and dashboard across platforms" reviewRef="Student experience plan (docs/ARCHITECTURE.md)" />
          </div>
        </section>

        <div className="mt-16">
          <DisclosurePanel ids={["certificate", "no-credit"]} heading="About certificates and credit" />
        </div>
      </div>
    </>
  );
}
