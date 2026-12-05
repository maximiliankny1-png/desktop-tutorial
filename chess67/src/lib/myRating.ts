// v1.7: your rating against the bots. With a linked chess.com account it's your chess.com rating (Settings picks
// rapid / blitz / bullet, refreshed every time the app opens); otherwise the rating from rated games vs Sev.
import { createStore, playStore, settingsStore } from "./store.ts";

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

export function myRating(): MyRating {
  const s = settingsStore.get();
  const cc = ccRatingStore.get().r;
  const kind = s.chessComRating ?? "rapid";
  if (s.chessComUser && cc && cc.user.toLowerCase() === s.chessComUser.trim().toLowerCase()) {
    const v = cc[kind] ?? cc.rapid ?? cc.blitz ?? cc.bullet;
    if (v) return { value: v, source: "chess.com", kind };
  }
  return { value: playStore.get().rating ?? 1000, source: "sev" };
}

export function useMyRating(): MyRating {
  settingsStore.use();
  ccRatingStore.use();
  playStore.use();
  return myRating();
}

/** Sev's recommended level: your rating + 50, rounded to 25, inside Sev's range. */
export const recommendedElo = (r: number) => Math.max(250, Math.min(3000, Math.round((r + 50) / 25) * 25));
