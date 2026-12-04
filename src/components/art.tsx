// Original GAU illustrations. They stand in for photographs until approved photos exist.
// They are drawn in code, show no real institution, and are decorative (hidden from screen readers).

import type { ReactElement, ReactNode } from "react";
import type { ArtKey } from "@/lib/content";

type ArtProps = { accent?: string; className?: string };

const GOLD = "#c9a45c";
const GOLD_SOFT = "#e5d3a8";
const NAVY = "#0c1a33";
const NAVY_DEEP = "#070f1e";
const BURGUNDY = "#7b1e2b";
const EMERALD = "#0f5c45";
const LEATHER = ["#7b1e2b", "#0f5c45", "#8a6a35", "#1f3561", "#5b2a1e", "#2f7a6a", "#6b5b3e", "#9b4a57"];

/** Small deterministic random generator, so drawings are identical on every build. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function Frame({ id, children, className, top = NAVY, bottom = NAVY_DEEP }: { id: string; children: ReactNode; className?: string; top?: string; bottom?: string }) {
  return (
    <svg data-art={id} viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className={className}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={GOLD_SOFT} stopOpacity="0.55" />
          <stop offset="1" stopColor={GOLD_SOFT} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill={`url(#${id}-bg)`} />
      {children}
    </svg>
  );
}

/** A bookcase: shelves filled with leather spines of varying height and colour. */
function Bookcase({ x, y, w, h, shelves, seed }: { x: number; y: number; w: number; h: number; shelves: number; seed: number }) {
  const r = rng(seed);
  const shelfH = h / shelves;
  const books: ReactNode[] = [];
  for (let s = 0; s < shelves; s++) {
    let bx = x + 8;
    const base = y + (s + 1) * shelfH - 4;
    while (bx < x + w - 12) {
      const bw = 7 + r() * 9;
      const bh = shelfH * (0.62 + r() * 0.3);
      const lean = r() > 0.94;
      const color = LEATHER[Math.floor(r() * LEATHER.length)];
      books.push(
        <g key={`${s}-${bx}`} transform={lean ? `rotate(-8 ${bx} ${base})` : undefined}>
          <rect x={bx} y={base - bh} width={bw} height={bh} fill={color} rx="1" />
          <rect x={bx + 1.5} y={base - bh * 0.78} width={bw - 3} height="1.6" fill={GOLD} opacity="0.65" />
          <rect x={bx + 1.5} y={base - bh * 0.3} width={bw - 3} height="1.2" fill={GOLD} opacity="0.45" />
        </g>,
      );
      bx += bw + (r() > 0.9 ? 6 : 1);
    }
  }
  return (
    <g>
      <rect x={x - 6} y={y - 14} width={w + 12} height={h + 22} fill="#3a2414" rx="3" />
      <rect x={x} y={y} width={w} height={h} fill="#1b110a" />
      {books}
      {Array.from({ length: shelves + 1 }, (_, s) => (
        <rect key={s} x={x - 2} y={y + s * shelfH - 4} width={w + 4} height="7" fill="#4a2e19" />
      ))}
    </g>
  );
}

export function LibraryArt({ accent = GOLD, className }: ArtProps) {
  return (
    <Frame id="lib" className={className} top="#1a1410" bottom="#0b0907">
      {/* arched window with light */}
      <path d="M330 470V170a70 70 0 0 1 140 0v300Z" fill="#1d2b45" />
      <path d="M338 466V172a62 62 0 0 1 124 0v294Z" fill="#33496e" />
      <path d="M400 108v358M338 250h124M338 350h124" stroke="#1a1410" strokeWidth="6" />
      <circle cx="400" cy="200" r="150" fill="url(#lib-glow)" opacity="0.5" />
      <path d="M338 466 250 600h300l-88-134Z" fill={GOLD_SOFT} opacity="0.06" />
      {/* bookcases */}
      <Bookcase x={30} y={70} w={260} h={420} shelves={6} seed={7} />
      <Bookcase x={510} y={70} w={260} h={420} shelves={6} seed={19} />
      {/* rolling ladder */}
      <g stroke="#6b4423" strokeWidth="6" strokeLinecap="round">
        <path d="M232 60 270 500M282 60 320 500" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${236 + i * 4.2} ${100 + i * 46}h50`} />
        ))}
      </g>
      {/* floor and reading table with lamps */}
      <rect y="490" width="800" height="110" fill="#120c08" />
      <rect x="150" y="512" width="500" height="16" rx="3" fill="#4a2e19" />
      <rect x="170" y="528" width="12" height="72" fill="#3a2414" />
      <rect x="618" y="528" width="12" height="72" fill="#3a2414" />
      {[260, 540].map((lx) => (
        <g key={lx}>
          <circle cx={lx} cy="488" r="60" fill="url(#lib-glow)" />
          <path d={`M${lx} 512v-24`} stroke={GOLD} strokeWidth="3" />
          <path d={`M${lx - 30} 490h60l-10-22h-40Z`} fill={EMERALD} />
          <path d={`M${lx - 30} 490h60`} stroke={accent} strokeWidth="2" />
        </g>
      ))}
      <path d="M360 506h80l-6 6h-68Z" fill={GOLD_SOFT} opacity="0.85" />
    </Frame>
  );
}

export function CampusArt({ accent = GOLD, className }: ArtProps) {
  return (
    <Frame id="cmp" className={className} top="#22304f" bottom="#0b1426">
      <circle cx="610" cy="170" r="230" fill="url(#cmp-glow)" opacity="0.7" />
      <circle cx="610" cy="170" r="38" fill={GOLD_SOFT} opacity="0.85" />
      {/* distant hills */}
      <path d="M0 430 140 380l120 30 150-50 160 40 230-30v230H0Z" fill="#14213d" />
      {/* dome */}
      <path d="M330 250a70 70 0 0 1 140 0Z" fill="#2a3f69" />
      <rect x="392" y="160" width="16" height="30" fill={GOLD} />
      <rect x="318" y="250" width="164" height="16" fill="#1f3561" />
      {/* main building */}
      <path d="M190 330 400 262l210 68Z" fill="#2a3f69" />
      <path d="M215 326 400 270l185 56Z" fill="none" stroke={accent} strokeWidth="2" opacity="0.7" />
      <rect x="200" y="330" width="400" height="18" fill="#1f3561" />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <rect x={228 + i * 64} y="348" width="22" height="120" fill="#3b5486" />
          <rect x={224 + i * 64} y="348" width="30" height="8" fill="#4b6496" />
          <rect x={224 + i * 64} y="462" width="30" height="8" fill="#4b6496" />
        </g>
      ))}
      <rect x="210" y="348" width="380" height="120" fill="#0b1426" opacity="0.35" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={262 + i * 64} y="378" width="20" height="54" rx="10" fill={GOLD_SOFT} opacity="0.55" />
      ))}
      {/* steps */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={190 - i * 14} y={470 + i * 12} width={420 + i * 28} height="12" fill={i % 2 ? "#2a3f69" : "#33496e"} />
      ))}
      {/* trees */}
      {[[80, 430, 70], [140, 450, 52], [690, 430, 72], [740, 455, 50]].map(([cx, cy, r], i) => (
        <g key={i}>
          <rect x={cx - 5} y={cy} width="10" height="80" fill="#0b1426" />
          <circle cx={cx} cy={cy - r * 0.3} r={r} fill={i % 2 ? EMERALD : "#0b4a38"} />
        </g>
      ))}
      <rect y="518" width="800" height="82" fill="#0b1426" />
      <path d="M330 600 380 518h40l50 82Z" fill={GOLD} opacity="0.12" />
    </Frame>
  );
}

export function OnlineArt({ accent = GOLD, className }: ArtProps) {
  return (
    <Frame id="onl" className={className}>
      {/* dot grid */}
      {Array.from({ length: 13 }, (_, r) =>
        Array.from({ length: 17 }, (_, c) => <circle key={`${r}-${c}`} cx={25 + c * 48} cy={25 + r * 48} r="1.4" fill="#ffffff" opacity="0.12" />),
      )}
      <circle cx="400" cy="300" r="260" fill="url(#onl-glow)" opacity="0.35" />
      {/* screen */}
      <rect x="130" y="110" width="540" height="340" rx="18" fill="#1e2f52" stroke="#33496e" strokeWidth="3" />
      <rect x="148" y="128" width="360" height="270" rx="10" fill="#0b1426" />
      {/* instructor on video */}
      <circle cx="328" cy="232" r="38" fill="#c9a45c" opacity="0.9" />
      <path d="M248 398c8-62 44-96 80-96s72 34 80 96Z" fill={accent} opacity="0.9" />
      <rect x="166" y="146" width="92" height="58" rx="6" fill="#14213d" stroke={GOLD} strokeOpacity="0.4" />
      <path d="M178 186l18-16 14 10 18-20 18 26" stroke={GOLD_SOFT} strokeWidth="2.5" fill="none" />
      {/* participant tiles */}
      {Array.from({ length: 6 }, (_, i) => {
        const x = 522 + (i % 2) * 66;
        const y = 128 + Math.floor(i / 2) * 90;
        const colors = [BURGUNDY, EMERALD, "#1f3d7a", "#6b5b3e", "#2f7a6a", "#8c4a5a"];
        return (
          <g key={i}>
            <rect x={x} y={y} width="58" height="80" rx="8" fill="#14213d" />
            <circle cx={x + 29} cy={y + 32} r="12" fill={GOLD_SOFT} opacity="0.75" />
            <path d={`M${x + 12} ${y + 72}c2-14 9-22 17-22s15 8 17 22Z`} fill={colors[i]} />
          </g>
        );
      })}
      {/* controls and progress */}
      <rect x="148" y="412" width="504" height="8" rx="4" fill="#14213d" />
      <rect x="148" y="412" width="300" height="8" rx="4" fill={GOLD} />
      <circle cx="448" cy="416" r="9" fill={GOLD_SOFT} />
      {/* stand */}
      <path d="M360 450h80l16 50h-112Z" fill="#14213d" />
      <rect x="300" y="498" width="200" height="10" rx="5" fill="#1e2f52" />
      {/* floating cards */}
      <g transform="rotate(-6 110 470)">
        <rect x="40" y="430" width="170" height="86" rx="14" fill="#faf8f3" />
        <rect x="58" y="450" width="80" height="8" rx="4" fill={NAVY} />
        <rect x="58" y="468" width="120" height="6" rx="3" fill="#c8c2b4" />
        <rect x="58" y="488" width="134" height="8" rx="4" fill="#e5dfd2" />
        <rect x="58" y="488" width="90" height="8" rx="4" fill={EMERALD} />
      </g>
      <g transform="rotate(5 700 90)">
        <rect x="610" y="50" width="160" height="70" rx="14" fill="#faf8f3" />
        <circle cx="642" cy="85" r="16" fill={GOLD} />
        <path d="m635 85 5 5 10-11" stroke="#fff" strokeWidth="3" fill="none" />
        <rect x="666" y="76" width="84" height="8" rx="4" fill={NAVY} />
        <rect x="666" y="92" width="60" height="6" rx="3" fill="#c8c2b4" />
      </g>
    </Frame>
  );
}

export function GlobeArt({ accent = GOLD, className }: ArtProps) {
  const pts: [number, number][] = [
    [330, 230], [470, 210], [520, 330], [360, 380], [280, 320], [430, 300],
  ];
  return (
    <Frame id="glb" className={className} top="#0e1d3a" bottom={NAVY_DEEP}>
      {Array.from({ length: 60 }, (_, i) => {
        const r = rng(i + 3);
        return <circle key={i} cx={r() * 800} cy={r() * 600} r={r() * 1.6 + 0.4} fill="#fff" opacity={0.15 + r() * 0.3} />;
      })}
      <circle cx="400" cy="300" r="250" fill="url(#glb-glow)" opacity="0.4" />
      <circle cx="400" cy="300" r="190" fill="#14284d" stroke="#33496e" strokeWidth="2" />
      {[-120, -60, 0, 60, 120].map((d) => (
        <ellipse key={d} cx="400" cy="300" rx={Math.abs(190 * Math.cos((d * Math.PI) / 360))} ry="190" fill="none" stroke="#33496e" strokeWidth="1.5" />
      ))}
      {[-140, -70, 0, 70, 140].map((dy) => (
        <ellipse key={dy} cx="400" cy={300 + dy} rx={Math.sqrt(190 * 190 - dy * dy)} ry={Math.sqrt(190 * 190 - dy * dy) * 0.18} fill="none" stroke="#33496e" strokeWidth="1.5" />
      ))}
      {/* stylised land masses */}
      <path d="M300 200c30-30 80-20 90 10s-20 40-10 70-30 40-60 30-50-60-20-110Z" fill={EMERALD} opacity="0.75" />
      <path d="M440 180c40-10 90 20 100 60s-30 50-20 80-40 40-70 10-50-140-10-150Z" fill={EMERALD} opacity="0.6" />
      <path d="M380 360c20-10 50 0 50 30s-30 50-50 30-20-50 0-60Z" fill={EMERALD} opacity="0.55" />
      {/* connection arcs */}
      {pts.slice(1).map(([x, y], i) => {
        const [x0, y0] = pts[0];
        const mx = (x0 + x) / 2;
        const my = Math.min(y0, y) - 70 - i * 10;
        return <path key={i} d={`M${x0} ${y0}Q${mx} ${my} ${x} ${y}`} fill="none" stroke={i % 2 ? GOLD_SOFT : accent} strokeWidth="2.2" strokeDasharray="2 6" strokeLinecap="round" />;
      })}
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="14" fill={GOLD} opacity="0.2" />
          <circle cx={x} cy={y} r="5" fill={i === 0 ? GOLD : GOLD_SOFT} />
        </g>
      ))}
      <ellipse cx="400" cy="300" rx="290" ry="70" fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="1.5" transform="rotate(-18 400 300)" />
      <circle cx="660" cy="220" r="6" fill={accent} />
    </Frame>
  );
}

export function LectureArt({ accent = GOLD, className }: ArtProps) {
  return (
    <Frame id="lec" className={className} top="#16243f" bottom={NAVY_DEEP}>
      {/* ceiling lights */}
      {[160, 400, 640].map((x) => (
        <g key={x}>
          <circle cx={x} cy="40" r="90" fill="url(#lec-glow)" opacity="0.35" />
          <rect x={x - 40} y="34" width="80" height="6" rx="3" fill={GOLD_SOFT} opacity="0.8" />
        </g>
      ))}
      {/* board with diagrams */}
      <rect x="150" y="90" width="500" height="230" rx="8" fill="#0f2a22" stroke="#4a2e19" strokeWidth="10" />
      <g stroke="#e8f3ee" strokeOpacity="0.75" strokeWidth="2.5" fill="none" strokeLinecap="round">
        <circle cx="270" cy="200" r="54" />
        <path d="M270 146v108M216 200h108M232 162l76 76" />
        <path d="M380 250c30-80 70-110 120-120s70 40 110 20" />
        <path d="M380 260h230M380 130v130" />
        <path d="M410 160h60M410 178h40" />
      </g>
      <circle cx="500" cy="130" r="5" fill={accent} />
      {/* lectern */}
      <path d="M560 360h90l-10 120h-70Z" fill="#4a2e19" />
      <rect x="552" y="350" width="106" height="14" rx="3" fill="#6b4423" />
      <circle cx="600" cy="300" r="24" fill={GOLD} opacity="0.85" />
      <path d="M566 352c4-28 18-40 34-40s30 12 34 40Z" fill={BURGUNDY} />
      {/* seat rows */}
      {[0, 1, 2].map((row) => (
        <g key={row}>
          {Array.from({ length: 9 - row }, (_, i) => {
            const w = 58 + row * 10;
            const x = 60 + row * 30 + i * (w + 14);
            const y = 420 + row * 62;
            return (
              <g key={i}>
                <circle cx={x + w / 2} cy={y - 18} r={10 + row * 2} fill="#e5d3a8" opacity={0.55 - row * 0.1} />
                <rect x={x} y={y} width={w} height="44" rx="12" fill={row === 0 ? "#1f3561" : row === 1 ? "#14284d" : "#0e1d3a"} />
              </g>
            );
          })}
        </g>
      ))}
    </Frame>
  );
}

export function StudyArt({ accent = GOLD, className }: ArtProps) {
  return (
    <Frame id="std" className={className} top="#14213d" bottom="#0a0f1c">
      {/* window with night sky */}
      <rect x="470" y="60" width="250" height="250" rx="6" fill="#1f3561" stroke="#3a2414" strokeWidth="12" />
      <path d="M595 60v250M470 185h250" stroke="#3a2414" strokeWidth="8" />
      <circle cx="660" cy="110" r="18" fill={GOLD_SOFT} />
      {[[510, 100], [540, 140], [640, 230], [690, 260], [520, 250]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2" fill="#fff" opacity="0.7" />
      ))}
      {/* desk */}
      <rect y="400" width="800" height="200" fill="#3a2414" />
      <rect y="400" width="800" height="14" fill="#4a2e19" />
      {/* lamp */}
      <circle cx="170" cy="380" r="150" fill="url(#std-glow)" opacity="0.8" />
      <path d="M170 404v-70" stroke={GOLD} strokeWidth="5" />
      <ellipse cx="170" cy="406" rx="40" ry="8" fill={GOLD} />
      <path d="M110 336h120l-18-38h-84Z" fill={EMERALD} />
      <path d="M110 336h120" stroke={accent} strokeWidth="3" />
      {/* open book */}
      <path d="M270 470c50-20 100-20 130 0v-90c-30-20-80-20-130 0Z" fill="#faf8f3" />
      <path d="M530 470c-50-20-100-20-130 0v-90c30-20 80-20 130 0Z" fill="#f2eee5" />
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} stroke="#c8c2b4" strokeWidth="2">
          <path d={`M290 ${400 + i * 11}c30-10 60-10 90 0`} />
          <path d={`M420 ${400 + i * 11}c30-10 60-10 90 0`} />
        </g>
      ))}
      <path d="M400 380v90" stroke="#c8c2b4" strokeWidth="2" />
      {/* stacked leather books */}
      {[[600, 446, 150, BURGUNDY], [612, 418, 128, EMERALD], [596, 392, 150, "#1f3561"]].map(([x, y, w, c], i) => (
        <g key={i}>
          <rect x={x as number} y={y as number} width={w as number} height="26" rx="3" fill={c as string} />
          <rect x={(x as number) + 8} y={(y as number) + 10} width={(w as number) - 16} height="3" fill={GOLD} opacity="0.7" />
        </g>
      ))}
      {/* cup */}
      <path d="M680 380h40v40a14 14 0 0 1-14 14h-12a14 14 0 0 1-14-14Z" fill="#faf8f3" />
      <path d="M720 392h8a10 10 0 0 1 0 20h-8" stroke="#faf8f3" strokeWidth="5" fill="none" />
      {/* pen */}
      <rect x="300" y="500" width="150" height="8" rx="4" fill={GOLD} transform="rotate(-8 300 500)" />
    </Frame>
  );
}

const ART: Record<ArtKey, (p: ArtProps) => ReactElement> = {
  library: LibraryArt,
  campus: CampusArt,
  online: OnlineArt,
  globe: GlobeArt,
  lecture: LectureArt,
  study: StudyArt,
};

export function Art({ kind, ...props }: ArtProps & { kind: ArtKey }) {
  const C = ART[kind];
  return <C {...props} />;
}
