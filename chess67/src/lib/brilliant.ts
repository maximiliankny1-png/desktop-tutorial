// v1.9.1 Part D: when a move is Brilliant. It must stay rare. ALL of these must hold:
//  1. it's a sacrifice: it gives up material that can't simply be won straight back (lib/review.ts isSacrifice,
//     which plays the engine's line out and counts the material after the exchanges);
//  2. it's the best move or within a hair of it (lossVsBest: win-% points lost against the engine's top move,
//     at most 1.5 / 2 / 3 points by rating: < 1800 / < 1200 get a little more leeway);
//  3. it isn't obvious: a weak, shallow engine search (depth 2: a move and the reply, about what a weaker player
//     looks at) does not choose it;
//  4. the position wasn't already completely winning: judged on the best ALTERNATIVE (win % < 95 without this move),
//     so sacrificing when everything wins anyway is not brilliant, but finding the one winning sacrifice is;
//  5. it doesn't leave a bad position: win % after >= 50 (45 below 1200).
// Win % is the mover's, 0..100 (lichess's formula, see review.ts).
// Examples (scripts/test-v191-unit.ts and test-review): Morphy's 16.Qb8+!! in the Opera Game (queen sac, mates in 2;
// Stockfish 19 at depth 1-2 prefers Qxb7, the full net finds Qb8+ from depth 3; without it White is better, not
// completely winning) is brilliant. Legal's mate 5.Nxe5 is NOT: a 2-ply search plays it anyway because it wins a
// pawn, so it's the natural move, not a hidden sacrifice (Best). 4.Qxf7# in the Scholar's mate is a capture, not a
// sacrifice; a bishop "sac" the engine's line wins straight back (Bxf7+ Kxf7 Ng5+ and Qxe6) is not.

export interface BrilliantInput {
  sacrifice: boolean;
  lossVsBest: number;
  /** the shallow search (depth 2) picks this move too: obvious */
  foundAtLowDepth: boolean;
  /** win % with the best alternative to this move (the second line), or before the move if unknown */
  winBefore: number;
  winAfter: number;
  rating?: number | null;
}

export const SHALLOW_DEPTH = 2;

export function brilliantLeeway(rating?: number | null): number {
  const r = rating ?? 1500;
  return r < 1200 ? 3 : r < 1800 ? 2 : 1.5;
}

export function isBrilliantCandidate(m: BrilliantInput): boolean {
  if (!m.sacrifice) return false;
  if (m.lossVsBest > brilliantLeeway(m.rating)) return false;
  if (m.foundAtLowDepth) return false;
  if (m.winBefore >= 95) return false;
  if (m.winAfter < ((m.rating ?? 1500) < 1200 ? 45 : 50)) return false;
  return true;
}
