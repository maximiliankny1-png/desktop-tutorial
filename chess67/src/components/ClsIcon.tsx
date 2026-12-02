import { CLS_INFO, type Cls } from "../lib/review.ts";

/**
 * Move-classification badge: a round coloured disc with a big white symbol (~70% of the disc),
 * designed for Chess 67 (not chess.com's artwork). 24x24 grid, scales to any size.
 */
const FONT = '"Segoe UI Variable Display","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';

function Glyph({ text, w }: { text: string; w: number }) {
  return (
    <text
      x="12"
      y="12.4"
      textAnchor="middle"
      dominantBaseline="central"
      fontFamily={FONT}
      fontWeight={900}
      fontSize="17"
      textLength={w}
      lengthAdjust="spacingAndGlyphs"
      fill="#fff"
    >
      {text}
    </text>
  );
}

const SYMBOL: Record<Cls, JSX.Element> = {
  brilliant: <Glyph text="!!" w={12.5} />,
  great: <Glyph text="!" w={5.5} />,
  best: <path fill="#fff" d="M12 3.6 14.5 8.9l5.8.7-4.3 4 1.1 5.7L12 16.5l-5.1 2.8L8 13.6l-4.3-4 5.8-.7L12 3.6Z" />,
  excellent: (
    <g fill="#fff">
      <rect x="4.6" y="10.6" width="3.4" height="8.6" rx="0.8" />
      <path d="M9.2 19.2h7.1c1 0 1.8-.7 2-1.6l1.3-5.4c.3-1.2-.6-2.4-1.9-2.4h-3.6l.6-3c.2-1.1-.5-2.1-1.6-2.3-.5-.1-1 .1-1.3.5L9.2 10.9v8.3Z" />
    </g>
  ),
  good: <path d="M6.2 12.6 10.2 16.5 17.9 7.8" fill="none" stroke="#fff" strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" />,
  book: (
    <g>
      <path fill="#fff" d="M12 7.4C10.2 6.1 7.8 5.5 4.9 5.5v12c2.9 0 5.3.6 7.1 1.9 1.8-1.3 4.2-1.9 7.1-1.9v-12c-2.9 0-5.3.6-7.1 1.9Z" />
      <path d="M12 7.6v11.4" stroke="currentColor" strokeWidth="1.2" />
    </g>
  ),
  inaccuracy: <Glyph text="?!" w={12.5} />,
  mistake: <Glyph text="?" w={8} />,
  miss: <path d="M7.4 7.4 16.6 16.6M16.6 7.4 7.4 16.6" stroke="#fff" strokeWidth="3.1" strokeLinecap="round" />,
  blunder: <Glyph text="??" w={14} />,
};

export default function ClsIcon({ cls, size = 18, ring = false, title }: { cls: Cls; size?: number; ring?: boolean; title?: string }) {
  const info = CLS_INFO[cls];
  return (
    <svg
      className="cls-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role="img"
      aria-label={title ?? info.label}
      style={{ color: info.color, flex: "none" }}
    >
      {title !== "" && <title>{title ?? info.label}</title>}
      <circle cx="12" cy="12" r={ring ? 11 : 12} fill={info.color} stroke={ring ? "#fff" : "none"} strokeWidth={ring ? 2 : 0} />
      {SYMBOL[cls]}
    </svg>
  );
}
