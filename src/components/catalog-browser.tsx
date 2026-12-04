"use client";

// Course catalog with search, filters and sorting. Runs in the browser, so it works on plain static hosting.
// Links like /courses/?q=handoffs or /courses/?school=guhs open the catalog already filtered.

import { useSearchParams } from "next/navigation";
import { Suspense, useId, useMemo, useState, type CSSProperties } from "react";
import { formatPrice } from "@/lib/format";
import { schoolStyle } from "@/lib/school-style";
import { CourseCard, type CourseSummary } from "./course-card";
import { SearchIcon } from "./icons";

const PAGE_SIZE = 24;
type Sort = "catalog" | "title" | "price-asc" | "price-desc";
type Props = { courses: CourseSummary[]; schools: { slug: string; name: string; count: number }[] };

/** Reads ?q= and ?school= from the address. The static HTML shows the unfiltered catalog until then. */
export function CatalogBrowser(props: Props) {
  return (
    <Suspense fallback={<Catalog {...props} initialQuery="" initialSchool="" />}>
      <CatalogFromUrl {...props} />
    </Suspense>
  );
}

function CatalogFromUrl(props: Props) {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const school = params.get("school") ?? "";
  // The key resets the filters if the address changes while the page is open
  return <Catalog key={`${q}|${school}`} {...props} initialQuery={q} initialSchool={school} />;
}

function Catalog({ courses, schools, initialQuery, initialSchool }: Props & { initialQuery: string; initialSchool: string }) {
  const ids = { q: useId(), sort: useId() };
  const [q, setQ] = useState(initialQuery);
  const [school, setSchool] = useState(initialSchool);
  const [price, setPrice] = useState<number | null>(null);
  const [sort, setSort] = useState<Sort>("catalog");
  const [shown, setShown] = useState(PAGE_SIZE);

  const prices = useMemo(() => [...new Set(courses.map((c) => c.priceUsd))].sort((a, b) => a - b), [courses]);
  const unassignedCount = courses.filter((c) => !c.schoolSlug).length;

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = courses.filter((c) => {
      if (school === "none" ? c.schoolSlug !== null : school && c.schoolSlug !== school) return false;
      if (price !== null && c.priceUsd !== price) return false;
      if (words.length) {
        const hay = `${c.title} ${c.schoolName ?? ""} ${c.audience ?? ""} ${c.format}`.toLowerCase();
        if (!words.every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    if (sort === "title") list.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "price-asc") list.sort((a, b) => a.priceUsd - b.priceUsd);
    if (sort === "price-desc") list.sort((a, b) => b.priceUsd - a.priceUsd);
    return list;
  }, [courses, q, school, price, sort]);

  // Any filter change starts the list from the top again
  const reset = () => setShown(PAGE_SIZE);
  const filtersActive = Boolean(q || school || price !== null || sort !== "catalog");

  const chip =
    "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors aria-pressed:border-brand-ink aria-pressed:bg-brand-ink aria-pressed:text-white border-line bg-white text-ink hover:border-brand-ink";

  return (
    <div>
      <form role="search" aria-label="Filter courses" onSubmit={(e) => e.preventDefault()}>
        {/* Search */}
        <div className="relative">
          <label htmlFor={ids.q} className="sr-only">
            Search courses
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-ink-muted" />
          <input
            id={ids.q}
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              reset();
            }}
            placeholder={`Search ${courses.length} courses, for example “decision rights”`}
            className="block min-h-14 w-full rounded-full border border-line bg-white pr-5 pl-13 text-base text-ink shadow-[0_8px_30px_-12px_rgb(12_26_51/0.25)] placeholder:text-ink-muted/80 focus:border-indigo-700"
            autoComplete="off"
          />
        </div>

        {/* School chips */}
        <fieldset className="mt-6 min-w-0">
          <legend className="mb-2 text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">School</legend>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <button type="button" aria-pressed={school === ""} className={chip} onClick={() => (setSchool(""), reset())}>
              All schools
            </button>
            {schools.map((s) => (
              <button
                key={s.slug}
                type="button"
                aria-pressed={school === s.slug}
                className={chip}
                onClick={() => (setSchool(s.slug), reset())}
              >
                <span aria-hidden="true" className="size-2 rounded-full" style={{ background: schoolStyle(s.slug).accent }} />
                {s.name}
                <span className="opacity-60">{s.count}</span>
              </button>
            ))}
            {unassignedCount ? (
              <button type="button" aria-pressed={school === "none"} className={chip} onClick={() => (setSchool("none"), reset())}>
                Not yet assigned <span className="opacity-60">{unassignedCount}</span>
              </button>
            ) : null}
          </div>
        </fieldset>

        {/* Price chips + sort */}
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <fieldset className="min-w-0">
            <legend className="mb-2 text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">Price</legend>
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={price === null} className={chip} onClick={() => (setPrice(null), reset())}>
                Any
              </button>
              {prices.map((p) => (
                <button key={p} type="button" aria-pressed={price === p} className={chip} onClick={() => (setPrice(p), reset())}>
                  {formatPrice(p)}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="flex items-center gap-2">
            <label htmlFor={ids.sort} className="text-sm font-medium text-ink-muted">
              Sort
            </label>
            <select
              id={ids.sort}
              value={sort}
              onChange={(e) => (setSort(e.target.value as Sort), reset())}
              className="min-h-10 rounded-full border border-line bg-white px-4 text-sm font-medium text-ink"
            >
              <option value="catalog">Catalog order</option>
              <option value="title">Title, A to Z</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
            </select>
          </div>
        </div>
      </form>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <p aria-live="polite" className="text-sm text-ink-muted">
          <span className="font-semibold text-ink">{results.length}</span>{" "}
          {results.length === courses.length ? "courses" : `of ${courses.length} courses match`}
        </p>
        {filtersActive ? (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setSchool("");
              setPrice(null);
              setSort("catalog");
              reset();
            }}
            className="min-h-10 rounded-full px-3 text-sm font-semibold text-burgundy hover:bg-burgundy-tint"
          >
            Clear all filters
          </button>
        ) : null}
      </div>

      {results.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-10 text-center">
          <p className="font-display text-3xl text-ink">No courses match</p>
          <p className="mt-2 text-ink-muted">Try fewer words, or clear the filters.</p>
        </div>
      ) : (
        // Keyed on the filters (not the search text, to stay calm while typing): new results fade in one by one
        <ul key={`${school}|${price}|${sort}`} className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.slice(0, shown).map((c, i) => (
            <li key={c.slug} className="animate-rise" style={{ "--d": `${Math.min(i % PAGE_SIZE, 11) * 35}ms` } as CSSProperties}>
              <CourseCard course={c} headingLevel={2} />
            </li>
          ))}
        </ul>
      )}

      {shown < results.length ? (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE_SIZE)}
            className="min-h-12 rounded-lg bg-ink px-7 font-semibold text-white transition hover:bg-black"
          >
            Show more <span className="font-normal text-white/70">({results.length - shown} more)</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
