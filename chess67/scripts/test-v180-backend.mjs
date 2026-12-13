// v1.8.0 (+ v1.8.1 short games) backend tests against a real Supabase project (default: the chess67-dev project; e-mail confirmation off there).
// RLS: a player can't read someone else's email, can't write to games, can't see a blocked user's presence, can't
// accept a challenge meant for someone else. Plus: sign-in by username (same error for wrong name and password, rate
// limit), friends, challenges, a game through make-move to mate, resign, draw, abort, timeout, rematch, delete account.
// Usage: node scripts/test-v180-backend.mjs [url] [publishableKey]
import { createClient } from "@supabase/supabase-js";

const URL_ = process.argv[2] || process.env.C67_TEST_URL || "https://mxjjwtahnrluwwtrosse.supabase.co";
const KEY = process.argv[3] || process.env.C67_TEST_KEY || "sb_publishable_srjyWx2FB-8CE7A9CEGN6Q_Sllyx_jR";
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function newUser(tag) {
  const s = client();
  const username = `t${run}_${tag}`;
  const email = `c67test+${run}${tag}@example.com`;
  const { data, error } = await s.auth.signUp({ email, password: PW, options: { data: { username, avatar: "Q-b", terms: "yes" } } });
  if (error || !data.session) throw new Error(`signup ${tag}: ${error?.message ?? "no session (are confirmations off?)"}`);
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

const users = [];
try {
  // ---------------------------------------------------------------- accounts
  const A = await newUser("a");
  const B = await newUser("b");
  const C = await newUser("c");
  users.push(A, B, C);
  ok(true, "three sign-ups");
  {
    const s = client();
    const { error } = await s.auth.signUp({ email: `c67test+${run}x@example.com`, password: PW, options: { data: { username: "admin" } } });
    ok(!!error, "reserved username refused by the database");
    const { error: e2 } = await s.auth.signUp({ email: `c67test+${run}y@example.com`, password: PW, options: { data: { username: A.username.toUpperCase() } } });
    ok(!!e2, "username unique ignoring case");
    const { error: e3 } = await s.auth.signUp({ email: `c67test+${run}z@example.com`, password: "short", options: { data: { username: `t${run}_z` } } });
    ok(!!e3, "password under 8 characters refused");
  }

  // sign-in with username (function), same error for wrong name / wrong password, rate limit
  {
    const s = client();
    const good = await s.functions.invoke("sign-in", { body: { login: A.username.toUpperCase(), password: PW } });
    ok(good.data?.session?.access_token && !JSON.stringify(good.data).includes(A.email), "sign in with username (case ignored), no email in the reply");
    const em = await s.functions.invoke("sign-in", { body: { login: B.email, password: PW } });
    ok(!!em.data?.session, "sign in with email");
    const badPw = await s.functions.invoke("sign-in", { body: { login: C.username, password: "wrong-password" } });
    const badName = await s.functions.invoke("sign-in", { body: { login: `nobody_${run}`, password: "wrong-password" } });
    const bp = await badPw.error?.context?.json?.();
    const bn = await badName.error?.context?.json?.();
    ok(bp?.error === "wrong" && bn?.error === "wrong", "wrong password and unknown name give the same answer");
    let limited = false;
    for (let i = 0; i < 6; i++) {
      const r = await s.functions.invoke("sign-in", { body: { login: C.username, password: "wrong-" + i } });
      const b = await r.error?.context?.json?.();
      if (b?.error === "rate") limited = true;
    }
    ok(limited, "rate limit: 5 tries per minute per name");
  }

  // ---------------------------------------------------------------- RLS: emails, profiles
  {
    const { data, error } = await A.s.from("profiles").select("*");
    ok(!error && data.every((p) => !("email" in p)) && data.length === 1, "profiles: only connected players, never an email column");
    const au = await A.s.schema("auth").from("users").select("email");
    ok(!!au.error, "auth.users not readable");
    const r = await A.s.rpc("email_for_username", { p_name: B.username });
    ok(!!r.error, "email lookup is server-only");
    const fin = await A.s.rpc("finish_game", { p_game: "00000000-0000-0000-0000-000000000000", p_result: "1-0", p_reason: "x", p_white: null, p_black: null });
    ok(!!fin.error, "finish_game is server-only");
  }

  // ---------------------------------------------------------------- friends
  {
    const r1 = await A.s.rpc("friend_request", { p_username: B.username.toUpperCase() });
    ok(r1.data === "sent", "friend request by exact username", JSON.stringify(r1));
    const r0 = await A.s.rpc("friend_request", { p_username: "nobody_" + run });
    ok(r0.data === "not_found", "unknown username");
    const fl = await B.s.rpc("my_friends");
    ok(fl.data?.[0]?.status === "incoming", "B sees the incoming request");
    await B.s.rpc("friend_respond", { p_user: A.id, p_accept: true });
    const fa = await A.s.rpc("my_friends");
    ok(fa.data?.[0]?.status === "friend", "accepted");
    await A.s.rpc("friend_request", { p_username: C.username });
    await C.s.rpc("friend_respond", { p_user: A.id, p_accept: true });
    const ins = await A.s.from("friendships").insert({ user_id: A.id, friend_id: B.id });
    ok(!!ins.error, "friendships can't be written directly");
  }

  // ---------------------------------------------------------------- presence + block
  {
    await A.s.rpc("ping");
    await B.s.rpc("ping");
    await C.s.rpc("ping");
    const pB = await B.s.from("presence").select("user_id").eq("user_id", A.id);
    ok(pB.data?.length === 1, "a friend sees your presence");
    const fB = await B.s.rpc("my_friends");
    ok(fB.data?.find((f) => f.id === A.id)?.online === true, "friend shown online");
    const pC = await C.s.from("presence").select("user_id").eq("user_id", B.id);
    ok(pC.data?.length === 0, "a stranger doesn't see your presence");
    // A blocks C: C can't see A online, can't send A a request or a challenge
    await A.s.rpc("block_user", { p_user: C.id });
    const pCA = await C.s.from("presence").select("user_id").eq("user_id", A.id);
    ok(pCA.data?.length === 0, "a blocked player can't see your presence");
    const fC = await C.s.rpc("my_friends");
    ok(!fC.data?.some((f) => f.id === A.id), "block removes the friendship");
    const rq = await C.s.rpc("friend_request", { p_username: A.username });
    const fA = await A.s.rpc("my_friends");
    ok(rq.data === "sent" && !fA.data?.some((f) => f.id === C.id), "a blocked player's request is silently dropped");
    const ch = await C.s.rpc("create_challenge", { p_to: A.id, p_base: 60, p_inc: 0, p_color: "white", p_rated: true });
    ok(!!ch.error, "a blocked player can't challenge you");
    const prof = await C.s.rpc("get_profile", { p_username: A.username });
    ok(prof.data === null, "a blocked player can't look you up");
    const bl = await A.s.rpc("my_blocks");
    ok(bl.data?.[0]?.id === C.id, "blocked list");
    // report
    const rep = await A.s.rpc("report_player", { p_user: C.id, p_reason: "name", p_details: "test report" });
    ok(!rep.error, "report saved");
    const rr = await A.s.from("reports").select("*");
    ok((rr.data ?? []).length === 0, "reports aren't readable by players");
  }

  // ---------------------------------------------------------------- challenges
  let gameId;
  {
    const bad = await A.s.rpc("create_challenge", { p_to: B.id, p_base: 20, p_inc: 0, p_color: "white", p_rated: true });
    ok(!!bad.error, "time controls outside 30 s - 5 h are refused (v1.9.1: custom clocks)");
    const c = await A.s.rpc("create_challenge", { p_to: B.id, p_base: 60, p_inc: 0, p_color: "white", p_rated: true });
    ok(!c.error && c.data, "challenge a friend", JSON.stringify(c.error));
    const dup = await B.s.rpc("create_challenge", { p_to: A.id, p_base: 180, p_inc: 0, p_color: "random", p_rated: false });
    ok(!!dup.error, "one open challenge per pair");
    const seen = await B.s.rpc("my_challenges");
    ok(seen.data?.[0]?.incoming === true && seen.data[0].other_name === A.username, "B gets the challenge");
    const steal = await C.s.rpc("accept_challenge", { p_id: c.data });
    ok(!!steal.error, "a player can't accept a challenge meant for someone else");
    const upd = await C.s.from("challenges").update({ status: "accepted" }).eq("id", c.data).select();
    ok(!upd.data?.length, "challenges can't be changed directly");
    const acc = await B.s.rpc("accept_challenge", { p_id: c.data });
    ok(!acc.error && acc.data, "B accepts");
    gameId = acc.data;
  }

  // ---------------------------------------------------------------- RLS: games
  {
    const w = await A.s.from("games").update({ result: "1-0" }).eq("id", gameId).select();
    ok(!w.data?.length, "a player can't write to games (update)");
    const i = await A.s.from("games").insert({ white_id: A.id, black_id: B.id, base_ms: 1, inc_ms: 0, tclass: "bullet", rated: false, white_ms: 1, black_ms: 1 }).select();
    ok(!!i.error, "a player can't write to games (insert)");
    const d = await A.s.from("games").delete().eq("id", gameId).select();
    ok(!d.data?.length, "a player can't write to games (delete)");
    const cg = await C.s.from("games").select("id").eq("id", gameId);
    ok(cg.data?.length === 0, "an active game is hidden from others");
  }

  // ---------------------------------------------------------------- a game to mate (fool's mate), via make-move
  {
    const g0 = (await A.s.from("games").select("*").eq("id", gameId).single()).data;
    ok(g0.white_id === A.id && g0.base_ms === 60000 && g0.tclass === "bullet" && g0.white_rating === 1200, "game created: A white, 1+0, bullet");
    const wrong = await fn(B, "make-move", { game: gameId, move: "e7e5" });
    ok(wrong.error === "not_your_turn", "wrong turn refused");
    const ill = await fn(A, "make-move", { game: gameId, move: "e2e5" });
    ok(ill.error === "illegal", "illegal move refused");
    const outsider = await fn(C, "make-move", { game: gameId, move: "e2e4" });
    ok(outsider.error === "not_a_player", "outsider refused");
    await fn(A, "make-move", { game: gameId, move: "f2f3" });
    await fn(B, "make-move", { game: gameId, move: "e7e5" });
    await sleep(1200);
    const m3 = await fn(A, "make-move", { game: gameId, move: "g2g4" });
    ok(m3.ok, "move 3");
    const mid = (await A.s.from("games").select("white_ms, black_ms, ply").eq("id", gameId).single()).data;
    ok(mid.white_ms < 59000 && mid.white_ms > 50000 && mid.black_ms === 60000, `server clock charged White (${mid.white_ms})`);
    const mate = await fn(B, "make-move", { game: gameId, move: "d8h4" });
    ok(mate.ok && mate.end?.result === "0-1" && mate.end.reason === "checkmate", "mate ends the game");
    const fin = (await A.s.from("games").select("status, result, white_diff, black_diff, too_short").eq("id", gameId).single()).data;
    ok(fin.status === "finished" && fin.result === "0-1" && fin.too_short === true && fin.black_diff == null && fin.white_diff == null, "v1.8.1: a 4-ply mate is too short to be rated", JSON.stringify(fin));
    const rB0 = (await B.s.from("ratings").select("*").eq("user_id", B.id).eq("tclass", "bullet")).data;
    ok(!rB0?.length, "v1.8.1: no rating written for a too-short game", JSON.stringify(rB0));
    const fg = await C.s.from("games").select("id").eq("id", gameId);
    ok(fg.data?.length === 1, "finished games are readable");
    const after = await fn(A, "make-move", { game: gameId, move: "e1f2" });
    ok(after.error === "not_active", "no moves after the end");
  }

  // ---------------------------------------------------------------- rematch (colours swapped), chat, resign
  let g2;
  {
    const rm = await A.s.rpc("create_challenge", { p_to: B.id, p_base: 180, p_inc: 2, p_color: "white", p_rated: false, p_rematch: gameId });
    ok(!rm.error, "rematch challenge", JSON.stringify(rm.error));
    g2 = (await B.s.rpc("accept_challenge", { p_id: rm.data })).data;
    const g = (await A.s.from("games").select("*").eq("id", g2).single()).data;
    ok(g.white_id === B.id && g.black_id === A.id && g.rematch_of === gameId && g.inc_ms === 2000 && !g.rated, "rematch: colours swapped, casual 3+2");
    const chat = await A.s.from("game_chat").insert({ game_id: g2, user_id: A.id, msg: 0 });
    ok(!chat.error, "preset chat message");
    const chatBad = await A.s.from("game_chat").insert({ game_id: g2, user_id: A.id, msg: 9 });
    ok(!!chatBad.error, "only presets");
    const chatC = await C.s.from("game_chat").insert({ game_id: g2, user_id: C.id, msg: 1 });
    ok(!!chatC.error, "outsiders can't chat");
    const early = await fn(B, "game-action", { game: g2, action: "resign" });
    ok(early.error === "use_abort", "resign before both moved -> abort instead");
    await fn(B, "make-move", { game: g2, move: "e2e4" });
    await fn(A, "make-move", { game: g2, move: "e7e5" });
    // takeback (casual)
    await fn(B, "make-move", { game: g2, move: "g1f3" });
    const tbo = await fn(B, "game-action", { game: g2, action: "takeback-offer" });
    const tba = await fn(A, "game-action", { game: g2, action: "takeback-accept" });
    const gt = (await A.s.from("games").select("ply, moves").eq("id", g2).single()).data;
    ok(tbo.ok && tba.ok && gt.ply === 2, "takeback in a casual game");
    // draw offer declined, then resign
    const dof = await fn(A, "game-action", { game: g2, action: "draw-offer" });
    const dde = await fn(B, "game-action", { game: g2, action: "draw-decline" });
    ok(dof.ok && dde.ok, "draw offer + decline");
    const res = await fn(A, "game-action", { game: g2, action: "resign" });
    const gr = (await A.s.from("games").select("status, result, reason").eq("id", g2).single()).data;
    ok(res.ok && gr.result === "1-0" && gr.reason === "resignation", "resign");
  }

  // ---------------------------------------------------------------- v1.8.1: rated only after 5 moves each
  {
    const cs = (await A.s.rpc("create_challenge", { p_to: B.id, p_base: 60, p_inc: 0, p_color: "white", p_rated: true })).data;
    const gs = (await B.s.rpc("accept_challenge", { p_id: cs })).data;
    const line = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "b1c3", "g8f6", "d2d3"];
    for (let i = 0; i < line.length; i++) await fn(i % 2 ? B : A, "make-move", { game: gs, move: line[i] });
    const rs = await fn(B, "game-action", { game: gs, action: "resign" });
    const short = (await A.s.from("games").select("status, result, too_short, white_diff, black_diff, ply").eq("id", gs).single()).data;
    ok(rs.ok && short.ply === 9 && short.result === "1-0" && short.too_short === true && short.white_diff == null, "resign after 9 plies: too short to be rated", JSON.stringify(short));

    const cl = (await A.s.rpc("create_challenge", { p_to: B.id, p_base: 60, p_inc: 0, p_color: "white", p_rated: true })).data;
    const gl = (await B.s.rpc("accept_challenge", { p_id: cl })).data;
    for (let i = 0; i < line.length; i++) await fn(i % 2 ? B : A, "make-move", { game: gl, move: line[i] });
    await fn(B, "make-move", { game: gl, move: "d7d6" });
    const rl = await fn(B, "game-action", { game: gl, action: "resign" });
    const long = (await A.s.from("games").select("result, too_short, white_diff, black_diff, ply").eq("id", gl).single()).data;
    ok(rl.ok && long.ply === 10 && long.result === "1-0" && long.too_short === false && long.white_diff > 0 && long.black_diff < 0, "resign after 5 moves each: rated", JSON.stringify(long));
    const rA = (await A.s.from("ratings").select("*").eq("user_id", A.id).eq("tclass", "bullet")).data;
    ok(rA?.[0]?.rating > 1200 && rA[0].games === 1, "Glicko-2 rating written on the server");
  }

  // ---------------------------------------------------------------- draw by agreement, abort, timeout, disconnect
  {
    const c3 = (await A.s.rpc("create_challenge", { p_to: B.id, p_base: 60, p_inc: 0, p_color: "white", p_rated: true })).data;
    const g3 = (await B.s.rpc("accept_challenge", { p_id: c3 })).data;
    await fn(A, "make-move", { game: g3, move: "e2e4" });
    const ab = await fn(B, "game-action", { game: g3, action: "abort" });
    const ga = (await A.s.from("games").select("status").eq("id", g3).single()).data;
    ok(ab.ok && ga.status === "aborted", "abort before each side has moved");

    const c4 = (await A.s.rpc("create_challenge", { p_to: B.id, p_base: 60, p_inc: 0, p_color: "white", p_rated: true })).data;
    const g4 = (await B.s.rpc("accept_challenge", { p_id: c4 })).data;
    await fn(A, "make-move", { game: g4, move: "e2e4" });
    await fn(B, "make-move", { game: g4, move: "e7e5" });
    await fn(A, "game-action", { game: g4, action: "draw-offer" });
    const da = await fn(B, "game-action", { game: g4, action: "draw-accept" });
    const gd = (await A.s.from("games").select("result, reason").eq("id", g4).single()).data;
    ok(da.ok && gd.result === "1/2-1/2" && gd.reason === "agreement", "draw by agreement");

    // 1+0 timeout: a claim too early is refused; the server ends it once the time is really gone
    const c5 = (await A.s.rpc("create_challenge", { p_to: B.id, p_base: 60, p_inc: 0, p_color: "white", p_rated: true })).data;
    const g5 = (await B.s.rpc("accept_challenge", { p_id: c5 })).data;
    await fn(A, "make-move", { game: g5, move: "e2e4" });
    await fn(B, "make-move", { game: g5, move: "e7e5" });
    const early = await fn(B, "claim-timeout", { game: g5 });
    ok(early.ended === false, "timeout claim refused while time is left");
    const disc = await fn(B, "game-action", { game: g5, action: "claim-disconnect" });
    ok(disc.error === "you_are_offline" || disc.error === "opponent_connected", "disconnect claim refused while the opponent is connected", JSON.stringify(disc));
    console.log("     (waiting 61 s for White's 1+0 clock to run out)");
    await sleep(61_000);
    const late = await fn(B, "claim-timeout", { game: g5 });
    ok(late.ended && late.end?.result === "0-1" && late.end.reason === "timeout", "1+0 timeout ended by the server", JSON.stringify(late));
    const gt5 = (await A.s.from("games").select("too_short, black_diff").eq("id", g5).single()).data;
    ok(gt5.too_short === true && gt5.black_diff == null, "v1.8.1: timeout after 2 plies is not rated");
  }

  // ---------------------------------------------------------------- sync table: own rows only
  {
    const up = await A.s.from("user_data").upsert({ user_id: A.id, key: "progress", value: { xp: 5 } }).select();
    ok(!up.error, "own sync row written");
    const other = await B.s.from("user_data").select("*").eq("user_id", A.id);
    ok(other.data?.length === 0, "someone else's synced data is hidden");
    const forge = await B.s.from("user_data").insert({ user_id: A.id, key: "x", value: {} });
    ok(!!forge.error, "can't write someone else's data");
  }

  // ---------------------------------------------------------------- delete account
  {
    const del = await fn(B, "delete-account", {});
    ok(del.ok, "delete account");
    const g = (await A.s.from("games").select("black_id, black_name").eq("id", gameId).single()).data;
    ok(g && g.black_id === null && g.black_name === null, "finished games stay, player shown as deleted");
    const fr = await A.s.rpc("my_friends");
    ok(!fr.data?.some((f) => f.username === B.username), "friendship gone");
    const s = client();
    const si = await s.functions.invoke("sign-in", { body: { login: B.username, password: PW } });
    ok(!si.data?.session, "deleted account can't sign in");
    users.splice(users.indexOf(B), 1);
  }
} catch (e) {
  fails++;
  console.log("FAIL (exception)", e?.message ?? e);
} finally {
  for (const u of users) await fn(u, "delete-account", {}).catch(() => {});
}
console.log(`\n${n - fails}/${n} backend checks passed`);
process.exit(fails ? 1 : 0);
