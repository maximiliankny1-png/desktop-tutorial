import { Chess } from "chess.js";
import { Stockfish, whiteCp, winPercent, type EngineLine } from "../engines/stockfish.ts";
import { lookupOpening } from "./openings.ts";
import { explain } from "./explain.ts";

export type Cls =
  | "brilliant"
  | "great"
  | "best"
  | "excellent"
  | "good"
  | "book"
  | "inaccuracy"
  | "mistake"
  | "miss"
  | "blunder";

/** Chess 67's own classification palette (icons: components/ClsIcon.tsx). */
export const CLS_INFO: Record<Cls, { label: string; color: string; sym: string; text: string }> = {
  brilliant: { label: "Brilliant", color: "#1f9e95", sym: "!!", text: "is brilliant" },
  great: { label: "Great", color: "#3f78b0", sym: "!", text: "is a great move" },
  best: { label: "Best", color: "#5c9a37", sym: "★", text: "is best" },
  excellent: { label: "Excellent", color: "#6fa54a", sym: "☆", text: "is excellent" },
  good: { label: "Good", color: "#7e9468", sym: "✓", text: "is good" },
  book: { label: "Book", color: "#9b7a57", sym: "≡", text: "is a book move" },
  inaccuracy: { label: "Inaccuracy", color: "#d9a92c", sym: "?!", text: "is an inaccuracy" },
  mistake: { label: "Mistake", color: "#e0812a", sym: "?", text: "is a mistake" },
  miss: { label: "Miss", color: "#dd5a48", sym: "×", text: "is a miss" },
  blunder: { label: "Blunder", color: "#c4302b", sym: "??", text: "is a blunder" },
};

export const CLS_ORDER: Cls[] = [
  "brilliant",
  "great",
  "best",
  "excellent",
  "good",
  "book",
  "inaccuracy",
  "mistake",
  "miss",
  "blunder",
];

export interface PosEval {
  /** White POV centipawns (mate mapped to +-10000ish) */
  cp: number;
  /** White POV mate distance, if any */
  mate: number | null;
  best: string | null;
  pv: string[];
  /** second best line, White POV cp */
  secondCp: number | null;
  depth: number;
}

export interface MoveReview {
  ply: number;
  cls: Cls;
  /** win% lost by the mover (0..100) */
  loss: number;
  accuracy: number;
  bestUci: string | null;
  bestSan: string | null;
  bestPv: string[];
  san: string;
  uci: string;
  /** short coaching explanation (problem + better, as one string; kept for saved reviews and PGN) */
  explain?: string;
  /** what the played move did wrong (empty for good moves) */
  problem?: string;
  /** "Better was X, which ..." */
  better?: string | null;
  /** centipawns lost by the mover (0..1000) */
  cpLoss?: number;
}

export interface GameReview {
  evals: PosEval[]; // index = position index in mainline (0 = start)
  moves: MoveReview[]; // index = position index - 1
  accuracy: { w: number; b: number };
  counts: { w: Record<Cls, number>; b: Record<Cls, number> };
  opening: string | null;
  depth: number;
  estimatedElo: { w: number; b: number };
  /** average centipawn loss per side */
  acpl?: { w: number; b: number };
}

const PIECE_VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function terminalEval(fen: string): PosEval | null {
  const c = new Chess(fen);
  if (c.isCheckmate()) {
    const whiteMated = c.turn() === "w";
    return { cp: whiteMated ? -10000 : 10000, mate: 0, best: null, pv: [], secondCp: null, depth: 0 };
  }
  if (c.isStalemate() || c.isInsufficientMaterial()) {
    return { cp: 0, mate: null, best: null, pv: [], secondCp: null, depth: 0 };
  }
  return null;
}

function toPosEval(lines: EngineLine[], whiteToMove: boolean, depth: number): PosEval {
  const l = lines[0];
  if (!l) return { cp: 0, mate: null, best: null, pv: [], secondCp: null, depth };
  return {
    cp: whiteCp(l, whiteToMove),
    mate: l.mate !== undefined ? (whiteToMove ? l.mate : -l.mate) : null,
    best: l.pv[0] ?? null,
    pv: l.pv,
    secondCp: lines[1] ? whiteCp(lines[1], whiteToMove) : null,
    depth,
  };
}

/** Is the move a real piece sacrifice? (moved piece left en prise for less material) */
function isSacrifice(fenBefore: string, uci: string): boolean {
  const c = new Chess(fenBefore);
  const mover = c.turn();
  const opp = mover === "w" ? "b" : "w";
  let m;
  try {
    m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  } catch {
    return false;
  }
  const v = PIECE_VALUE[m.promotion ?? m.piece];
  if (v < 3) return false;
  const captured = m.captured ? PIECE_VALUE[m.captured] : 0;
  const to = m.to;
  const attackers = c.attackers(to, opp);
  if (!attackers.length) {
    // also consider other hanging pieces of ours being left en prise (e.g. a pinned-piece sac):
    return false;
  }
  const minAttacker = Math.min(...attackers.map((sq) => PIECE_VALUE[c.get(sq)!.type] || 99));
  const defended = c.isAttacked(to, mover);
  const netLoss = defended ? v - minAttacker : v;
  return netLoss - captured >= 2;
}

function sanOf(fen: string, uci: string | null): string | null {
  if (!uci) return null;
  try {
    const c = new Chess(fen);
    return c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
  } catch {
    return null;
  }
}

export function moveAccuracy(loss: number): number {
  const a = 103.1668 * Math.exp(-0.04354 * loss) - 3.1669;
  return Math.max(0, Math.min(100, a));
}

function stdev(xs: number[]): number {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) * (b - m), 0) / xs.length);
}

/** Lichess-style game accuracy: mean of volatility-weighted mean and harmonic mean. */
function gameAccuracy(wins: number[], moves: MoveReview[], color: "w" | "b", firstWhite: boolean): number {
  const n = moves.length;
  if (!n) return 0;
  const windowSize = Math.max(2, Math.min(8, Math.floor(wins.length / 10)));
  const windows: number[][] = [];
  const firstWin = wins.slice(0, windowSize);
  for (let i = 0; i < Math.min(windowSize - 2, wins.length); i++) windows.push(firstWin);
  for (let i = 0; i + windowSize <= wins.length; i++) windows.push(wins.slice(i, i + windowSize));
  const weights = windows.map((w) => Math.max(0.5, Math.min(12, stdev(w))));
  let ws = 0;
  let wsum = 0;
  let harm = 0;
  let cnt = 0;
  moves.forEach((m, i) => {
    const moverWhite = (i % 2 === 0) === firstWhite;
    if ((color === "w") !== moverWhite) return;
    const w = weights[i] ?? 1;
    ws += m.accuracy * w;
    wsum += w;
    harm += 1 / Math.max(m.accuracy, 5);
    cnt++;
  });
  if (!cnt) return 0;
  const weighted = ws / wsum;
  const harmonic = cnt / harm;
  return (weighted + harmonic) / 2;
}

/**
 * Estimated playing strength for one game, from accuracy and average centipawn loss (averaged).
 * Anchors: near-perfect play (97%, ACPL ~8) is ~2700; a blunder-heavy game (55%, ACPL ~120) is ~750.
 */
export function estimateElo(acc: number, acpl?: number): number {
  const fromAcc = 400 + Math.pow(Math.max(0, acc - 35) / 65, 1.6) * 2600;
  const fromAcpl = acpl === undefined ? fromAcc : 3000 * Math.exp(-0.012 * Math.max(0, acpl));
  const e = (fromAcc + fromAcpl) / 2;
  return Math.round(Math.max(200, Math.min(3200, e)) / 50) * 50;
}

function emptyCounts(): Record<Cls, number> {
  return Object.fromEntries(CLS_ORDER.map((c) => [c, 0])) as Record<Cls, number>;
}

/**
 * Node budget per position for a review-strength setting (the old "depth" values).
 * A fixed node count on a single-threaded engine with the hash cleared before every
 * position makes a review reproducible: the same game + setting always gives the same result.
 */
export function reviewNodes(setting: number): number {
  const table: Record<number, number> = { 11: 150_000, 14: 400_000, 16: 1_000_000, 22: 3_000_000 };
  return table[setting] ?? Math.round(400_000 * Math.pow(1.6, setting - 14));
}

/**
 * Analyse every position of a mainline in parallel engine workers and classify each move.
 * @param fens positions of the mainline, fens[0] = start position
 * @param ucis moves, ucis[i] leads from fens[i] to fens[i+1]
 */
export async function reviewGame(
  fens: string[],
  ucis: string[],
  sans: string[],
  depth: number,
  onProgress: (done: number, total: number) => void,
  signal: { cancelled: boolean },
): Promise<GameReview | null> {
  const total = fens.length;
  const nodes = reviewNodes(depth);
  const evals: (PosEval | null)[] = new Array(total).fill(null);
  let done = 0;
  const queue: number[] = [];
  for (let i = 0; i < total; i++) {
    const t = terminalEval(fens[i]);
    if (t) {
      evals[i] = t;
      done++;
    } else queue.push(i);
  }
  onProgress(done, total);

  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4;
  const nWorkers = Math.max(1, Math.min(4, cores - 1, queue.length));
  const engines = Array.from({ length: nWorkers }, () => new Stockfish());
  try {
    await Promise.all(
      engines.map(async (eng) => {
        while (queue.length && !signal.cancelled) {
          const i = queue.shift()!;
          const fen = fens[i];
          const whiteToMove = fen.split(" ")[1] === "w";
          eng.newGame(); // clear the hash: results must not depend on which worker saw which position before
          const res = await eng.analyze({ fen, nodes, multipv: 2 });
          evals[i] = toPosEval(res.lines, whiteToMove, res.depth);
          done++;
          onProgress(done, total);
        }
      }),
    );
  } finally {
    engines.forEach((e) => e.terminate());
  }
  if (signal.cancelled) return null;

  const ev = evals as PosEval[];
  const firstWhite = fens[0].split(" ")[1] === "w";
  const wins = ev.map((e) => winPercent(e.cp));
  const moves: MoveReview[] = [];
  // consecutive book positions from the start (0 = none)
  let bookUntil = 0;
  let opening: string | null = null;
  for (let i = 1; i < total; i++) {
    const o = lookupOpening(fens[i]);
    if (o) {
      opening = o;
      if (bookUntil === i - 1) bookUntil = i;
    }
  }

  // engine for re-searches (played move == engine's best but it still loses: find the real alternative)
  let altEngine: Stockfish | null = null;
  const altSearch = async (fen: string, exclude: string): Promise<PosEval | null> => {
    const c = new Chess(fen);
    const others = c
      .moves({ verbose: true })
      .map((m) => m.from + m.to + (m.promotion ?? ""))
      .filter((u) => u !== exclude);
    if (!others.length) return null;
    altEngine ??= new Stockfish();
    altEngine.newGame();
    const res = await altEngine.analyze({ fen, nodes, multipv: 1, searchmoves: others });
    if (!res.lines.length) return null;
    return toPosEval(res.lines, fen.split(" ")[1] === "w", res.depth);
  };

  try {
  for (let i = 1; i < total; i++) {
    let before = ev[i - 1];
    const after = ev[i];
    const moverWhite = fens[i - 1].split(" ")[1] === "w";
    const sign = moverWhite ? 1 : -1;
    const uci = ucis[i - 1];
    const winAfter = winPercent(sign * after.cp);

    const classify = (bef: PosEval) => {
      const winBefore = winPercent(sign * bef.cp);
      const loss = Math.max(0, winBefore - winAfter);
      const isBest = bef.best === uci;
      let cls: Cls;
      if (i <= bookUntil) cls = "book";
      else if (isBest || loss < 0.6) {
        cls = "best";
        // only-move: second best is much worse
        if (bef.secondCp !== null && isBest) {
          const secondWin = winPercent(sign * bef.secondCp);
          if (winAfter - secondWin >= 18 && winBefore < 97 && winAfter > 30) cls = "great";
        }
      } else if (loss < 2.5) cls = "excellent";
      else if (loss < 6) cls = "good";
      else if (loss < 12) cls = "inaccuracy";
      else if (loss < 22) cls = "mistake";
      else cls = "blunder";

      // brilliant (rare): a real sacrifice that is the best or near-best move and isn't losing.
      // Not when already totally winning (unless it forces mate), and not refuted by the reply.
      const forcesMate = after.mate !== null && sign * after.mate > 0;
      if ((cls === "best" || cls === "great" || (cls === "excellent" && loss < 1.5)) && winAfter >= 50 && (winBefore < 95 || forcesMate)) {
        if (isSacrifice(fens[i - 1], uci) && (after.mate === null || sign * after.mate > 0)) cls = "brilliant";
      }
      // missed: opponent just erred and we didn't punish it
      if ((cls === "inaccuracy" || cls === "mistake" || cls === "blunder") && moves.length) {
        const prev = moves[moves.length - 1];
        if ((prev.cls === "mistake" || prev.cls === "blunder" || prev.cls === "miss") && winAfter < 75 && winBefore >= 60 && cls !== "blunder") {
          cls = "miss";
        }
      }
      // taking a piece the opponent just blundered is the obvious move, not a "great" one
      if (cls === "great" && sans[i - 1].includes("x") && moves.length && ["blunder", "mistake", "miss"].includes(moves[moves.length - 1].cls)) cls = "best";
      // allowing a forced mate (that wasn't already on the board) is at least a mistake
      const allowsMate = after.mate !== null && sign * after.mate < 0 && !(bef.mate !== null && sign * bef.mate < 0);
      if (allowsMate && loss >= 3 && (cls === "best" || cls === "excellent" || cls === "good" || cls === "inaccuracy")) cls = winBefore >= 20 ? "blunder" : "mistake";
      // mate missed while still winning: treat as miss rather than blunder
      if (cls === "blunder" && bef.mate !== null && sign * bef.mate > 0 && winAfter > 80) cls = "miss";
      return { cls, loss };
    };

    let { cls, loss } = classify(before);
    // The played move is the engine's own choice (or there is no choice), yet it rates as a mistake:
    // the "before" search didn't see far enough. Search again without the played move. If another
    // move really is better, that's the better move (same node budget); if not, the move was best.
    const isBadCls = (c: Cls) => c === "inaccuracy" || c === "mistake" || c === "miss" || c === "blunder";
    if (isBadCls(cls) && (!before.best || before.best === uci) && !signal.cancelled) {
      const alt = await altSearch(fens[i - 1], uci);
      if (alt && alt.best && winPercent(sign * alt.cp) > winAfter + 2) {
        before = { ...alt, secondCp: null };
        ({ cls, loss } = classify(before));
      } else {
        cls = "best";
        loss = 0;
      }
    }

    const bestSan = sanOf(fens[i - 1], before.best);
    const cpOf = (e: PosEval) => Math.max(-1000, Math.min(1000, sign * e.cp));
    const cpLoss = cls === "book" ? 0 : Math.max(0, cpOf(before) - cpOf(after));
    let problem: string | undefined;
    let better: string | null = null;
    let text: string | undefined;
    try {
      const bad = cls === "inaccuracy" || cls === "mistake" || cls === "blunder";
      const ex = explain({
        fenBefore: fens[i - 1],
        fenAfter: fens[i],
        uci,
        san: sans[i - 1],
        bestPv: before.pv,
        replyPv: after.pv,
        cpBefore: sign * before.cp,
        cpAfter: sign * after.cp,
        mateBefore: before.mate === null ? null : sign * before.mate,
        mateAfter: after.mate === null ? null : sign * after.mate,
        bad,
        miss: cls === "miss",
        brilliant: cls === "brilliant",
      });
      problem = ex.problem;
      better = ["best", "book", "brilliant", "great"].includes(cls) ? null : ex.better;
      text = clsSentence(cls, sans[i - 1], problem, better);
    } catch {
      text = undefined;
    }
    moves.push({
      ply: i,
      cls,
      loss,
      accuracy: cls === "book" ? 100 : moveAccuracy(loss),
      bestUci: before.best,
      bestSan,
      bestPv: before.pv,
      san: sans[i - 1],
      uci,
      explain: text,
      problem,
      better,
      cpLoss,
    });
  }
  } finally {
    (altEngine as Stockfish | null)?.terminate();
  }
  if (signal.cancelled) return null;

  const counts = { w: emptyCounts(), b: emptyCounts() };
  moves.forEach((m, i) => {
    const white = (i % 2 === 0) === firstWhite;
    counts[white ? "w" : "b"][m.cls]++;
  });
  const accW = gameAccuracy(wins, moves, "w", firstWhite);
  const accB = gameAccuracy(wins, moves, "b", firstWhite);
  const acplOf = (white: boolean) => {
    const xs = moves.filter((_, i) => (i % 2 === 0) === firstWhite === white).map((m) => m.cpLoss ?? 0);
    return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
  };
  const acpl = { w: acplOf(true), b: acplOf(false) };
  return {
    evals: ev,
    moves,
    accuracy: { w: accW, b: accB },
    counts,
    opening,
    depth,
    estimatedElo: { w: estimateElo(accW, acpl.w), b: estimateElo(accB, acpl.b) },
    acpl,
  };
}

/** One readable paragraph: "Blunder. Nf3 leaves your queen undefended. Better was Qd2, which ..." */
export function clsSentence(cls: Cls, san: string, problem: string | undefined, better: string | null): string {
  switch (cls) {
    case "book":
      return `${san} is a well-known opening move.`;
    case "brilliant":
      return `Brilliant! ${problem || `${san} gives up material for a stronger position, and the engine agrees it works.`}`;
    case "great":
      return `Great move. ${san} is the only move that keeps your position together.${problem ? " " + problem : ""}`;
    case "best":
      return problem ? `${san} is the best move. ${problem}` : `${san} is the best move in the position.`;
  }
  const head = CLS_INFO[cls].label + ".";
  const body = problem || (cls === "excellent" ? `${san} is almost as good as the engine's choice.` : cls === "good" ? `${san} is fine, but there was something more precise.` : "");
  return [head, body, better ?? ""].filter(Boolean).join(" ");
}
