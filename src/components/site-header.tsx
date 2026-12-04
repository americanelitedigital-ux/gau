"use client";

// Two-tier header (utility links above the main navigation), with a Schools menu.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { CloseIcon, Crest, MenuIcon, SearchIcon } from "./icons";
import { BrandMark, Monogram } from "./monogram";

type SchoolLink = { slug: string; name: string; role: string };

const NAV = [
  { href: "/about/", label: "About" },
  { href: "/programs/", label: "Programs" },
  { href: "/courses/", label: "Courses" },
  { href: "/admissions/", label: "Admissions" },
  { href: "/online-learning/", label: "Online learning" },
];

const UTILITY = [
  { href: "/sign-in/", label: "Student sign-in" },
  { href: "/institutions/", label: "Institutions" },
  { href: "/contact/", label: "Contact" },
  { href: "/legal/disclosures/", label: "Disclosures" },
];

export function SiteHeader({ brandName, schools }: { brandName: string; schools: SchoolLink[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [schoolsOpen, setSchoolsOpen] = useState(false);
  const menuId = useId();
  const schoolsId = useId();
  const schoolsRef = useRef<HTMLLIElement>(null);

  // Escape closes any open menu; a click outside closes the Schools menu
  useEffect(() => {
    if (!open && !schoolsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setSchoolsOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (schoolsRef.current && !schoolsRef.current.contains(e.target as Node)) setSchoolsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, [open, schoolsOpen]);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(href);
  const navLink =
    "nav-underline inline-flex min-h-10 items-center px-3 text-[15px] font-medium text-ink/80 no-underline transition-colors hover:text-brand-ink aria-[current=page]:font-semibold aria-[current=page]:text-brand-ink";

  return (
    <header className="header-elevate sticky top-0 z-40 bg-white/95 text-ink backdrop-blur supports-[backdrop-filter]:bg-white/85">
      {/* Reading-progress bar (scroll-driven CSS; hidden where unsupported or with reduced motion) */}
      <div
        aria-hidden="true"
        className="scroll-progress pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-[3px] bg-gradient-to-r from-brand via-pink to-violet"
        style={{ transform: "scaleX(0)" }}
      />
      {/* Utility row */}
      <div className="hidden border-b border-line bg-paper-deep xl:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-6 text-xs text-ink-muted">
          <p>Online professional education</p>
          <ul className="flex items-center gap-5">
            {UTILITY.map((u) => (
              <li key={u.href}>
                <Link href={u.href} className="text-ink-muted no-underline hover:text-brand-ink hover:underline">
                  {u.label}
                </Link>
              </li>
            ))}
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
            <ul className="flex items-center gap-1">
              <li className="relative" ref={schoolsRef}>
                <button
                  type="button"
                  aria-expanded={schoolsOpen}
                  aria-controls={schoolsId}
                  onClick={() => setSchoolsOpen((v) => !v)}
                  className={`${navLink} gap-1 ${pathname.startsWith("/schools") ? "font-semibold text-brand-ink" : ""}`}
                >
                  Schools
                  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className={`transition ${schoolsOpen ? "rotate-180" : ""}`}>
                    <path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                  </svg>
                </button>
                <div
                  id={schoolsId}
                  hidden={!schoolsOpen}
                  className="absolute top-full left-0 mt-3 w-[42rem] rounded-2xl border border-line bg-white p-4 text-ink shadow-[0_30px_80px_-24px_rgb(17_24_39/0.35)]"
                >
                  <ul className="grid grid-cols-2 gap-1">
                    {schools.map((s) => (
                      <li key={s.slug}>
                        <Link
                          href={`/schools/${s.slug}/`}
                          onClick={() => setSchoolsOpen(false)}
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
                    <Link href="/schools/" onClick={() => setSchoolsOpen(false)} className="font-semibold text-ink">
                      All schools
                    </Link>
                    <Link href="/institutions/" onClick={() => setSchoolsOpen(false)} className="font-medium text-ink-muted">
                      Institutions directory
                    </Link>
                  </div>
                </div>
              </li>
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined} className={navLink}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <Link
            href="/courses/"
            className="hidden min-h-11 items-center gap-2 btn-shine rounded-lg bg-brand-ink px-5 text-sm font-semibold text-white no-underline shadow-[0_8px_18px_-8px_rgb(168_95_12/0.7)] transition hover:bg-brand-press xl:inline-flex"
          >
            <SearchIcon className="size-4" />
            Find a course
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
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center rounded-lg px-3 text-lg font-medium text-ink no-underline hover:bg-paper-deep aria-[current=page]:text-brand-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 px-3 text-xs font-bold tracking-[0.16em] text-brand-ink uppercase">Schools</p>
          <ul className="mt-1">
            {schools.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/schools/${s.slug}/`}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center gap-3 rounded-lg px-3 text-ink no-underline hover:bg-paper-deep"
                >
                  <Monogram slug={s.slug} size="sm" />
                  <span className="text-sm leading-snug">{s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
            {UTILITY.map((u) => (
              <li key={u.href}>
                <Link
                  href={u.href}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-sm text-ink no-underline hover:border-brand-ink"
                >
                  {u.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}
