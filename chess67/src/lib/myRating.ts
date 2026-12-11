// v1.7: your rating against the bots. With a linked chess.com account it's your chess.com rating (Settings picks
// rapid / blitz / bullet, refreshed every time the app opens); otherwise the rating from rated games vs Sev.
import { createStore, load, playStore, settingsStore, type Settings } from "./store.ts";

type Kind = "rapid" | "blitz" | "bullet";
interface CcRating {
  user: string;
  at: number;
  rapid: number | null;
  blitz: number | null;
  bullet: number | null;
}
export const ccRatingStore = createStore<{ r: CcRating | null }>("ccrating", { r: null });

let inflight: Promise<void> | null = null;
/** Fetch the linked account's ratings (public API, no login). Quietly keeps the last value when offline. */
export function refreshChessComRating(): Promise<void> {
  const user = settingsStore.get().chessComUser.trim();
  if (!user) return Promise.resolve();
  if (inflight) return inflight;
  inflight = fetch(`https://api.chess.com/pub/player/${encodeURIComponent(user.toLowerCase())}/stats`)
    .then((x) => (x.ok ? x.json() : Promise.reject(new Error(String(x.status)))))
    .then((st: Record<string, { last?: { rating?: number } }>) => {
      const v = (k: string) => st?.[k]?.last?.rating ?? null;
      ccRatingStore.set({ r: { user, at: Date.now(), rapid: v("chess_rapid"), blitz: v("chess_blitz"), bullet: v("chess_bullet") } });
    })
    .catch(() => {})
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export interface MyRating {
  value: number;
  source: "chess.com" | "sev";
  kind?: Kind;
}

/** the chess.com card's stored stats (More > chess.com, ProfileCards.tsx), a second source for the same numbers */
interface CcCard {
  user: string;
  ratings: { label: string; value: number | null }[];
}

/** v1.8.2 (pure, tested): an imported chess.com rating always wins over the Sev rating; online (Glicko) ratings are
 *  never used here. Order: the refreshed rating (ccrating), then the chess.com card's stored ratings. */
export function pickMyRating(s: Pick<Settings, "chessComUser" | "chessComRating">, cc: CcRating | null, card: CcCard | null, sevRating: number | undefined): MyRating {
  const kind = s.chessComRating ?? "rapid";
  const user = (s.chessComUser ?? "").trim().toLowerCase();
  if (user && cc && cc.user.trim().toLowerCase() === user) {
    const v = cc[kind] ?? cc.rapid ?? cc.blitz ?? cc.bullet;
    if (v) return { value: v, source: "chess.com", kind };
  }
  if (user && card && card.user.trim().toLowerCase() === user) {
    // card order: rapid, blitz, bullet, daily
    const [rapid, blitz, bullet] = card.ratings.map((r) => r.value ?? null);
    const v = { rapid, blitz, bullet }[kind] ?? rapid ?? blitz ?? bullet;
    if (v) return { value: v, source: "chess.com", kind };
  }
  return { value: sevRating ?? 1000, source: "sev" };
}

export function myRating(): MyRating {
  return pickMyRating(settingsStore.get(), ccRatingStore.get().r, load<{ data: CcCard | null }>("chesscom", { data: null }).data, playStore.get().rating);
}

export function useMyRating(): MyRating {
  settingsStore.use();
  ccRatingStore.use();
  playStore.use();
  return myRating();
}

/** v1.8.2: Sev's level follows the chess.com rating (recommended level) until you pick a level yourself */
export function autoSevLevel(r: MyRating, prefs: { elo: number; eloAuto?: boolean }): number | null {
  if (r.source !== "chess.com" || prefs.eloAuto === false) return null;
  const want = recommendedElo(r.value);
  return want === prefs.elo ? null : want;
}

/** Sev's recommended level: your rating + 50, rounded to 25, inside Sev's range. */
export const recommendedElo = (r: number) => Math.max(250, Math.min(3000, Math.round((r + 50) / 25) * 25));
