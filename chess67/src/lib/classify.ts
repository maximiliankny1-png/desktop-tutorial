// Move classification, aligned with chess.com's "Classification V2" (support.chess.com, "How are moves classified?
// What is a 'blunder' or 'brilliant,' etc.?", Feb 2026). Their model is expected points lost (0..1); we use the same
// thing as win-% lost (0..100), so their limits ×100:
//   Best        0.00          (the engine's top move, or a move that loses nothing at two decimals: < 0.5 %)
//   Excellent   0.00 - 0.02   (≤ 2 %)
//   Good        0.02 - 0.05   (≤ 5 %)
//   Inaccuracy  0.05 - 0.10   (≤ 10 %)
//   Mistake     0.10 - 0.20   (≤ 20 %)
//   Blunder     0.20 - 1.00   (> 20 %)
// Rule-based classes on top (no numbers in the article):
//   Brilliant: "a good piece sacrifice": best or nearly best, "you should not be in a bad position after" it, and "you
//              should not be completely winning even if you hadn't found the move" (judged on the best alternative).
//   Great:     "critical to the outcome": the only good move (the alternatives are much worse), e.g. turning
//              losing into equal or equal into winning.
//   Miss:      "you fail to capitalize on your opponent's mistake and miss the opportunity to gain a winning position".
//   Book:      opening theory (not in the article; chess.com shows it for known opening moves).
// Icons and colours stay our own (components/ClsIcon.tsx).

export type Cls = "brilliant" | "great" | "best" | "excellent" | "good" | "book" | "inaccuracy" | "mistake" | "miss" | "blunder";

export const LIMITS = { best: 0.5, excellent: 2, good: 5, inaccuracy: 10, mistake: 20 } as const;

export interface ClassifyInput {
  /** the position is still in the opening book */
  book: boolean;
  /** the played move is the engine's top move */
  isBest: boolean;
  /** mover's win % before (with best play) and after the played move, 0..100 */
  winBefore: number;
  winAfter: number;
  /** mover's win % after the engine's second-best move (null if unknown / only one legal move) */
  secondWin: number | null;
  /** the move gives up material (lib/review.ts isSacrifice) */
  sacrifice: boolean;
  /** mate scores from the mover's point of view (positive = mover mates), null if none */
  mateBefore: number | null;
  mateAfter: number | null;
  /** class of the opponent's previous move (null for the first move) */
  prevCls: Cls | null;
  /** the played move captures something (to tell an obvious recapture from a "great" move) */
  capture: boolean;
  /** v1.7.2: the mover's rating (PGN header) if known: lower ratings get more leeway for Brilliant and Great */
  rating?: number | null;
}

export function classifyMove(m: ClassifyInput): { cls: Cls; loss: number } {
  const loss = Math.max(0, m.winBefore - m.winAfter);
  let cls: Cls;
  if (m.book) return { cls: "book", loss };
  if (m.isBest || loss < LIMITS.best) {
    cls = "best";
    // Great: the only good move: every alternative is much worse
    // Great: the only good move, or a swing (losing -> equal, equal -> winning) the alternatives miss; the gap shrinks for lower ratings
    const r = m.rating ?? 1500;
    const gap = r < 1000 ? 12 : r < 1500 ? 15 : 18;
    if (m.isBest && m.secondWin !== null && m.winAfter - m.secondWin >= gap && m.winBefore < 97 && m.winAfter > 30) cls = "great";
  } else if (loss <= LIMITS.excellent) cls = "excellent";
  else if (loss <= LIMITS.good) cls = "good";
  else if (loss <= LIMITS.inaccuracy) cls = "inaccuracy";
  else if (loss <= LIMITS.mistake) cls = "mistake";
  else cls = "blunder";

  // Brilliant: a good piece sacrifice, best or nearly best, not bad afterwards, and not completely winning anyway
  // (a sacrifice that forces mate still counts: the mate is what the sacrifice finds).
  const forcesMate = m.mateAfter !== null && m.mateAfter > 0;
  const winningAnyway = (m.secondWin ?? m.winBefore) >= 95;
  const lee = (m.rating ?? 1500) < 1200 ? 3 : (m.rating ?? 1500) < 1800 ? 2 : 1.5; // near-top leeway by rating
  if ((cls === "best" || cls === "great" || (cls === "excellent" && loss < lee)) && m.winAfter >= ((m.rating ?? 1500) < 1200 ? 45 : 50) && (!winningAnyway || forcesMate)) {
    if (m.sacrifice && (m.mateAfter === null || m.mateAfter > 0)) cls = "brilliant";
  }
  // Miss: the opponent just erred and this move doesn't punish it: the winning chance is gone ("often resulting in an
  // equal or worse outcome"). Still a Blunder if the move actually leaves you losing.
  if (
    (cls === "inaccuracy" || cls === "mistake" || cls === "blunder") &&
    m.prevCls &&
    ["mistake", "blunder", "miss"].includes(m.prevCls) &&
    m.winBefore >= 60 &&
    m.winAfter < 75 &&
    (cls !== "blunder" || m.winAfter >= 40)
  ) {
    cls = "miss";
  }
  // taking a piece the opponent just blundered is the obvious move, not a great one
  if (cls === "great" && m.capture && m.prevCls && ["blunder", "mistake", "miss"].includes(m.prevCls)) cls = "best";
  // allowing a forced mate that wasn't already on the board is at least a mistake, even when the position was lost
  // anyway (win % can't tell "lost" from "mated"; the better move avoids the mate)
  const allowsMate = m.mateAfter !== null && m.mateAfter < 0 && !(m.mateBefore !== null && m.mateBefore < 0);
  if (allowsMate && (loss >= 3 || !m.isBest) && (cls === "best" || cls === "excellent" || cls === "good" || cls === "inaccuracy")) cls = m.winBefore >= 20 ? "blunder" : "mistake";
  // a forced mate let slip while still winning: a miss, not a blunder
  if (cls === "blunder" && m.mateBefore !== null && m.mateBefore > 0 && m.winAfter > 80) cls = "miss";
  return { cls, loss };
}
