// "Back to top" button with a ring that fills as the page scrolls. Pure CSS (scroll-driven animations):
// it appears after the first screen; in browsers without that feature it is simply always shown.

export function BackToTop() {
  return (
    <a
      href="#main"
      aria-label="Back to top"
      className="back-to-top fixed right-4 bottom-20 z-40 grid size-12 place-items-center rounded-full bg-white text-ink no-underline shadow-[0_12px_28px_-10px_rgb(17_24_39/0.35)] ring-1 ring-line transition hover:-translate-y-0.5 hover:text-brand-ink sm:right-6 sm:bottom-6"
    >
      <svg aria-hidden="true" viewBox="0 0 48 48" className="absolute inset-0 size-12 -rotate-90">
        <defs>
          <linearGradient id="ring-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#dc8215" />
            <stop offset="0.6" stopColor="#ff5c9d" />
            <stop offset="1" stopColor="#b57bff" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="22" fill="none" stroke="var(--color-line)" strokeWidth="2" />
        <circle
          className="ring-progress"
          cx="24"
          cy="24"
          r="22"
          fill="none"
          stroke="url(#ring-g)"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset="100"
        />
      </svg>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
    </a>
  );
}
