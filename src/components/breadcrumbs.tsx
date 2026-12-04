import Link from "next/link";

export function Breadcrumbs({
  items,
  tone = "light",
}: {
  items: { href?: string; label: string }[];
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className={`flex flex-wrap items-center gap-x-2 ${dark ? "text-white/55" : "text-ink-muted"}`}>
        {items.map((item, i) => (
          <li key={i} className="flex min-w-0 items-center gap-2">
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link
                href={item.href}
                className={`inline-flex min-h-10 items-center no-underline hover:underline ${dark ? "text-white/70 hover:text-white" : "text-ink-muted hover:text-ink"}`}
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className={`line-clamp-1 ${dark ? "text-white/90" : "text-ink"}`}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
