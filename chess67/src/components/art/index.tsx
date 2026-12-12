// Chess 67 spot illustrations (v1.5.1): original flat line art, one style.
// Lines are currentColor, one fill/accent shape uses --art-accent (defaults to the theme accent),
// so every theme recolours them. 64x64 grid, 2.5px round strokes. Never used on or over the board.
import { useEffect, useRef, useState, type ReactNode } from "react";

const A = "var(--art-accent, var(--accent))";
const SOFT = "color-mix(in srgb, var(--art-accent, var(--accent)) 16%, transparent)";

function Svg(props: { children: ReactNode; size?: number; className?: string; label?: string }) {
  return (
    <svg
      className={`art-svg ${props.className ?? ""}`}
      viewBox="0 0 64 64"
      width={props.size ?? 64}
      height={props.size ?? 64}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : true}
    >
      {props.children}
    </svg>
  );
}
type P = { size?: number; className?: string; label?: string };

export const ArtKnight = (p: P) => (
  <Svg {...p}>
    <path d="M22 52h24l-2-8H24z" fill={SOFT} />
    <path d="M24 44c-1-8 4-13 9-17l-9 3-4-4 8-10c4-4 10-5 15 0 5 5 6 14 3 22l-2 6" />
    <circle cx="33" cy="20" r="1.6" fill="currentColor" stroke="none" />
    <path d="M37 14c2 2 3 4 3 7" stroke={A} />
    <path d="M18 56h28" />
  </Svg>
);
export const ArtRook = (p: P) => (
  <Svg {...p}>
    <path d="M22 26h20v18H22z" fill={SOFT} stroke="none" />
    <path d="M20 14h5v5h5v-5h4v5h5v-5h5v12H20z" />
    <path d="M22 26l-1 22h22l-1-22" />
    <path d="M28 34h8" stroke={A} />
    <path d="M16 54h32v-6H16z" />
  </Svg>
);
export const ArtPawns = (p: P) => (
  <Svg {...p}>
    {[14, 32, 50].map((x, i) => (
      <g key={x}>
        <circle cx={x} cy={26} r={5} fill={i === 1 ? A : "none"} stroke={i === 1 ? A : "currentColor"} />
        <path d={`M${x - 4} 34c1 6 0 10-3 14h${14}c-3-4-4-8-3-14z`} />
      </g>
    ))}
    <path d="M6 52h52" />
  </Svg>
);
export const ArtKing = (p: P) => (
  <Svg {...p}>
    <path d="M32 6v8M28 10h8" stroke={A} />
    <path d="M18 22l5 16h18l5-16-8 5-6-9-6 9z" fill={SOFT} />
    <path d="M23 38l-3 12h24l-3-12" />
    <path d="M16 56h32v-6H16z" />
  </Svg>
);
export const ArtTrophy = (p: P) => (
  <Svg {...p}>
    <path d="M20 10h24v12a12 12 0 0 1-24 0z" fill={SOFT} />
    <path d="M20 14h-7c0 8 3 12 9 13M44 14h7c0 8-3 12-9 13" />
    <path d="M32 34v8M24 54h16l-2-12H26z" />
    <path d="M28 18l3 3 5-6" stroke={A} />
  </Svg>
);
export const ArtClock = (p: P) => (
  <Svg {...p}>
    <path d="M8 22h48v28H8z" />
    <path d="M18 22v-5h8v5M38 22v-7h8v7" />
    <path d="M14 28h16v16H14z" fill={SOFT} />
    <path d="M34 28h16v16H34z" />
    <path d="M22 31v5l3 3" stroke={A} />
    <path d="M42 31v5" />
    <path d="M12 54h40" />
  </Svg>
);
export const ArtBook = (p: P) => (
  <Svg {...p}>
    <path d="M32 18c-6-4-14-5-22-4v34c8-1 16 0 22 4 6-4 14-5 22-4V14c-8-1-16 0-22 4z" />
    <path d="M32 18v34" />
    <path d="M38 26l6-1M38 33l10-1M16 26l10 1M16 33l10 1" />
    <path d="M40 40h8v-8z" fill={A} stroke={A} />
  </Svg>
);
export const ArtMagnifier = (p: P) => (
  <Svg {...p}>
    <path d="M10 10h28v28H10z" />
    <path d="M10 10h14v14H10zM24 24h14v14H24z" fill={SOFT} stroke="none" />
    <circle cx="36" cy="34" r="12" fill="var(--surface, #fff)" />
    <path d="M30 34h12M36 28v12" stroke={A} />
    <path d="M45 43l10 10" strokeWidth={4} />
  </Svg>
);
export const ArtTarget = (p: P) => (
  <Svg {...p}>
    <circle cx="30" cy="34" r="20" />
    <circle cx="30" cy="34" r="12" fill={SOFT} />
    <circle cx="30" cy="34" r="4" fill={A} stroke={A} />
    <path d="M30 34l22-22M46 12h6v6" />
  </Svg>
);
export const ArtFlame = (p: P) => (
  <Svg {...p}>
    <path d="M32 6c2 10 16 16 16 32a16 16 0 0 1-32 0c0-8 4-12 7-16 1 6 4 8 6 8-2-8 0-16 3-24z" fill={SOFT} />
    <path d="M32 54a7 7 0 0 1-7-7c0-5 4-7 6-11 2 5 8 6 8 11a7 7 0 0 1-7 7z" fill={A} stroke={A} />
  </Svg>
);
export const ArtMedal = (p: P) => (
  <Svg {...p}>
    <path d="M22 6l6 16M42 6l-6 16" />
    <circle cx="32" cy="38" r="16" fill={SOFT} />
    <path d="M32 29l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill={A} stroke={A} strokeWidth={1.5} />
  </Svg>
);
export const ArtBoardCorner = (p: P) => (
  <Svg {...p}>
    {[0, 1, 2, 3].map((r) =>
      [0, 1, 2, 3].map((c) => ((r + c) % 2 ? <path key={`${r}${c}`} d={`M${12 + c * 11} ${12 + r * 11}h11v11h-11z`} fill={SOFT} stroke="none" /> : null)),
    )}
    <path d="M12 12h44v44" />
    <path d="M12 12v44h44" />
    <path d="M34 34h11v11H34z" fill={A} stroke={A} />
  </Svg>
);

export const ART = {
  knight: ArtKnight,
  rook: ArtRook,
  pawns: ArtPawns,
  king: ArtKing,
  trophy: ArtTrophy,
  clock: ArtClock,
  book: ArtBook,
  magnifier: ArtMagnifier,
  target: ArtTarget,
  flame: ArtFlame,
  medal: ArtMedal,
  board: ArtBoardCorner,
};

/** course level -> its piece (v1.6: the cburnett piece, the same set as the navigation) */
const LevelPiece = (piece: string) => (p: P) => (
  <img className={`nav-piece ${p.className ?? ""}`} src={`/pieces/cburnett/${piece}.svg`} width={p.size ?? 64} height={p.size ?? 64} alt={p.label ?? ""} draggable={false} />
);
export const LEVEL_ART: Record<string, (p: P) => JSX.Element> = {
  Beginner: LevelPiece("wP"),
  Intermediate: LevelPiece("wN"),
  Skilled: LevelPiece("wR"),
  Master: LevelPiece("wK"),
};

/** A one-shot burst of tiny piece shapes + a check mark (~700 ms). Pure CSS, plays once on mount.
 *  Never placed over the board. Reduced motion: only the check mark fades in. */
export function Burst() {
  const bits = ["M0-4l3 7h-6z", "M-3-3h6v6h-6z", "M0-4a3 3 0 1 1 0 .1z", "M-3 3l3-6 3 6z", "M-3-3h6v6h-6z", "M0-4l3 7h-6z", "M0-4a3 3 0 1 1 0 .1z", "M-3 3l3-6 3 6z"];
  return (
    <span className="burst" aria-hidden>
      <svg viewBox="-32 -32 64 64" width="64" height="64">
        {bits.map((d, i) => {
          const a = (i / bits.length) * Math.PI * 2;
          return (
            <path
              key={i}
              className="burst-bit"
              d={d}
              fill={i % 2 ? "currentColor" : A}
              style={{ "--dx": `${Math.cos(a) * 24}px`, "--dy": `${Math.sin(a) * 24}px`, animationDelay: `${(i % 3) * 20}ms` } as React.CSSProperties}
            />
          );
        })}
        <path className="burst-check" d="M-9 0l6 6 12-12" fill="none" stroke={A} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

const seen = new Map<string, number>();
/** Counts a number up (400 ms, ease-out) from the value last shown under the same `id` this session,
 *  so coming back to a page after earning XP or rating shows the change. `art` (a flame or medal) pops 0.9 -> 1 when it moves. */
export function CountUp(props: { id: string; value: number; art?: ReactNode; format?: (n: number) => string }) {
  const from0 = seen.get(props.id) ?? props.value;
  const [shown, setShown] = useState(from0);
  const [popKey, setPopKey] = useState(0);
  const cur = useRef(from0);
  useEffect(() => {
    const from = cur.current;
    const to = props.value;
    seen.set(props.id, to);
    if (from === to) return;
    setPopKey((k) => k + 1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cur.current = to;
      setShown(to);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 400);
      const v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      cur.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // v1.9.0: rAF doesn't run in a hidden tab or a throttled WebView; the new value must still show at once
    const done = window.setTimeout(() => {
      cancelAnimationFrame(raf);
      cur.current = to;
      setShown(to);
    }, 450);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(done);
      if (cur.current !== to) {
        cur.current = to;
        setShown(to);
      }
    };
  }, [props.id, props.value]);
  return (
    <span className="count-up tnum">
      {props.art && (
        <span key={popKey} className={popKey ? "count-art pop" : "count-art"} aria-hidden>
          {props.art}
        </span>
      )}
      {props.format ? props.format(shown) : shown}
    </span>
  );
}
