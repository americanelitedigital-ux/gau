import type { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";

/** The header band at the top of inner pages: the same night room as the home page hero, lit from the upper right. */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  lead,
  aside,
  asideClassName = "",
  children,
}: {
  crumbs: { href?: string; label: string }[];
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  aside?: ReactNode;
  /** Width of the aside, e.g. "w-full sm:w-[26rem]" for a landscape picture */
  asideClassName?: string;
  children?: ReactNode;
}) {
  return (
    <section className="on-dark bg-hero-night relative overflow-hidden text-white">
      <div aria-hidden="true" className="hero-light pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pb-20">
        <Breadcrumbs items={crumbs} tone="dark" />
        <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            {eyebrow ? (
              <div className="animate-rise flex items-center gap-2 text-lg text-brand-soft">
                {eyebrow}
              </div>
            ) : null}
            <h1 className="animate-rise mt-3 text-5xl leading-[1.04] text-white [--d:90ms] sm:text-6xl lg:text-7xl">{title}</h1>
            {lead ? <p className="animate-rise mt-5 max-w-2xl text-lg leading-relaxed text-white/80 [--d:180ms]">{lead}</p> : null}
          </div>
          {aside ? <div className={`animate-zoom-in [--d:200ms] ${asideClassName}`}>{aside}</div> : null}
        </div>
        {children}
      </div>
    </section>
  );
}
