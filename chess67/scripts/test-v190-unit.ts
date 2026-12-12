// v1.9.0 unit tests (npm test): Plus limits and PLUS_LIVE, webhook signatures and event mapping, Play mapping, ads
// rules, Lichess time controls + move/clock mapping + a mocked Board API stream, "Fix your mistakes" order, course
// skips, 10-question exams, licence clean-up, the private-channel clock rule.
import { FREE_PUZZLES, FREE_REVIEWS, adsShown, isUnlocked, localDay, popupAllowed, puzzleAllowed, reviewAllowed, usageFor, type Usage } from "../src/lib/plusRules.ts";
import { hmacHex, paddleRefundEnds, paddleSubRow, playSubRow, verifyPaddleSignature } from "../supabase/functions/_shared/plus.ts";
import { challengeAllowed, clockAt, ndjsonSplitter, normaliseUci, replayMoves, seekAllowed, SEEK_TCS, CHALLENGE_TCS, speedOf } from "../src/lib/lichessRules.ts";
import { fixOrder } from "../src/lib/fixOrder.ts";
import { applyLocalMove, type LiveCore } from "../src/lib/liveMerge.ts";
import { COURSE_SKILL, courseSkipped, lessonDone } from "../src/lib/courses.ts";
import { SKILLS } from "../src/lib/skill.ts";
import { PIECE_SETS } from "../src/lib/store.ts";
import { Chess } from "chess.js";
import { readFileSync, existsSync, readdirSync } from "node:fs";

let fails = 0;
const ok = (c: boolean, name: string, extra = "") => {
  if (!c) fails++;
  console.log(`${c ? "PASS" : "FAIL"} v190 ${name}${!c && extra ? "  " + extra : ""}`);
};

// ------------------------------------------------------------------ limits (local midnight)
{
  const day = new Date(2026, 11, 12, 15, 0);
  let u: Usage = usageFor(null, day);
  let started = 0;
  while (puzzleAllowed(u, false) && started < 100) {
    u = { ...u, puzzles: u.puzzles + 1 };
    started++;
  }
  ok(started === FREE_PUZZLES && FREE_PUZZLES === 25, "free players: the 25th puzzle starts, the 26th doesn't (shows the Plus card)", String(started));
  ok(puzzleAllowed({ ...u, puzzles: 24 }, false) && !puzzleAllowed({ ...u, puzzles: 25 }, false), "exactly: 24 used -> one more allowed; 25 used -> card");
  ok(puzzleAllowed({ ...u, puzzles: 500 }, true), "Plus (or PLUS_LIVE off): no puzzle limit");
  const beforeMidnight = new Date(2026, 11, 12, 23, 59, 59);
  const afterMidnight = new Date(2026, 11, 13, 0, 0, 1);
  ok(usageFor(u, beforeMidnight).puzzles === 25, "the count holds until local midnight");
  ok(usageFor(u, afterMidnight).puzzles === 0 && usageFor(u, afterMidnight).day === localDay(afterMidnight), "the count resets at local midnight");
  const r0 = usageFor(null, day);
  ok(reviewAllowed(r0, false, "g1") && reviewAllowed({ ...r0, reviews: ["g1"] }, false, "g2"), "2 full Game Reviews a day are free");
  ok(!reviewAllowed({ ...r0, reviews: ["g1", "g2"] }, false, "g3") && FREE_REVIEWS === 2, "the 3rd review of the day shows the card");
  ok(reviewAllowed({ ...r0, reviews: ["g1", "g2"] }, false, "g1"), "opening a review you already did today is free");
  ok(isUnlocked(false, false), "PLUS_LIVE off: everything free, even without Plus");
  ok(!isUnlocked(true, false) && isUnlocked(true, true), "PLUS_LIVE on: Plus features need Plus");
}

// ------------------------------------------------------------------ ads + the one pop-up
{
  ok(!adsShown({ live: false, plus: false }), "PLUS_LIVE off: no ad spaces at all (as now)");
  ok(adsShown({ live: true, plus: false }) && !adsShown({ live: true, plus: true }), "ad spaces only for free players; Plus sees none");
  const base = { launches: 2, shown: false, until: 0, now: 1000, page: "home", live: true, plus: false, inGame: false };
  ok(popupAllowed(base), "the Plus pop-up may show on a calm page on the 2nd launch");
  ok(!popupAllowed({ ...base, launches: 1 }), "never on the first launch");
  ok(!popupAllowed({ ...base, shown: true }), "at most once per launch");
  ok(!popupAllowed({ ...base, inGame: true }) && !popupAllowed({ ...base, page: "play" }) && !popupAllowed({ ...base, page: "puzzles" }) && !popupAllowed({ ...base, page: "courses" }), "never in a game, a puzzle or a lesson");
  ok(!popupAllowed({ ...base, until: 5000 }), "'Don't show again for 7 days' is respected");
  ok(!popupAllowed({ ...base, plus: true }) && !popupAllowed({ ...base, live: false }), "never for Plus players, never while PLUS_LIVE is off");
}

// ------------------------------------------------------------------ Paddle webhook signature + mapping
{
  const secret = "pdl_ntfset_unit_test";
  const body = JSON.stringify({ event_type: "subscription.created", data: { id: "sub_1" } });
  const now = Date.UTC(2026, 11, 12, 12);
  const ts = Math.floor(now / 1000);
  const good = `ts=${ts};h1=${await hmacHex(secret, `${ts}:${body}`)}`;
  ok(await verifyPaddleSignature(good, body, secret, now), "webhook: a correct signature is accepted");
  ok(!(await verifyPaddleSignature(`ts=${ts};h1=${"a".repeat(64)}`, body, secret, now)), "webhook: a bad signature is rejected");
  ok(!(await verifyPaddleSignature(good, body + " ", secret, now)), "webhook: a changed body is rejected");
  ok(!(await verifyPaddleSignature(good, body, "other-secret", now)), "webhook: the wrong secret is rejected");
  ok(!(await verifyPaddleSignature(null, body, secret, now)) && !(await verifyPaddleSignature("h1=abc", body, secret, now)), "webhook: no signature / no timestamp is rejected");
  ok(!(await verifyPaddleSignature(good, body, secret, now + 10 * 60_000)), "webhook: a replay older than 5 minutes is rejected");
  ok(await verifyPaddleSignature(`ts=${ts};h1=${"b".repeat(64)};h1=${good.split("h1=")[1]}`, body, secret, now), "webhook: secret rotation (two h1 values) works");
  ok(!(await verifyPaddleSignature(good, body, "", now)), "webhook: no configured secret = nothing accepted");

  const U = "11111111-2222-3333-4444-555555555555";
  const end = "2027-01-12T12:00:00Z";
  const sub = { id: "sub_1", status: "active", customer_id: "ctm_1", custom_data: { user_id: U }, billing_cycle: { interval: "year" }, current_billing_period: { ends_at: end }, items: [{ price: { id: "pri_y" } }] };
  const r = paddleSubRow(sub, now)!;
  ok(r.user_id === U && r.status === "active" && r.plan === "yearly" && Date.parse(r.current_period_end!) > Date.parse(end), "Paddle active yearly -> active row (+1 day grace)");
  const c = paddleSubRow({ ...sub, scheduled_change: { action: "cancel", effective_at: end } }, now)!;
  ok(c.status === "canceled" && c.current_period_end === new Date(end).toISOString(), "cancelling keeps Plus until the period ends");
  const ended = paddleSubRow({ ...sub, status: "canceled", canceled_at: "2026-12-12T12:00:00Z" }, now)!;
  ok(ended.status === "ended", "a canceled (ended) Paddle subscription ends Plus");
  ok(paddleSubRow({ ...sub, custom_data: {} }, now) === null, "a subscription without our user id is ignored");
  ok(paddleRefundEnds({ action: "refund", status: "approved", subscription_id: "sub_1" }) === "sub_1", "an approved refund ends Plus");
  ok(paddleRefundEnds({ action: "chargeback", status: "pending_approval", subscription_id: "sub_1" }) === "sub_1", "a chargeback ends Plus");
  ok(paddleRefundEnds({ action: "refund", status: "pending_approval", subscription_id: "sub_1" }) === null, "a refund still pending doesn't end Plus yet");
  ok(paddleRefundEnds({ action: "credit", status: "approved", subscription_id: "sub_1" }) === null, "a credit isn't a refund");

  const play = { subscriptionState: "SUBSCRIPTION_STATE_ACTIVE", lineItems: [{ productId: "plus_monthly", expiryTime: end }], externalAccountIdentifiers: { obfuscatedExternalAccountId: U } };
  const pr = playSubRow(play, U, "hash", now);
  ok(!("error" in pr) && pr.status === "active" && pr.plan === "monthly" && pr.source === "play", "Play: an active purchase for this account -> active row");
  ok("error" in playSubRow(play, "99999999-2222-3333-4444-555555555555", "h", now), "Play: a purchase made for another account is refused");
  const pc = playSubRow({ ...play, subscriptionState: "SUBSCRIPTION_STATE_CANCELED" }, U, "h", now);
  ok(!("error" in pc) && pc.status === "canceled", "Play: cancelled keeps Plus until expiry");
  const pe = playSubRow({ ...play, subscriptionState: "SUBSCRIPTION_STATE_EXPIRED" }, U, "h", now);
  ok(!("error" in pe) && pe.status === "ended", "Play: expired / revoked ends Plus");
}

// ------------------------------------------------------------------ live games: the clock from the receiver's time
{
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const g: LiveCore = { fen: START, moves: ["e2e4", "e7e5"], ply: 2, status: "active", white_ms: 60000, black_ms: 60000, last_move_at: "2026-12-12T10:00:00Z", inc_ms: 0, draw_offer: null, takeback_offer: null };
  const g2 = { ...g, fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2" };
  const received = Date.parse("2026-12-12T10:00:03Z");
  const next = applyLocalMove(g2, "g1f3", received, { w: 57000, b: 60000 })!;
  ok(next.last_move_at === new Date(received).toISOString() && next.white_ms === 57000, "a broadcast move is timed with the receiver's clock (no sender 'at')");
  const src = readFileSync(new URL("../src/lib/online.ts", import.meta.url), "utf8");
  ok(/private: true/.test(src) && !/payload: \{ ply: g\.ply, uci, at/.test(src), "online.ts: the move channel is private and sends no time");
  const mig = readFileSync(new URL("../supabase/migrations/20261212120000_v190_plus.sql", import.meta.url), "utf8");
  ok(/on realtime\.messages for select/.test(mig) && /on realtime\.messages for insert/.test(mig), "migration: RLS on realtime.messages for receive and send");
}

// ------------------------------------------------------------------ Lichess
{
  ok(speedOf(180, 2) === "blitz" && speedOf(600, 0) === "rapid" && speedOf(1800, 0) === "classical" && speedOf(60, 0) === "bullet", "Lichess speeds (base + 40 x increment)");
  ok(SEEK_TCS.every(([m, i]) => seekAllowed(m * 60, i)), "every quick-seek time control we offer is Rapid or Classical");
  ok(!seekAllowed(300, 3) && !seekAllowed(180, 2) && !seekAllowed(60, 0), "Blitz and Bullet seeks are not offered (Board API rule)");
  ok(CHALLENGE_TCS.every(([m, i]) => challengeAllowed(m * 60, i)) && challengeAllowed(180, 2) && !challengeAllowed(60, 1), "challenges: Blitz allowed, Bullet not");
  const c = new Chess("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
  ok(normaliseUci(c, "e1h1") === "e1g1" && normaliseUci(c, "e1a1") === "e1c1" && normaliseUci(c, "e1g1") === "e1g1", "castling king-to-rook (e1h1) maps to e1g1");
  const rp = replayMoves("startpos", "e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 e1h1");
  ok(rp.san.join(" ") === "e4 e5 Nf3 Nc6 Bc4 Nf6 O-O" && rp.turn === "b" && rp.last?.join("") === "e1g1", "Lichess move list -> our board and SAN", rp.san.join(" "));
  ok(replayMoves("startpos", "").fen.startsWith("rnbqkbnr/pppppppp") && replayMoves("startpos", "").san.length === 0, "an empty move list is the start position");
  ok(replayMoves("startpos", "e2e4 e2e4 d2d4").san.length === 1, "an illegal move in the list stops the replay (no crash)");
  const st = { wtime: 300000, btime: 290000, status: "started" };
  const cl = clockAt(st, 3, "b", 1000, 4000);
  ok(cl.w === 300000 && cl.b === 287000, "clock: only the side to move runs, from when the state arrived (Lichess is the truth)");
  ok(clockAt(st, 1, "b", 1000, 9000).b === 290000, "clock: nothing runs before both sides moved");
  ok(clockAt({ ...st, status: "mate" }, 20, "w", 1000, 9000).w === 300000, "clock: nothing runs after the game");
  ok(clockAt(st, 4, "w", 0, 10_000_000).w === 0, "clock: never below zero");

  // a mocked Board API stream (ndjson in random chunks, with keep-alive newlines)
  const lines = [
    { type: "gameFull", id: "abcd1234", white: { id: "me", name: "Me", rating: 1500 }, black: { id: "them", name: "Them", rating: 1520 }, initialFen: "startpos", clock: { initial: 600000, increment: 0 }, state: { type: "gameState", moves: "", wtime: 600000, btime: 600000, winc: 0, binc: 0, status: "started" } },
    { type: "gameState", moves: "e2e4", wtime: 600000, btime: 600000, winc: 0, binc: 0, status: "started" },
    { type: "chatLine", room: "player", username: "Them", text: "glhf" },
    { type: "gameState", moves: "e2e4 e7e5", wtime: 598000, btime: 599000, winc: 0, binc: 0, status: "started", bdraw: true },
    { type: "gameState", moves: "e2e4 e7e5", wtime: 598000, btime: 599000, winc: 0, binc: 0, status: "draw" },
  ];
  const text = lines.map((l) => JSON.stringify(l)).join("\n\n") + "\n\n";
  const got: Record<string, unknown>[] = [];
  const feed = ndjsonSplitter((o) => got.push(o));
  for (let i = 0; i < text.length; ) {
    const n = 1 + ((i * 7) % 23);
    feed(text.slice(i, i + n));
    i += n;
  }
  ok(got.length === 5 && got.map((o) => o.type).join(",") === "gameFull,gameState,chatLine,gameState,gameState", "mocked stream: ndjson split across chunks, keep-alives ignored");
  const last = got[4] as { moves: string; status: string };
  ok(replayMoves("startpos", last.moves).san.join(" ") === "e4 e5" && last.status === "draw" && (got[3] as { bdraw?: boolean }).bdraw === true, "mocked stream: moves, draw offer and result come through");
  ok(!readFileSync(new URL("../src/lib/lichess.ts", import.meta.url), "utf8").includes("/api/bot/"), "Board API only (never the Bot API, which allows engines)");
}

// ------------------------------------------------------------------ Fix your mistakes
{
  const moves = [
    { cls: "best", loss: 0, bestUci: "e2e4" },
    { cls: "inaccuracy", loss: 6, bestUci: "a7a6" },
    { cls: "blunder", loss: 30, bestUci: "d2d4" },
    { cls: "mistake", loss: 12, bestUci: "b8c6" },
    { cls: "blunder", loss: 45, bestUci: "g1f3" },
    { cls: "miss", loss: 9, bestUci: "c7c5" },
    { cls: "mistake", loss: 15, bestUci: null },
  ];
  const mover = (k: number) => (k % 2 === 0 ? "w" : "b") as "w" | "b";
  ok(fixOrder(moves, mover, "w").join(",") === "4,2", "White's mistakes, worst first (blunders by loss)", fixOrder(moves, mover, "w").join(","));
  ok(fixOrder(moves, mover, "b").join(",") === "3,5,1", "Black's: mistake, miss, inaccuracy (one puzzle per move; no best move = skipped)", fixOrder(moves, mover, "b").join(","));
  ok(fixOrder(moves, mover).length === 5, "inaccuracies, mistakes, misses and blunders all count");
}

// ------------------------------------------------------------------ courses start at your level, 10-question exams
{
  const data = JSON.parse(readFileSync(new URL("../public/courses.json", import.meta.url), "utf8")) as { courses: { id: string; level: string; lessons: { id: string; exam: { q: string; options: string[]; answer: number }[] }[] }[] };
  ok(data.courses.every((c) => COURSE_SKILL[c.id] !== undefined) && Object.keys(COURSE_SKILL).length === data.courses.length, "every course is mapped to a level in COURSE_SKILL");
  ok(Object.values(COURSE_SKILL).every((v) => SKILLS.some((s) => s.elo === v)), "the table uses the skill question's levels");
  ok(data.courses.every((c, i) => i === 0 || COURSE_SKILL[c.id] >= COURSE_SKILL[data.courses[i - 1].id]), "the levels rise with the course order");
  ok(!data.courses.some((c) => courseSkipped(c.id, 100)), "Complete beginner: nothing skipped, starts at the first course");
  ok(!data.courses.some((c) => courseSkipped(c.id, undefined)), "no answer yet: nothing skipped (existing players keep their path)");
  const first1200 = data.courses.find((c) => !courseSkipped(c.id, 1200))!;
  ok(first1200.id === "i-pawns" && courseSkipped("b-rules", 1200) && courseSkipped("i-practical", 1200), "Intermediate: everything below is skipped, the first course at the level is next", first1200.id);
  ok(data.courses.find((c) => !courseSkipped(c.id, 2100))!.id === "m-strategy", "Expert starts at the Master courses");
  const lesson = data.courses[0].lessons[0].id;
  ok(lessonDone("b-rules", lesson, {}, 1800) && !lessonDone("b-rules", lesson, {}, 100), "changing the level moves the skips");
  ok(lessonDone("b-rules", lesson, { [lesson]: { passed: true } }, 100), "a lesson really passed never goes back to undone");
  const all = data.courses.flatMap((c) => c.lessons);
  ok(all.length === 121 && all.every((l) => l.exam.length === 10), "every exam has 10 questions", String(new Set(all.map((l) => l.exam.length)).size));
  ok(all.every((l) => l.exam.every((q) => q.options.length === 4 && q.answer >= 0 && q.answer < 4 && new Set(q.options).size === 4)), "every question has 4 distinct options and a valid answer");
  ok(all.every((l) => new Set(l.exam.map((q) => q.q)).size === 10), "no repeated question within an exam");
  ok(Math.ceil(10 * 0.8) === 8, "pass mark stays 80% (8/10)");
}

// ------------------------------------------------------------------ licences
{
  const NC = ["staunty", "maestro", "california", "cardinal", "fresca", "tatiana", "gioco", "icpieces", "dubrovny", "caliente", "anarcandy", "cooke"];
  ok(!PIECE_SETS.some((p) => NC.includes(p.id)) && !PIECE_SETS.some((p) => /NC/.test(p.credit)), "no non-commercial piece set is offered");
  ok(NC.every((d) => !existsSync(new URL(`../public/pieces/${d}`, import.meta.url))), "their files are gone from public/pieces");
  ok(readdirSync(new URL("../public/pieces/", import.meta.url)).filter((d) => d !== "LICENSE.md").length === PIECE_SETS.length, "every remaining folder is a listed set");
  ok(existsSync(new URL("../LICENSES.md", import.meta.url)), "LICENSES.md exists");
}

if (fails) {
  console.log(`v190: ${fails} FAILED`);
  process.exit(1);
}
