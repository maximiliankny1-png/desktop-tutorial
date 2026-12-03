// Cartoon portraits (original flat vector drawings in the spirit of Open Peeps, made for Chess 67).
//   Sev: the human-like bot. Moods: calm (default), thinking (choosing a move), smug (clearly better / you
//        just blundered), worried (clearly worse). Shown on the player bar and in Sev's chat, never on the board.
//   Coach Ellis: Game Review only. Moods: pleased (Brilliant/Great/Best), neutral (Excellent/Good/Book),
//        concerned (Inaccuracy/Mistake/Miss), facepalm (Blunder).
// Every mood is drawn on top of the same head and they crossfade (150 ms opacity, design-v15.css .face svg).

export type SevMood = "calm" | "thinking" | "smug" | "worried";
export type EllisMood = "pleased" | "neutral" | "concerned" | "facepalm";

const INK = "#1b1b1b";
const line = { stroke: INK, strokeWidth: 2.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };

/* ---------------------------------------------------------------- Sev */
function SevBase() {
  return (
    <g>
      {/* hoodie */}
      <path d="M10 100 C12 84 26 76 50 76 C74 76 88 84 90 100 Z" fill="#3e6d8e" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M36 78 C40 88 60 88 64 78" {...line} />
      <path d="M44 86 L42 96 M56 86 L58 96" {...line} strokeWidth={2} />
      {/* neck */}
      <path d="M43 66 L43 78 C46 81 54 81 57 78 L57 66" fill="#e2a982" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      {/* ears */}
      <ellipse cx="28.5" cy="50" rx="4.2" ry="6" fill="#e2a982" stroke={INK} strokeWidth={2.4} />
      <ellipse cx="71.5" cy="50" rx="4.2" ry="6" fill="#e2a982" stroke={INK} strokeWidth={2.4} />
      {/* head */}
      <path d="M29 46 C29 30 38 22 50 22 C62 22 71 30 71 46 C71 60 63 71 50 71 C37 71 29 60 29 46 Z" fill="#e8b48f" stroke={INK} strokeWidth={2.6} />
      {/* hair: short, swept to one side */}
      <path
        d="M27.5 46 C25 28 36 15 52 16 C66 16 76 25 73.5 44 C71 36 66 31 58 30 C54 35 44 37 35 35 C31 38 29 41 27.5 46 Z"
        fill="#262220"
        stroke={INK}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      {/* nose */}
      <path d="M50 51 C49 55 47.5 57 49.5 58.5 C50.5 59 51.5 58.8 52.5 58.2" {...line} strokeWidth={2.2} />
    </g>
  );
}

function SevFeatures({ mood }: { mood: SevMood }) {
  switch (mood) {
    case "calm":
      return (
        <g>
          <path d="M37 42 C40 40.5 43 40.5 45.5 41.5 M54.5 41.5 C57 40.5 60 40.5 63 42" {...line} />
          <circle cx="41.5" cy="48.5" r="2.3" fill={INK} />
          <circle cx="58.5" cy="48.5" r="2.3" fill={INK} />
          <path d="M43 63 C46.5 66 53.5 66 57 63" {...line} />
        </g>
      );
    case "thinking":
      return (
        <g>
          <path d="M37 41 C40 38.5 43 38.5 45.5 40 M54.5 42.5 C57 42 60 42.5 63 43.5" {...line} />
          {/* eyes glance up and aside */}
          <circle cx="43" cy="46.8" r="2.3" fill={INK} />
          <circle cx="60" cy="46.8" r="2.3" fill={INK} />
          <path d="M45 64 L54 63" {...line} />
          {/* hand on the chin */}
          <path d="M53 74 C54 69 57 66.5 61 67 C64 67.5 64.5 70 62.5 72.5 L60 76" fill="#e2a982" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M57 68.5 C58.5 67.8 60 68 61 69" {...line} strokeWidth={1.8} />
        </g>
      );
    case "smug":
      return (
        <g>
          <path d="M37 43 C40 41.5 43 41.5 45.5 42.5 M54.5 40.5 C57 38.8 60 38.8 63 40.5" {...line} />
          {/* half-closed lids */}
          <path d="M38.5 48.5 C40 47 43.5 47 45 48.5" {...line} />
          <path d="M55 48.5 C56.5 47 60 47 61.5 48.5" {...line} />
          <circle cx="41.8" cy="49.6" r="1.6" fill={INK} />
          <circle cx="58.3" cy="49.6" r="1.6" fill={INK} />
          {/* one-sided smirk */}
          <path d="M44 63.5 C48 64.5 53 64 57.5 60.5" {...line} />
        </g>
      );
    case "worried":
      return (
        <g>
          <path d="M37 43 C40 40.5 43 39.5 45.5 39 M54.5 39 C57 39.5 60 40.5 63 43" {...line} />
          <circle cx="41.5" cy="48.8" r="2.4" fill={INK} />
          <circle cx="58.5" cy="48.8" r="2.4" fill={INK} />
          <path d="M43.5 65 C45.5 62.5 47.5 62.5 50 64 C52.5 65.5 54.5 65.5 56.5 63" {...line} />
          {/* sweat drop */}
          <path d="M68 33 C66 37 65.5 39.5 67.5 40.5 C69.5 41.5 71 39.5 70 37 Z" fill="#9cd0f0" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
        </g>
      );
  }
}

/* ---------------------------------------------------------------- Coach Ellis */
function EllisBase() {
  return (
    <g>
      {/* cardigan over a shirt */}
      <path d="M10 100 C12 85 26 77 50 77 C74 77 88 85 90 100 Z" fill="#8a5b3b" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M40 78 L50 98 L60 78 Z" fill="#efe9da" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M50 84 L47.5 92 L50 98 L52.5 92 Z" fill="#3c4f72" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx="44.5" cy="93" r="1.3" fill={INK} />
      <circle cx="55.5" cy="93" r="1.3" fill={INK} />
      {/* neck */}
      <path d="M43.5 66 L43.5 79 C46 82 54 82 56.5 79 L56.5 66" fill="#efc7a6" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      {/* ears */}
      <ellipse cx="28.5" cy="51" rx="4.2" ry="6.2" fill="#efc7a6" stroke={INK} strokeWidth={2.4} />
      <ellipse cx="71.5" cy="51" rx="4.2" ry="6.2" fill="#efc7a6" stroke={INK} strokeWidth={2.4} />
      {/* head */}
      <path d="M29 47 C29 30 38 22 50 22 C62 22 71 30 71 47 C71 61 63 72 50 72 C37 72 29 61 29 47 Z" fill="#f3d2b6" stroke={INK} strokeWidth={2.6} />
      {/* grey hair round the sides, thin on top */}
      <path d="M28.5 50 C26 38 29 31 33 28 C33 34 32.5 41 34 47 Z" fill="#c9c6c0" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M71.5 50 C74 38 71 31 67 28 C67 34 67.5 41 66 47 Z" fill="#c9c6c0" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M40 25 C44 22.5 51 22 56 24" {...line} stroke="#9c9890" strokeWidth={2} />
      {/* nose */}
      <path d="M50 51 C49 55.5 47 58 49.5 59.3 C50.6 59.8 51.8 59.6 53 59" {...line} strokeWidth={2.2} />
      {/* moustache */}
      <path d="M41.5 63.5 C44 60.8 47.5 60.5 50 62 C52.5 60.5 56 60.8 58.5 63.5 C55.5 64.8 52.5 64.3 50 63.4 C47.5 64.3 44.5 64.8 41.5 63.5 Z" fill="#c9c6c0" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
}

function Glasses() {
  return (
    <g>
      <circle cx="41" cy="49" r="7" fill="#ffffff" fillOpacity={0.25} stroke={INK} strokeWidth={2.4} />
      <circle cx="59" cy="49" r="7" fill="#ffffff" fillOpacity={0.25} stroke={INK} strokeWidth={2.4} />
      <path d="M48 48.5 C49.3 47.5 50.7 47.5 52 48.5 M34 48 L30 46.5 M66 48 L70 46.5" {...line} strokeWidth={2.2} />
    </g>
  );
}

function EllisFeatures({ mood }: { mood: EllisMood }) {
  switch (mood) {
    case "pleased":
      return (
        <g>
          <path d="M35 39.5 C38 37.5 42 37.5 45 39 M55 39 C58 37.5 62 37.5 65 39.5" {...line} stroke="#7d7a74" />
          {/* smiling eyes */}
          <path d="M38 50 C39.5 47.8 42.5 47.8 44 50 M56 50 C57.5 47.8 60.5 47.8 62 50" {...line} />
          <Glasses />
          <path d="M43.5 66.5 C46.5 70.5 53.5 70.5 56.5 66.5" {...line} />
        </g>
      );
    case "neutral":
      return (
        <g>
          <path d="M35 40.5 C38 39.5 42 39.5 45 40.5 M55 40.5 C58 39.5 62 39.5 65 40.5" {...line} stroke="#7d7a74" />
          <circle cx="41" cy="49" r="2.2" fill={INK} />
          <circle cx="59" cy="49" r="2.2" fill={INK} />
          <Glasses />
          <path d="M45 67.5 L55 67.5" {...line} />
        </g>
      );
    case "concerned":
      return (
        <g>
          <path d="M35 42.5 C38.5 41 42 39.5 45.5 38 M54.5 38 C58 39.5 61.5 41 65 42.5" {...line} stroke="#7d7a74" />
          <circle cx="41" cy="50" r="2.2" fill={INK} />
          <circle cx="59" cy="50" r="2.2" fill={INK} />
          <Glasses />
          <path d="M44.5 69 C47.5 66.5 52.5 66.5 55.5 69" {...line} />
        </g>
      );
    case "facepalm":
      return (
        <g>
          <path d="M35 41.5 C38.5 40 42 39 45.5 38" {...line} stroke="#7d7a74" />
          <Glasses />
          <path d="M44 69 C47.5 67 52.5 67 56 69" {...line} />
          {/* a hand over the eyes */}
          <path
            d="M76 74 C70 66 66 60 61 56 C57 53 49 53 42 53.5 C38.5 53.8 37.5 50.5 40.5 49 C45 47 52 46.5 58 46.5 C55 45 47 44.5 40 45 C36.5 45.2 36 41.5 39.5 40.8 C46 39.5 55 39.8 61 41.5 C58 39.8 52 38.8 46 38.8 C42.5 38.8 42.5 35 46 34.8 C53 34.4 62 35.8 67 38.5 C72 41.5 76 48 79 56 C81 62 81 68 79 74 Z"
            fill="#efc7a6"
            stroke={INK}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
        </g>
      );
  }
}

const SEV_MOODS: SevMood[] = ["calm", "thinking", "smug", "worried"];
const ELLIS_MOODS: EllisMood[] = ["pleased", "neutral", "concerned", "facepalm"];

/** Sev's portrait; the moods crossfade in 150 ms. */
export function SevFace({ mood = "calm", label = "Sev" }: { mood?: SevMood; label?: string }) {
  return (
    <span className="face" role="img" aria-label={`${label}: ${mood}`} data-mood={mood}>
      {SEV_MOODS.map((m) => (
        <svg key={m} viewBox="0 0 100 100" style={{ opacity: m === mood ? 1 : 0 }} aria-hidden>
          <rect width="100" height="100" fill="#dfe8ee" />
          <SevBase />
          <SevFeatures mood={m} />
        </svg>
      ))}
    </span>
  );
}

/** Coach Ellis's portrait (Game Review only). */
export function EllisFace({ mood = "neutral", label = "Coach Ellis" }: { mood?: EllisMood; label?: string }) {
  return (
    <span className="face" role="img" aria-label={`${label}: ${mood}`} data-mood={mood}>
      {ELLIS_MOODS.map((m) => (
        <svg key={m} viewBox="0 0 100 100" style={{ opacity: m === mood ? 1 : 0 }} aria-hidden>
          <rect width="100" height="100" fill="#efe7d8" />
          <EllisBase />
          <EllisFeatures mood={m} />
        </svg>
      ))}
    </span>
  );
}
