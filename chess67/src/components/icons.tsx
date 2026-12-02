// Inline stroke icons (no icon font needed).
const P = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const Icon = {
  home: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M10 21v-6h4v6" />
    </svg>
  ),
  play: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M9 4.5a3 3 0 1 1 6 0c0 1.2-.6 2-1.5 2.6L15 13H9l1.5-5.9C9.6 6.5 9 5.7 9 4.5Z" />
      <path d="M7 17h10l1 4H6l1-4Z" />
      <path d="M9 13h6v4H9z" />
    </svg>
  ),
  puzzle: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M10 3h4v2.5a1.5 1.5 0 1 0 3 0V3h4v7h-2.5a1.5 1.5 0 1 0 0 3H21v8h-7v-2.5a1.5 1.5 0 1 0-3 0V21H3v-8h2.5a1.5 1.5 0 1 0 0-3H3V3h7Z" />
    </svg>
  ),
  analysis: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M3 3v18h18" />
      <path d="m7 15 4-5 3 3 5-7" />
    </svg>
  ),
  import: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 17v3h16v-3" />
    </svg>
  ),
  library: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M8 4v16" />
    </svg>
  ),
  settings: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </svg>
  ),
  flip: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M7 4v16M7 20l-3-3M7 20l3-3" />
      <path d="M17 20V4M17 4l-3 3M17 4l3 3" />
    </svg>
  ),
  first: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="m17 18-6-6 6-6M7 6v12" />
    </svg>
  ),
  prev: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  ),
  next: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  ),
  last: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="m7 18 6-6-6-6M17 6v12" />
    </svg>
  ),
  undo: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  ),
  flag: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M4 22V4M4 4h13l-2 4 2 4H4" />
    </svg>
  ),
  bulb: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M9 18h6M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2Z" />
    </svg>
  ),
  eye: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  copy: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
    </svg>
  ),
  trash: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15" />
    </svg>
  ),
  bolt: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
    </svg>
  ),
  fire: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M12 22c4 0 7-2.7 7-7 0-4-3-6.5-4-10-2 1.5-3 3.5-3 6-1-1-2-2-2-4-2 2-5 5-5 8 0 4.3 3 7 7 7Z" />
    </svg>
  ),
  target: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </svg>
  ),
  refresh: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  ),
  plus: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  handshake: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M8 12h8M6 8l-3 4 3 4M18 8l3 4-3 4" />
    </svg>
  ),
  download: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
    </svg>
  ),
  book: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z" />
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
    </svg>
  ),
  grid: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M3 15h18M9 3v18M15 3v18" />
    </svg>
  ),
  trophy: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
    </svg>
  ),
  more: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <circle cx="5" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="19" cy="12" r="1.6" />
    </svg>
  ),
  calendar: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  ),
  engine: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <rect x="5" y="5" width="14" height="14" rx="2" />
      <path d="M9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" />
    </svg>
  ),
  check: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  ),
  x: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  ),
  search: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  ),
  cap: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z" />
      <path d="M6.5 11.5v4.2c0 1.3 2.5 2.8 5.5 2.8s5.5-1.5 5.5-2.8v-4.2M21.5 9.5v5" />
    </svg>
  ),
  sun: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  ),
  focus: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
    </svg>
  ),
  unfocus: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" />
    </svg>
  ),
  music: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M9 18V5l11-2v13" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </svg>
  ),
  moon: () => (
    <svg viewBox="0 0 24 24" {...P}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  ),
};
