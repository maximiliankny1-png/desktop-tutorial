// v1.9.0 backend checks against the dev project (or another, via args): Plus flags, subscriptions RLS, promo codes,
// is_plus / is_dev protection, paddle-webhook signature, the private live-game channel.
//   node scripts/test-v190-backend.mjs [url] [publishable key]
// Promo codes are created with the Supabase CLI (db query as postgres) because nobody else may touch that table.
// C67_TEST_PADDLE_SECRET=<the dev project's PADDLE_WEBHOOK_SECRET> also runs a correctly signed webhook end to end.
import { createClient } from "@supabase/supabase-js";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHmac } from "node:crypto";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const URL_ = process.argv[2] || "https://mxjjwtahnrluwwtrosse.supabase.co";
const KEY = process.argv[3] || "sb_publishable_srjyWx2FB-8CE7A9CEGN6Q_Sllyx_jR";
const REF = new URL(URL_).hostname.split(".")[0];
const sbExe = join(root, "node_modules", "@supabase", "cli-windows-x64", "bin", "supabase.exe");
const sql = (q) => {
  const r = spawnSync(sbExe, ["db", "query", `--remote=${REF}`, "--yes", "--output-format", "json", q], { encoding: "utf8" });
  if (r.status !== 0) throw new Error("sql failed: " + (r.stderr || r.stdout).slice(0, 400));
  return r.stdout;
};
const PW = "Bishop-pair-" + Math.random().toString(36).slice(2, 8);
const run = Math.random().toString(36).slice(2, 7);
let fails = 0;
const ok = (c, name, extra = "") => {
  if (!c) fails++;
  console.log(`${c ? "ok  " : "FAIL"} ${name}${extra ? "  " + extra : ""}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const client = () => createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
async function newUser(tag) {
  const s = client();
  const username = `t${run}_${tag}`;
  const { data, error } = await s.auth.signUp({ email: `c67test+${run}${tag}@example.com`, password: PW, options: { data: { username, avatar: "N-y", terms: "yes" } } });
  if (error || !data.session) throw new Error(`signup ${tag}: ${error?.message ?? "no session"}`);
  return { s, id: data.user.id, username };
}

const users = [];
try {
  const A = await newUser("a");
  const B = await newUser("b");
  const C = await newUser("c");
  users.push(A, B, C);

  // ---------------------------------------------------------------- flags
  {
    const anon = client();
    const { data } = await anon.from("app_config").select("key, value");
    const v = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
    ok(v.plus_live === false && v.ads_live === false, "app_config: PLUS_LIVE and ADS_LIVE readable by anyone and off", JSON.stringify(v));
    const w = await A.s.from("app_config").update({ value: true }).eq("key", "plus_live").select();
    ok(!!w.error || !w.data?.length, "a player can't turn PLUS_LIVE on");
  }

  // ---------------------------------------------------------------- promo codes (server only)
  const code = `T${run}`.toUpperCase() + "-ONE";
  const forever = `T${run}`.toUpperCase() + "-FOREVER";
  const old = `T${run}`.toUpperCase() + "-OLD";
  sql(`select public.promo_create('${code}', 30, 1, null, 'v190 test');
       select public.promo_create('${forever}', null, 5, null, 'v190 test');
       select public.promo_create('${old}', 7, 5, now() - interval '1 day', 'v190 test');`);
  {
    const r1 = await A.s.from("promo_codes").select("*");
    ok(!!r1.error || (r1.data ?? []).length === 0, "a signed-in player can't read promo_codes", r1.error?.code ?? `${r1.data?.length} rows`);
    const r2 = await A.s.from("promo_redemptions").select("*");
    ok(!!r2.error || (r2.data ?? []).length === 0, "a signed-in player can't read promo_redemptions", r2.error?.code ?? "");
    const r3 = await client().from("promo_codes").select("*");
    ok(!!r3.error || (r3.data ?? []).length === 0, "a guest can't read promo_codes");
    const r4 = await A.s.rpc("promo_create", { p_code: "HACK1234", p_days: null, p_uses: 99, p_expires: null, p_note: "x" });
    ok(!!r4.error, "a player can't create codes (promo_create is server-only)", r4.error?.code);
    const r5 = await A.s.rpc("promo_list");
    ok(!!r5.error, "a player can't list codes");
  }
  {
    const r = await A.s.rpc("redeem_promo", { p_code: code.toLowerCase() });
    ok(r.data?.status === "ok" && !!r.data.ends, "a valid code works (case ignored) and gives Plus with an end date", JSON.stringify(r.data ?? r.error));
    const again = await A.s.rpc("redeem_promo", { p_code: code });
    ok(again.data?.status === "used", "the same code twice on one account: 'used'", JSON.stringify(again.data));
    const full = await B.s.rpc("redeem_promo", { p_code: code });
    ok(full.data?.status === "full", "a one-use code used up: 'full' for the next account", JSON.stringify(full.data));
    const exp = await B.s.rpc("redeem_promo", { p_code: old });
    ok(exp.data?.status === "expired", "an expired code: 'expired'", JSON.stringify(exp.data));
    const wrong = await B.s.rpc("redeem_promo", { p_code: "NOPE-NOPE-NOPE" });
    ok(wrong.data?.status === "invalid", "a wrong code: 'invalid'", JSON.stringify(wrong.data));
    const guest = await client().rpc("redeem_promo", { p_code: code });
    ok(!!guest.error || guest.data?.status === "guest", "a guest can't redeem");
    // rate limit: C tries 6 wrong codes
    let last = null;
    for (let i = 0; i < 6; i++) last = (await C.s.rpc("redeem_promo", { p_code: `WRONG-${i}-${run}` })).data;
    ok(last?.status === "rate", "6 tries in 10 minutes: 'rate'", JSON.stringify(last));
    const f = await B.s.rpc("redeem_promo", { p_code: forever });
    ok(f.data?.status === "ok" && f.data.forever === true, "a forever code gives Plus with no end", JSON.stringify(f.data));
  }

  // ---------------------------------------------------------------- my_plus, RLS, is_plus, badges
  {
    const mp = (await A.s.rpc("my_plus")).data;
    ok(mp?.plus === true && mp.sub?.source === "promo", "my_plus: A has Plus from a promo code", JSON.stringify(mp));
    const mc = (await C.s.rpc("my_plus")).data;
    ok(mc?.plus === false && mc.sub === null, "my_plus: C has no Plus", JSON.stringify(mc));
    const own = await A.s.from("subscriptions").select("user_id, source");
    ok((own.data ?? []).length === 1 && own.data[0].user_id === A.id, "A reads only A's own subscription row", JSON.stringify(own.data));
    const other = await C.s.from("subscriptions").select("*").in("user_id", [A.id, B.id]);
    ok(!other.error && (other.data ?? []).length === 0, "C can't read A's or B's subscriptions (RLS)");
    const ins = await C.s.from("subscriptions").insert({ user_id: C.id, source: "promo", plan: "forever", status: "active", external_id: "x" });
    ok(!!ins.error, "a player can't write a subscription row", ins.error?.code);
    const ids = (await C.s.rpc("plus_ids", { p_ids: [A.id, B.id, C.id] })).data ?? [];
    ok(ids.includes(A.id) && ids.includes(B.id) && !ids.includes(C.id), "plus_ids: the golden king shows for A and B, not C");
    const prof = (await C.s.rpc("get_profile", { p_id: A.id })).data;
    ok(prof === null || prof.is_plus === true, "get_profile has is_plus (A: true) when visible", JSON.stringify(prof && { is_plus: prof.is_plus }));
    const mine = (await A.s.rpc("get_profile", { p_id: A.id })).data;
    ok(mine?.is_plus === true && mine.is_dev === false, "own profile: is_plus true, is_dev false");
    const setPlus = await C.s.from("profiles").update({ is_plus: true }).eq("id", C.id).select();
    ok(!!setPlus.error, "a player can't set is_plus", setPlus.error?.code);
    const setDev = await C.s.from("profiles").update({ is_dev: true }).eq("id", C.id).select();
    ok(!!setDev.error, "a player can't set is_dev", setDev.error?.code);
    const devAv = await C.s.from("profiles").update({ avatar: "dev-king" }).eq("id", C.id).select();
    ok(!!devAv.error, "the dev-king avatar is refused for a non-developer", devAv.error?.code);
    sql(`update public.profiles set is_dev = true where id = '${C.id}'`);
    const devAv2 = await C.s.from("profiles").update({ avatar: "dev-king" }).eq("id", C.id).select("avatar");
    ok(!devAv2.error && devAv2.data?.[0]?.avatar === "dev-king", "a developer account may use the dev-king avatar", devAv2.error?.message);
    // an ended period: has_plus goes false at once, is_plus follows on the next change
    sql(`update public.subscriptions set current_period_end = now() - interval '1 minute' where user_id = '${A.id}'`);
    const after = (await A.s.rpc("my_plus")).data;
    ok(after?.plus === false, "a promo period that ran out: no Plus", JSON.stringify(after));
  }

  // ---------------------------------------------------------------- paddle-webhook
  {
    const body = JSON.stringify({ event_type: "subscription.created", occurred_at: new Date().toISOString(), data: { id: `sub_test_${run}`, status: "active", customer_id: "ctm_test", custom_data: { user_id: C.id }, billing_cycle: { interval: "month" }, current_billing_period: { ends_at: new Date(Date.now() + 30 * 864e5).toISOString() }, items: [{ price: { id: "pri_test" } }] } });
    const post = (sig) => fetch(`${URL_}/functions/v1/paddle-webhook`, { method: "POST", headers: { "Content-Type": "application/json", ...(sig ? { "Paddle-Signature": sig } : {}) }, body });
    const ts = Math.floor(Date.now() / 1000);
    ok((await post(null)).status === 401, "webhook without a signature: rejected (401)");
    ok((await post(`ts=${ts};h1=${"0".repeat(64)}`)).status === 401, "webhook with a bad signature: rejected (401)");
    ok((await post(`ts=${ts};h1=${createHmac("sha256", "not-the-secret").update(`${ts}:${body}`).digest("hex")}`)).status === 401, "webhook signed with the wrong secret: rejected");
    const before = (await C.s.from("subscriptions").select("source").eq("source", "paddle")).data ?? [];
    ok(before.length === 0, "nothing was written by the rejected webhooks");
    const secret = process.env.C67_TEST_PADDLE_SECRET;
    if (secret) {
      const r = await post(`ts=${ts};h1=${createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex")}`);
      ok(r.status === 200, "a correctly signed webhook is accepted");
      await sleep(500);
      const row = (await C.s.from("subscriptions").select("source, status, plan").eq("source", "paddle")).data ?? [];
      ok(row[0]?.status === "active" && row[0]?.plan === "monthly", "…and writes C's Paddle subscription", JSON.stringify(row));
    } else console.log("skip correctly signed webhook (set C67_TEST_PADDLE_SECRET to the dev project's PADDLE_WEBHOOK_SECRET)");
  }

  // ---------------------------------------------------------------- private live-game channel
  {
    await A.s.rpc("friend_request", { p_username: B.username });
    await B.s.rpc("friend_respond", { p_user: A.id, p_accept: true });
    const ch = await A.s.rpc("create_challenge", { p_to: B.id, p_base: 300, p_inc: 0, p_color: "white", p_rated: false });
    const game = (await B.s.rpc("accept_challenge", { p_id: ch.data })).data;
    ok(typeof game === "string", "a casual game between A and B", JSON.stringify(ch.error ?? game));
    const join = async (u) => {
      await u.s.realtime.setAuth((await u.s.auth.getSession()).data.session.access_token);
      const got = [];
      const c = u.s.channel(`game:${game}`, { config: { private: true, broadcast: { self: false } } }).on("broadcast", { event: "mv" }, ({ payload }) => got.push(payload));
      const status = await new Promise((res) => {
        const t = setTimeout(() => res("TIMEOUT"), 10000);
        c.subscribe((st) => {
          if (st === "SUBSCRIBED" || st === "CHANNEL_ERROR" || st === "CLOSED") {
            clearTimeout(t);
            res(st);
          }
        });
      });
      return { c, status, got };
    };
    const a = await join(A);
    const b = await join(B);
    const c = await join(C);
    ok(a.status === "SUBSCRIBED" && b.status === "SUBSCRIBED", "both players join the private channel game:<id>", `${a.status}/${b.status}`);
    ok(c.status !== "SUBSCRIBED", "a third player can't join it (Realtime Authorization)", c.status);
    const t0 = Date.now();
    await a.c.send({ type: "broadcast", event: "mv", payload: { ply: 0, uci: "e2e4" } });
    for (let i = 0; i < 40 && !b.got.length; i++) await sleep(50);
    ok(b.got[0]?.uci === "e2e4", "a move broadcast reaches the opponent", `${Date.now() - t0} ms`);
    ok(!("at" in (b.got[0] ?? {})), "the broadcast carries no sender time (clocks use the receiver's time)");
    if (c.status === "SUBSCRIBED") await c.c.send({ type: "broadcast", event: "mv", payload: { ply: 1, uci: "e7e5" } });
    await sleep(800);
    ok(!b.got.some((m) => m.uci === "e7e5"), "nothing from the third player reaches the game");
    for (const x of [a, b, c]) await x.c.unsubscribe();
  }
} catch (e) {
  fails++;
  console.log("FAIL " + (e?.stack ?? e));
} finally {
  if (users.length) {
    try {
      sql(`delete from public.promo_codes where note = 'v190 test';
           delete from auth.users where id in (${users.map((u) => `'${u.id}'`).join(",")});`);
      console.log("cleanup: test users and codes deleted");
    } catch (e) {
      console.log("cleanup failed: " + e.message);
    }
  }
}
console.log(fails ? `${fails} FAILED` : "all v1.9.0 backend checks passed");
process.exit(fails ? 1 : 0);
