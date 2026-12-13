// v1.9.1 backend tests against a real Supabase project (default: chess67-dev; e-mail confirmation off there).
// Part A: rated games use FIDE Elo on the server (K stored per game, rating change = K x (result - E), peak kept).
// Part C: custom clocks (pool by length), Chess960 (own pool, 960 castling through make-move), custom positions
// (never rated, bad positions refused), no takebacks in rated games (refused by the server).
// Usage: node scripts/test-v191-backend.mjs [url] [publishableKey]
import { createClient } from "@supabase/supabase-js";
import { spawnSync } from "node:child_process";

// TARGET=prod: the production project (test accounts confirmed by SQL, deleted at the end)
const PROD = process.env.TARGET === "prod";
const URL_ = PROD ? "https://nklszmlsmtlrlhtniybf.supabase.co" : process.argv[2] || process.env.C67_TEST_URL || "https://mxjjwtahnrluwwtrosse.supabase.co";
const KEY = PROD ? "sb_publishable_ehMMQwrOBuoKlpQLq9Fx_Q_npVCZIv0" : process.argv[3] || process.env.C67_TEST_KEY || "sb_publishable_srjyWx2FB-8CE7A9CEGN6Q_Sllyx_jR";
const PW = "Knight-fork-" + Math.random().toString(36).slice(2, 8);
const run = Math.random().toString(36).slice(2, 7);

let n = 0;
let fails = 0;
const ok = (c, name, extra = "") => {
  n++;
  if (!c) fails++;
  console.log(`${c ? "ok  " : "FAIL"} ${name}${!c && extra ? "  " + extra : ""}`);
};
const client = () => createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
async function newUser(tag) {
  const s = client();
  const username = `t${run}_${tag}`;
  const email = PROD ? `maximilian.kny1+c67b191${run}${tag}@gmail.com` : `c67test+${run}${tag}@example.com`;
  const { data, error } = await s.auth.signUp({ email, password: PW, options: { data: { username, avatar: "Q-b", terms: "yes" } } });
  if (PROD && !error) {
    spawnSync("node_modules/@supabase/cli-windows-x64/bin/supabase.exe", ["db", "query", "--remote=nklszmlsmtlrlhtniybf", "--yes", `update auth.users set email_confirmed_at = now() where email = '${email}' and email_confirmed_at is null`], { encoding: "utf8" });
    const r = await s.auth.signInWithPassword({ email, password: PW });
    if (r.error) throw new Error(`signin ${tag}: ${r.error.message}`);
    return { s, id: data.user.id, username, email };
  }
  if (error || !data.session) throw new Error(`signup ${tag}: ${error?.message ?? "no session"}`);
  return { s, id: data.user.id, username, email };
}
const fn = async (u, name, body) => {
  const { data, error } = await u.s.functions.invoke(name, { body });
  if (error) {
    const b = await error.context?.json?.().catch(() => null);
    return b ?? { error: error.message };
  }
  return data;
};
const E = (me, opp) => 1 / (1 + 10 ** (Math.max(-400, Math.min(400, opp - me)) / 400));

const users = [];
try {
  const A = await newUser("a");
  const B = await newUser("b");
  users.push(A, B);
  await A.s.rpc("friend_request", { p_username: B.username });
  await B.s.rpc("friend_respond", { p_user: A.id, p_accept: true });

  const game = async (opts) => {
    const c = await A.s.rpc("create_challenge", { p_to: B.id, p_color: "white", p_rated: true, ...opts });
    if (c.error) return { error: c.error.message };
    const acc = await B.s.rpc("accept_challenge", { p_id: c.data });
    if (acc.error) return { error: acc.error.message };
    return (await A.s.from("games").select("*").eq("id", acc.data).single()).data;
  };
  const play = async (g, moves) => {
    let last = null;
    for (const [i, u] of moves.entries()) {
      last = await fn(i % 2 === 0 ? (g.white_id === A.id ? A : B) : g.white_id === A.id ? B : A, "make-move", { game: g.id, move: u });
      if (!last.ok) return last;
    }
    return last;
  };

  // ---------------------------------------------------------------- C: custom clocks
  {
    const bad = await game({ p_base: 25, p_inc: 0 });
    ok(!!bad.error, "under 30 s per side refused");
    const bad2 = await game({ p_base: 600, p_inc: 61 });
    ok(!!bad2.error, "increment over 60 s refused");
    const g = await game({ p_base: 45, p_inc: 0, p_rated: false });
    ok(g && g.base_ms === 45000 && g.tclass === "bullet", "45 s custom game: bullet pool", JSON.stringify(g?.tclass));
    await fn(A, "game-action", { game: g.id, action: "abort" });
    const g2 = await game({ p_base: 2700, p_inc: 15, p_rated: false });
    ok(g2 && g2.tclass === "classical", "45+15: classical pool (45 min + 40 x 15 s)");
    await fn(A, "game-action", { game: g2.id, action: "abort" });
    const g3 = await game({ p_base: 18000, p_inc: 60, p_rated: false });
    ok(g3 && g3.base_ms === 18_000_000, "5 hours per side allowed");
    await fn(A, "game-action", { game: g3.id, action: "abort" });
  }

  // ---------------------------------------------------------------- A: a rated game, FIDE Elo
  {
    const g = await game({ p_base: 300, p_inc: 0 });
    ok(g.rated && g.tclass === "blitz" && g.white_k === 40 && g.black_k === 40, "rated 5+0: both new players have K 40", JSON.stringify({ k: [g.white_k, g.black_k] }));
    const tb = await fn(A, "game-action", { game: g.id, action: "takeback-offer" });
    const r = await play(g, ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "b1c3", "f8c5", "d2d3", "d7d6"]);
    ok(r?.ok, "10 plies played");
    const tb2 = await fn(A, "game-action", { game: g.id, action: "takeback-offer" });
    ok(tb.error === "rated" || tb.error === "nothing_to_take_back", "rated: takeback refused (before moves)");
    ok(tb2.error === "rated", "rated: takeback refused by the server", JSON.stringify(tb2));
    const res = await fn(B, "game-action", { game: g.id, action: "resign" });
    ok(res.ok, "black resigns");
    const fin = (await A.s.from("games").select("white_diff, black_diff, result").eq("id", g.id).single()).data;
    const expect = Math.round(40 * (1 - E(1200, 1200)));
    ok(fin.white_diff === expect && fin.black_diff === -expect, `Elo: 1200 vs 1200, K 40: +${expect} / -${expect}`, JSON.stringify(fin));
    const rA = (await A.s.from("ratings").select("rating, games, peak").eq("user_id", A.id).eq("tclass", "blitz").single()).data;
    ok(rA && Math.round(rA.rating) === 1200 + expect && rA.games === 1 && Math.round(rA.peak) === 1200 + expect, "ratings row: rating, games, peak", JSON.stringify(rA));

    // the second game: ratings 1220 vs 1180 now, both still K 40
    const h = await game({ p_base: 300, p_inc: 0, p_color: "black" });
    ok(h.white_rating === 1200 - expect && h.black_rating === 1200 + expect, "next game starts from the new ratings");
    await play(h, ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "b1c3", "f8c5", "d2d3", "d7d6"]);
    await fn(A, "game-action", { game: h.id, action: "draw-offer" });
    await fn(B, "game-action", { game: h.id, action: "draw-accept" });
    const fd = (await A.s.from("games").select("white_diff, black_diff, result").eq("id", h.id).single()).data;
    const dW = Math.round(40 * (0.5 - E(h.white_rating, h.black_rating)));
    const dB = Math.round(40 * (0.5 - E(h.black_rating, h.white_rating)));
    ok(fd.result === "1/2-1/2" && fd.white_diff === dW && fd.black_diff === dB, `Elo draw: ${dW} / ${dB}`, JSON.stringify(fd));
  }

  // ---------------------------------------------------------------- C: Chess960
  {
    // #0 BBQNNRKR, castling rooks f + h: Shredder-FEN "FHfh" sorted kingside first = "HFhf"
    const fen = "bbqnnrkr/pppppppp/8/8/8/8/PPPPPPPP/BBQNNRKR w HFhf - 0 1";
    const g = await game({ p_base: 600, p_inc: 0, p_variant: "chess960", p_fen: fen });
    ok(g && g.variant === "chess960" && g.tclass === "chess960" && g.rated && g.start_fen === fen, "rated Chess960: own pool, start position kept", JSON.stringify(g?.error ?? g?.tclass));
    const r = await play(g, ["e2e4", "e7e5", "e1f3", "e8f6", "f1e1", "f8e8"]);
    ok(r?.ok, "960 opening moves");
    const castle = await fn(A, "make-move", { game: g.id, move: "g1h1" });
    ok(castle.ok && castle.san === "O-O", "960 castling (king takes rook) through make-move", JSON.stringify(castle));
    const after = (await A.s.from("games").select("fen").eq("id", g.id).single()).data;
    ok(after.fen.split(" ")[0].split("/")[7] === "BBQNRRK1", "after O-O: king g1, rook f1", after.fen);
    await fn(A, "game-action", { game: g.id, action: "resign" });
  }

  // ---------------------------------------------------------------- C: custom positions
  {
    const fen = "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1";
    const g = await game({ p_base: 300, p_inc: 0, p_variant: "fromPosition", p_fen: fen, p_rated: true });
    ok(g && g.variant === "fromPosition" && g.rated === false && g.start_fen === fen && g.fen === fen, "custom position: casual even when asked rated");
    const r = await fn(A, "make-move", { game: g.id, move: "e2e4" });
    ok(r.ok, "custom position: a move from it");
    const tb = await fn(A, "game-action", { game: g.id, action: "takeback-offer" });
    ok(tb.ok, "casual: takeback allowed", JSON.stringify(tb));
    await fn(A, "game-action", { game: g.id, action: "abort" });
    const bad = await game({ p_base: 300, p_inc: 0, p_variant: "fromPosition", p_fen: "4k3/8/8/8/8/8/8/8 w - - 0 1" });
    ok(!!bad.error && /bad_position/.test(bad.error), "no white king: refused");
    const bad2 = await game({ p_base: 300, p_inc: 0, p_variant: "fromPosition", p_fen: "4k2P/8/8/8/8/8/8/4K3 w - - 0 1" });
    ok(!!bad2.error, "pawn on the last rank: refused");
  }
} catch (e) {
  ok(false, "exception", String(e?.stack ?? e));
} finally {
  for (const u of users) await fn(u, "delete-account", {}).catch(() => {});
}
console.log(`\n${n - fails}/${n} v1.9.1 backend checks passed`);
process.exit(fails ? 1 : 0);
