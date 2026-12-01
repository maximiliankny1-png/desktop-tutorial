// Sanity checks for the Maia engine: run with `npm test`.
import { readFileSync } from "node:fs";
import { createNet, evaluate } from "../src/engines/maia/maia.ts";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
let failures = 0;
function check(name: string, ok: boolean, detail: string) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}  ${detail}`);
  if (!ok) failures++;
}
const fmt = (r: { moves: { uci: string; prob: number }[] }) =>
  r.moves.slice(0, 5).map((m) => `${m.uci}:${(m.prob * 100).toFixed(1)}%`).join(" ");

for (const elo of [1100, 1500, 1900]) {
  const net = await createNet(new Uint8Array(readFileSync(`public/maia/maia-${elo}.bin`)));
  const t0 = performance.now();
  const r0 = evaluate(net, START, []);
  const ms = performance.now() - t0;
  check(`${elo} opening`, ["e2e4", "d2d4", "c2c4", "g1f3"].includes(r0.moves[0].uci), `${fmt(r0)} (${ms.toFixed(0)}ms)`);

  const r1 = evaluate(net, START, ["e2e4"]);
  check(`${elo} reply to e4`, ["e7e5", "c7c5", "e7e6", "c7c6", "d7d5"].includes(r1.moves[0].uci), fmt(r1));

  // Italian: castling should be a popular choice for white
  const r2 = evaluate(net, START, ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "c2c3", "g8f6", "d2d3", "d7d6"]);
  const castle = r2.moves.find((m) => m.uci === "e1g1");
  check(`${elo} castling recognised`, !!castle && castle.prob > 0.1, `${fmt(r2)}`);

  // Recapture: 1.e4 d5 2.exd5 Qxd5?? no - 1.e4 d5 2.exd5 -> black recaptures Qxd5 or Nf6
  const r3 = evaluate(net, START, ["e2e4", "d7d5", "e4d5"]);
  check(`${elo} scandi recapture`, ["d8d5", "g8f6"].includes(r3.moves[0].uci), fmt(r3));

  // Hanging queen should be taken: white queen on d5 can be taken by knight on f6? use simple position
  const fen = "rnb1kb1r/pppp1ppp/5n2/4p1q1/4P3/3P4/PPP2PPP/RNBQKBNR w KQkq - 0 1";
  const r4 = evaluate(net, fen, []);
  check(`${elo} takes free queen`, r4.moves[0].uci === "c1g5", fmt(r4));

  // Promotion handling (black to move, pawn on b2 promoting)
  const r5 = evaluate(net, "8/8/8/8/8/5k2/1p6/4K3 b - - 0 1", []);
  check(`${elo} promotes to queen`, r5.moves[0].uci === "b2b1q", fmt(r5));
  console.log(`      wdl start: ${r0.wdl.map((x) => x.toFixed(2)).join("/")}`);
}

if (failures) {
  console.log(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log("\nAll Maia checks passed");
