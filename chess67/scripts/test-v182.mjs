// v1.8.2 browser checks (Chrome, against the chess67-dev Supabase project; e-mail confirmation is off there):
//  1+2 settings + board survive tab switches (20x), syncs, a reload and sign out / in;  3 country picker (desktop+phone);
//  4 Esc doesn't leave focus mode;  5 portrait windows get the phone layout;  6 Sev follows the chess.com rating;
//  7 seven tabs fit at 360 px (44 px targets, no overflow);  8 puzzle buttons: no scroll bars, centred on the board,
//  Hint / Solution / Next in Rated and Themes incl. fast taps;  B the first-start setup on a fresh profile (+ screenshots).
// Build first:  VITE_SUPABASE_URL=<dev url> VITE_SUPABASE_ANON_KEY=<dev key> npx vite build --outDir dist-e2e
// Run:          node scripts/test-v182.mjs [outDir]   (puzzle shots: web-test-shots/v182/, setup shots: chess67-review/v182/shots/)
import { preview } from "vite";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(root, "chess67-review", "v182", "shots");
const pzShots = process.argv[2] || join(root, "web-test-shots", "v182");
mkdirSync(shots, { recursive: true });
mkdirSync(pzShots, { recursive: true });
const DEV_URL = "https://mxjjwtahnrluwwtrosse.supabase.co";
const DEV_KEY = "sb_publishable_srjyWx2FB-8CE7A9CEGN6Q_Sllyx_jR";
const server = await preview({ root, build: { outDir: "dist-e2e" }, preview: { port: 4192, strictPort: true }, logLevel: "error" });
const base = "http://localhost:4192";
const run = Math.random().toString(36).slice(2, 7);
const PW = "Bishop-pair-" + run + "7";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0;
let fails = 0;
const ok = (c, name, extra = "") => {
  n++;
  if (!c) fails++;
  console.log(`${c ? "ok  " : "FAIL"} ${name}${!c && extra ? "  " + extra : ""}`);
};
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const want = (k) => !only || only.includes(k);
const browser = await chromium.launch({ channel: "chrome" });
const accounts = [];

async function open(w, h, { phone = false, scheme = "light", init } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1, colorScheme: scheme });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log(`  [page error] ${e.message}`));
  await page.addInitScript((init) => {
    if (sessionStorage.getItem("c67-inited")) return;
    sessionStorage.setItem("c67-inited", "1");
    localStorage.setItem("c67-onboarded", "1");
    for (const [k, v] of Object.entries(init ?? {})) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
  }, init ?? {});
  await page.goto(base + "/");
  await page.waitForSelector(".dock, .tabbar, .setup", { timeout: 20000 });
  await sleep(500);
  return { ctx, page };
}
const go = (page, pg, params) => page.evaluate(([a, b]) => window.__c67.navigate(a, b), [pg, params]);
const settings = (page) => page.evaluate(() => window.__c67.settings());

// ------------------------------------------------------------------ B: the first-start setup (fresh profile) + screenshots
async function setupFlow(w, h, scheme, signUp) {
  const phone = w < 500;
  const { ctx, page } = await open(w, h, { phone, scheme, init: { "c67-test-app": "1" } });
  const tag = `${w}x${h}-${scheme}`;
  const shot = (s) => page.screenshot({ path: join(shots, `setup-${s}-${tag}.png`) });
  ok(await page.locator(".setup[data-step=welcome]").count(), `setup: welcome on a fresh profile (${tag})`);
  await shot("1-welcome");
  await page.click("text=Create account");
  await page.waitForSelector(".setup[data-step=picture]");
  await shot("2-picture");
  await page.click(".setup-nav >> text=Skip");
  await page.waitForSelector(".setup[data-step=name]");
  const name = `s${run}${w}${scheme[0]}${accounts.length}`;
  await page.fill('input[name="username"]', name);
  await page.waitForSelector(".setup-state.ok", { timeout: 10000 }).catch(() => {});
  ok(await page.locator(".setup-state.ok").count(), `setup: free name gets a tick (${tag})`);
  await shot("3-name");
  if (signUp && w >= 1000 && accounts.length) {
    // a taken name: "Taken, try ..." with free ideas
    await page.fill('input[name="username"]', "admin_test");
    await page.fill('input[name="username"]', accounts[0].username);
    await page.waitForSelector(".setup-ideas .chip", { timeout: 12000 }).catch(() => {});
    const ideas = await page.locator(".setup-ideas .chip").count();
    ok(ideas >= 2 && ideas <= 3, `setup: taken name shows 2-3 free ideas (${ideas})`);
    await shot("3b-taken");
    await page.fill('input[name="username"]', name);
    await page.waitForSelector(".setup-state.ok", { timeout: 10000 });
  }
  await page.click(".setup button.btn.primary.big");
  await page.waitForSelector(".setup[data-step=email]");
  const email = `c67e2e+${name}@example.com`;
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="new-password"]', PW);
  const btn = page.locator(".setup form button.btn.primary.big");
  const disabledBefore = await btn.isDisabled();
  await page.check(".setup .check-row input");
  ok(disabledBefore && !(await btn.isDisabled()), `setup: Create account needs the Terms box (${tag})`);
  if (phone) {
    // the keyboard must not cover the field: the focused field is inside the visible area
    await page.focus('input[name="new-password"]');
    await sleep(700);
    const r = await page.locator('input[name="new-password"]').boundingBox();
    ok(r && r.y >= 0 && r.y + r.height <= h, `setup: password field visible at ${tag}`);
  }
  await shot("4-email");
  if (signUp) {
    await btn.click();
    await page.waitForSelector(".setup[data-step=done]", { timeout: 20000 });
    await shot("5-done");
    accounts.push({ username: name, email });
    await page.click("text=Open Chess 67");
    await page.waitForSelector(".dock, .tabbar");
    const setupState = await page.evaluate(() => JSON.parse(localStorage.getItem("c67-setup") || "{}"));
    ok(setupState.done === true, `setup: done is remembered (${tag})`);
    await page.reload();
    await page.waitForSelector(".dock, .tabbar");
    ok(!(await page.locator(".setup").count()), `setup: not shown again after it's done (${tag})`);
  }
  return { ctx, page, name, email };
}

if (want("setup")) {
  // Not now x3 -> gone; offline -> note
  {
    const { ctx, page } = await open(1280, 800, { init: { "c67-test-app": "1" } });
    for (let i = 1; i <= 3; i++) {
      ok(await page.locator(".setup[data-step=welcome]").count(), `Not now: setup shown on start ${i}`);
      await page.click(".setup-notnow");
      await page.waitForSelector(".dock");
      await page.reload();
      await page.waitForSelector(".dock, .setup");
      await sleep(300);
    }
    ok(!(await page.locator(".setup").count()), "after 3x Not now: no more setup on start");
    await ctx.close();
    const off = await open(1280, 800, { init: { "c67-test-app": "1" } });
    await off.ctx.setOffline(true);
    await off.page.reload().catch(() => {});
    await off.page.waitForSelector(".setup, .dock", { timeout: 15000 }).catch(() => {});
    ok(await off.page.locator(".setup:has-text(\"You're offline\")").count(), "offline first start: \"You're offline\" note");
    await off.page.screenshot({ path: join(shots, "setup-0-offline-1280x800-light.png") });
    await off.ctx.close();
  }
  for (const scheme of ["light", "dark"])
    for (const [w, h] of [
      [1280, 800],
      [360, 740],
    ]) {
      const r = await setupFlow(w, h, scheme, true);
      await r.ctx.close();
    }
}

// ------------------------------------------------------------------ 1 + 2: settings survive syncs, tabs, reload, sign out / in
if (want("settings")) {
  const { ctx, page, name } = await setupFlow(1280, 800, "light", true);
  await sleep(3000);
  await page.evaluate(() => window.__c67.syncNow()); // the account now holds the defaults
  await go(page, "settings", { section: "profile" });
  await page.waitForSelector('input[name="displayName"]');
  await page.fill('input[name="displayName"]', "Max Tester");
  await page.locator('input[name="displayName"]').blur();
  await go(page, "settings", { section: "custom" });
  await page.waitForSelector(".theme-swatch");
  await page.locator(".theme-swatch").nth(6).click(); // purple
  await page.locator(".piece-opt").nth(2).click(); // merida (v1.9.0: maestro was removed)
  const want1 = await settings(page);
  ok(want1.displayName === "Max Tester" && want1.boardTheme === "purple" && want1.pieceSet === "merida", "changed: name, board, pieces", JSON.stringify([want1.displayName, want1.boardTheme, want1.pieceSet]));
  const same = (s) => s.displayName === "Max Tester" && s.boardTheme === "purple" && s.pieceSet === "merida";
  // 2: switch tabs 20 times (Play -> Puzzles -> More/Board editor ...), with syncs in between
  const tabs = ["play", "puzzles", "more", "friends", "learn", "review", "home"];
  for (let i = 0; i < 20; i++) {
    await page.click(`.dock button[data-sec="${tabs[i % tabs.length]}"]`);
    if (i % 7 === 2) await go(page, "editor");
    if (i % 5 === 0) await page.evaluate(() => window.__c67.syncNow());
    await sleep(150);
  }
  await page.evaluate(() => window.__c67.syncNow());
  await sleep(500);
  ok(same(await settings(page)), "20 tab switches + syncs: board theme, pieces and name stay");
  await page.reload();
  await page.waitForSelector(".dock");
  await sleep(2500);
  await page.evaluate(() => window.__c67.syncNow());
  ok(same(await settings(page)), "after reload + sync: everything stays");
  // sign out and in again
  await go(page, "account");
  await page.click("button:has-text('Sign out')");
  await sleep(1500);
  ok(same(await settings(page)), "signed out: settings stay on the device");
  await page.waitForSelector('input[name="login"]');
  await page.fill('input[name="login"]', name);
  await page.fill('input[name="password"]', PW);
  await page.click("form button.btn.primary.big");
  await page.waitForSelector("text=Your account", { timeout: 20000 }).catch(() => {});
  await sleep(3000);
  await page.evaluate(() => window.__c67.syncNow());
  ok(same(await settings(page)), "signed in again + sync: everything stays");
  // 3: country picker on the profile (desktop)
  await go(page, "account");
  await page.waitForSelector('select[name="country"]');
  await page.selectOption('select[name="country"]', "DE");
  await sleep(1500);
  ok((await page.inputValue('select[name="country"]')) === "DE" && (await page.locator("h2 .flag").count()) === 1, "country: DE chosen, flag shown");
  await page.reload();
  await page.waitForSelector(".dock");
  await go(page, "account");
  await page.waitForSelector('select[name="country"]');
  await sleep(2500);
  ok((await page.inputValue('select[name="country"]')) === "DE", "country: still DE after reload (saved in profiles)");
  const cookies = await ctx.storageState();
  await ctx.close();
  // 3: phone
  const ph = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: cookies });
  const pp = await ph.newPage();
  await pp.goto(base + "/");
  await pp.waitForSelector(".tabbar");
  await go(pp, "account");
  await pp.waitForSelector('select[name="country"]');
  await sleep(1500);
  await pp.selectOption('select[name="country"]', "AT");
  await sleep(1500);
  await pp.reload();
  await pp.waitForSelector(".tabbar");
  await go(pp, "account");
  await pp.waitForSelector('select[name="country"]');
  await sleep(2500);
  ok((await pp.inputValue('select[name="country"]')) === "AT", "country on a phone: AT saved and still there after reload");
  await ph.close();
}

// ------------------------------------------------------------------ 4: Esc
if (want("esc")) {
  const { ctx, page } = await open(1280, 800);
  await go(page, "puzzles");
  await page.waitForSelector(".focus-btn");
  await page.click(".focus-btn");
  await sleep(600);
  ok((await page.evaluate(() => window.__c67.focusState().on)) === true, "focus mode on");
  await page.keyboard.press("Escape");
  await sleep(600);
  ok((await page.evaluate(() => window.__c67.focusState().on)) === true, "Esc doesn't leave focus / fullscreen");
  await page.click(".focus-exit");
  await sleep(400);
  ok((await page.evaluate(() => window.__c67.focusState().on)) === false, "the exit button leaves");
  await ctx.close();
}

// ------------------------------------------------------------------ 5 + 7: portrait layout, seven tabs
if (want("layout")) {
  for (const [w, h, phone] of [
    [1080, 1920, false],
    [800, 1280, false],
    [600, 1000, false],
    [360, 740, true],
    [375, 812, true],
    [1280, 800, false],
  ]) {
    const { ctx, page } = await open(w, h, { phone });
    const portrait = h > w || w <= 760;
    for (const pg of ["home", "puzzles", "play", "friends", "more"]) {
      await go(page, pg);
      await sleep(500);
      const m = await page.evaluate(() => {
        const nav = document.querySelector(".tabbar, .dock");
        const btns = [...(nav?.querySelectorAll("button") ?? [])].map((b) => b.getBoundingClientRect());
        const board = document.querySelector(".board-cg")?.getBoundingClientRect();
        return {
          tabbar: !!document.querySelector(".tabbar"),
          overflowX: document.documentElement.scrollWidth - innerWidth,
          n: btns.length,
          minW: Math.min(...btns.map((b) => b.width)),
          minH: Math.min(...btns.map((b) => b.height)),
          navOverflow: nav ? nav.scrollWidth - nav.clientWidth : 0,
          right: Math.max(...btns.map((b) => b.right)),
          board: board ? board.width : 0,
          labels: [...(nav?.querySelectorAll("button > span:not(.nav-badge)") ?? [])].filter((s) => getComputedStyle(s).display !== "none").length,
        };
      });
      const tag = `${w}x${h} ${pg}`;
      ok(m.tabbar === portrait, `${tag}: ${portrait ? "phone" : "desktop"} layout`, JSON.stringify(m));
      ok(m.overflowX <= 0, `${tag}: nothing wider than the window`, String(m.overflowX));
      if (pg === "home") {
        ok(m.n === 7 && m.navOverflow <= 0 && m.right <= w, `${w}x${h}: 7 tabs, no overflow`, JSON.stringify(m));
        ok(m.minW >= 44 && m.minH >= 44, `${w}x${h}: tab targets >= 44 px (${Math.round(m.minW)}x${Math.round(m.minH)})`);
        if (w < 380) ok(m.labels === 0, `${w}px: icons only (labels under 380 px hidden)`);
        else ok(m.labels === 7, `${w}px: labels shown`);
        await page.screenshot({ path: join(pzShots, `layout-${w}x${h}.png`) });
      }
      if (pg === "puzzles" && portrait) ok(Math.abs(m.board - w) <= 4, `${tag}: board edge to edge (${Math.round(m.board)})`);
    }
    await ctx.close();
  }
}

// ------------------------------------------------------------------ 6: Sev follows the chess.com rating
if (want("sev")) {
  const { ctx, page } = await open(1280, 800, {
    init: {
      "c67:settings": { chessComUser: "testuser", chessComRating: "rapid" },
      "c67:ccrating": { r: { user: "testuser", at: Date.now(), rapid: 1450, blitz: 1300, bullet: 1200 } },
      "c67:play": { rating: 820, ratingGames: 30, elo: 1200 },
    },
  });
  await page.route("https://api.chess.com/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ chess_rapid: { last: { rating: 1450 } }, chess_blitz: { last: { rating: 1300 } } }) }));
  await go(page, "play");
  await page.waitForSelector(".sev-rating-src");
  await sleep(500);
  const txt = await page.textContent(".sev-rating-src");
  ok(/chess\.com/.test(txt) && txt.includes("1450"), `Play setup: "${txt.trim()}"`);
  ok((await page.textContent(".elo-display")).trim() === "1500", "Sev's level = chess.com 1450 + 50 = 1500 (not the Sev rating 820)");
  await page.click(".chip >> text=800");
  await go(page, "home");
  await go(page, "play");
  await sleep(400);
  ok((await page.textContent(".elo-display")).trim() === "800", "a level picked by hand stays");
  await page.screenshot({ path: join(pzShots, "sev-chesscom.png") });
  await ctx.close();
}

// ------------------------------------------------------------------ 8: puzzle buttons
async function rowCheck(page, tag) {
  return page.evaluate(() => {
    const row = document.querySelector(".puz-actions:not(.compact)");
    const board = document.querySelector(".board-cg")?.getBoundingClientRect();
    if (!row || !board) return null;
    const els = [row, ...row.querySelectorAll(".btn"), ...row.querySelectorAll(".btn > span")];
    const scroll = els.filter((e) => e.scrollWidth > e.clientWidth + 0.5 || e.scrollHeight > e.clientHeight + 0.5).map((e) => e.className + ":" + e.scrollWidth + "/" + e.clientWidth + "," + e.scrollHeight + "/" + e.clientHeight);
    // scroll bars around the row: any scrollable ancestor that actually overflows
    const anc = [];
    for (let e = row.parentElement; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (/(auto|scroll)/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 0.5) anc.push(e.className);
    }
    const r = row.getBoundingClientRect();
    const hs = [...row.querySelectorAll(".btn")].map((b) => Math.round(b.getBoundingClientRect().height));
    const gaps = [...row.querySelectorAll(".btn")].map((b) => b.getBoundingClientRect()).map((b, i, a) => (i ? Math.round(b.left - a[i - 1].right) : null)).filter((x) => x != null);
    return { scroll, anc, dx: Math.abs(r.left + r.width / 2 - (board.left + board.width / 2)), hs, gaps, below: r.top >= board.bottom - 1 };
  });
}
if (want("puzzles")) {
  for (const scheme of ["light", "dark"])
    for (const w of [360, 390, 768, 1280, 1920]) {
      const phone = w < 500;
      const h = phone ? 800 : w === 768 ? 1024 : w === 1920 ? 1080 : 800;
      const { ctx, page } = await open(w, h, { phone, scheme });
      for (const mode of ["rated", "daily", "mine", "themes", "rush", "streak"]) {
        await go(page, "puzzles", { tab: mode, key: mode + Date.now() });
        await sleep(1400);
        const tag = `${mode} ${w}x${h} ${scheme}`;
        const c = await rowCheck(page, tag);
        await page.screenshot({ path: join(pzShots, `puz-${mode}-${w}-${scheme}.png`) });
        if (!c) {
          ok(mode === "rush" || mode === "streak" || mode === "mine", `${tag}: button row present`, "missing");
          continue;
        }
        ok(!c.scroll.length && !c.anc.length, `${tag}: no scroll bars`, JSON.stringify(c));
        ok(c.dx <= 2 && c.below, `${tag}: row centred under the board (off by ${c.dx.toFixed(1)})`);
        ok(new Set(c.hs).size === 1 && new Set(c.gaps).size <= 1, `${tag}: equal heights + even gaps`, JSON.stringify(c));
        // fullscreen (focus mode) row
        if (mode === "rated" && scheme === "light") {
          await page.click(".focus-btn");
          await sleep(700);
          const f = await page.evaluate(() => {
            const row = document.querySelector(".puz-actions.compact");
            const els = row ? [row, ...row.querySelectorAll(".btn"), ...row.querySelectorAll(".btn > span")] : [];
            return { has: !!row, scroll: els.filter((e) => e.scrollWidth > e.clientWidth + 0.5 || e.scrollHeight > e.clientHeight + 0.5).length };
          });
          ok(f.has && !f.scroll, `${tag}: focus mode row, no scroll bars`, JSON.stringify(f));
          await page.screenshot({ path: join(pzShots, `puz-focus-${w}-${scheme}.png`) });
          await page.click(".focus-exit");
          await sleep(400);
        }
      }
      await ctx.close();
    }

}
if (want("pzb")) {
  // behaviour: Rated and Themes, phone and desktop
  const puz = (page) => page.evaluate(() => ({ p: window.__c67puzzle, st: window.__c67puzzleStatus, hint: window.__c67hint }));
  const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("c67:puzzles") || "{}"));
  const waitTurn = (page) => page.waitForFunction(() => window.__c67puzzleStatus === "turn", null, { timeout: 8000 });
  async function sq(page, s, white) {
    const r = await page.locator(".board-cg cg-board").first().boundingBox();
    let f = s.charCodeAt(0) - 97;
    let rank = Number(s[1]);
    if (!white) {
      f = 7 - f;
      rank = 9 - rank;
    }
    return { x: r.x + ((f + 0.5) * r.width) / 8, y: r.y + ((8 - rank + 0.5) * r.height) / 8 };
  }
  async function play(page, uci) {
    // the player has the side that doesn't move first in the puzzle's position (the opponent's move starts it)
    const white = (await page.evaluate(() => window.__c67puzzle.fen.split(" ")[1])) === "b";
    const a = await sq(page, uci.slice(0, 2), white);
    const b = await sq(page, uci.slice(2, 4), white);
    await page.mouse.click(a.x, a.y);
    await sleep(80);
    await page.mouse.click(b.x, b.y);
  }
  for (const [w, h, phone] of [
    [390, 844, true],
    [1280, 800, false],
  ]) {
    const { ctx, page } = await open(w, h, { phone });
    const tap = (act) => page.click(`.puz-actions:not(.compact) [data-act="${act}"]`);
    for (const mode of ["rated", "themes"]) {
      const tag = `${mode} ${w}`;
      await go(page, "puzzles", { tab: mode, key: "b" + mode + w });
      if (mode === "themes") {
        await sleep(800);
        const chip = page.locator(".theme-chip, .themes .chip, .theme-grid button").first();
        if (await chip.count()) await chip.click();
      }
      // find a puzzle with at least two moves for the player
      for (let i = 0; i < 30; i++) {
        await waitTurn(page);
        const { p } = await puz(page);
        if (p.moves.length >= 4) break;
        await tap("next");
        if (mode === "rated") await page.click('[data-act="skip-confirm"]');
        await sleep(400);
      }
      await waitTurn(page);
      const before = await store(page);
      let { p } = await puz(page);
      // Hint: 1st press = the piece, 2nd = the target too
      await tap("hint");
      await sleep(150);
      ok((await page.locator(".sq-hl.hint").count()) === 1 && !(await page.locator(".sq-hl.hint-to").count()), `${tag}: Hint 1 shows the piece to move`);
      await tap("hint");
      await sleep(150);
      ok((await page.locator(".sq-hl.hint").count()) === 2 && (await page.locator(".sq-hl.hint-to").count()) === 1, `${tag}: Hint 2 shows the target square too`);
      await play(page, p.moves[1]);
      await sleep(900); // the opponent's reply (420 ms)
      await waitTurn(page);
      ok((await page.locator(".sq-hl.hint").count()) === 0, `${tag}: next step starts without old highlights`);
      await tap("hint");
      await sleep(150);
      ok((await page.locator(".sq-hl.hint").count()) === 1, `${tag}: Hint works on the 2nd step of the puzzle`);
      // finish it: play the rest of the moves
      for (let k = 3; k < p.moves.length; k += 2) {
        await play(page, p.moves[k]);
        await sleep(700);
      }
      await page.waitForFunction(() => window.__c67puzzleStatus === "solved", null, { timeout: 8000 }).catch(() => {});
      const after = await store(page);
      ok((await puz(page)).st === "solved", `${tag}: solved`);
      if (mode === "rated") ok(after.rating === before.rating, `${tag}: solved with hint = no rating gain (${before.rating} -> ${after.rating})`);
      ok((await page.textContent(".puzzle-status")).includes("with help"), `${tag}: "Solved (with help)"`);
      ok(!(await page.locator('.puz-actions:not(.compact) [data-act="next"]').isDisabled()), `${tag}: Next enabled after the end`);
      // Next: a new puzzle right away; fast repeated taps load one puzzle only
      const seen0 = (await store(page)).seen.length;
      await page.locator('.puz-actions:not(.compact) [data-act="next"]').click({ clickCount: 1 });
      await page.locator('.puz-actions:not(.compact) [data-act="next"]').click().catch(() => {});
      await page.locator('.puz-actions:not(.compact) [data-act="next"]').click().catch(() => {});
      await sleep(250);
      if (mode === "rated" && (await page.locator('[data-act="skip-confirm"]').count())) await page.click("text=Keep solving");
      const s1 = await store(page);
      const cur = await puz(page);
      ok(cur.p.id !== p.id && s1.seen.length - seen0 === 1, `${tag}: Next loads one new puzzle (3 fast taps -> ${s1.seen.length - seen0})`);
      await waitTurn(page);
      ok((await page.locator(".sq-hl").count()) === 0, `${tag}: new puzzle without old highlights`);
      // Solution: plays the answer, counts as failed once, enables Next
      p = (await puz(page)).p;
      const r0 = (await store(page)).rating;
      await tap("solution");
      await sleep(200);
      ok((await puz(page)).st === "failed", `${tag}: Solution marks the puzzle failed`);
      await tap("solution").catch(() => {});
      await sleep(700 * p.moves.length);
      const r1 = (await store(page)).rating;
      if (mode === "rated" || mode === "themes") ok(r1 < r0 && (await store(page)).history.filter((x) => x.id === p.id).length === 1, `${tag}: rating loss once (${r0} -> ${r1})`);
      ok(!(await page.locator('.puz-actions:not(.compact) [data-act="next"]').isDisabled()), `${tag}: Next enabled after Solution`);
      await tap("next");
      await waitTurn(page);
      // Next before the end
      const p2 = (await puz(page)).p;
      const r2 = (await store(page)).rating;
      await tap("next");
      await sleep(300);
      if (mode === "rated") {
        ok((await page.locator('[data-act="skip-confirm"]').count()) === 1, `${tag}: skipping asks "Skip? Counts as a loss"`);
        await page.screenshot({ path: join(pzShots, `puz-skip-ask-${w}.png`) });
        await page.click('[data-act="skip-confirm"]');
        await sleep(400);
        ok((await puz(page)).p.id !== p2.id && (await store(page)).rating < r2, `${tag}: skip loads the next puzzle and counts as a loss`);
      } else {
        ok((await puz(page)).p.id !== p2.id && !(await page.locator('[data-act="skip-confirm"]').count()), `${tag}: skip loads the next puzzle straight away`);
      }
    }
    await ctx.close();
  }
}

// ------------------------------------------------------------------ clean up the test accounts
for (const a of accounts) {
  try {
    const s = createClient(DEV_URL, DEV_KEY, { auth: { persistSession: false } });
    const { error } = await s.auth.signInWithPassword({ email: a.email, password: PW });
    if (!error) await s.functions.invoke("delete-account", { body: {} });
  } catch {}
}
await browser.close();
server.httpServer.close();
console.log(`\nv1.8.2 browser checks: ${n - fails}/${n} passed`);
process.exit(fails ? 1 : 0);
