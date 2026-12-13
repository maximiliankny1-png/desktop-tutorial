import { Chess } from "./chess.ts";
import { Stockfish, nativeAvailable, whiteCp, winPercent, type EngineLine } from "../engines/stockfish.ts";
import { lookupOpening } from "./openings.ts";
import { explain, materialSwing } from "./explain.ts";
import { isBrilliantCandidate, SHALLOW_DEPTH } from "./brilliant.ts";
import { classifyMove, type Cls } from "./classify.ts";

export type { Cls } from "./classify.ts";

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
/** native Stockfish 19 (desktop app) vs the WASM build: node budget factor for about the same review time */
export const NATIVE_NODE_FACTOR = 3;

// v1.9.1 Part D: deeper by default. Normal = 500k nodes (depth 17-20 in the middlegame with the full net, up from 400k), which
// keeps a 40-move game around 30 s on an average PC with three WASM workers (the desktop app's native engine gets 3x
// the nodes in about the same time). Still a fixed node budget, so reviews stay reproducible.
export function reviewNodes(setting: number): number {
  const table: Record<number, number> = { 11: 200_000, 14: 500_000, 16: 1_200_000, 22: 4_000_000 };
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
  /** v1.7.2: each side's rating (PGN WhiteElo / BlackElo), for the rating-based leeway on Brilliant and Great */
  ratings: { w: number | null; b: number | null } = { w: null, b: null },
): Promise<GameReview | null> {
  const total = fens.length;
  // the native engine (desktop app) is several times faster than WASM: give it more nodes for the same time
  const native = await nativeAvailable();
  const nodes = Math.round(reviewNodes(depth) * (native ? NATIVE_NODE_FACTOR : 1));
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
  // each full-NNUE WASM engine holds its own copy of the network: fewer of them in a browser, fewest on phones
  const phone = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
  const maxEngines = native ? 4 : phone ? 2 : 3;
  const nWorkers = Math.max(1, Math.min(maxEngines, cores - 1, queue.length));
  const engines = Array.from({ length: nWorkers }, () => new Stockfish("full"));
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
    altEngine ??= new Stockfish("full");
    altEngine.newGame();
    const res = await altEngine.analyze({ fen, nodes, multipv: 1, searchmoves: others });
    if (!res.lines.length) return null;
    return toPosEval(res.lines, fen.split(" ")[1] === "w", res.depth);
  };

  // v1.9.1: a weak, shallow search for the Brilliant rule ("would a club player's engine find it at once?")
  let shallowEngine: Stockfish | null = null;
  const shallowBest = async (fen: string): Promise<string | null> => {
    shallowEngine ??= new Stockfish("full");
    shallowEngine.newGame();
    const res = await shallowEngine.analyze({ fen, depth: SHALLOW_DEPTH, multipv: 1 });
    return res.lines[0]?.pv[0] ?? null;
  };
  const moverRating = (white: boolean): number | null => (white ? ratings.w : ratings.b);
  try {
  for (let i = 1; i < total; i++) {
    let before = ev[i - 1];
    const after = ev[i];
    const moverWhite = fens[i - 1].split(" ")[1] === "w";
    const sign = moverWhite ? 1 : -1;
    const uci = ucis[i - 1];
    const winAfter = winPercent(sign * after.cp);

    // chess.com-style classes: thresholds and rules live in lib/classify.ts (tested by scripts/test-classify.ts)
    const classify = (bef: PosEval) =>
      classifyMove({
        book: i <= bookUntil,
        isBest: bef.best === uci,
        winBefore: winPercent(sign * bef.cp),
        winAfter,
        secondWin: bef.secondCp !== null ? winPercent(sign * bef.secondCp) : null,
        sacrifice: isSacrifice(fens[i - 1], uci),
        mateBefore: bef.mate !== null ? sign * bef.mate : null,
        mateAfter: after.mate !== null ? sign * after.mate : null,
        prevCls: moves.length ? moves[moves.length - 1].cls : null,
        capture: sans[i - 1].includes("x"),
        rating: moverRating(moverWhite),
      });

    let { cls, loss } = classify(before);
    // The played move is the engine's own choice (or there is no choice), yet it rates as a mistake:
    // the "before" search didn't see far enough. Search again without the played move. If another
    // move really is better, that's the better move (same node budget); if not, the move was best.
    const isBadCls = (c: Cls) => c === "inaccuracy" || c === "mistake" || c === "miss" || c === "blunder";
    // Same when the engine's own move walks into a forced mate it hadn't seen (its search stopped mid-iteration):
    // win % can't tell "lost" from "mated", so ask whether another move avoids the mate.
    const newlyMated = after.mate !== null && sign * after.mate < 0 && !(before.mate !== null && sign * before.mate < 0);
    if ((isBadCls(cls) || newlyMated) && (!before.best || before.best === uci) && !signal.cancelled) {
      const alt = await altSearch(fens[i - 1], uci);
      const altAvoidsMate = !!alt && newlyMated && !(alt.mate !== null && sign * alt.mate < 0);
      if (alt && alt.best && (winPercent(sign * alt.cp) > winAfter + 2 || altAvoidsMate)) {
        before = { ...alt, secondCp: null };
        ({ cls, loss } = classify(before));
      } else {
        cls = "best";
        loss = 0;
      }
    }

    // v1.9.1 Part D: Brilliant must be rare (rule and examples in lib/brilliant.ts): the material must stay given up
    // along the engine's line (not won straight back), it must be (near) best, not obvious to a shallow search, and
    // the position must not have been completely winning already.
    if (cls === "brilliant" && !signal.cancelled) {
      const side = moverWhite ? "w" : "b";
      const swing = materialSwing(fens[i - 1], [uci, ...after.pv], side, 4);
      const ok = isBrilliantCandidate({
        sacrifice: swing.net <= -2,
        lossVsBest: loss,
        foundAtLowDepth: (await shallowBest(fens[i - 1])) === uci,
        winBefore: before.secondCp !== null ? winPercent(sign * before.secondCp) : winPercent(sign * before.cp),
        winAfter,
        rating: moverRating(moverWhite),
      });
      if (!ok) {
        const plain = classifyMove({
          book: false,
          isBest: before.best === uci,
          winBefore: winPercent(sign * before.cp),
          winAfter,
          secondWin: before.secondCp !== null ? winPercent(sign * before.secondCp) : null,
          sacrifice: false,
          mateBefore: before.mate !== null ? sign * before.mate : null,
          mateAfter: after.mate !== null ? sign * after.mate : null,
          prevCls: moves.length ? moves[moves.length - 1].cls : null,
          capture: sans[i - 1].includes("x"),
          rating: moverRating(moverWhite),
        });
        cls = plain.cls;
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
      problem = cls === "book" ? "" : ex.problem;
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
    (shallowEngine as Stockfish | null)?.terminate();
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
  const body = problem || (cls === "excellent" ? `${san} keeps the position on track.` : cls === "good" ? `${san} is fine, but there was something more precise.` : "");
  return [head, body, better ?? ""].filter(Boolean).join(" ");
}
