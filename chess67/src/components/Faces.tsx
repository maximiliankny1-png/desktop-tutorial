// Cartoon portraits (v1.7 art: design/faces/*.svg -> faceArt.ts via scripts/gen-faces.mjs).
//   Sev: the human-like bot. Moods: calm (default), thinking (choosing a move), smug (clearly better / you
//        just blundered), worried (clearly worse). Shown on the player bar and in Sev's chat, never on the board.
//   Coach Ellis: Game Review only. Moods: pleased (Brilliant/Great/Best), neutral (Excellent/Good/Book),
//        concerned (Inaccuracy/Mistake/Miss), facepalm (Blunder).
// Every mood is drawn on top of the same head and they crossfade (150 ms opacity, design-v15.css .face svg).

export type SevMood = "calm" | "thinking" | "smug" | "worried";
export type EllisMood = "pleased" | "neutral" | "concerned" | "facepalm";

import { FACE_ART } from "./faceArt";

// v1.11: Sev's calm eyes are grouped so they can follow the cursor and blink on Home (design-v111.css, [data-look])
FACE_ART.sev_calm = FACE_ART.sev_calm
  .replace(/<circle cx="(?:82|83\.8|118|119\.8)" cy="(?:88|90)"[^>]*>/g, (m) => `<g class="pupil">${m}</g>`)
  .replace(/<ellipse cx="(?:82|118)" cy="90"[^>]*>(?:<g class="pupil">.*?<\/g>){2}/g, (m) => `<g class="eye">${m}</g>`);

const SEV_MOODS: SevMood[] = ["calm", "thinking", "smug", "worried"];
const ELLIS_MOODS: EllisMood[] = ["pleased", "neutral", "concerned", "facepalm"];

/** Sev's portrait; the moods crossfade in 150 ms. */
export function SevFace({ mood = "calm", label = "Sev" }: { mood?: SevMood; label?: string }) {
  return (
    <span className="face" role="img" aria-label={`${label}: ${mood}`} data-mood={mood}>
      {SEV_MOODS.map((m) => (
        <svg key={m} viewBox="0 0 200 200" style={{ opacity: m === mood ? 1 : 0 }} aria-hidden>
          <rect width="200" height="200" className="face-bg" />
          <g dangerouslySetInnerHTML={{ __html: FACE_ART[`sev_${m}`] }} />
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
        <svg key={m} viewBox="0 0 200 200" style={{ opacity: m === mood ? 1 : 0 }} aria-hidden>
          <rect width="200" height="200" className="face-bg" />
          <g dangerouslySetInnerHTML={{ __html: FACE_ART[`ellis_${m}`] }} />
        </svg>
      ))}
    </span>
  );
}
