// v1.9.1: online ratings use the FIDE Elo method (FIDE Rating Regulations, sections 8.3 and 8.5).
// Pure TypeScript: runs in the edge functions (Deno), the app (expected +/- before a game) and the Node tests.

export interface EloPlayer {
  rating: number;
  games: number; // rated games played in this pool before this one
  peak: number; // highest rating reached in this pool
}

export const START_RATING = 1200;
export const NEW_PLAYER: EloPlayer = { rating: START_RATING, games: 0, peak: START_RATING };

/** expected score: E = 1 / (1 + 10^((opponent - you) / 400)), the difference capped at 400 points (FIDE 8.3.1) */
export function expected(me: number, opp: number): number {
  const d = Math.max(-400, Math.min(400, opp - me));
  return 1 / (1 + 10 ** (d / 400));
}

/** development coefficient: 40 for the first 30 rated games, 20 after, 10 once the player has reached 2400 */
export function kFactor(p: EloPlayer): number {
  if (p.peak >= 2400 || p.rating >= 2400) return 10;
  if (p.games < 30) return 40;
  return 20;
}

/** rating change for one game, rounded: K x (result - E); result 1 / 0.5 / 0 */
export function change(me: EloPlayer, opp: number, score: number): number {
  return Math.round(kFactor(me) * (score - expected(me.rating, opp)));
}

/** the same with a known K (the server stores each player's K on the game when it starts) */
export function stakesK(k: number, me: number, opp: number): { win: number; draw: number; loss: number } {
  const e = expected(me, opp);
  return { win: Math.round(k * (1 - e)), draw: Math.round(k * (0.5 - e)), loss: Math.round(k * (0 - e)) };
}

/** what a rated game would do to my rating: win / draw / loss */
export function stakes(me: EloPlayer, opp: number): { win: number; draw: number; loss: number } {
  return { win: change(me, opp, 1), draw: change(me, opp, 0.5), loss: change(me, opp, 0) };
}

/** both players after one game; result from White's side ("1-0", "0-1", "1/2-1/2") */
export function rateGame(white: EloPlayer, black: EloPlayer, result: string) {
  const s = result === "1-0" ? 1 : result === "0-1" ? 0 : 0.5;
  const dw = change(white, black.rating, s);
  const db = change(black, white.rating, 1 - s);
  const next = (p: EloPlayer, d: number) => {
    const rating = Math.round(p.rating) + d;
    return { rating, games: p.games + 1, peak: Math.max(p.peak, rating), diff: d };
  };
  return { white: next(white, dw), black: next(black, db) };
}

/** the first 10 rated games in a pool show the rating with a "?" */
export const PROVISIONAL_GAMES = 10;
