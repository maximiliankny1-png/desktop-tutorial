// "Human" bot: picks moves the way people at a given rating actually play.
//
// * 1100-1900: Maia networks trained on millions of human games at that rating.
//   We sample from the predicted human move distribution (slightly sharpened),
//   so the bot makes the *kind* of mistakes real players make instead of
//   random blunders.
// * Below 1100: Maia-1100 with a higher sampling temperature (more human
//   slips, still human-shaped).
// * Above 1900: Maia-1900's human preferences are combined with a Stockfish
//   search whose depth and influence grow with the requested rating.

import { maiaEvaluate, nearestMaiaLevel } from "./maia/client.ts";
import { randomShare } from "./botLevel.ts";
import type { MoveProb } from "./maia/maia.ts";
import { Stockfish, whiteCp, winPercent } from "./stockfish.ts";

export interface BotMove {
  uci: string;
  /** suggested total "thinking" time in ms, to feel natural */
  thinkMs: number;
  /** bot's estimate of its own winning chances (0..1, its own POV) */
  winChance: number;
  /** probability of losing (0..1) according to the model */
  lossChance: number;
}

export interface ClockInfo {
  remainingMs: number;
  incrementMs: number;
}

export type ThinkSpeed = "instant" | "fast" | "normal" | "realistic";

const BOT_NAMES: [number, string][] = [
  [400, "First games"],
  [600, "Total beginner"],
  [800, "Beginner"],
  [1000, "Casual player"],
  [1200, "Improving club player"],
  [1400, "Club player"],
  [1600, "Strong club player"],
  [1800, "Tournament player"],
  [2000, "Expert"],
  [2200, "Candidate master"],
  [2400, "Master"],
  [2700, "Grandmaster"],
  [3200, "Engine strength"],
];

/** There is one bot, Sev, at any strength. */
export function botName(_elo?: number): string {
  return "Sev";
}

/** How Sev plays at this level (shown in setup). */
export function botStyle(elo: number): string {
  for (const [max, name] of BOT_NAMES) if (elo <= max) return name;
  return "Engine strength";
}

function sample<T>(items: T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function entropy(moves: MoveProb[]): number {
  let h = 0;
  for (const m of moves) if (m.prob > 1e-6) h -= m.prob * Math.log(m.prob);
  return h;
}

function thinkTime(
  moves: MoveProb[],
  ply: number,
  speed: ThinkSpeed,
  elo: number,
  clock?: ClockInfo,
): number {
  if (speed === "instant") return 0;
  const top = moves[0]?.prob ?? 1;
  const h = entropy(moves);
  // "difficulty" 0..1: obvious moves are quick, unclear positions take longer
  const difficulty = Math.min(1, Math.max(0, (h - 0.3) / 2.2)) * (top > 0.85 ? 0.3 : 1);
  const jitter = 0.6 + Math.random() * 0.8;
  if (clock) {
    const { remainingMs, incrementMs } = clock;
    const expectedMovesLeft = Math.max(18, 45 - ply / 2);
    let budget = remainingMs / expectedMovesLeft + incrementMs * 0.75;
    budget *= (0.35 + 1.6 * difficulty) * jitter;
    if (ply < 10) budget *= 0.35; // openings are played fast
    if (remainingMs < 15000) budget = Math.min(budget, remainingMs / 25);
    return Math.max(150, Math.min(budget, remainingMs * 0.15));
  }
  const scale = speed === "fast" ? 0.4 : speed === "realistic" ? 2.2 : 1;
  let ms = (500 + 3200 * difficulty) * jitter;
  if (ply < 10) ms = (300 + 700 * Math.random()) * (difficulty > 0.6 ? 1.6 : 1);
  if (elo >= 2000) ms *= 1.15;
  return Math.min(9000, ms * scale);
}

export async function chooseBotMove(opts: {
  startFen: string;
  moves: string[];
  elo: number;
  stockfish?: Stockfish | null;
  speed?: ThinkSpeed;
  clock?: ClockInfo;
}): Promise<BotMove> {
  const { startFen, moves, elo } = opts;
  const speed = opts.speed ?? "normal";
  const level = nearestMaiaLevel(Math.max(1100, Math.min(1900, elo)));
  const maia = await maiaEvaluate(level, startFen, moves);
  const cands = maia.moves;
  if (cands.length === 0) throw new Error("no legal moves");
  const [w, , l] = maia.wdl;

  const time = thinkTime(cands, moves.length, speed, elo, opts.clock);
  if (cands.length === 1) {
    return { uci: cands[0].uci, thinkMs: Math.min(time, 400), winChance: w, lossChance: l };
  }

  if (elo < 2000 || !opts.stockfish) {
    let T = elo < 1100 ? 1 + (1100 - elo) / 650 : elo < 1500 ? 0.95 : 0.85;
    // time trouble: humans get sloppier when the clock runs low
    if (opts.clock) {
      const left = opts.clock.remainingMs + opts.clock.incrementMs * 5;
      if (left < 10000) T += 0.3;
      else if (left < 30000) T += 0.15;
    }
    const cutoff = elo < 1100 ? 0.004 : elo < 1500 ? 0.015 : 0.025;
    const pool = cands.filter((m, i) => i === 0 || m.prob >= cutoff);
    const weights = pool.map((m) => Math.pow(m.prob, 1 / T));
    // v1.7: below 600 a real beginner often just moves something: any legal move, more often lower down
    // v1.8.4: below 250 (down to 100) most moves are just any legal move (a capture comes now and then by chance),
    // so 100 plays like someone who just learned how the pieces move
    const pick = Math.random() < randomShare(elo) ? cands[Math.floor(Math.random() * cands.length)] : sample(pool, weights);
    return { uci: pick.uci, thinkMs: time, winChance: w, lossChance: l };
  }

  // Strong bot: human preferences + engine guidance.
  const depth = Math.round(Math.min(20, Math.max(5, 5 + (elo - 2000) / 75)));
  const tau = Math.max(0.5, 9 - (elo - 2000) / 100); // tolerance for win% loss
  const whiteToMove = (() => {
    const side = startFen.split(" ")[1] === "b" ? 1 : 0;
    return (moves.length + side) % 2 === 0;
  })();
  // Stockfish's own strength limiter keeps the engine side at the target Elo
  opts.stockfish.setStrength(elo >= 3100 ? null : elo);
  const res = await opts.stockfish.analyze({ fen: startFen, moves, depth, multipv: 5 });
  if (!res.lines.length) {
    return { uci: cands[0].uci, thinkMs: time, winChance: w, lossChance: l };
  }
  const sign = whiteToMove ? 1 : -1;
  const bestWin = winPercent(sign * whiteCp(res.lines[0], whiteToMove));
  const pool = res.lines.map((ln) => {
    const win = winPercent(sign * whiteCp(ln, whiteToMove));
    const uci = ln.pv[0];
    const p = cands.find((c) => c.uci === uci)?.prob ?? 0.0005;
    return { uci, score: Math.log(p + 0.004) * 0.9 - (bestWin - win) / tau, win };
  });
  const maxS = Math.max(...pool.map((p) => p.score));
  const pick = sample(pool, pool.map((p) => Math.exp(p.score - maxS)));
  const winChance = pick.win / 100;
  return { uci: pick.uci, thinkMs: time, winChance, lossChance: 1 - winChance };
}
