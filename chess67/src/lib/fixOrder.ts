// v1.9.0 "Fix your mistakes": which moves become puzzles, worst first (no dependencies; tested in Node).
/** v1.9.0: the classes that become "Fix your mistakes" puzzles */
export const FIX_CLASSES = ["blunder", "mistake", "miss", "inaccuracy"] as const;
const SEVERITY: Record<string, number> = { blunder: 4, mistake: 3, miss: 2, inaccuracy: 1 };

/** a review's moves (index k = move k) that the given side should fix, worst first (class, then win% lost) */
export function fixOrder(moves: { cls: string; loss: number; bestUci: string | null }[], moverOfK: (k: number) => "w" | "b", side?: "w" | "b"): number[] {
  return moves
    .map((m, k) => ({ m, k }))
    .filter(({ m, k }) => !!m.bestUci && SEVERITY[m.cls] && (!side || moverOfK(k) === side))
    .sort((a, b) => SEVERITY[b.m.cls] - SEVERITY[a.m.cls] || b.m.loss - a.m.loss || a.k - b.k)
    .map(({ k }) => k);
}

