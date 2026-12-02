import { Chess } from "chess.js";
import { Stockfish, whiteCp, winPercent, type EngineLine } from "../engines/stockfish.ts";
import { lookupOpening } from "./openings.ts";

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

export const CLS_INFO: Record<Cls, { label: string; color: string; sym: string; text: string }> = {
  brilliant: { label: "Brilliant", color: "#1baca6", sym: "!!", text: "is brilliant" },
  great: { label: "Great", color: "#5b8bb0", sym: "!", text: "is a great move" },
  best: { label: "Best", color: "#81b64c", sym: "★", text: "is best" },
  excellent: { label: "Excellent", color: "#96bc4b", sym: "☆", text: "is excellent" },
  good: { label: "Good", color: "#77915f", sym: "✓", text: "is good" },
  book: { label: "Book", color: "#a88865", sym: "≡", text: "is a book move" },
  inaccuracy: { label: "Inaccuracy", color: "#f0c15c", sym: "?!", text: "is an inaccuracy" },
  mistake: { label: "Mistake", color: "#e6912c", sym: "?", text: "is a mistake" },
  miss: { label: "Miss", color: "#ee6b55", sym: "✗", text: "is a miss" },
  blunder: { label: "Blunder", color: "#ca3431", sym: "??", text: "is a blunder" },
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
  /** short coaching explanation */
  explain?: string;
}

export interface GameReview {
  evals: PosEval[]; // index = position index in mainline (0 = start)
  moves: MoveReview[]; // index = position index - 1
  accuracy: { w: number; b: number };
  counts: { w: Record<Cls, number>; b: Record<Cls, number> };
  opening: string | null;
  depth: number;
  estimatedElo: { w: number; b: number };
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

const PIECE_NAME: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen" };

function materialOf(c: Chess, color: "w" | "b"): Record<string, number> {
  const out: Record<string, number> = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  for (const row of c.board()) for (const sq of row) if (sq && sq.color === color && sq.type !== "k") out[sq.type]++;
  return out;
}

/**
 * Play a principal variation and report the material change for `side`.
 * Returns net change in points and the most valuable piece type lost / won.
 */
function materialSwing(fen: string, pv: string[], side: "w" | "b", plies = 4) {
  const c = new Chess(fen);
  const opp = side === "w" ? "b" : "w";
  const myBefore = materialOf(c, side);
  const oppBefore = materialOf(c, opp);
  let n = 0;
  for (const u of pv) {
    if (n >= plies) {
      // keep going while the line is still capturing, so we don't stop mid-exchange
      const last = c.history({ verbose: true }).at(-1);
      if (!last || !last.captured || n >= plies + 4) break;
    }
    try {
      c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    } catch {
      break;
    }
    n++;
  }
  const myAfter = materialOf(c, side);
  const oppAfter = materialOf(c, opp);
  let net = 0;
  const perType: Record<string, number> = {};
  for (const t of ["q", "r", "b", "n", "p"]) {
    const v = (myAfter[t] - myBefore[t] - (oppAfter[t] - oppBefore[t])) * PIECE_VALUE[t];
    perType[t] = v;
    net += v;
  }
  return { net, lost: describeSwing(perType, net, -1), won: describeSwing(perType, net, 1) };
}

/** Name what was won (dir=1) or lost (dir=-1), e.g. "knight", "pawn", "the exchange", "material". */
function describeSwing(perType: Record<string, number>, net: number, dir: 1 | -1): string | null {
  if (net * dir < 1) return null;
  const order = ["q", "r", "b", "n", "p"];
  const against = order.filter((t) => perType[t] * dir > 0);
  const compensation = order.filter((t) => perType[t] * dir < 0);
  if (against.length === 1 && compensation.length === 0) {
    const t = against[0];
    const count = Math.round((perType[t] * dir) / PIECE_VALUE[t]);
    if (t === "p" && count > 1) return `${count} pawns`;
    return PIECE_NAME[t];
  }
  // rook for a minor piece
  if (perType.r * dir > 0 && (perType.b + perType.n) * dir < 0 && Math.abs(net) <= 3) return "the exchange";
  const v = Math.abs(net);
  if (v >= 8) return "queen";
  if (v >= 5) return "rook";
  if (v >= 3) return "piece";
  if (v >= 2) return "2 pawns";
  return "pawn";
}

function explainMove(
  cls: Cls,
  fenBefore: string,
  fenAfter: string,
  before: PosEval,
  after: PosEval,
  moverWhite: boolean,
  bestSan: string | null,
): string {
  const side = moverWhite ? "w" : "b";
  const sign = moverWhite ? 1 : -1;
  const san = (fen: string, uci?: string) => (uci ? sanOf(fen, uci) : null);
  const bad = cls === "inaccuracy" || cls === "mistake" || cls === "miss" || cls === "blunder";
  if (cls === "book") return "A well-known opening move.";
  if (cls === "brilliant") return "A brilliant sacrifice! The engine agrees it works.";
  if (cls === "great") return "The only move that keeps the advantage here. Well found!";
  if (after.mate === 0) return "Checkmate!";
  if (!bad) {
    if (after.mate !== null && sign * after.mate > 0) return `Keeps a forced mate in ${Math.abs(after.mate)}.`;
    return cls === "best" ? "The best move in the position." : cls === "excellent" ? "Almost as good as the engine's choice." : "A decent move, but there was something more precise.";
  }
  if (after.mate !== null && sign * after.mate < 0) {
    const reply = san(fenAfter, after.pv[0]);
    return `Allows a forced mate in ${Math.abs(after.mate)}${reply ? ` starting with ${reply}` : ""}.`;
  }
  if (before.mate !== null && sign * before.mate > 0) {
    return `Misses a forced mate in ${Math.abs(before.mate)}${bestSan ? ` with ${bestSan}` : ""}.`;
  }
  const article = (w: string) => (/^\d|^the /.test(w) ? w : /^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
  const opp = materialSwing(fenAfter, after.pv, side);
  if (opp.lost) {
    const reply = san(fenAfter, after.pv[0]);
    if (["knight", "bishop", "rook", "queen"].includes(opp.lost))
      return `Hangs your ${opp.lost}${reply ? `: ${reply} wins it` : ""}.`;
    return `Loses ${article(opp.lost)}${reply ? ` after ${reply}` : ""}.`;
  }
  const best = materialSwing(fenBefore, before.pv, side, 5);
  if (best.won && bestSan) {
    return `${bestSan} was stronger, winning ${article(best.won)}.`;
  }
  if (cls === "miss") return `Misses the chance to punish your opponent's mistake${bestSan ? ` with ${bestSan}` : ""}.`;
  return bestSan ? `${bestSan} was stronger. This lets your opponent improve their position.` : "There was a stronger move.";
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

/** Very rough performance estimate from accuracy (for fun, like chess.com's "game rating"). */
function estimateElo(acc: number): number {
  const e = 400 + Math.pow(Math.max(0, acc - 35) / 65, 1.6) * 2600;
  return Math.round(Math.max(200, Math.min(3200, e)) / 50) * 50;
}

function emptyCounts(): Record<Cls, number> {
  return Object.fromEntries(CLS_ORDER.map((c) => [c, 0])) as Record<Cls, number>;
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
        eng.newGame();
        while (queue.length && !signal.cancelled) {
          const i = queue.shift()!;
          const fen = fens[i];
          const whiteToMove = fen.split(" ")[1] === "w";
          const res = await eng.analyze({ fen, depth, multipv: 2 });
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

  for (let i = 1; i < total; i++) {
    const before = ev[i - 1];
    const after = ev[i];
    const moverWhite = fens[i - 1].split(" ")[1] === "w";
    const sign = moverWhite ? 1 : -1;
    const winBefore = winPercent(sign * before.cp);
    const winAfter = winPercent(sign * after.cp);
    const loss = Math.max(0, winBefore - winAfter);
    const uci = ucis[i - 1];
    const isBest = before.best === uci;
    let cls: Cls;
    if (i <= bookUntil) cls = "book";
    else if (isBest || loss < 0.6) {
      cls = "best";
      // only-move: second best is much worse
      if (before.secondCp !== null && isBest) {
        const secondWin = winPercent(sign * before.secondCp);
        if (winAfter - secondWin >= 18 && winBefore < 97 && winAfter > 30) cls = "great";
      }
    } else if (loss < 2.5) cls = "excellent";
    else if (loss < 6) cls = "good";
    else if (loss < 12) cls = "inaccuracy";
    else if (loss < 22) cls = "mistake";
    else cls = "blunder";

    // brilliant: good sacrifice that keeps a good position
    // (a sacrifice that forces mate counts even if the position was already winning)
    const forcesMate = after.mate !== null && sign * after.mate > 0;
    if ((cls === "best" || cls === "great" || cls === "excellent") && winAfter >= 50 && (winBefore < 96 || forcesMate)) {
      if (isSacrifice(fens[i - 1], uci)) cls = "brilliant";
    }
    // missed: opponent just erred and we didn't punish it
    if ((cls === "inaccuracy" || cls === "mistake" || cls === "blunder") && moves.length) {
      const prev = moves[moves.length - 1];
      if ((prev.cls === "mistake" || prev.cls === "blunder" || prev.cls === "miss") && winAfter < 75 && winBefore >= 60 && cls !== "blunder") {
        cls = "miss";
      }
    }
    // mate missed while still winning: treat as miss rather than blunder
    if (cls === "blunder" && before.mate !== null && sign * before.mate > 0 && winAfter > 80) cls = "miss";

    const bestSan = sanOf(fens[i - 1], before.best);
    let explain: string | undefined;
    try {
      explain = explainMove(cls, fens[i - 1], fens[i], before, after, moverWhite, bestSan);
    } catch {
      explain = undefined;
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
      explain,
    });
  }

  const counts = { w: emptyCounts(), b: emptyCounts() };
  moves.forEach((m, i) => {
    const white = (i % 2 === 0) === firstWhite;
    counts[white ? "w" : "b"][m.cls]++;
  });
  const accW = gameAccuracy(wins, moves, "w", firstWhite);
  const accB = gameAccuracy(wins, moves, "b", firstWhite);
  return {
    evals: ev,
    moves,
    accuracy: { w: accW, b: accB },
    counts,
    opening,
    depth,
    estimatedElo: { w: estimateElo(accW), b: estimateElo(accB) },
  };
}
