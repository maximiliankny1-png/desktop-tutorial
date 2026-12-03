// Move classes vs chess.com's definitions (support.chess.com, "How are moves classified? What is a 'blunder' or
// 'brilliant,' etc.?", Classification V2, Feb 2026). Each case is a real position + move with engine figures
// (win % for the mover, before / after / second-best), the class chess.com would give, and the rule that decides it.
// Run: node --experimental-strip-types scripts/test-classify.ts  (part of `npm test`)
import { Chess } from "chess.js";
import { classifyMove, type Cls, type ClassifyInput } from "../src/lib/classify.ts";

interface Case {
  name: string;
  fen: string;
  move: string; // SAN, checked to be legal in the position
  input: Omit<ClassifyInput, "capture">;
  expect: Cls;
  rule: string;
}

const base = { book: false, isBest: false, secondWin: null, sacrifice: false, mateBefore: null, mateAfter: null, prevCls: null };
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

const CASES: Case[] = [
  {
    name: "1.e4 from the start position",
    fen: START,
    move: "e4",
    input: { ...base, book: true, isBest: true, winBefore: 54, winAfter: 54 },
    expect: "book",
    rule: "Book: a known opening move (chess.com shows opening theory as Book).",
  },
  {
    name: "Italian: 4.c3 (engine's top move, middlegame)",
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    move: "c3",
    input: { ...base, isBest: true, winBefore: 55, winAfter: 55, secondWin: 54 },
    expect: "best",
    rule: "Best: expected points lost 0.00 (the engine's top move).",
  },
  {
    name: "a tiny concession: 0.015 lost",
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    move: "d3",
    input: { ...base, winBefore: 55, winAfter: 53.5 },
    expect: "excellent",
    rule: "Excellent: 0.00 - 0.02 expected points lost.",
  },
  {
    name: "0.04 lost",
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    move: "Nc3",
    input: { ...base, winBefore: 55, winAfter: 51 },
    expect: "good",
    rule: "Good: 0.02 - 0.05 expected points lost.",
  },
  {
    name: "0.08 lost (was Good under our old < 12 % rule only up to 6 %, now an Inaccuracy)",
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    move: "h3",
    input: { ...base, winBefore: 55, winAfter: 47 },
    expect: "inaccuracy",
    rule: "Inaccuracy: 0.05 - 0.10 expected points lost.",
  },
  {
    name: "0.11 lost (an Inaccuracy under the old < 12 % rule, a Mistake at chess.com)",
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    move: "a4",
    input: { ...base, winBefore: 55, winAfter: 44 },
    expect: "mistake",
    rule: "Mistake: 0.10 - 0.20 expected points lost.",
  },
  {
    name: "0.21 lost (a Mistake under the old < 22 % rule, a Blunder at chess.com)",
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    move: "Ng5",
    input: { ...base, winBefore: 55, winAfter: 34 },
    expect: "blunder",
    rule: "Blunder: 0.20 - 1.00 expected points lost.",
  },
  {
    name: "Opera Game 16.Qb8+ (queen sacrifice, mate next move)",
    fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16",
    move: "Qb8+",
    input: { ...base, isBest: true, winBefore: 99, winAfter: 100, secondWin: 99, sacrifice: true, mateBefore: 2, mateAfter: 2 },
    expect: "brilliant",
    rule: "Brilliant: \"a good piece sacrifice\", the best move, not bad afterwards; it forces the mate itself.",
  },
  {
    name: "Legal's mate 5.Nxe5 (gives the queen, the position is fine after)",
    fen: "rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5",
    move: "Nxe5",
    input: { ...base, isBest: true, winBefore: 62, winAfter: 74, secondWin: 58, sacrifice: true },
    expect: "brilliant",
    rule: "Brilliant: a piece sacrifice that is the best move, \"you should not be in a bad position after\", and without it White isn't completely winning.",
  },
  {
    name: "a queen sacrifice when any move wins (completely winning anyway)",
    fen: "6k1/5ppp/8/8/8/8/Q4PPP/1R4K1 w - - 0 1",
    move: "Qxf7+",
    input: { ...base, isBest: true, winBefore: 99, winAfter: 98, secondWin: 99, sacrifice: true },
    expect: "best",
    rule: "Not Brilliant: \"you should not be completely winning even if you hadn't found the move\".",
  },
  {
    name: "the only move that holds (all else loses)",
    fen: "8/8/8/4k3/8/8/4P3/4K3 w - - 0 1",
    move: "Kd2",
    input: { ...base, isBest: true, winBefore: 70, winAfter: 70, secondWin: 50 },
    expect: "great",
    rule: "Great: \"finding the only good move in a position\", critical to the outcome.",
  },
  {
    name: "Opera Game 15...Nxd7: lost anyway, but it allows mate in 2 where Qxd7 doesn't",
    fen: "4kb1r/p2B1ppp/4qn2/4p1B1/4P3/1Q6/PPP2PPP/2KR4 b k - 0 15",
    move: "Nxd7",
    input: { ...base, winBefore: 2.5, winAfter: 2.5, mateAfter: -2 },
    expect: "mistake",
    rule: "Our rule on top of expected points (which can't tell lost from mated): allowing a forced mate the better move avoids is at least a Mistake.",
  },
  {
    name: "not punishing the opponent's blunder",
    fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 4",
    move: "Nc3",
    input: { ...base, winBefore: 96, winAfter: 62, prevCls: "blunder" },
    expect: "miss",
    rule: "Miss: \"you fail to capitalize on your opponent's mistake and miss the opportunity to gain a winning position\".",
  },
  {
    name: "delivering mate (Fool's mate, 2...Qh4#)",
    fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2",
    move: "Qh4#",
    input: { ...base, isBest: true, winBefore: 100, winAfter: 100, mateBefore: 1, mateAfter: 0 },
    expect: "best",
    rule: "Best: delivering mate is the engine's top move.",
  },
];

let failed = 0;
for (const c of CASES) {
  const ch = new Chess(c.fen);
  let capture = false;
  try {
    const m = ch.move(c.move);
    capture = m.flags.includes("c") || m.flags.includes("e");
  } catch {
    console.log(`FAIL ${c.name}: ${c.move} is not legal in ${c.fen}`);
    failed++;
    continue;
  }
  const { cls, loss } = classifyMove({ ...c.input, capture });
  const ok = cls === c.expect;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${c.move.padEnd(6)} ${c.expect.padEnd(10)} ${ok ? "" : `(got ${cls}) `}loss ${loss.toFixed(1)}% · ${c.name}\n      ${c.rule}`);
}
const classes = new Set(CASES.map((c) => c.expect));
const all: Cls[] = ["brilliant", "great", "best", "excellent", "good", "book", "inaccuracy", "mistake", "miss", "blunder"];
const missing = all.filter((c) => !classes.has(c));
if (missing.length) {
  console.log(`FAIL classes without a case: ${missing.join(", ")}`);
  failed++;
}
console.log(failed ? `\n${failed} classification check(s) FAILED` : `\nAll ${CASES.length} classification checks passed`);
process.exit(failed ? 1 : 0);
