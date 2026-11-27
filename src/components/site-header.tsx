"use client";

// Two-tier header (utility links above the main navigation), with a Schools menu.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { CloseIcon, Crest, MenuIcon, SearchIcon } from "./icons";
import { Monogram } from "./monogram";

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
    "inline-flex min-h-9 items-center rounded-full px-3.5 text-sm font-medium text-white/75 no-underline transition-colors hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-white";

  return (
    <header className="on-dark sticky top-0 z-40 bg-navy-950 text-white">
      {/* Utility row */}
      <div className="hidden border-b border-white/10 xl:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-6 text-xs text-white/60">
          <p>Online professional education</p>
          <ul className="flex items-center gap-5">
            {UTILITY.map((u) => (
              <li key={u.href}>
                <Link href={u.href} className="text-white/70 no-underline hover:text-white hover:underline">
                  {u.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Main row */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex min-h-11 items-center gap-2.5 rounded-md no-underline">
            <Crest className="shrink-0" />
            <span className="font-display text-xl leading-none tracking-tight text-white sm:text-[1.4rem]">{brandName}</span>
          </Link>

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.04] p-1">
              <li className="relative" ref={schoolsRef}>
                <button
                  type="button"
                  aria-expanded={schoolsOpen}
                  aria-controls={schoolsId}
                  onClick={() => setSchoolsOpen((v) => !v)}
                  className={`${navLink} gap-1 ${pathname.startsWith("/schools") ? "bg-white/10 text-white" : ""}`}
                >
                  Schools
                  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className={`transition ${schoolsOpen ? "rotate-180" : ""}`}>
                    <path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                  </svg>
                </button>
                <div
                  id={schoolsId}
                  hidden={!schoolsOpen}
                  className="absolute top-full left-0 mt-3 w-[42rem] rounded-3xl border border-line bg-white p-4 text-ink shadow-[0_30px_80px_-20px_rgb(0_0_0/0.5)]"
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
            className="hidden min-h-10 items-center gap-2 rounded-full bg-gold px-4 text-sm font-semibold text-navy-950 no-underline transition hover:bg-gold-soft xl:inline-flex"
          >
            <SearchIcon className="size-4" />
            Find a course
          </Link>

          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 xl:hidden"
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
      <nav id={menuId} aria-label="Main" hidden={!open} className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-white/10 xl:hidden">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center rounded-xl px-3 text-lg text-white/90 no-underline hover:bg-white/5 aria-[current=page]:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 px-3 text-xs font-semibold tracking-[0.16em] text-gold uppercase">Schools</p>
          <ul className="mt-1">
            {schools.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/schools/${s.slug}/`}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-white/85 no-underline hover:bg-white/5"
                >
                  <Monogram slug={s.slug} size="sm" />
                  <span className="text-sm leading-snug">{s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
            {UTILITY.map((u) => (
              <li key={u.href}>
                <Link
                  href={u.href}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-10 items-center rounded-full border border-white/15 px-4 text-sm text-white/85 no-underline"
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
