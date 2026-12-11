// v1.8.3 browser checks (Chrome):
//  F  setup text fields (Name step: app field style, ✓ / ✗ / spinner inside the field; Email + Password match), 360x740 +
//     1280x800, light + dark, with screenshots;  G  Friends tab as a guest ("Friends" heading, text, two buttons);
//  P  puzzles: desktop focus button is the last button of the row under the board, nothing left in the side panel;
//     the row has no scroll bars and its centre is within 2 px of the board's, at 360 / 390 / 768 / 1280 / 1920;
//  C  country picker: fresh account signs in, the profile card loads (name + date), a country stays after reload, flag shows.
// Dev (default): build with the dev project first:
//    VITE_SUPABASE_URL=<dev url> VITE_SUPABASE_ANON_KEY=<dev key> npx vite build --outDir dist-e2e ; node scripts/test-v183.mjs
// Production country check only (fresh test account, confirmed and deleted again):
//    npm run build ; TARGET=prod ONLY=country node scripts/test-v183.mjs
import { preview } from "vite";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(root, "chess67-review", "v183", "shots");
mkdirSync(shots, { recursive: true });
const PROD = process.env.TARGET === "prod";
const URL_ = PROD ? "https://nklszmlsmtlrlhtniybf.supabase.co" : "https://mxjjwtahnrluwwtrosse.supabase.co";
const KEY = PROD ? "sb_publishable_ehMMQwrOBuoKlpQLq9Fx_Q_npVCZIv0" : "sb_publishable_srjyWx2FB-8CE7A9CEGN6Q_Sllyx_jR";
const server = await preview({ root, build: { outDir: PROD ? "dist" : "dist-e2e" }, preview: { port: 4193, strictPort: true }, logLevel: "error" });
const base = "http://localhost:4193";
const run = Math.random().toString(36).slice(2, 7);
const PW = "Rook-lift-" + run + "9";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0;
let fails = 0;
const ok = (c, name, extra = "") => {
  n++;
  if (!c) fails++;
  console.log(`${c ? "PASS" : "FAIL"} ${name}${!c && extra ? "  " + extra : ""}`);
};
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const want = (k) => !only || only.includes(k);
const browser = await chromium.launch({ channel: "chrome" });

async function open(w, h, { phone = false, scheme = "light", init, fresh = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1, colorScheme: scheme });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log(`  [page error] ${e.message}`));
  page.on("console", (m) => m.type() === "error" && /\[c67\]/.test(m.text()) && console.log(`  [console] ${m.text()}`));
  await page.addInitScript(
    ([init, fresh]) => {
      if (sessionStorage.getItem("c67-inited")) return;
      sessionStorage.setItem("c67-inited", "1");
      if (!fresh) {
        localStorage.setItem("c67-onboarded", "1");
        localStorage.setItem("c67-setup", JSON.stringify({ done: true }));
      }
      for (const [k, v] of Object.entries(init ?? {})) localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
    },
    [init ?? {}, fresh],
  );
  await page.goto(base + "/");
  await page.waitForSelector(".dock, .tabbar, .setup", { timeout: 20000 });
  await sleep(500);
  return { ctx, page };
}
const go = (page, pg, params) => page.evaluate(([a, b]) => window.__c67.navigate(a, b), [pg, params]);

// ------------------------------------------------------------------ F: setup fields
const fieldStyle = (page, sel) =>
  page.evaluate((sel) => {
    const e = document.querySelector(sel);
    if (!e) return null;
    const cs = getComputedStyle(e);
    return { r: cs.borderTopLeftRadius, h: Math.round(e.getBoundingClientRect().height), pl: cs.paddingLeft, fs: cs.fontSize, bw: cs.borderTopWidth, app: cs.appearance, bg: cs.backgroundColor, bc: cs.borderTopColor };
  }, sel);
if (want("fields")) {
  for (const scheme of ["light", "dark"])
    for (const [w, h] of [
      [360, 740],
      [1280, 800],
    ]) {
      const tag = `${w}x${h}-${scheme}`;
      const { ctx, page } = await open(w, h, { phone: w < 500, scheme, fresh: true, init: { "c67-test-app": "1" } });
      if (!(await page.locator(".setup[data-step=welcome]").count())) {
        ok(false, `fields ${tag}: setup shown`);
        await ctx.close();
        continue;
      }
      await page.click(".setup .btn.primary.big");
      await page.waitForSelector(".setup[data-step=picture]");
      await page.click(".setup-nav >> text=Skip");
      await page.waitForSelector(".setup[data-step=name]");
      const u = await fieldStyle(page, 'input[name="username"]');
      ok(u && u.r === "12px" && u.h >= 44 && parseFloat(u.pl) >= 10 && /^1[56]px$/.test(u.fs) && u.bw === "1px" && u.app === "none", `fields ${tag}: username uses the app field style`, JSON.stringify(u));
      await page.focus('input[name="username"]');
      await sleep(250); // after the 120 ms transition
      const f = await page.evaluate(() => getComputedStyle(document.querySelector('input[name="username"]')).boxShadow);
      ok(/ 0px 0px 0px 3px$/.test(f), `fields ${tag}: focus ring`, f);
      // invalid -> ✗
      await page.fill('input[name="username"]', "ab");
      await sleep(150);
      ok((await page.locator(".setup-state.no").count()) === 1, `fields ${tag}: too short -> ✗ in the field`);
      await page.screenshot({ path: join(shots, `name-invalid-${tag}.png`) });
      // free -> spinner then ✓
      await page.fill('input[name="username"]', `t83${run}${w}${scheme[0]}`.slice(0, 20));
      ok((await page.locator(".setup-state.wait").count()) === 1, `fields ${tag}: checking -> spinner in the field`);
      await page.waitForSelector(".setup-state.ok", { timeout: 10000 }).catch(() => {});
      ok((await page.locator(".setup-state.ok").count()) === 1, `fields ${tag}: free -> ✓ in the field`);
      const st = await page.evaluate(() => {
        const i = document.querySelector('input[name="username"]').getBoundingClientRect();
        const s = document.querySelector(".setup-state").getBoundingClientRect();
        return { inside: s.left > i.left && s.right < i.right && s.top > i.top && s.bottom < i.bottom };
      });
      ok(st.inside, `fields ${tag}: the mark sits inside the field`);
      await page.locator('input[name="username"]').blur();
      await page.screenshot({ path: join(shots, `name-ok-${tag}.png`) });
      await page.click(".setup button.btn.primary.big");
      await page.waitForSelector(".setup[data-step=email]");
      const e = await fieldStyle(page, 'input[name="email"]');
      const p = await fieldStyle(page, 'input[name="new-password"]');
      const same = (a) => a && a.r === u.r && a.h === u.h && a.pl === u.pl && a.fs === u.fs && a.bg === u.bg && a.app === "none";
      ok(same(e) && same(p), `fields ${tag}: email + password match the username field`, JSON.stringify({ e, p }));
      await page.screenshot({ path: join(shots, `email-${tag}.png`) });
      await ctx.close();
    }
}

// ------------------------------------------------------------------ G: Friends as a guest
if (want("friends")) {
  for (const [w, h, scheme] of [
    [360, 740, "light"],
    [1280, 800, "dark"],
  ]) {
    const { ctx, page } = await open(w, h, { phone: w < 500, scheme });
    await go(page, "friends");
    await page.waitForSelector(".page h1", { timeout: 10000 });
    await sleep(400);
    const g = await page.evaluate(() => ({
      h1: document.querySelector(".page h1")?.textContent?.trim(),
      txt: document.querySelector(".page .card span")?.textContent ?? "",
      btns: [...document.querySelectorAll(".page .card .btn")].map((b) => b.textContent.trim()),
    }));
    ok(g.h1 === "Friends" && /Add friends, see who's online/.test(g.txt) && g.btns.join("|") === "Create account|Sign in", `Friends guest ${w} ${scheme}: heading, text, buttons`, JSON.stringify(g));
    await page.screenshot({ path: join(shots, `friends-guest-${w}-${scheme}.png`) });
    await ctx.close();
  }
}

// ------------------------------------------------------------------ P: puzzle row + desktop focus button
if (want("puzzles")) {
  for (const scheme of ["light", "dark"])
    for (const w of [360, 390, 768, 1280, 1920]) {
      const phone = w < 500;
      const h = phone ? 800 : w === 768 ? 1024 : w === 1920 ? 1080 : 800;
      const tag = `${w}x${h} ${scheme}`;
      const { ctx, page } = await open(w, h, { phone, scheme });
      await go(page, "puzzles", { tab: "rated", key: "r" + Date.now() });
      await sleep(1500);
      const c = await page.evaluate(() => {
        const row = document.querySelector(".puz-actions:not(.compact)");
        const board = document.querySelector(".board-cg")?.getBoundingClientRect();
        if (!row || !board) return null;
        const els = [row, ...row.querySelectorAll(".btn"), ...row.querySelectorAll(".btn > span")];
        const scroll = els.filter((e) => e.scrollWidth > e.clientWidth + 0.5 || e.scrollHeight > e.clientHeight + 0.5).map((e) => e.className);
        const anc = [];
        for (let e = row.parentElement; e && e !== document.body; e = e.parentElement) {
          const cs = getComputedStyle(e);
          if (/(auto|scroll)/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 0.5) anc.push(e.className);
        }
        const r = row.getBoundingClientRect();
        const btns = [...row.querySelectorAll(".btn")];
        const last = btns[btns.length - 1];
        const fb = row.querySelector(".focus-btn")?.getBoundingClientRect();
        return {
          scroll,
          anc,
          dx: Math.abs(r.left + r.width / 2 - (board.left + board.width / 2)),
          below: r.top >= board.bottom - 1,
          inRow: !!fb,
          lastIsFocus: !!last?.classList.contains("focus-btn"),
          square: fb ? Math.abs(fb.width - fb.height) <= 1 : null,
          acts: btns.map((b) => b.dataset.act || "focus").join(","),
          panelFocus: document.querySelectorAll(".focus-btn").length - (fb ? 1 : 0),
          pageScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          mobile: !!document.querySelector(".board-page.mobile"),
        };
      });
      if (!c) {
        ok(false, `puzzles ${tag}: row present`);
        await ctx.close();
        continue;
      }
      ok(!c.scroll.length && !c.anc.length && !c.pageScroll, `puzzles ${tag}: no scroll bars`, JSON.stringify(c));
      ok(c.dx <= 2 && c.below, `puzzles ${tag}: row centred under the board (off by ${c.dx.toFixed(1)})`);
      if (!c.mobile) ok(c.inRow && c.lastIsFocus && c.square && c.panelFocus === 0 && c.acts === "hint,solution,next,focus", `puzzles ${tag}: focus button last in the row, square, none in the panel`, JSON.stringify(c));
      else ok(!c.inRow, `puzzles ${tag}: phone layout unchanged (focus button by the status box)`, JSON.stringify(c));
      if (w === 1280 || w === 1920 || w === 360) await page.screenshot({ path: join(shots, `puzzles-${w}-${scheme}.png`) });
      if (w === 1280 && scheme === "light") {
        await page.click(".puz-actions .focus-btn");
        await sleep(700);
        ok((await page.locator(".focus-exit").count()) === 1, `puzzles ${tag}: the row's focus button opens focus mode`);
        await page.click(".focus-exit");
        await sleep(300);
      }
      await ctx.close();
    }
}

// ------------------------------------------------------------------ C: country picker (fresh account)
const sbExe = join(root, "node_modules", "@supabase", "cli-windows-x64", "bin", "supabase.exe");
const sql = (q) => spawnSync(sbExe, ["db", "query", "--remote=nklszmlsmtlrlhtniybf", "--yes", q], { encoding: "utf8" });
if (want("country")) {
  const s = createClient(URL_, KEY, { auth: { persistSession: false } });
  const name = `c67t${run}`;
  const email = PROD ? `maximilian.kny1+c67v183${run}@gmail.com` : `c67v183-${run}@example.com`;
  const { error } = await s.auth.signUp({ email, password: PW, options: { data: { username: name, avatar: "N-y", terms: "yes" } } });
  ok(!error, `country: test account created (${PROD ? "production" : "dev"})`, error?.message);
  if (PROD) {
    // production confirms emails: mark only this test account as confirmed
    const r = sql(`update auth.users set email_confirmed_at = now() where email = '${email}' and email_confirmed_at is null`);
    ok(r.status === 0, "country: test account confirmed", r.stderr?.slice(-300));
  }
  const { ctx, page } = await open(1280, 800);
  await go(page, "account");
  await page.waitForSelector('input[name="login"]');
  await page.fill('input[name="login"]', name);
  await page.fill('input[name="password"]', PW);
  await page.click("form button.btn.primary.big");
  await page.waitForSelector("text=Your account", { timeout: 20000 }).catch(() => {});
  await page.waitForSelector(".account-page h2 .ellipsis", { timeout: 15000 }).catch(() => {});
  const card = await page.evaluate(() => ({
    name: document.querySelector(".account-page h2 .ellipsis")?.textContent,
    since: document.querySelector(".account-page .card .muted.small")?.textContent ?? "",
    err: !!document.querySelector(".profile-error"),
  }));
  ok(card.name === name && /\d{4}/.test(card.since) && !card.err, "country: profile card shows the name and the date", JSON.stringify(card));
  await page.selectOption('select[name="country"]', "AL");
  await sleep(1500);
  ok((await page.inputValue('select[name="country"]')) === "AL" && (await page.locator("h2 .flag").count()) === 1, "country: Albania stays selected, flag next to the name");
  await page.screenshot({ path: join(shots, `account-${PROD ? "prod" : "dev"}-1280-light.png`) });
  await page.reload();
  await page.waitForSelector(".dock");
  await go(page, "account");
  await page.waitForSelector(".account-page h2 .ellipsis", { timeout: 15000 }).catch(() => {});
  await sleep(1500);
  ok((await page.inputValue('select[name="country"]')) === "AL" && (await page.locator("h2 .flag").count()) === 1, "country: still Albania after reload");
  // profile load failure: Retry card, select disabled
  await page.route("**/rest/v1/rpc/get_profile*", (r) => r.fulfill({ status: 403, contentType: "application/json", body: '{"code":"42501","message":"permission denied for function get_profile"}' }));
  await page.evaluate(() => localStorage.removeItem("c67-account"));
  await page.reload();
  await page.waitForSelector(".dock");
  await go(page, "account");
  await page.waitForSelector(".profile-error", { timeout: 15000 }).catch(() => {});
  ok((await page.locator(".profile-error").count()) === 1 && (await page.locator('select[name="country"]').isDisabled()), "load error: \"Couldn't load your profile\" + Retry, country select disabled");
  await page.screenshot({ path: join(shots, "account-load-error-1280-light.png") });
  await page.unroute("**/rest/v1/rpc/get_profile*");
  await page.click(".profile-error .btn");
  await page.waitForSelector(".account-page h2 .ellipsis", { timeout: 15000 }).catch(() => {});
  ok((await page.locator(".account-page h2 .ellipsis").count()) === 1 && !(await page.locator('select[name="country"]').isDisabled()), "load error: Retry loads the profile");
  await ctx.close();
  // delete the test account
  const { error: e2 } = await s.auth.signInWithPassword({ email, password: PW });
  const del = e2 ? { error: e2 } : await s.functions.invoke("delete-account", { body: {} });
  ok(!del.error, "country: test account deleted", String(del.error?.message ?? ""));
}

await browser.close();
server.httpServer.close();
console.log(`\nv1.8.3 browser checks: ${n - fails}/${n} passed`);
process.exit(fails ? 1 : 0);
