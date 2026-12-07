// v1.8.0 unit tests: live-game rules (make-move), Glicko-2, username rules, merge of guest progress.
// Run: node --experimental-strip-types --no-warnings scripts/test-v180-unit.ts (part of npm test)
import { readFileSync } from "node:fs";
import { applyMove, checkTimeout, canAbort, disconnectEnding, takeback, clocksNow, tooShortToRate, RATED_MIN_PLY, type GameRow } from "../supabase/functions/_shared/rules.ts";
import { rateGame, update, updateMany, START } from "../supabase/functions/_shared/glicko2.ts";
import { usernameProblem, passwordProblem } from "../src/lib/usernames.ts";
import { mergeAll } from "../src/lib/merge.ts";

let fails = 0;
let n = 0;
function ok(cond: unknown, name: string) {
  n++;
  if (!cond) {
    fails++;
    console.log("FAIL", name);
  }
}
const near = (a: number, b: number, eps: number) => Math.abs(a - b) <= eps;

const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const T0 = 1_000_000_000_000;
function game(p: Partial<GameRow> = {}): GameRow {
  return { start_fen: START_FEN, fen: START_FEN, moves: [], ply: 0, white_ms: 60_000, black_ms: 60_000, inc_ms: 0, last_move_at: T0, created_at: T0, status: "active", rated: true, ...p };
}
/** plays a list of uci moves, each `step` ms after the previous; returns the final row */
function play(g: GameRow, moves: string[], step = 1000): GameRow {
  let t = typeof g.last_move_at === "number" ? g.last_move_at : Date.parse(g.last_move_at);
  for (const u of moves) {
    t += step;
    const by = g.fen.split(" ")[1] as "w" | "b";
    const out = applyMove(g, u, by, t);
    if (!out.ok) throw new Error(`move ${u}: ${out.error}`);
    g = { ...g, fen: out.fen, moves: out.moves, ply: out.ply, white_ms: out.white_ms, black_ms: out.black_ms, last_move_at: t, status: out.end ? "finished" : "active" };
  }
  return g;
}

// ------------------------------------------------------------------ make-move
{
  const g = game();
  const a = applyMove(g, "e2e4", "w", T0 + 500);
  ok(a.ok && a.san === "e4" && a.ply === 1, "legal first move");
  ok(applyMove(g, "e2e5", "w", T0).ok === false && (applyMove(g, "e2e5", "w", T0) as { error: string }).error === "illegal", "illegal move rejected");
  ok((applyMove(g, "e7e5", "b", T0) as { error: string }).error === "not_your_turn", "wrong turn rejected");
  ok((applyMove(g, "zz", "w", T0) as { error: string }).error === "bad_move", "garbage rejected");
  ok((applyMove({ ...g, status: "finished" }, "e2e4", "w", T0) as { error: string }).error === "not_active", "finished game rejected");
  // first two plies don't use the clock, even if slow
  const g2 = play(game(), ["e2e4", "e7e5"], 20_000);
  ok(g2.white_ms === 60_000 && g2.black_ms === 60_000, "clocks start after each side's first move");
  // then the server's elapsed time is charged, plus the increment
  const g3 = play(game({ inc_ms: 2000 }), ["e2e4", "e7e5"], 1000);
  const t3 = (g3.last_move_at as number) + 7000;
  const m3 = applyMove(g3, "g1f3", "w", t3);
  ok(m3.ok && m3.white_ms === 60_000 - 7000 + 2000 && m3.black_ms === 60_000, "time used + increment");
  // flag fall when moving too late
  const late = applyMove(g3, "g1f3", "w", (g3.last_move_at as number) + 61_000);
  ok(!late.ok && late.error === "timeout" && late.end.result === "0-1", "moving after the flag fell loses on time");
  // promotion
  const promo = play(game({ start_fen: "8/P6k/8/8/8/8/8/K7 w - - 0 1", fen: "8/P6k/8/8/8/8/8/K7 w - - 0 1" }), ["a7a8q"]);
  ok(promo.fen.startsWith("Q7/"), "promotion");
}
// endings
{
  const mate = applyMove(play(game(), ["f2f3", "e7e5", "g2g4"]), "d8h4", "b", T0 + 10_000);
  ok(mate.ok && mate.end?.result === "0-1" && mate.end.reason === "checkmate", "checkmate");
  const sf = "7k/8/8/8/8/8/8/K5Q1 w - - 0 1";
  const stale = applyMove(game({ start_fen: sf, fen: sf }), "g1h2", "w", T0);
  ok(stale.ok && stale.end === null, "check is not the end");
  const sf2 = "k7/8/3Q4/8/8/8/8/7K w - - 0 1";
  const st2 = applyMove(game({ start_fen: sf2, fen: sf2 }), "h1g2", "w", T0);
  ok(st2.ok && st2.end === null, "quiet move");
  const sf3 = "k7/8/2Q5/8/8/8/8/7K w - - 0 1";
  const st3 = applyMove(game({ start_fen: sf3, fen: sf3 }), "c6b6", "w", T0);
  ok(st3.ok && st3.end?.reason === "stalemate" && st3.end.result === "1/2-1/2", "stalemate");
  const im = "k7/8/8/8/8/8/1r6/K6N w - - 0 1";
  const ins = applyMove(game({ start_fen: im, fen: im }), "a1b2", "w", T0);
  ok(ins.ok && ins.end?.reason === "insufficient material", "insufficient material");
  const rep = play(game(), ["g1f3", "g8f6", "f3g1", "f6g8", "g1f3", "g8f6", "f3g1", "f6g8"]);
  ok(rep.status === "finished", "threefold repetition ends the game");
  const rep2 = applyMove(play(game(), ["g1f3", "g8f6", "f3g1", "f6g8", "g1f3", "g8f6", "f3g1"]), "f6g8", "b", T0 + 8_000);
  ok(rep2.ok && rep2.end?.reason === "threefold repetition", "threefold reason");
  const fifty = "k7/8/8/8/8/8/R7/K7 w - - 99 80";
  const f50 = applyMove(game({ start_fen: fifty, fen: fifty }), "a2b2", "w", T0);
  ok(f50.ok && f50.end?.reason === "50-move rule", "50-move rule");
}
// timeouts, abort, disconnect, takeback
{
  const g = play(game(), ["e2e4", "e7e5"]);
  const t = g.last_move_at as number;
  ok(checkTimeout(g, t + 59_000) === null, "no timeout before the flag");
  ok(checkTimeout(g, t + 60_001)?.result === "0-1", "white flags at 1+0");
  ok(near(clocksNow(g, t + 10_000).w, 50_000, 1), "clock counts down from the server values");
  const kOnly = "k7/8/8/8/8/8/8/K6R b - - 0 1";
  const g2 = { ...play(game(), ["e2e4", "e7e5"]), fen: kOnly };
  ok(checkTimeout(g2, t + 61_000)?.result === "1-0", "flag vs mating material loses");
  const g3 = { ...g2, fen: "k7/8/8/8/8/8/8/K7 w - - 0 1" };
  ok(checkTimeout(g3, t + 61_000)?.result === "1/2-1/2", "flag vs a lone king is a draw");
  ok(checkTimeout(game(), T0 + 31_000)?.reason === "aborted", "no first move in 30 s aborts");
  ok(checkTimeout(game(), T0 + 20_000) === null, "first move still allowed at 20 s");
  ok(canAbort(play(game(), ["e2e4"])) && !canAbort(g), "abort only before each side has moved");
  ok(disconnectEnding(g, "w").result === "1/2-1/2" && disconnectEnding(play(game(), ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "d2d3", "f8c5", "c2c3", "d7d6"]), "w").result === "1-0", "disconnect: draw when short, win otherwise");
  const cg = play(game({ rated: false }), ["e2e4", "e7e5", "g1f3"]);
  const tb = takeback(cg, "w");
  ok(tb && tb.ply === 2 && tb.moves.join() === "e2e4,e7e5", "takeback of my own last move");
  const tb2 = takeback(cg, "b");
  ok(tb2 && tb2.ply === 1, "takeback on my turn takes back both last moves");
  ok(takeback({ ...cg, rated: true }, "w") === null, "no takeback in rated games");
}

// ------------------------------------------------------------------ Glicko-2 (Glickman's worked example)
{
  const r = updateMany({ rating: 1500, rd: 200, vol: 0.06 }, [
    { opp: { rating: 1400, rd: 30, vol: 0.06 }, score: 1 },
    { opp: { rating: 1550, rd: 100, vol: 0.06 }, score: 0 },
    { opp: { rating: 1700, rd: 300, vol: 0.06 }, score: 0 },
  ]);
  ok(near(r.rating, 1464.06, 0.1) && near(r.rd, 151.52, 0.1) && near(r.vol, 0.05999, 0.00001), `paper example (${r.rating.toFixed(2)} ${r.rd.toFixed(2)} ${r.vol.toFixed(5)})`);
  const w = rateGame(START, START, "1-0");
  ok(w.white.rating > 1200 && w.black.rating < 1200 && near(w.white.rating - 1200, 1200 - w.black.rating, 0.01), "win/loss symmetric for equal players");
  const d = rateGame(START, START, "1/2-1/2");
  ok(near(d.white.rating, 1200, 0.01) && d.white.rd < 350, "draw between equals keeps rating, lowers RD");
  const upset = update({ rating: 1200, rd: 60, vol: 0.06 }, { rating: 1800, rd: 60, vol: 0.06 }, 1);
  ok(upset.rating - 1200 > 20, "beating a much stronger player gains a lot");
}

// ------------------------------------------------------------------ usernames + passwords
{
  const cases: [string, string | null][] = [
    ["ab", "format"], ["Magnus_99", null], ["has space", "format"], ["x".repeat(21), "format"], ["élan", "format"],
    ["admin", "reserved"], ["Admin_x", "reserved"], ["SEV", "reserved"], ["ellis", "reserved"], ["chess67fan", "reserved"],
    ["sh1t_head", "offensive"], ["a55", "offensive"], ["big_cock", "offensive"],
    ["classy", null], ["torpedo", null], ["therapist", null], ["Sebastian", null], ["peacock", null], ["assassin", null],
  ];
  for (const [name, want] of cases) ok(usernameProblem(name) === want, `username ${name} -> ${want} (got ${usernameProblem(name)})`);
  ok(passwordProblem("short", "bob") === "short", "password too short");
  ok(passwordProblem("password1", "bob") === "common", "common password");
  ok(passwordProblem("12345678", "bob") === "common", "common digits");
  ok(passwordProblem("magnus_99!", "magnus_99") === "name", "password = username");
  ok(passwordProblem("knight-fork-77", "bob") === null, "good password");
  // the database migration has exactly the same word lists
  const sql = readFileSync(new URL("../supabase/migrations/20261207120000_v180_core.sql", import.meta.url), "utf8");
  const rules = JSON.parse(readFileSync(new URL("../src/lib/nameRules.json", import.meta.url), "utf8"));
  const sqlList = (kind: string) => {
    const m = sql.match(new RegExp(`select '${kind}', w from unnest\\(array\\[([^\\]]*)\\]\\)`));
    return m ? m[1].split(",").map((x) => x.trim().replace(/^'|'$/g, "")) : [];
  };
  ok(JSON.stringify(sqlList("reserved")) === JSON.stringify(rules.reserved), "reserved list in sync with SQL");
  ok(JSON.stringify(sqlList("reserved_prefix")) === JSON.stringify(rules.reservedPrefix), "prefix list in sync with SQL");
  ok(JSON.stringify(sqlList("offensive")) === JSON.stringify(rules.offensive), "offensive list in sync with SQL");
  ok(JSON.stringify(sqlList("offensive_exact")) === JSON.stringify(rules.offensiveExact), "exact list in sync with SQL");
}

// ------------------------------------------------------------------ merge of guest progress (keep the best, lose nothing)
{
  const local = {
    courses: { progress: { l1: { watched: true, best: 0.6 }, l2: { passed: true, passedAt: 5, best: 0.9 } }, lastLesson: "l2", filter: "All" },
    puzzles: { rating: 1350, games: 40, history: [{ id: "p1", rating: 1300, solved: true, date: 1, ratingAfter: 1310 }], bestRush: 12, bestStreak: 5, seen: ["p1", "p2"], difficulty: 0 },
    progress: { xp: 300, log: [{ t: 1, kind: "puzzle", xp: 10 }, { t: 2, kind: "lesson", xp: 290 }], daily: { streak: 2, best: 3, lastSolved: "2026-12-01", solvedOn: ["2026-12-01"] }, unlocked: { a: 5, b: 9 }, coordsBest: 20, openingsLearned: 3 },
    openingTrainer: { cards: { x: { due: 10, ivl: 1, ease: 2.5, reps: 2, lapses: 0 } }, newPerDay: 10, filter: "", newToday: { day: "", n: 0 }, families: ["italian"], allLines: false },
    games: { games: [{ id: "g1", pgn: "1. e4", source: "bot", date: "2026-12-01", review: { big: true } }, { id: "c1", pgn: "", source: "chess.com", date: "2026-11-01" }] },
    play: { rating: 1100, ratingGames: 5, ratingHistory: [{ t: 1, r: 1100, opp: 1000, s: 1 }], stats: { "1000": { w: 3, d: 0, l: 1 } } },
    settings: { boardTheme: "brown", pieceSet: "staunty", phoneEngine: "lite", avatarImage: "data:x" },
  };
  const remote = {
    courses: { progress: { l1: { passed: true, passedAt: 9, best: 0.8 }, l3: { read: true } }, lastLesson: "l1", filter: "All" },
    puzzles: { rating: 1500, games: 100, history: [{ id: "p9", rating: 1500, solved: false, date: 2, ratingAfter: 1490 }], bestRush: 9, bestStreak: 8, seen: ["p9"], difficulty: 100 },
    progress: { xp: 1000, log: [{ t: 7, kind: "exam", xp: 1000 }], daily: { streak: 1, best: 5, lastSolved: "2026-12-05", solvedOn: ["2026-12-05"] }, unlocked: { a: 3, c: 1 }, coordsBest: 15, openingsLearned: 5 },
    openingTrainer: { cards: { x: { due: 99, ivl: 4, ease: 2.6, reps: 4, lapses: 0 }, y: { due: 1, ivl: 0, ease: 2.5, reps: 1, lapses: 1 } }, newPerDay: 15, filter: "", newToday: { day: "", n: 0 }, families: ["sicilian"], allLines: false },
    games: { games: [{ id: "g2", pgn: "1. d4", source: "bot", date: "2026-12-04" }] },
    play: { rating: 1250, ratingGames: 20, ratingHistory: [{ t: 9, r: 1250, opp: 1200, s: 1 }], stats: { "1000": { w: 1, d: 2, l: 0 } } },
    settings: { boardTheme: "green", pieceSet: "maestro" },
  };
  const m = mergeAll(local as never, remote as never) as typeof local & typeof remote;
  ok(m.courses.progress.l1.passed && m.courses.progress.l1.watched && m.courses.progress.l1.best === 0.8, "lesson flags OR-ed, best score kept");
  ok(m.courses.progress.l2.passed && m.courses.progress.l3.read, "lessons from both sides");
  ok(m.puzzles.rating === 1500 && m.puzzles.games === 100 && m.puzzles.history.length === 2 && m.puzzles.bestRush === 12 && m.puzzles.bestStreak === 8, "puzzles: rating of the busier side, histories joined, bests kept");
  ok(m.puzzles.seen.length === 3, "seen puzzles joined");
  ok(m.progress.xp === 1300 && m.progress.log.length === 3, "XP added up, log joined");
  ok(m.progress.unlocked.a === 3 && m.progress.unlocked.b === 9 && m.progress.unlocked.c === 1, "achievements joined (earliest date)");
  ok(m.progress.daily.best === 5 && m.progress.daily.solvedOn.length === 2 && m.progress.coordsBest === 20 && m.progress.openingsLearned === 5, "daily + bests");
  ok(m.openingTrainer.cards.x.reps === 4 && !!m.openingTrainer.cards.y && m.openingTrainer.families.length === 2, "opening cards: the further-along card, families joined");
  ok(m.games.games.length === 2 && m.games.games.every((g: { source: string }) => g.source === "bot") && !("review" in m.games.games[0]), "synced games: Sev games only, no cached reviews");
  ok(m.play.rating === 1250 && m.play.ratingHistory.length === 2 && m.play.stats["1000"].w === 3 && m.play.stats["1000"].d === 2, "Sev rating: the latest one, history joined, best record per Elo");
  ok(m.settings.boardTheme === "green" && !("phoneEngine" in m.settings) && !("avatarImage" in m.settings), "account settings win; device-only settings stay out");
  const again = mergeAll(m as never, m as never) as typeof m;
  ok(again.progress.xp === m.progress.xp && again.puzzles.history.length === m.puzzles.history.length, "merging the same data twice changes nothing");
}

// ------------------------------------------------------------------ v1.8.1: too short to be rated
{
  ok(RATED_MIN_PLY === 10, "5 moves each = 10 plies");
  ok(tooShortToRate(0) && tooShortToRate(4) && tooShortToRate(9), "under 5 moves each: not rated");
  ok(!tooShortToRate(10) && !tooShortToRate(57), "5 moves each or more: rated");
  const fools = play(game(), ["f2f3", "e7e5", "g2g4", "d8h4"]);
  ok(fools.status === "finished" && tooShortToRate(fools.ply), "fool's mate (4 plies) isn't rated");
  const nine = play(game(), ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "b1c3", "g8f6", "d2d3"]);
  ok(tooShortToRate(nine.ply), "resign after White's 5th move (Black has 4): not rated");
  ok(!tooShortToRate(play(nine, ["d7d6"]).ply), "after Black's 5th move: rated");
  const sql = readFileSync(new URL("../supabase/migrations/20261208120000_v181_short_games.sql", import.meta.url), "utf8");
  ok(/ply < 10/.test(sql) && /too_short/.test(sql), "finish_game (SQL) uses the same 10-ply rule");
}

console.log(`${n - fails}/${n} v1.8 unit tests passed`);
if (fails) process.exit(1);
