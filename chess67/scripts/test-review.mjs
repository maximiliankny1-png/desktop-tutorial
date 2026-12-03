// Game Review regression test (needs Google Chrome installed): `npm run test:review`
//  - the same game reviewed 3 times gives identical results (reproducible engine settings)
//  - Morphy's Opera Game: 15...Nxd7 is bad and names a *different* better move with its line,
//    16.Qb8+ is Brilliant and its note explains the sacrifice and the mate
//  - Legal's mate: 5.Nxe5 is Brilliant, 5...Bxd1 is a Blunder that allows mate
import { createServer } from "vite";
import { chromium } from "playwright-core";

const OPERA =
  '[White "Paul Morphy"]\n[Black "Duke Karl / Count Isouard"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';
const LEGAL = '[White "Legal"]\n[Black "Saint Brie"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0';

let failed = 0;
const check = (ok, msg) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${msg}`);
  if (!ok) failed++;
};

const server = await createServer({ server: { port: 5199, strictPort: true }, logLevel: "error" });
await server.listen();
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.addInitScript(() => {
  const s = JSON.parse(localStorage.getItem("c67:settings") || "{}");
  s.reviewDepth = 14;
  localStorage.setItem("c67:settings", JSON.stringify(s));
});
await page.goto("http://localhost:5199", { waitUntil: "networkidle" });

async function review(pgn) {
  await page.evaluate(() => (window.__c67review = undefined));
  await page.evaluate(async (pgn) => (await import("/src/lib/nav.ts")).navigate("analysis", { pgn, review: true }), pgn);
  await page.waitForFunction(() => !!window.__c67review, null, { timeout: 600000 });
  return page.evaluate(() => window.__c67review);
}
const signature = (r) =>
  JSON.stringify({
    acc: [r.accuracy.w.toFixed(3), r.accuracy.b.toFixed(3)],
    elo: r.estimatedElo,
    acpl: [r.acpl.w.toFixed(3), r.acpl.b.toFixed(3)],
    moves: r.moves.map((m) => [m.san, m.cls, m.loss.toFixed(3), m.bestUci, m.explain]),
  });

// ---- reproducibility: 3 reviews of the Opera Game
const runs = [];
for (let k = 0; k < 3; k++) runs.push(await review(OPERA));
const sigs = runs.map(signature);
check(sigs[0] === sigs[1] && sigs[1] === sigs[2], "Opera Game: three reviews are identical");
// v1.5.1: good moves get a real idea (threat, attack, set-up), never "the engine's first choice"
const goods = runs[0].moves.filter((m) => ["best", "great", "excellent"].includes(m.cls));
for (const m of goods.slice(-4)) console.log(`     ${m.san} (${m.cls}): ${m.problem}`);
check(goods.length > 0 && goods.every((m) => (m.problem ?? "").length > 10 && !/engine/i.test(m.problem)), `Opera Game: every Best/Great/Excellent move has an idea note (${goods.length} moves)`);
const r = runs[0];
console.log(`     accuracy W ${r.accuracy.w.toFixed(1)} / B ${r.accuracy.b.toFixed(1)}, game rating ${r.estimatedElo.w} / ${r.estimatedElo.b}`);

// ---- 15...Nxd7: bad, with a different better move and its line
const nxd7 = r.moves.find((m, i) => m.san === "Nxd7" && i === 29);
check(!!nxd7 && ["mistake", "blunder", "inaccuracy", "miss"].includes(nxd7.cls), `15...Nxd7 is bad (${nxd7?.cls})`);
check(!!nxd7 && nxd7.bestUci && nxd7.bestUci !== nxd7.uci, `15...Nxd7: better move differs from the played move (${nxd7?.bestUci})`);
check(!!nxd7 && nxd7.bestPv[0] === nxd7.bestUci, "15...Nxd7: the better line starts with the better move");
check(!!nxd7 && /Better was /.test(nxd7.better ?? ""), `15...Nxd7 note names the better move: "${nxd7?.explain}"`);

// ---- 16.Qb8+: brilliant, with a real explanation of the sacrifice
const qb8 = r.moves.find((m) => m.san === "Qb8+");
check(qb8?.cls === "brilliant", `16.Qb8+ is Brilliant (${qb8?.cls})`);
check(/sacrifices the queen/.test(qb8?.explain ?? "") && /checkmate/.test(qb8?.explain ?? ""), `16.Qb8+ note explains the sacrifice: "${qb8?.explain}"`);

// ---- no "Better was" twice in one note
check(r.moves.every((m) => (m.explain ?? "").split("Better was").length <= 2), "no note repeats the better move");

// ---- Legal's mate
const l = await review(LEGAL);
const nxe5 = l.moves.find((m) => m.san === "Nxe5");
const bxd1 = l.moves.find((m) => m.san === "Bxd1");
check(nxe5?.cls === "brilliant", `Legal: 5.Nxe5 is Brilliant (${nxe5?.cls})`);
check(bxd1?.cls === "blunder" && /mate/.test(bxd1?.explain ?? ""), `Legal: 5...Bxd1 is a Blunder that allows mate (${bxd1?.cls}: ${bxd1?.explain})`);

check(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
await browser.close();
await server.close();
console.log(failed ? `\n${failed} FAILED` : "\nALL PASSED");
process.exit(failed ? 1 : 0);
