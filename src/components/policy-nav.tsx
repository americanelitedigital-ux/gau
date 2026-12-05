import Link from "next/link";

export const POLICY_LINKS = [
  { href: "/legal/terms/", label: "Terms of Use" },
  { href: "/legal/privacy/", label: "Privacy Policy" },
  { href: "/legal/refunds/", label: "Refund Policy" },
  { href: "/legal/disclosures/", label: "Disclosures" },
  { href: "/legal/accessibility/", label: "Accessibility" },
];

/** Side menu linking the policy pages; `current` is the address of the page it sits on. */
export function PolicyNav({ current }: { current: string }) {
  return (
    <nav aria-label="Policies" className="h-max rounded-2xl border border-line bg-white p-5 lg:sticky lg:top-32">
      <h2 className="font-sans text-xs font-bold tracking-[0.18em] text-brand-ink uppercase">Policies</h2>
      <ul className="mt-3 space-y-1">
        {POLICY_LINKS.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={l.href === current ? "page" : undefined}
              className="inline-flex min-h-10 items-center text-ink-muted no-underline hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
