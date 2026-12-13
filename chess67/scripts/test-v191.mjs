// v1.9.1 browser checks + screenshots -> chess67-review/v191/shots/
// Build first against the dev project:  npx vite build --mode development --outDir dist-e2e
// Then: node scripts/test-v191.mjs   (ONLY=online,sev,setup,sweep)
//  online: two accounts play a rated game: flags + centred pictures on both bars (both colours, light + dark), the
//          expected +/- before the game, no takeback button, switching to Settings keeps the game (bar with clocks,
//          pings go on, the opponent's move is there on return), engine pages locked ("Finish your game first").
//  sev:    a game vs Sev survives switching pages (bar -> back to the same game).
//  setup:  custom clock + Chess960 vs Sev (a 960 start on the board).
//  sweep:  every page at 360 / 768 / 1280, light + dark: no sideways overflow, nothing past the right edge, no page
//          errors; screenshots of each.
import { preview } from "vite";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(root, "chess67-review", "v191", "shots");
mkdirSync(join(shots, "sweep"), { recursive: true });
const PROD = process.env.TARGET === "prod";
const URL_ = PROD ? "https://nklszmlsmtlrlhtniybf.supabase.co" : "https://mxjjwtahnrluwwtrosse.supabase.co";
const KEY = PROD ? "sb_publishable_ehMMQwrOBuoKlpQLq9Fx_Q_npVCZIv0" : "sb_publishable_srjyWx2FB-8CE7A9CEGN6Q_Sllyx_jR";
const BASE = process.env.BASE_URL;
const server = BASE ? null : await preview({ root, build: { outDir: PROD ? "dist" : "dist-e2e" }, preview: { port: 4197, strictPort: true }, logLevel: "error" });
const base = BASE ?? "http://localhost:4197";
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
const errors = [];

async function open(w, h, { scheme = "light" } = {}) {
  const phone = w < 500;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: 1, colorScheme: scheme });
  await ctx.addInitScript(() => {
    if (sessionStorage.getItem("c67-init")) return;
    sessionStorage.setItem("c67-init", "1");
    localStorage.setItem("c67-setup", JSON.stringify({ done: true }));
    localStorage.setItem("c67:play", JSON.stringify({ skillDismissed: true }));
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${w} ${scheme} [${page.__pg ?? "start"}]: ${e.message} ${(e.stack || "").split("\n").slice(1, 3).join(" ")}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource|favicon|ERR_|net::|status of 4\d\d|YouTube|youtube/i.test(m.text())) errors.push(`${w} ${scheme} console: ${m.text().slice(0, 160)}`);
  });
  await page.goto(base + "/");
  await page.waitForSelector(".dock, .tabbar", { timeout: 25000 });
  await sleep(400);
  return { ctx, page };
}

const made = [];
async function account(tag, country) {
  const s = createClient(URL_, KEY, { auth: { persistSession: false } });
  const name = `c67u${run}${tag}`;
  const email = PROD ? `maximilian.kny1+c67v191${run}${tag}@gmail.com` : `c67v191-${run}${tag}@example.com`;
  const { data, error } = await s.auth.signUp({ email, password: PW, options: { data: { username: name, avatar: tag === "a" ? "N-y" : "Q-b", terms: "yes" } } });
  if (error) throw new Error("sign-up " + error.message);
  // production asks for an e-mail confirmation: confirm the test account by SQL, then sign in (deleted at the end)
  if (PROD) {
    spawnSync(join(root, "node_modules", "@supabase", "cli-windows-x64", "bin", "supabase.exe"), ["db", "query", "--remote=nklszmlsmtlrlhtniybf", "--yes", `update auth.users set email_confirmed_at = now() where email = '${email}' and email_confirmed_at is null`], { encoding: "utf8" });
    await s.auth.signInWithPassword({ email, password: PW });
  }
  const a = { s, name, email, id: data.user.id };
  made.push(a);
  if (country) await s.from("profiles").update({ country }).eq("id", a.id);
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
    await sleep(61000);
  }
  throw new Error("sign-in failed");
}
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
const waitPly = (page, k, ms = 10000) => page.waitForFunction((k) => Number(document.body.dataset.livePly) >= k, k, { timeout: ms, polling: 50 });

/** avatar picture centred in its circle, and the flag next to the name, on both bars */
async function barCheck(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll(".player-bar")].map((bar) => {
      const box = bar.querySelector(".avatar")?.getBoundingClientRect();
      const img = bar.querySelector(".avatar .pl-avatar img, .avatar .dev-avatar svg")?.getBoundingClientRect();
      const circle = bar.querySelector(".avatar .pl-avatar, .avatar .dev-avatar")?.getBoundingClientRect();
      const flag = bar.querySelector(".flag");
      const name = bar.querySelector(".name")?.getBoundingClientRect();
      const fr = flag?.getBoundingClientRect();
      return {
        dx: box && img ? Math.abs(box.left + box.width / 2 - (img.left + img.width / 2)) : 99,
        dy: box && img ? Math.abs(box.top + box.height / 2 - (img.top + img.height / 2)) : 99,
        fill: box && circle ? Math.abs(box.width - circle.width) + Math.abs(box.height - circle.height) : 99,
        flag: !!flag && !!fr && fr.width > 8 && flag.complete && flag.naturalWidth > 0,
        flagNear: !!fr && !!name && fr.left >= name.right - 1 && fr.left - name.right < 80 && Math.abs(fr.top + fr.height / 2 - (name.top + name.height / 2)) < 8,
      };
    }),
  );
}

// ------------------------------------------------------------------ online
if (want("online")) {
  const A = await account("a", "AT");
  const B = await account("b", "BG");
  await A.s.rpc("friend_request", { p_username: B.name });
  await B.s.rpc("friend_respond", { p_user: A.id, p_accept: true });
  const { data: cid } = await A.s.rpc("create_challenge", { p_to: B.id, p_base: 600, p_inc: 0, p_color: "white", p_rated: true });
  const { data: gid } = await B.s.rpc("accept_challenge", { p_id: cid });
  const pa = await open(1280, 800);
  const pb = await open(390, 844, { scheme: "dark" });
  await signIn(pa.page, A.name);
  await signIn(pb.page, B.name);
  for (const p of [pa.page, pb.page]) {
    await go(p, "online", { gameId: gid });
    await p.waitForSelector(".board-cg cg-board", { timeout: 20000 });
  }
  await sleep(2500);
  for (const [p, label] of [
    [pa.page, "desktop light, white"],
    [pb.page, "phone dark, black"],
  ]) {
    const bars = await barCheck(p);
    ok(bars.length === 2 && bars.every((b) => b.dx <= 1 && b.dy <= 1), `0.1 avatars centred in their circles (${label})`, JSON.stringify(bars));
    ok(bars.every((b) => b.fill <= 1), `0.1 the avatar fills the round slot (${label})`);
    ok(bars.every((b) => b.flag && b.flagNear), `0.1 both flags show next to the names (${label})`, JSON.stringify(bars));
    const st = await p.locator('[data-testid="stakes"]').textContent().catch(() => "");
    ok(/\+20/.test(st) && /20/.test(st), `A: expected rating change shown before the game: "${st}" (${label})`);
    ok((await p.locator("button:has-text('Takeback')").count()) === 0, `C3: no takeback button in a rated game (${label})`);
  }
  await pa.page.screenshot({ path: join(shots, "online-desktop-light.png") });
  await pb.page.screenshot({ path: join(shots, "online-phone-dark.png") });
  // the other colours / modes too
  const pa2 = await open(390, 844, { scheme: "light" });
  await signIn(pa2.page, A.name);
  await go(pa2.page, "online", { gameId: gid });
  await pa2.page.waitForSelector(".board-cg cg-board", { timeout: 20000 });
  await sleep(1500);
  const bars2 = await barCheck(pa2.page);
  ok(bars2.every((b) => b.dx <= 1 && b.dy <= 1 && b.flag && b.flagNear), "0.1 phone light, white: centred + flags", JSON.stringify(bars2));
  await pa2.page.screenshot({ path: join(shots, "online-phone-light.png") });
  await pa2.ctx.close();
  const pb2 = await open(1280, 800, { scheme: "dark" });
  await signIn(pb2.page, B.name);
  await go(pb2.page, "online", { gameId: gid });
  await pb2.page.waitForSelector(".board-cg cg-board", { timeout: 20000 });
  await sleep(1500);
  const bars3 = await barCheck(pb2.page);
  ok(bars3.every((b) => b.dx <= 1 && b.dy <= 1 && b.flag && b.flagNear), "0.1 desktop dark, black: centred + flags", JSON.stringify(bars3));
  await pb2.page.screenshot({ path: join(shots, "online-desktop-dark.png") });
  await pb2.ctx.close();

  // B: switch pages mid-game
  await clickMove(pa.page, "e2e4");
  await waitPly(pb.page, 1);
  await clickMove(pb.page, "e7e5");
  await waitPly(pa.page, 2);
  await go(pa.page, "settings");
  await sleep(800);
  ok((await pa.page.locator('[data-testid="game-bar"]').count()) === 1, "B: 'Game in progress' bar on Settings");
  const clk = await pa.page.locator(".gb-clock").allTextContents();
  ok(clk.length === 2 && clk.every((c) => /\d:\d\d/.test(c)), `B: the bar shows both clocks (${clk.join(" / ")})`);
  await pa.page.screenshot({ path: join(shots, "gamebar-settings-desktop.png") });
  await clickMove(pb.page, "g8f6").catch(() => {}); // not B's turn: nothing happens
  // White's turn: A is away; B waits. Now A comes back after 20 s, while B pings and A's session keeps pinging too
  await sleep(20000);
  const { data: pres } = await B.s.from("game_presence").select("user_id, seen_at").eq("game_id", gid);
  const seenA = pres?.find((r) => r.user_id === A.id);
  ok(seenA && Date.now() - Date.parse(seenA.seen_at) < 12000, "B: still connected while on another page (pings go on)", seenA ? `${Date.now() - Date.parse(seenA.seen_at)} ms ago` : "no row");
  const claim = await B.s.functions.invoke("game-action", { body: { game: gid, action: "claim-disconnect" } });
  const cj = await claim.error?.context?.json?.().catch(() => null);
  ok((cj?.error ?? claim.data?.error) === "opponent_connected", "B: the opponent can't claim the game while you're on another page", JSON.stringify(cj ?? claim.data));
  for (const pg of ["puzzles", "analysis", "learn"]) {
    await go(pa.page, pg);
    await sleep(500);
    ok(/Finish your game first/.test(await pa.page.textContent("main")), `B: ${pg} locked during the game`);
  }
  await go(pa.page, "friends");
  await sleep(500);
  ok(!/Finish your game first/.test(await pa.page.textContent("main")), "B: Friends stays usable");
  // the opponent moves while we're away: there when we come back
  await clickMove(pa.page, "g1f3").catch(() => {});
  await pa.page.click('[data-testid="game-bar"]');
  await pa.page.waitForSelector(".board-cg cg-board", { timeout: 10000 });
  await clickMove(pa.page, "g1f3");
  await waitPly(pb.page, 3);
  await go(pa.page, "more");
  await clickMove(pb.page, "b8c6");
  await sleep(1500);
  const barTxt = await pa.page.locator('[data-testid="game-bar"]').textContent();
  ok(/Your move/.test(barTxt), "B: the bar says 'Your move' after the opponent moved");
  await pa.page.click('[data-testid="game-bar"]');
  await waitPly(pa.page, 4, 5000).catch(() => {});
  ok(Number(await pa.page.evaluate(() => document.body.dataset.livePly)) === 4, "B: the opponent's move is on the board on return");
  const { data: g } = await A.s.from("games").select("status").eq("id", gid).single();
  ok(g.status === "active", "B: the game is still running after all the page switches");
  await A.s.functions.invoke("game-action", { body: { game: gid, action: "abort" } });
  await A.s.functions.invoke("game-action", { body: { game: gid, action: "resign" } });
  await pa.ctx.close();
  await pb.ctx.close();
}

// ------------------------------------------------------------------ vs Sev survives page switches
if (want("sev")) {
  const { ctx, page } = await open(1280, 800);
  await page.evaluate(() => (window.__c67botDelay = 0));
  await go(page, "play");
  await page.click("button.btn.primary.big.wide");
  await page.waitForSelector(".board-cg cg-board", { timeout: 15000 });
  await sleep(600);
  const white = !(await page.locator(".board-cg.orientation-black, .board-cg .orientation-black").count());
  if (white) await clickMove(page, "e2e4");
  else {
    await sleep(4000);
    await clickMove(page, "e7e5");
  }
  await sleep(4000);
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem("c67:current") || "null")?.moves?.length ?? 0);
  await go(page, "settings");
  await sleep(600);
  ok((await page.locator('[data-testid="game-bar"]').count()) === 1, "Sev: 'Game in progress · vs Sev' bar on Settings");
  await page.click('[data-testid="game-bar"]');
  await sleep(1500);
  const moves = await page.locator(".moves .move, .move-list .move").count();
  ok(before >= 1 && moves >= before, `Sev: back on the board with the same game (${before} moves saved, ${moves} shown)`);
  await page.screenshot({ path: join(shots, "sev-resumed.png") });
  await ctx.close();
}

// ------------------------------------------------------------------ custom clock + Chess960 vs Sev
if (want("setup"))
  for (const [w, h, scheme] of [
    [1280, 800, "light"],
    [360, 780, "dark"],
  ]) {
    const { ctx, page } = await open(w, h, { scheme });
    await go(page, "play");
    await sleep(500);
    await page.click(".seg button:has-text('Custom')");
    await page.fill('[data-testid="tc-base"]', "7");
    await page.fill('[data-testid="tc-inc"]', "4");
    await page.click(".seg button:has-text('Chess960')");
    await page.fill('[data-testid="n960"]', "0");
    await page.screenshot({ path: join(shots, `setup-custom-960-${w}-${scheme}.png`), fullPage: true });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(over <= 1, `setup: no sideways overflow (${w} ${scheme})`, String(over));
    await page.click("button.btn.primary.big.wide");
    await page.waitForSelector(".board-cg cg-board", { timeout: 15000 });
    await sleep(800);
    const pieces = await page.evaluate(() => document.querySelectorAll(".board-cg cg-board piece:not(.ghost)").length);
    const time = await page.locator(".clock").first().textContent();
    ok(pieces === 32 && /7:00/.test(time ?? ""), `setup: 960 game started with a 7+4 clock (${time}, ${pieces} pieces)`);
    const back = await page.evaluate(() => JSON.parse(localStorage.getItem("c67:current") || "null")?.startFen ?? "");
    ok(!back || back.startsWith("bbqnnrkr/"), "setup: the start is position #0 (BBQNNRKR)", back);
    await page.screenshot({ path: join(shots, `play-960-${w}-${scheme}.png`) });
    await ctx.close();
  }

// ------------------------------------------------------------------ sweep
if (want("sweep")) {
  const SW = await account("s", "DE");
  const PAGES = [
    ["home"],
    ["courses"],
    ["courses", { lesson: "b-rules-1" }, "lesson"],
    ["puzzles"],
    ["play"],
    ["online"],
    ["lichess"],
    ["analysis", { pgn: '[Event "?"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 *' }, "analysis"],
    ["library"],
    ["friends"],
    ["account"],
    ["plus"],
    ["settings"],
    ["more"],
    ["editor"],
  ];
  for (const [w, h] of (process.env.SWEEP_ONE ? [[1280, 800]] : [
    [360, 760],
    [768, 1024],
    [1280, 800],
  ]))
    for (const scheme of process.env.SWEEP_ONE ? ["light"] : ["light", "dark"]) {
      const { ctx, page } = await open(w, h, { scheme });
      await signIn(page, SW.name);
      const problems = [];
      for (const [pg, params, label] of PAGES) {
        page.__pg = label ?? pg;
        await go(page, pg, params);
        await sleep(pg === "analysis" || pg === "puzzles" || pg === "home" ? 1500 : 800);
        const r = await page.evaluate(() => {
          const W = innerWidth;
          const over = document.documentElement.scrollWidth - W;
          const past = [];
          for (const e of document.querySelectorAll("main *")) {
            const b = e.getBoundingClientRect();
            if (b.width === 0 || b.height === 0) continue;
            if (getComputedStyle(e).position === "fixed") continue;
            // inside a horizontal scroller (chips rows, move bars) is fine
            let p = e.parentElement;
            let scroller = false;
            while (p && p !== document.body) {
              const cs = getComputedStyle(p);
              if (/(auto|scroll|hidden)/.test(cs.overflowX)) {
                scroller = true;
                break;
              }
              p = p.parentElement;
            }
            if (!scroller && (b.right > W + 1 || b.left < -1)) past.push(`${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]} ${Math.round(b.left)}..${Math.round(b.right)}`);
          }
          return { over, past: past.slice(0, 5) };
        });
        if (r.over > 1 || r.past.length) problems.push(`${label ?? pg}: overflow ${r.over}px ${r.past.join("; ")}`);
        await page.screenshot({ path: join(shots, "sweep", `${label ?? pg}-${w}-${scheme}.png`), fullPage: w > 500 });
      }
      ok(!problems.length, `sweep ${w} ${scheme}: nothing wider than the screen on ${PAGES.length} pages`, problems.join(" | "));
      await ctx.close();
    }
}

ok(!errors.length, "no page errors / console errors", errors.slice(0, 8).join(" | "));
for (const a of made) {
  const { error } = await a.s.functions.invoke("delete-account", { body: {} });
  if (error) console.log(`  could not delete ${a.name}: ${error.message}`);
}
await browser.close();
server?.httpServer.close();
console.log(fails ? `${fails} FAILED` : "v1.9.1 browser checks: all passed");
process.exit(fails ? 1 : 0);
