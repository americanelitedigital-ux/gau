import Link from "next/link";
import { site } from "@/lib/content";
import { isStaging } from "@/lib/site-mode";
import { DisclosureText } from "./disclosure";
import { Crest } from "./icons";
import { BrandMark } from "./monogram";
import { POLICY_LINKS } from "./policy-nav";
import { Claim } from "./review";

const COLUMNS = [
  {
    heading: "Learn",
    links: [
      { href: "/courses/", label: "Course catalog" },
      { href: "/programs/", label: "Programs" },
      { href: "/weekend-university/", label: "Weekend University" },
      { href: "/free-education/", label: "Free education" },
      { href: "/schools/", label: "Our schools" },
      { href: "/certificates/", label: "Certificates" },
      { href: "/admissions/", label: "Admissions" },
      { href: "/online-learning/", label: "Online learning" },
    ],
  },
  {
    heading: "About",
    links: [
      { href: "/about/", label: "About GAU" },
      { href: "/founder-message/", label: "Our founder" },
      { href: "/alliance/", label: "Our alliance" },
      { href: "/institutions/", label: "Institutions" },
      { href: "/contact/", label: "Contact" },
      { href: "https://portal.globalallieduniversities.com", label: "Student portal" },
      { href: "/sign-in/", label: "Student login" },
      { href: "/help/", label: "Student help" },
      { href: "/credential-verification/", label: "Credential verification" },
    ],
  },
  {
    heading: "Work with us",
    links: [
      { href: "/partnerships/", label: "Partnerships" },
      { href: "/corporate-training/", label: "Corporate training" },
      { href: "/teach-with-us/", label: "Teach with us" },
      { href: "/invite-our-founder/", label: "Invite our founder" },
      { href: "/ambassadors/", label: "Ambassadors" },
      { href: "/sponsorship/", label: "Sponsorship" },
    ],
  },
  { heading: "Policies", links: POLICY_LINKS },
];

export function SiteFooter() {
  return (
    <footer className={`on-dark relative mt-auto overflow-hidden bg-[#0e0e14] text-white/75 ${isStaging ? "pb-16" : ""}`}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-brand/15 blur-[110px]" />
      <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3">
              <BrandMark size={56} fallback={<Crest />} />
              <p className="font-display text-2xl text-white">
                <Claim status={site.brand.status as "pending"} reviewRef={site.brand.reviewRef}>
                  {site.brand.name}
                </Claim>
              </p>
            </div>
            <p className="mt-3 text-sm">
              <Claim status={site.operator.status as "pending"} reviewRef={site.operator.reviewRef}>
                {site.operator.text}
              </Claim>
            </p>
            <DisclosureText id="footer" className="mt-5 max-w-md text-sm leading-relaxed text-white/60" />
            <ul className="mt-5 space-y-1 text-sm">
              <li>
                <a href={`mailto:${site.contact.email}`} className="inline-flex min-h-10 items-center text-white/80 no-underline hover:text-brand-soft">
                  {site.contact.email}
                </a>
              </li>
            </ul>
            <p className="mt-4 border-l-2 border-brand/70 pl-4">
              <span className="block text-sm font-semibold text-white">{site.contact.phoneName}</span>
              <a
                href={site.contact.phoneHref}
                className="inline-flex min-h-11 items-center text-xl font-semibold tracking-wide whitespace-nowrap text-brand-soft tabular-nums no-underline hover:text-white"
              >
                {site.contact.phone}
              </a>
            </p>
          </div>
          {COLUMNS.map((col) => (
            <nav key={col.heading} aria-label={col.heading}>
              <h2 className="font-sans text-xs font-bold tracking-[0.18em] text-brand-soft uppercase">{col.heading}</h2>
              <ul className="mt-4 space-y-1">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-flex min-h-10 items-center text-white/75 no-underline transition-colors hover:text-brand-soft">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        {/* Kept away from the bottom corners, where the music, Ask GAU and back-to-top buttons float */}
        <div data-footer-end="" className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-white/55 sm:items-center sm:text-center 2xl:flex-row 2xl:justify-center 2xl:gap-x-10">
          <p className="max-w-[12.5rem] sm:max-w-xs 2xl:max-w-none">Enrollment and payment take place on Kajabi and Thinkific. Prices are set on those platforms.</p>
          <p>
            © {new Date().getFullYear()} {site.brand.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
