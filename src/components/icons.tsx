// Small inline SVG icons. Decorative by default (hidden from screen readers);
// the surrounding text always carries the meaning.

type IconProps = { className?: string };

const base = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export const ArrowRight = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const ArrowUpRight = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);
export const ExternalLink = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);
export const AlertTriangle = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M12 4 2.5 20h19L12 4Z" />
    <path d="M12 10v4.5M12 17.5v.01" />
  </svg>
);
export const CheckCircle = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.5 2.8 2.8L16.5 9.5" />
  </svg>
);
export const InfoCircle = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.5M12 7.5v.01" />
  </svg>
);
export const ShieldInfo = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M12 3 20 6v6c0 4.8-3.3 8.3-8 9-4.7-.7-8-4.2-8-9V6l8-3Z" />
    <path d="M12 11v5M12 8v.01" />
  </svg>
);
export const MenuIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
export const CloseIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const SearchIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </svg>
);
export const ClockIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);
export const BookIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5v-13ZM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5v-13Z" />
  </svg>
);
export const MonitorIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <rect x="3" y="4.5" width="18" height="12" rx="2" />
    <path d="M8.5 20h7M12 16.5V20" />
  </svg>
);
export const AwardIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="9" r="5.5" />
    <path d="m8.8 13.5-1.3 7 4.5-2.5 4.5 2.5-1.3-7" />
  </svg>
);
export const BuildingIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" />
  </svg>
);
export const ChevronLeft = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="m15 5-7 7 7 7" />
  </svg>
);
export const ChevronRight = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="m9 5 7 7-7 7" />
  </svg>
);
export const PauseIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M9 5v14M15 5v14" strokeWidth={2.4} />
  </svg>
);
export const PlayIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor" />
  </svg>
);

export function Crest({ className }: IconProps) {
  // Simple shield mark beside the wordmark. Placeholder until an approved logo exists.
  return (
    <svg width="30" height="34" viewBox="0 0 36 40" aria-hidden="true" focusable="false" className={className}>
      <defs>
        <linearGradient id="crest-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffb347" />
          <stop offset="1" stopColor="#dc8215" />
        </linearGradient>
      </defs>
      <path d="M18 2 33 7v11c0 9.5-6.4 16.6-15 20-8.6-3.4-15-10.5-15-20V7L18 2Z" fill="url(#crest-g)" />
      <path d="M18 9.5 26 12v6.2c0 5.3-3.4 9.3-8 11.3-4.6-2-8-6-8-11.3V12l8-2.5Z" fill="#1d155b" />
      <path d="M13.5 19h9M18 14.5v9" stroke="#ffb347" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
export const NoteIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M9 18V6l11-2v12" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="17.5" cy="16" r="2.5" />
  </svg>
);
export const ExpandIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
  </svg>
);
