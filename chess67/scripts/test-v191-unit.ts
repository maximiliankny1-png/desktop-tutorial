// v1.9.1 unit tests: FIDE Elo (Part A), Chess960 + custom positions (Part C), no rated takebacks, custom clocks,
// course placement rounding down (Part E), brilliant rule (Part D), coach claim checks (Part D).
// Run: node --experimental-strip-types --no-warnings scripts/test-v191-unit.ts
import { expected, kFactor, change, rateGame, stakesK, NEW_PLAYER } from "../supabase/functions/_shared/elo.ts";
import { Chess, chess960Fen, chess960Number, fenProblem, parse960, cleanCastling } from "../supabase/functions/_shared/chess960.ts";
import { applyMove, takeback, poolOf, validTimeControl, type GameRow } from "../supabase/functions/_shared/rules.ts";
import { placementStart } from "../src/lib/placement.ts";
import { isBrilliantCandidate } from "../src/lib/brilliant.ts";
import { checkClaims } from "../src/lib/coachFacts.ts";
import { compareVersions, updateFrom } from "../src/lib/updateRules.ts";
import { lichessClockOk, toXFen } from "../src/lib/lichessRules.ts";

let pass = 0;
let fail = 0;
function ok(cond: unknown, name: string) {
  if (cond) pass++;
  else {
    fail++;
    console.log("FAIL", name);
  }
}
const near = (a: number, b: number, eps = 0.006) => Math.abs(a - b) <= eps;

// ------------------------------------------------------------------ A: FIDE Elo
ok(expected(1500, 1500) === 0.5, "E equal ratings = 0.5");
// FIDE table 8.1.2 (scoring probability of the higher-rated player): D 100 -> .64, 200 -> .76, 300 -> .85, 400 -> .92
ok(near(expected(1600, 1500), 0.64), "E +100 ~ .64");
ok(near(expected(1700, 1500), 0.76), "E +200 ~ .76");
ok(near(expected(1800, 1500), 0.85), "E +300 ~ .85");
ok(near(expected(1900, 1500), 0.91), "E +400 ~ .91");
// the 400-point cap: 735 points apart counts as 400
ok(expected(2400, 1665) === expected(2400, 2000), "E capped at 400 (stronger)");
ok(expected(1665, 2400) === expected(2000, 2400), "E capped at 400 (weaker)");
ok(near(expected(1500, 1600) + expected(1600, 1500), 1, 1e-12), "E sums to 1");
// K
ok(kFactor({ rating: 1200, games: 0, peak: 1200 }) === 40, "K 40 new");
ok(kFactor({ rating: 1800, games: 29, peak: 1800 }) === 40, "K 40 at 29 games");
ok(kFactor({ rating: 1800, games: 30, peak: 1800 }) === 20, "K 20 from 30 games");
ok(kFactor({ rating: 2350, games: 300, peak: 2410 }) === 10, "K 10 once 2400 reached (even if lower now)");
ok(kFactor({ rating: 2400, games: 300, peak: 2400 }) === 10, "K 10 at 2400");
// worked examples
// K=20, equal ratings, win: 20 x (1 - .5) = +10, loss -10, draw 0
const est = { rating: 2000, games: 100, peak: 2050 };
ok(change(est, 2000, 1) === 10 && change(est, 2000, 0) === -10 && change(est, 2000, 0.5) === 0, "K20 equal: +10/0/-10");
// a new 1500 beats a 1700: E = .2403, 40 x .7597 = 30.4 -> +30; losing: 40 x -.2403 = -9.6 -> -10
ok(change({ rating: 1500, games: 3, peak: 1500 }, 1700, 1) === 30, "new 1500 beats 1700: +30");
ok(change({ rating: 1500, games: 3, peak: 1500 }, 1700, 0) === -10, "new 1500 loses to 1700: -10");
// a 2450 (K 10) beats a 2050 (capped 400): E = .909 -> +1, loss -9
ok(change({ rating: 2450, games: 500, peak: 2500 }, 2050, 1) === 1, "2450 beats 2050: +1");
ok(change({ rating: 2450, games: 500, peak: 2500 }, 2050, 0) === -9, "2450 loses to 2050: -9");
// FIDE handbook style: a 2212 (K 20) draws a 2058: E(D=154) = .708 -> 20 x (.5 - .708) = -4.2 -> -4
ok(change({ rating: 2212, games: 80, peak: 2230 }, 2058, 0.5) === -4, "2212 draws 2058: -4");
const rg = rateGame(NEW_PLAYER, { rating: 1400, games: 50, peak: 1450 }, "1-0");
ok(rg.white.rating === 1200 + rg.white.diff && rg.white.games === 1 && rg.black.games === 51, "rateGame counts games");
ok(rg.white.diff === 30 && rg.black.diff === -15, "rateGame 1200(K40) beats 1400(K20): +30 / -15");
ok(rg.white.peak === 1230 && rg.black.peak === 1450, "peak kept");
const st = stakesK(40, 1200, 1400);
ok(st.win === 30 && st.loss === -10, "stakes +30 / -10");
// the old system's big swings: a new player's first win used to be ~+170 under Glicko-2; now at most +40
ok(Math.abs(rateGame(NEW_PLAYER, NEW_PLAYER, "1-0").white.diff) <= 40, "new player swing <= 40");

// ------------------------------------------------------------------ C: clocks and pools
ok(poolOf(60, 0) === "bullet" && poolOf(180, 0) === "blitz" && poolOf(300, 3) === "blitz", "pools bullet/blitz");
ok(poolOf(600, 0) === "rapid" && poolOf(900, 10) === "rapid" && poolOf(1800, 0) === "classical", "pools rapid/classical");
ok(poolOf(1800, 20) === "classical" && poolOf(18000, 60) === "classical", "5 h classical");
ok(poolOf(300, 0, "chess960") === "chess960", "960 pool");
ok(validTimeControl(30, 0) && validTimeControl(18000, 60) && !validTimeControl(29, 0) && !validTimeControl(18001, 0) && !validTimeControl(60, 61), "valid tc range");

// ------------------------------------------------------------------ C: Chess960
ok(chess960Fen(518).startsWith("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w"), "960 #518 is the standard setup");
ok(chess960Fen(0).startsWith("bbqnnrkr/"), "960 #0 = BBQNNRKR");
ok(chess960Fen(959).startsWith("rkrnnqbb/"), "960 #959 = RKRNNQBB");
const all = new Set<string>();
let valid = true;
for (let n = 0; n < 960; n++) {
  const row = chess960Fen(n).split("/")[0];
  all.add(row);
  const b = [...row].map((p, i) => (p === "b" ? i % 2 : -1)).filter((x) => x >= 0);
  const k = row.indexOf("k");
  const r1 = row.indexOf("r");
  const r2 = row.lastIndexOf("r");
  if (b.length !== 2 || b[0] === b[1] || !(r1 < k && k < r2)) valid = false;
}
ok(all.size === 960 && valid, "960 numbering: 960 distinct legal starts");
ok(chess960Number(chess960Fen(123)) === 123, "960 number round trip");

// a 960 position with clear paths: king b1, rooks a1 + h1
{
  const fen = "r1k4r/8/8/8/8/8/8/RK5R w HAha - 0 1";
  ok(parse960(fen) !== null, "Shredder FEN -> 960 mode");
  const c = new Chess(fen);
  ok(c.is960(), "is960");
  const kingMoves = c.moves({ square: "b1", verbose: true }).map((m) => m.to);
  ok(kingMoves.includes("h1") && kingMoves.includes("a1"), "king can castle onto either rook");
  const m = c.move({ from: "b1", to: "h1" });
  ok(m.san === "O-O", "O-O san");
  ok(c.fen().startsWith("r1k4r/8/8/8/8/8/8/R4RK1 b ha"), "O-O puts K g1 R f1, white rights gone: " + c.fen());
  c.undo();
  ok(c.fen() === fen, "undo castle restores FEN");
  c.move("O-O-O");
  ok(c.fen().startsWith("r1k4r/8/8/8/8/8/8/2KR3R b ha"), "O-O-O: K c1, R d1 " + c.fen());
  const b = c.move({ from: "c8", to: "a8" });
  ok(b.san === "O-O-O" && c.fen().startsWith("2kr3r/"), "black O-O-O (king already on c8 next to the a-rook)");
  ok(c.history().join(" ") === "O-O-O O-O-O", "history");
}
// king on g1, rook on h1: O-O moves only the rook... king stays g1, rook to f1
{
  const c = new Chess("4k3/8/8/8/8/8/8/6KR w H - 0 1");
  c.move("O-O");
  ok(c.fen().startsWith("4k3/8/8/8/8/8/8/5RK1 b - -"), "K already on g1: rook jumps to f1 " + c.fen());
}
// can't castle through an attacked square, or out of check
{
  const c = new Chess("4kr2/8/8/8/8/8/8/1K5R w H - 0 1");
  ok(!c.moves().includes("O-O"), "no castling through f1 attacked by the f8 rook");
  const c2 = new Chess("1r2k3/8/8/8/8/8/8/1K5R w H - 0 1");
  ok(!c2.moves().includes("O-O"), "no castling out of check");
  const c3 = new Chess("4k3/8/8/8/8/8/8/1KN4R w H - 0 1");
  ok(!c3.moves().includes("O-O"), "no castling with a piece in the way");
}
// a rook move loses that side's right; capturing a rook takes the opponent's
{
  const c = new Chess("rk5r/8/8/8/8/8/8/RK5R w HAha - 0 1");
  c.move("Rh2");
  ok(c.fen().split(" ")[2] === "Aha", "rook move drops H: " + c.fen());
  const d = new Chess("rk5r/8/8/8/8/8/8/RK5R w HAha - 0 1");
  d.move("Rxh8+");
  ok(d.fen().split(" ")[2] === "Aa", "capturing the h8 rook drops h (and white's H): " + d.fen());
}
// UCI king-takes-rook through the server rules, from a real 960 start (#0 BBQNNRKR: king g1, rooks f1 + h1)
{
  const start = chess960Fen(0);
  const g: GameRow = { start_fen: start, fen: start, moves: [], ply: 0, white_ms: 60000, black_ms: 60000, inc_ms: 0, last_move_at: 0, status: "active" };
  let row = g;
  const play = (u: string) => {
    const out = applyMove(row, u, row.fen.split(" ")[1] as "w" | "b", 1000);
    if (out.ok) row = { ...row, fen: out.fen, moves: out.moves, ply: out.ply };
    return out;
  };
  ok(!play("g1h1").ok, "server: no O-O while the f1 rook blocks f1");
  for (const u of ["e2e4", "e7e5", "e1f3", "e8f6", "f1e1", "f8e8"]) if (!play(u).ok) throw new Error("move failed " + u);
  const out = play("g1h1");
  ok(out.ok && out.san === "O-O", "server: 960 castle by king-takes-rook UCI");
  ok(row.fen.split(" ")[0].split("/")[7] === "BBQNRRK1", "after O-O: K g1, R f1: " + row.fen);
}
// a 960 game's PGN round trip (Game Review reads it back)
{
  const c = new Chess("r1k4r/pppppppp/8/8/8/8/PPPPPPPP/R1K4R w HAha - 0 1");
  c.move("e4");
  c.move("e5");
  c.move("O-O");
  c.setHeader("White", "A");
  const p = c.pgn();
  ok(/\[Variant "Chess960"\]/.test(p) && /\[FEN "r1k4r/.test(p) && /2\. O-O/.test(p), "960 PGN has Variant, FEN and O-O");
  const d = new Chess();
  d.loadPgn(p);
  ok(d.is960() && d.history().join(" ") === "e4 e5 O-O" && d.fen() === c.fen() && d.getHeaders().White === "A", "960 PGN loads back (moves, position, headers)");
}
// stalemate / mate detection still works in 960 mode
{
  const c = new Chess("k7/2Q5/1K6/8/8/8/8/7R b H - 0 1");
  ok(c.isStalemate() && c.isDraw(), "960 stalemate");
}
// standard positions are untouched (plain chess.js)
{
  const c = new Chess();
  ok(!c.is960(), "standard not 960");
  c.move("e4");
  ok(c.fen() === "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1", "standard move");
}
// X-FEN KQkq with a 960 setup is read as 960
ok(parse960("bbqnnrkr/pppppppp/8/8/8/8/PPPPPPPP/BBQNNRKR w KQkq - 0 1")?.w.join() === "7,5", "X-FEN outermost rooks");

// ------------------------------------------------------------------ C: custom positions
ok(fenProblem("4k3/8/8/8/8/8/8/4K3 w - - 0 1") === null, "bare kings ok");
ok(fenProblem("4k3/8/8/8/8/8/8/8 w - - 0 1") === "kings", "missing king");
ok(fenProblem("4k3/8/8/8/8/8/8/3KK3 w - - 0 1") === "kings", "two kings");
ok(fenProblem("4k2P/8/8/8/8/8/8/4K3 w - - 0 1") === "pawns", "pawn on 8th rank");
ok(fenProblem("4k3/8/8/8/8/8/8/p3K3 w - - 0 1") === "pawns", "pawn on 1st rank");
ok(fenProblem("4k3/8/8/8/8/8/8/4K2R w - - 0 1") === null, "side to move may give check later");
ok(fenProblem("4k3/8/8/8/8/8/8/4R1K1 w - - 0 1") === "check", "side not to move in check");
ok(fenProblem("4k3/8/8/8/8/8/8/4R1K1 b - - 0 1") === null, "side to move in check is fine");
ok(fenProblem("hello") === "format", "garbage");
ok(fenProblem("4k3/8/8/8/8/8/8/4K3 x - - 0 1") === "turn", "bad side");
ok(cleanCastling("4k3/8/8/8/8/8/8/4K2R w KQkq - 0 1").split(" ")[2] === "K", "clean castling keeps only real rights");

// ------------------------------------------------------------------ C: no takebacks in rated games
{
  const base: GameRow = { start_fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1", moves: ["e2e4"], ply: 1, white_ms: 1, black_ms: 1, inc_ms: 0, last_move_at: 0, status: "active" };
  ok(takeback({ ...base, rated: true }, "w") === null, "rated: takeback refused");
  ok(takeback({ ...base, rated: false }, "w")?.ply === 0, "casual: takeback allowed");
}

// ------------------------------------------------------------------ E: placement rounds down to a course start
{
  const courses = [
    { id: "a", lessons: 4 },
    { id: "b", lessons: 5 },
    { id: "c", lessons: 6 },
  ];
  // the level falls 2 lessons into course b: start at b's first lesson, only a counts as skipped
  ok(JSON.stringify(placementStart(courses, 6)) === JSON.stringify({ course: "b", skipped: ["a"] }), "placement mid-course rounds down");
  ok(JSON.stringify(placementStart(courses, 4)) === JSON.stringify({ course: "b", skipped: ["a"] }), "placement at a course boundary");
  ok(JSON.stringify(placementStart(courses, 0)) === JSON.stringify({ course: "a", skipped: [] }), "placement beginner");
  ok(JSON.stringify(placementStart(courses, 3)) === JSON.stringify({ course: "a", skipped: [] }), "placement inside the first course");
  ok(JSON.stringify(placementStart(courses, 99)) === JSON.stringify({ course: "c", skipped: ["a", "b"] }), "placement beyond the end: last course from its start");
}

// ------------------------------------------------------------------ D: brilliant rule
{
  // a sacrifice that is best, not obvious, not already winning -> brilliant
  const base = { sacrifice: true, lossVsBest: 0, foundAtLowDepth: false, winBefore: 55, winAfter: 62, rating: 1500 };
  ok(isBrilliantCandidate(base), "brilliant: real sac, best, hidden");
  ok(!isBrilliantCandidate({ ...base, sacrifice: false }), "not brilliant: no sacrifice");
  ok(!isBrilliantCandidate({ ...base, foundAtLowDepth: true }), "not brilliant: obvious (shallow search finds it)");
  ok(!isBrilliantCandidate({ ...base, winBefore: 97 }), "not brilliant: already completely winning");
  ok(!isBrilliantCandidate({ ...base, lossVsBest: 6 }), "not brilliant: clearly worse than the best move");
  ok(!isBrilliantCandidate({ ...base, winAfter: 30 }), "not brilliant: leaves a losing position");
}

// ------------------------------------------------------------------ D: Coach Ellis's claims must match the position
{
  // after 1.e4 e5 2.Qh5 Nc6 3.Bc4 Nf6?? 4.Qxf7# : the queen on f7 gives mate
  const fen = "r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4";
  ok(checkClaims(fen, [{ kind: "mate", n: 0 }]).length === 1, "claim: mate on the board is kept");
  ok(checkClaims(fen, [{ kind: "hangs", square: "f7" }]).length === 0, "claim: the f7 queen isn't hanging (the king can't take it: protected by c4)");
  // 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4?: the e5 pawn is attacked by Nf3 and no longer defended by the knight
  const fen2 = "r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4";
  ok(checkClaims(fen2, [{ kind: "hangs", square: "e5" }]).length === 1, "claim: e5 hangs");
  ok(checkClaims(fen2, [{ kind: "hangs", square: "d4" }]).length === 0, "claim: d4 knight is defended (not hanging)");
  ok(checkClaims(fen2, [{ kind: "fork", square: "d4", targets: ["c2", "f3"] }]).length === 1, "claim: Nd4 forks c2 and f3 (attacks both)");
  ok(checkClaims(fen2, [{ kind: "fork", square: "d4", targets: ["e1", "a1"] }]).length === 0, "claim: no fork of e1/a1");
  ok(checkClaims(fen2, [{ kind: "better", uci: "e1e3" }]).length === 0, "claim: an illegal 'better move' is thrown out");
  ok(checkClaims(fen2, [{ kind: "better", uci: "f3e5" }]).length === 1, "claim: a legal better move is kept");
}

// ------------------------------------------------------------------ F: Android update check
{
  ok(compareVersions("1.9.1", "1.9.0") === 1 && compareVersions("1.10.0", "1.9.9") === 1 && compareVersions("1.9.1", "1.9.1") === 0 && compareVersions("1.8.4", "1.9.0") === -1, "version compare");
  const dl = { version: "1.9.2", tag: "chess67-v1.9.2", date: "", assets: { android: { name: "Chess67.apk", url: "https://x/Chess67.apk", size: 1, sha256: null } } };
  ok(updateFrom(dl, "1.9.1")?.url === "https://x/Chess67.apk", "newer APK on the website: update offered");
  ok(updateFrom(dl, "1.9.2") === null && updateFrom({ ...dl, version: "1.9.0" }, "1.9.1") === null, "same or older: nothing");
  ok(updateFrom({ ...dl, assets: {} }, "1.9.1") === null && updateFrom(null, "1.9.1") === null, "no APK / no file: nothing");
}

// ------------------------------------------------------------------ C: Lichess limits and FEN
{
  ok(lichessClockOk(300, 3) && lichessClockOk(5400, 30) && !lichessClockOk(150, 0) && !lichessClockOk(60, 0) && !lichessClockOk(10860, 0), "Lichess clock limits (blitz+, whole minutes, <= 180 min)");
  ok(toXFen(chess960Fen(0)).split(" ")[2] === "KQkq", "960 start -> X-FEN KQkq for Lichess");
  ok(toXFen("4k3/8/8/8/8/8/8/4K2R w K - 0 1") === "4k3/8/8/8/8/8/8/4K2R w K - 0 1", "standard FEN untouched");
}

console.log(`v1.9.1 unit: ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
