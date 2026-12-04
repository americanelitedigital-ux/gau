// A slowly scrolling strip of words, as on the reference site's services strip.
// Decorative (the same topics are listed on the Programs page), so it is hidden from screen readers.
// Pauses on hover; stands still for visitors who ask for reduced motion.

export function Marquee({ items }: { items: { label: string; color: string }[] }) {
  const row = (key: string) => (
    <ul className="flex shrink-0 items-center gap-12 pr-12">
      {items.map((item) => (
        <li key={`${key}-${item.label}`} className="flex items-center gap-3 text-lg font-bold whitespace-nowrap text-ink-muted">
          <span className="size-2.5 rotate-45 rounded-[2px]" style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
  return (
    <div aria-hidden="true" className="marquee relative overflow-hidden border-b border-line bg-white py-6">
      <div className="marquee-track">
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}
