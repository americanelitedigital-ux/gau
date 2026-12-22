"use client";

// Two-tier header: utility row above the main navigation, with dropdown menus. The menu follows the client's site plan
// of 13 Dec 2026. "Contact us" sits in the utility row, so all eight menus fit. Its "Publications & media" menu is
// added once there is something to publish (docs/SITE-PLAN.md).

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { CloseIcon, Crest, MenuIcon } from "./icons";
import { BrandMark, Monogram } from "./monogram";

type SchoolLink = { slug: string; name: string; role: string };

type Item = { href: string; label: string };
type Menu = { label: string; href?: string; items?: Item[]; schools?: true; alignRight?: true; match: string[] };

const MENUS: Menu[] = [
  {
    label: "About us",
    match: ["/about/", "/founder-message/", "/educational-philosophy/", "/faculty/", "/peace-and-human-development/", "/gallery/"],
    items: [
      { href: "/about/", label: "Who we are" },
      { href: "/about/#mission", label: "Mission and vision" },
      { href: "/founder-message/", label: "Message from our founder" },
      { href: "/educational-philosophy/", label: "Educational philosophy" },
      { href: "/about/#philosophy", label: "Leadership philosophy" },
      { href: "/faculty/", label: "Our faculty" },
      { href: "/peace-and-human-development/", label: "Peace and human development" },
      { href: "/gallery/", label: "Illustration gallery" },
    ],
  },
  { label: "Our institutions", schools: true, match: ["/schools/", "/institutions/", "/alliance/"] },
  {
    label: "Our education",
    match: ["/courses/", "/programs/", "/weekend-university/", "/online-learning/", "/executive-education/", "/leadership-education/", "/ai-education/", "/healthcare-education/", "/certificates/"],
    items: [
      { href: "/courses/", label: "All courses" },
      { href: "/programs/", label: "Programs by topic" },
      { href: "/weekend-university/", label: "Weekend University" },
      { href: "/executive-education/", label: "Executive education" },
      { href: "/leadership-education/", label: "Leadership education" },
      { href: "/ai-education/", label: "Artificial intelligence education" },
      { href: "/healthcare-education/", label: "Healthcare education" },
      { href: "/certificates/", label: "Certificates" },
      { href: "/online-learning/", label: "How online learning works" },
    ],
  },
  { label: "Free education", href: "/free-education/", match: ["/free-education/"] },
  {
    label: "Admissions",
    match: ["/admissions/", "/scholarships/"],
    items: [
      { href: "/admissions/", label: "How it works" },
      { href: "/admissions/#prices", label: "Tuition and fees" },
      { href: "/scholarships/", label: "Scholarships and assistance" },
      { href: "/admissions/#faq", label: "Frequently asked questions" },
      { href: "/legal/refunds/", label: "Exchange and refund policy" },
    ],
  },
  {
    label: "Student center",
    match: ["/sign-in/", "/help/", "/career-development/", "/credential-verification/", "/alumni/"],
    items: [
      { href: "https://portal.globalallieduniversities.com", label: "Student portal" },
      { href: "/sign-in/", label: "Student login" },
      { href: "/help/", label: "Student success and help" },
      { href: "/career-development/", label: "Career development" },
      { href: "/credential-verification/", label: "Credential verification" },
      { href: "/alumni/", label: "Alumni association" },
    ],
  },
  {
    label: "Partnerships",
    alignRight: true,
    match: ["/partnerships/", "/corporate-training/", "/teach-with-us/", "/ambassadors/", "/sponsorship/", "/invite-our-founder/"],
    items: [
      { href: "/partnerships/", label: "Institutional partnerships" },
      { href: "/corporate-training/", label: "Corporate training" },
      { href: "/teach-with-us/", label: "Teach with us" },
      { href: "/ambassadors/", label: "Ambassadors and referrals" },
      { href: "/sponsorship/", label: "Sponsorship" },
      { href: "/invite-our-founder/", label: "Invite our founder to speak" },
    ],
  },
];

const Caret = ({ open }: { open: boolean }) => (
  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className={`transition ${open ? "rotate-180" : ""}`}>
    <path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
  </svg>
);

export function SiteHeader({ brandName, identity, schools }: { brandName: string; identity: string; schools: SchoolLink[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState<string | null>(null); // label of the open dropdown
  const menuId = useId();
  const navRef = useRef<HTMLUListElement>(null);

  // Escape closes any open menu; a click outside closes an open dropdown
  useEffect(() => {
    if (!open && !dropdown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Focus goes back to the button that opened the dropdown
      if (dropdown) navRef.current?.querySelector<HTMLButtonElement>("button[aria-expanded=true]")?.focus();
      setOpen(false);
      setDropdown(null);
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setDropdown(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, [open, dropdown]);

  const isCurrent = (m: Menu) => m.match.some((p) => pathname.startsWith(p));
  const navLink =
    "nav-underline inline-flex min-h-10 items-center gap-1 px-1.5 text-[15px] 2xl:px-2.5 whitespace-nowrap font-medium text-ink/80 no-underline transition-colors hover:text-brand-ink aria-[current=page]:font-semibold aria-[current=page]:text-brand-ink";

  return (
    <header className="header-elevate sticky top-0 z-40 bg-white/97 text-ink backdrop-blur">
      {/* Reading-progress bar (scroll-driven CSS; hidden where unsupported or with reduced motion) */}
      <div
        aria-hidden="true"
        className="scroll-progress pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-[3px] bg-gradient-to-r from-brand via-pink to-violet"
        style={{ transform: "scaleX(0)" }}
      />
      {/* Utility row */}
      <div className="hidden border-b border-line bg-paper-deep xl:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-6 text-xs text-ink-muted">
          <p>{identity}</p>
          <ul className="flex items-center gap-4">
            <li>
              <Link href="/contact/" className="text-ink-muted no-underline hover:text-brand-ink hover:underline">
                Contact us
              </Link>
            </li>
            <li>
              <Link href="/legal/disclosures/" className="text-ink-muted no-underline hover:text-brand-ink hover:underline">
                Disclosures
              </Link>
            </li>
            <li>
              <Link href="/courses/" className="inline-flex h-7 items-center rounded-full border border-line bg-white px-3 font-semibold text-ink no-underline hover:border-brand-ink hover:text-brand-ink">
                Explore courses
              </Link>
            </li>
            <li>
              <Link href="/sign-in/" className="inline-flex h-7 items-center rounded-full border border-line bg-white px-3 font-semibold text-ink no-underline hover:border-brand-ink hover:text-brand-ink">
                Student login
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Main row */}
      <div className="border-b border-line">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex min-h-11 items-center gap-2.5 rounded-md no-underline">
            <BrandMark size={44} fallback={<Crest className="shrink-0" />} />
            <span className="font-display text-xl leading-none text-ink sm:text-[1.35rem]">{brandName}</span>
          </Link>

          <nav aria-label="Main" className="hidden xl:block">
            <ul ref={navRef} className="flex items-center">
              {MENUS.map((m) => {
                if (m.href)
                  return (
                    <li key={m.label}>
                      <Link href={m.href} aria-current={isCurrent(m) ? "page" : undefined} className={navLink}>
                        {m.label}
                      </Link>
                    </li>
                  );
                const isOpen = dropdown === m.label;
                const panelId = `${menuId}-${m.label.replace(/\W/g, "")}`;
                return (
                  <li key={m.label} className="relative">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setDropdown(isOpen ? null : m.label)}
                      className={`${navLink} ${isCurrent(m) ? "font-semibold text-brand-ink" : ""}`}
                    >
                      {m.label}
                      <Caret open={isOpen} />
                    </button>
                    <div
                      id={panelId}
                      hidden={!isOpen}
                      className={`absolute top-full ${m.alignRight ? "right-0" : "left-0"} mt-3 rounded-2xl border border-line bg-white p-3 text-ink shadow-[0_30px_80px_-24px_rgb(17_24_39/0.35)] ${
                        m.schools ? "w-[42rem]" : "w-72"
                      }`}
                    >
                      {m.schools ? (
                        <>
                          <ul className="grid grid-cols-2 gap-1">
                            {schools.map((s) => (
                              <li key={s.slug}>
                                <Link
                                  href={`/schools/${s.slug}/`}
                                  onClick={() => setDropdown(null)}
                                  className="flex items-center gap-3 rounded-2xl p-3 text-ink no-underline transition hover:bg-paper-deep"
                                >
                                  <Monogram slug={s.slug} size="sm" />
                                  <span>
                                    <span className="block text-sm leading-snug font-semibold">{s.name}</span>
                                    <span className="block text-xs text-ink-muted">{s.role}</span>
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 flex items-center justify-between rounded-2xl bg-paper-deep px-4 py-3 text-sm">
                            <Link href="/schools/" onClick={() => setDropdown(null)} className="font-semibold text-ink">
                              All schools with courses
                            </Link>
                            <Link href="/alliance/" onClick={() => setDropdown(null)} className="font-semibold text-ink">
                              All our institutions
                            </Link>
                            <Link href="/institutions/" onClick={() => setDropdown(null)} className="font-medium text-ink-muted">
                              Institutions directory
                            </Link>
                          </div>
                        </>
                      ) : (
                        <ul>
                          {m.items?.map((item) => (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                onClick={() => setDropdown(null)}
                                className="flex min-h-11 items-center rounded-xl px-3 text-[15px] font-medium text-ink no-underline transition hover:bg-paper-deep hover:text-brand-ink"
                              >
                                {item.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>

          <Link
            href="/admissions/"
            className="hidden min-h-11 shrink-0 items-center gap-2 btn-shine rounded-lg bg-brand-ink px-5 text-sm font-semibold text-white no-underline shadow-[0_8px_18px_-8px_rgb(168_95_12/0.7)] transition hover:bg-brand-press xl:inline-flex"
          >
            Enroll now
          </Link>

          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-lg border border-line text-ink xl:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </div>

      {/* Mobile and tablet menu */}
      <nav id={menuId} aria-label="Main" hidden={!open} className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-line bg-white xl:hidden">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
          <ul className="grid grid-cols-3 gap-2 pb-3 text-center text-sm font-semibold">
            {[
              { href: "/courses/", label: "Explore courses", primary: false },
              { href: "/admissions/", label: "Enroll now", primary: true },
              { href: "/sign-in/", label: "Student login", primary: false },
            ].map((b) => (
              <li key={b.href}>
                <Link
                  href={b.href}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-12 items-center justify-center rounded-lg px-2 leading-tight no-underline ${
                    b.primary ? "bg-brand-ink text-white" : "border border-line text-ink"
                  }`}
                >
                  {b.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="divide-y divide-line border-t border-line">
            {MENUS.map((m) => (
              <li key={m.label}>
                {m.href ? (
                  <Link
                    href={m.href}
                    onClick={() => setOpen(false)}
                    aria-current={isCurrent(m) ? "page" : undefined}
                    className="flex min-h-14 items-center px-3 text-lg font-medium text-ink no-underline aria-[current=page]:text-brand-ink"
                  >
                    {m.label}
                  </Link>
                ) : (
                  <details className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-3 text-lg font-medium text-ink [&::-webkit-details-marker]:hidden">
                      {m.label}
                      <span aria-hidden="true" className="text-2xl leading-none text-brand-ink transition group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <ul className="pb-3">
                      {(m.schools
                        ? [...schools.map((s) => ({ href: `/schools/${s.slug}/`, label: s.name, slug: s.slug as string | null })), { href: "/schools/", label: "All schools with courses", slug: null }, { href: "/alliance/", label: "All our institutions", slug: null }]
                        : (m.items ?? []).map((i) => ({ ...i, slug: null }))
                      ).map((i) => (
                        <li key={i.href}>
                          <Link
                            href={i.href}
                            onClick={() => setOpen(false)}
                            className="flex min-h-12 items-center gap-3 rounded-lg px-3 leading-snug text-ink no-underline hover:bg-paper-deep"
                          >
                            {i.slug ? <Monogram slug={i.slug} size="sm" /> : null}
                            {i.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </li>
            ))}
          </ul>
          <p className="flex gap-6 px-3 pt-4 text-sm">
            <Link href="/contact/" onClick={() => setOpen(false)} className="font-medium text-ink-muted">
              Contact us
            </Link>
            <Link href="/legal/disclosures/" onClick={() => setOpen(false)} className="font-medium text-ink-muted">
              Disclosures
            </Link>
          </p>
        </div>
      </nav>
    </header>
  );
}
