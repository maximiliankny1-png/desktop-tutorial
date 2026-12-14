// v1.8.4 browser checks (Chrome):
//  clean    a brand-new profile: empty chess.com / lichess / name fields, the new defaults (Green, Classic, Soft felt 40%)
//  skill    "How well do you play chess?": Home card (names only), a pick sets Sev's level + rating, "Not now"; the app
//           setup step; screenshots 360x740 + 1280x800, light + dark -> chess67-review/v184/shots/
//  accounts A changes board, pieces, sound, name, chess.com name, signs out: the guest sees the defaults; B signs in and
//           sees the defaults; A signs in again and gets A's data back (same browser profile = same device)
//  online   two players, 20 fast moves: both boards equal after every move, no move shown twice or rolled back, own move
//           at once, opponent latency measured (target < 500 ms)
// Dev (default): VITE_SUPABASE_URL=<dev url> VITE_SUPABASE_ANON_KEY=<dev key> npx vite build --outDir dist-e2e ; node scripts/test-v184.mjs
// Production (online + accounts with fresh test accounts, confirmed by SQL, deleted afterwards):
//    npm run build ; TARGET=prod ONLY=online,accounts node scripts/test-v184.mjs
import { preview } from "vite";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(root, "chess67-review", "v184", "shots");
mkdirSync(shots, { recursive: true });
const PROD = process.env.TARGET === "prod";
const URL_ = PROD ? "https://nklszmlsmtlrlhtniybf.supabase.co" : "https://mxjjwtahnrluwwtrosse.supabase.co";
const KEY = PROD ? "sb_publishable_ehMMQwrOBuoKlpQLq9Fx_Q_npVCZIv0" : "sb_publishable_srjyWx2FB-8CE7A9CEGN6Q_Sllyx_jR";
const server = await preview({ root, build: { outDir: PROD ? "dist" : "dist-e2e" }, preview: { port: 4194, strictPort: true }, logLevel: "error" });
const base = "http://localhost:4194";
const run = Math.random().toString(36).slice(2, 7);
const PW = "Rook-lift-" + run + "9";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, name, extra = "") => {
  if (!c) fails++;
  console.log(`${c ? "PASS" : "FAIL"} ${name}${extra ? "  " + extra : ""}`);
};
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const want = (k) => !only || only.includes(k);
const browser = await chromium.launch({ channel: "chrome" });
const go = (page, pg, params) => page.evaluate(([a, b]) => window.__c67.navigate(a, b), [pg, params]);
const settings = (page) => page.evaluate(() => window.__c67.settings());

/** a fresh browser profile (nothing in localStorage), like a new visitor */
async function open(w, h, { scheme = "light", phone = false, app = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1, colorScheme: scheme });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log(`  [page error] ${e.message}`));
  if (app) await page.addInitScript(() => sessionStorage.getItem("i") || (sessionStorage.setItem("i", "1"), localStorage.setItem("c67-test-app", "1")));
  await page.goto(base + "/");
  await page.waitForSelector(".dock, .tabbar, .setup", { timeout: 20000 });
  await sleep(400);
  return { ctx, page };
}

// ------------------------------------------------------------------ clean profile
if (want("clean")) {
  const { ctx, page } = await open(1280, 800);
  const s = await settings(page);
  ok(s.chessComUser === "" && s.lichessUser === "" && s.displayName === "" && s.avatarImage === "", "clean: chess.com, lichess, name and picture are empty", JSON.stringify([s.chessComUser, s.lichessUser, s.displayName]));
  ok(s.boardTheme === "green" && s.pieceSet === "cburnett" && s.moveSound === "4_soft_felt" && s.volume === 0.4, "clean: Green board, Classic pieces, Soft felt at 40%", JSON.stringify([s.boardTheme, s.pieceSet, s.moveSound, s.volume]));
  ok(s.appearance === "auto" && s.music === true && s.musicVolume === 0.25 && s.autoQueen === false && s.showDests === true && s.reviewDepth === 14 && s.analysisLines === 3, "clean: Match device, music 25%, auto-queen off, dots on, Normal engine, 3 lines");
  await go(page, "import");
  await page.waitForSelector(".page input", { timeout: 10000 });
  const field = await page.locator(".page input").first().inputValue();
  ok(field === "", "clean: the chess.com search box is empty", JSON.stringify(field));
  await page.screenshot({ path: join(shots, "clean-import-1280-light.png") });
  await go(page, "play");
  await page.waitForSelector(".board-cg cg-board", { timeout: 15000 });
  await sleep(600);
  const piece = await page.evaluate(() => getComputedStyle(document.querySelector(".board-cg piece.white.king, cg-board piece.king.white")).backgroundImage);
  ok(/cburnett/.test(piece), "clean: the board shows the Classic pieces", piece.slice(0, 80));
  await page.screenshot({ path: join(shots, "clean-default-board-1280-light.png") });
  await ctx.close();
}

// ------------------------------------------------------------------ skill question
if (want("skill")) {
  for (const [w, h, phone] of [[360, 740, true], [1280, 800, false]])
    for (const scheme of ["light", "dark"]) {
      const { ctx, page } = await open(w, h, { scheme, phone });
      const card = page.locator('[data-testid="skill-card"]');
      ok((await card.count()) === 1, `skill: the Home card shows on a first visit (${w}x${h} ${scheme})`);
      const txt = await card.textContent();
      ok(/How well do you play chess\?/.test(txt) && !/\d{3}/.test(txt) && (await card.locator(".skill-btn").count()) === 6, `skill: six names, no numbers (${w} ${scheme})`);
      await card.scrollIntoViewIfNeeded();
      await page.screenshot({ path: join(shots, `skill-home-${w}-${scheme}.png`) });
      if (w === 1280 && scheme === "light") {
        await card.locator('.skill-btn[data-skill="400"]').click();
        await sleep(200);
        const p = await page.evaluate(() => window.__c67.play());
        ok(p.skill === 400 && p.elo === 400 && p.rating === 400, "skill: 'Decent chesser' sets Sev to 400 and the starting rating to 400", JSON.stringify([p.skill, p.elo, p.rating]));
        ok((await card.count()) === 0, "skill: the card is gone after the pick");
        await page.reload();
        await page.waitForSelector(".dock");
        ok((await page.locator('[data-testid="skill-card"]').count()) === 0, "skill: still gone after a reload");
        await go(page, "settings", { section: "gameplay" });
        await page.waitForSelector(".skill-grid", { timeout: 10000 });
        ok((await page.locator('.skill-grid .skill-btn.on[data-skill="400"]').count()) === 1, "skill: Settings shows the pick (names only) and can change it");
        await page.locator(".skill-grid").scrollIntoViewIfNeeded();
        await page.screenshot({ path: join(shots, "skill-settings-1280-light.png") });
        await page.locator('.skill-grid .skill-btn[data-skill="100"]').click();
        ok((await page.evaluate(() => window.__c67.play().elo)) === 100, "skill: Sev can go down to 100");
      }
      if (w === 360 && scheme === "light") {
        await card.locator("text=Not now").click();
        ok((await page.locator('[data-testid="skill-card"]').count()) === 0, "skill: a guest can dismiss the card");
      }
      await ctx.close();
    }
  // the app's quick setup: the skill step after the name
  for (const [w, h, phone] of [[360, 740, true], [1280, 800, false]])
    for (const scheme of ["light", "dark"]) {
      const { ctx, page } = await open(w, h, { scheme, phone, app: true });
      await page.waitForSelector(".setup", { timeout: 10000 });
      await page.click(".setup >> text=Create account");
      await page.click('.setup button.btn.primary.big:has-text("Next"), .setup button.btn.primary.big');
      await page.fill('.setup input[name="username"], .setup input', `sk${run}${w}${scheme[0]}`);
      await sleep(1500);
      await page.click('.setup form button.btn.primary.big');
      await page.waitForSelector('.setup[data-step="skill"]', { timeout: 10000 }).catch(() => {});
      ok((await page.locator('.setup[data-step="skill"] .skill-btn').count()) === 6, `skill: the app setup asks after the name (${w} ${scheme})`);
      await page.screenshot({ path: join(shots, `skill-setup-${w}-${scheme}.png`) });
      await ctx.close();
    }
}

// ------------------------------------------------------------------ helpers for accounts
const sbExe = join(root, "node_modules", "@supabase", "cli-windows-x64", "bin", "supabase.exe");
const sql = (q) => spawnSync(sbExe, ["db", "query", "--remote=nklszmlsmtlrlhtniybf", "--yes", q], { encoding: "utf8" });
const made = [];
async function account(tag) {
  const s = createClient(URL_, KEY, { auth: { persistSession: false } });
  const name = `c67t${run}${tag}`;
  const email = PROD ? `maximilian.kny1+c67v184${run}${tag}@gmail.com` : `c67v184-${run}${tag}@example.com`;
  const { data, error } = await s.auth.signUp({ email, password: PW, options: { data: { username: name, avatar: "N-y", terms: "yes" } } });
  if (error) throw new Error("sign-up " + error.message);
  if (PROD) sql(`update auth.users set email_confirmed_at = now() where email = '${email}' and email_confirmed_at is null`);
  await s.auth.signInWithPassword({ email, password: PW });
  const a = { s, name, email, id: data.user.id };
  made.push(a);
  return a;
}
async function signIn(page, name) {
  await go(page, "account");
  await page.waitForSelector('input[name="login"]', { timeout: 15000 });
  await page.fill('input[name="login"]', name);
  await page.fill('input[name="password"]', PW);
  for (let i = 0; i < 3; i++) {
    await page.click("form button.btn.primary.big");
    await page.waitForSelector(".account-grid, .form-error", { timeout: 20000 });
    if (await page.locator(".account-grid").count()) return;
    const err = await page.textContent(".form-error");
    if (!/Too many/i.test(err)) throw new Error("sign-in: " + err);
    console.log("  (sign-in rate limit: waiting a minute)");
    await sleep(61000);
  }
  throw new Error("sign-in failed");
}
async function signOut(page) {
  await go(page, "account");
  await page.click("text=Sign out");
  await page.waitForSelector('input[name="login"]', { timeout: 15000 });
  await sleep(500);
}
const until = async (f, ms = 15000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (await f()) return true;
    await sleep(300);
  }
  return false;
};

// ------------------------------------------------------------------ accounts on one device
if (want("accounts")) {
  const A = await account("a");
  const B = await account("b");
  const { ctx, page } = await open(1280, 800);
  await signIn(page, A.name);
  await page.evaluate(() =>
    window.__c67.setSettings({ boardTheme: "blue", pieceSet: "merida", moveSound: "9_minimal_click", volume: 0.9, displayName: "Alice A", chessComUser: "alice_cc", appearance: "dark" }),
  );
  await page.evaluate(() => localStorage.setItem("c67:chesscom", JSON.stringify({ data: { user: "alice_cc", fetchedAt: Date.now(), name: "Alice" } })));
  await page.evaluate(() => window.__c67.syncNow());
  await sleep(1000);
  const { data: aRow } = await A.s.from("user_data").select("value").eq("user_id", A.id).eq("key", "settings").maybeSingle();
  ok(aRow?.value?.chessComUser === "alice_cc" && aRow?.value?.boardTheme === "blue", "accounts: A's changes reached A's account", JSON.stringify(aRow?.value ?? null).slice(0, 160));
  await signOut(page);
  let s = await settings(page);
  ok(s.boardTheme === "green" && s.pieceSet === "cburnett" && s.moveSound === "4_soft_felt" && s.volume === 0.4 && s.displayName === "" && s.chessComUser === "", "accounts: after A signs out the guest sees the defaults", JSON.stringify([s.boardTheme, s.pieceSet, s.displayName, s.chessComUser]));
  ok(s.appearance === "dark", "accounts: the device's appearance stays");
  ok((await page.evaluate(() => localStorage.getItem("c67:chesscom"))) === null && (await page.evaluate(() => localStorage.getItem("c67-sync-owner"))) === null, "accounts: A's chess.com card and owner mark are gone");
  await go(page, "import");
  await page.waitForSelector(".page input");
  ok((await page.locator(".page input").first().inputValue()) === "", "accounts: the guest's chess.com box is empty");
  await signIn(page, B.name);
  await sleep(2500);
  console.log("  after B signs in:", JSON.stringify(await page.evaluate(() => window.__c67.syncState())));
  s = await settings(page);
  ok(s.boardTheme === "green" && s.pieceSet === "cburnett" && s.displayName === "" && s.chessComUser === "" && s.volume === 0.4, "accounts: B sees the defaults, never A's", JSON.stringify([s.boardTheme, s.pieceSet, s.displayName, s.chessComUser]));
  const { data: bRow } = await B.s.from("user_data").select("value").eq("user_id", B.id).eq("key", "settings").maybeSingle();
  ok(!bRow || (bRow.value.chessComUser ?? "") === "", "accounts: nothing of A was uploaded into B's account", JSON.stringify(bRow?.value?.chessComUser));
  const { data: other } = await B.s.from("user_data").select("user_id").eq("user_id", A.id);
  ok((other ?? []).length === 0, "accounts: B can't read A's rows (RLS)");
  await signOut(page);
  await signIn(page, A.name);
  const back = await until(async () => (await settings(page)).chessComUser === "alice_cc");
  const { data: aRow2 } = await A.s.from("user_data").select("value").eq("user_id", A.id).eq("key", "settings").maybeSingle();
  ok(back, "accounts: A signs in again and gets A's data back", JSON.stringify(aRow2?.value ?? null).slice(0, 200) + " sync=" + JSON.stringify(await page.evaluate(() => window.__c67.syncState())));
  s = await settings(page);
  ok(s.boardTheme === "blue" && s.pieceSet === "merida" && s.moveSound === "9_minimal_click" && s.displayName === "Alice A", "accounts: A's board, pieces, sound and name are back", JSON.stringify([s.boardTheme, s.pieceSet, s.moveSound, s.displayName]));
  await ctx.close();
}

// ------------------------------------------------------------------ online: 20 fast moves
const LINE = ["e2e4", "e7e5", "g1f3", "b8c6", "f1b5", "a7a6", "b5a4", "g8f6", "e1g1", "f8e7", "f1e1", "b7b5", "a4b3", "d7d6", "c2c3", "e8g8", "h2h3", "c6b8", "d2d4", "b8d7"];
async function sq(page, s) {
  const r = await page.locator(".board-cg cg-board").first().boundingBox();
  const black = await page.locator(".board-cg.orientation-black, .board-cg .orientation-black").count();
  let f = s.charCodeAt(0) - 97;
  let rank = Number(s[1]);
  if (black) {
    f = 7 - f;
    rank = 9 - rank;
  }
  return { x: r.x + ((f + 0.5) * r.width) / 8, y: r.y + ((8 - rank + 0.5) * r.height) / 8 };
}
async function clickMove(page, uci) {
  const a = await sq(page, uci.slice(0, 2));
  await page.mouse.click(a.x, a.y);
  const b = await sq(page, uci.slice(2, 4));
  await page.mouse.click(b.x, b.y);
}
const ply = (page) => page.evaluate(() => Number(document.body.dataset.livePly ?? -1));
const waitPly = (page, k, ms = 10000) => page.waitForFunction((k) => Number(document.body.dataset.livePly) >= k, k, { timeout: ms, polling: 5 });
if (want("online")) {
  const A = await account("w");
  const B = await account("k");
  await A.s.rpc("friend_request", { p_username: B.name });
  await B.s.rpc("friend_respond", { p_user: A.id, p_accept: true });
  const { data: cid, error: ce } = await A.s.rpc("create_challenge", { p_to: B.id, p_base: 600, p_inc: 0, p_color: "white", p_rated: false });
  if (ce) console.log("  challenge:", ce.message);
  const { data: gid, error: ge } = await B.s.rpc("accept_challenge", { p_id: cid });
  if (ge) console.log("  accept:", ge.message);
  const pa = await open(1100, 800);
  const pb = await open(1100, 800);
  await signIn(pa.page, A.name);
  await signIn(pb.page, B.name);
  for (const p of [pa.page, pb.page]) {
    await go(p, "online", { gameId: gid });
    await p.waitForSelector(".board-cg cg-board", { timeout: 20000 });
    // every value the live board shows, in order (moves shown twice or rolled back show up here)
    await p.evaluate(() => {
      window.__plyLog = [document.body.dataset.livePly];
      new MutationObserver(() => {
        const v = document.body.dataset.livePly;
        if (v !== window.__plyLog[window.__plyLog.length - 1]) window.__plyLog.push(v);
      }).observe(document.body, { attributes: true, attributeFilter: ["data-live-ply"] });
    });
  }
  await sleep(2500); // the channel subscribes, the edge function warms up
  const lat = [];
  const own = [];
  let equal = true;
  for (let i = 0; i < LINE.length; i++) {
    const [me, them] = i % 2 === 0 ? [pa.page, pb.page] : [pb.page, pa.page];
    const t0 = Date.now();
    await clickMove(me, LINE[i]);
    await waitPly(me, i + 1, 3000).catch(() => {});
    own.push(Date.now() - t0);
    await waitPly(them, i + 1, 10000).catch(() => {});
    lat.push(Date.now() - t0);
    const [fa, fb] = await Promise.all([pa.page.evaluate(() => document.body.dataset.liveFen), pb.page.evaluate(() => document.body.dataset.liveFen)]);
    if (fa !== fb) equal = false;
  }
  ok(equal, "online: both boards show the same position after every move");
  ok((await ply(pa.page)) === 20 && (await ply(pb.page)) === 20, "online: 20 moves on both boards");
  const sorted = [...lat].sort((a, b) => a - b);
  const med = sorted[10];
  const p90 = sorted[17];
  ok(Math.max(...own) < 400, "online: your own move shows at once", `max ${Math.max(...own)} ms (includes the two clicks)`);
  ok(med < 500, `online: the opponent sees the move in < 500 ms (${PROD ? "production" : "dev"})`, `median ${med} ms, p90 ${p90} ms, max ${Math.max(...lat)} ms`);
  console.log(`  latencies (ms): ${lat.join(" ")}`);
  await sleep(17000); // the 15 s safety poll and the server's copies arrive: nothing may jump back
  for (const [p, n] of [[pa.page, "white"], [pb.page, "black"]]) {
    const log = (await p.evaluate(() => window.__plyLog)).map(Number);
    const mono = log.every((v, i) => i === 0 || v === log[i - 1] + 1);
    ok(mono && log[log.length - 1] === 20, `online: ${n} never showed a move twice or rolled one back`, mono ? "" : log.join(","));
  }
  const { data: g } = await A.s.from("games").select("ply, moves").eq("id", gid).single();
  ok(g.ply === 20 && g.moves.join() === LINE.join(), "online: the server stored all 20 moves in order");
  await A.s.rpc("game_ping", { p_game: gid });
  await A.s.functions.invoke("game-action", { body: { game: gid, action: "resign" } });
  await pa.ctx.close();
  await pb.ctx.close();
}

// ------------------------------------------------------------------ clean up
for (const a of made) {
  const { error } = await a.s.functions.invoke("delete-account", { body: {} });
  if (error) console.log(`  could not delete ${a.name}: ${error.message}`);
}
await browser.close();
server.httpServer.close();
console.log(fails ? `${fails} FAILED` : "v1.8.4 browser checks: all passed");
process.exit(fails ? 1 : 0);
