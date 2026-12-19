import type { Metadata } from "next";
import Link from "next/link";
import { DisclosurePanel } from "@/components/disclosure";
import { ArrowRight, AwardIcon, ClockIcon, MonitorIcon } from "@/components/icons";
import { ImageSlot } from "@/components/image-slot";
import { PageHero } from "@/components/page-hero";
import { SlotCarousel } from "@/components/slot-carousel";
import { about, getCourses } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

// Photo slider: licensed stock photos (content/media.json), illustrative only; they never stand for GAU's own students
const STUDY_PHOTOS = ["learn-notes", "learn-video-call", "learn-tutorial", "learn-window", "learn-senior", "learn-apply"];

export const metadata: Metadata = pageMeta({
  title: "Online learning",
  description: "How GAU courses are delivered today, and what you need to take one.",
  path: "/online-learning/",
});

export default function OnlineLearningPage() {
  const courses = getCourses();
  const kajabi = courses.filter((c) => c.platform === "kajabi").length;
  const thinkific = courses.length - kajabi;
  const a = about();

  // Only what GAU states on its live sites (FAQ, Terms of Use, course pages) is stated here
  const facts = [
    { icon: <MonitorIcon />, title: "Fully online", text: `All ${courses.length} courses are delivered online: ${kajabi} on Kajabi and ${thinkific} on Thinkific.` },
    {
      icon: <ClockIcon />,
      title: "At your own pace",
      text: "The courses are self-paced. Access runs for 365 days from enrollment, unless a different access period is stated on the course page.",
    },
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

        <section aria-labelledby="study-anywhere" className="mt-20 grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.45fr] lg:gap-14">
          <div className="min-w-0">
            <h2 id="study-anywhere" className="text-4xl text-ink">
              Study <em>where it suits you</em>
            </h2>
            <p className="mt-5 text-lg text-ink-muted">
              All {courses.length} courses are online and self-paced, so you can study at home, at work or wherever suits
              you, and fit your lessons around the rest of your day.
            </p>
          </div>
          <div className="min-w-0">
            <SlotCarousel
              ids={STUDY_PHOTOS}
              label="Studying online"
              sizes="(min-width: 1280px) 700px, (min-width: 1024px) 58vw, 100vw"
              aspect="aspect-[3/2]"
            />
          </div>
        </section>

        <section aria-labelledby="method" className="mt-20 grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
          <h2 id="method" className="text-4xl text-ink">
            How courses are taught
          </h2>
          <div className="space-y-4 text-lg text-ink-muted">
            <p>{a.faculty.method}</p>
            <p>{a.faculty.intro}</p>
          </div>
        </section>

        <section aria-labelledby="student" className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
          <h2 id="student" className="text-4xl text-ink">
            Student accounts
          </h2>
          <div className="space-y-4 text-ink-muted">
            <p>
              Each platform has its own student account. Your sign-in, progress and certificates stay on the platform
              where you enrolled: Kajabi for American Elite University courses, Thinkific for the other schools.
            </p>
            <p>
              <Link href="/sign-in/" className="font-semibold text-ink underline underline-offset-2">
                Find your sign-in page
              </Link>
            </p>
          </div>
        </section>

        <div className="mt-16">
          <DisclosurePanel ids={["certificate", "no-credit"]} heading="About certificates and credit" />
        </div>
      </div>
    </>
  );
}
