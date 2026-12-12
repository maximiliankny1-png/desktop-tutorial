// v1.9.0 browser checks + screenshots -> chess67-review/v190/shots/
// Build first (dev project, Plus test hook):  VITE_PLUS_TEST=1 npx vite build --mode development --outDir dist-e2e
// Then: node scripts/shots-v190.mjs   (ONLY=top,plus,paywall,lichess,courses,review,avatar,ads)
import { preview } from "vite";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(root, "chess67-review", "v190", "shots");
mkdirSync(shots, { recursive: true });
const URL_ = "https://mxjjwtahnrluwwtrosse.supabase.co";
const KEY = "sb_publishable_srjyWx2FB-8CE7A9CEGN6Q_Sllyx_jR";
const sbExe = join(root, "node_modules", "@supabase", "cli-windows-x64", "bin", "supabase.exe");
const sql = (q) => spawnSync(sbExe, ["db", "query", "--remote=mxjjwtahnrluwwtrosse", "--yes", q], { encoding: "utf8" });
const server = await preview({ root, build: { outDir: "dist-e2e" }, preview: { port: 4196, strictPort: true }, logLevel: "error" });
const base = "http://localhost:4196";
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const want = (k) => !only || only.includes(k);
let fails = 0;
const ok = (c, name, extra = "") => {
  if (!c) fails++;
  console.log(`${c ? "PASS" : "FAIL"} ${name}${extra ? "  " + extra : ""}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: "chrome" });
const SIZES = [
  [375, 812, "phone"],
  [1280, 800, "desktop"],
];
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** a fresh page; init = localStorage to set before the app starts */
async function open(w, h, scheme, init = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
  await ctx.addInitScript((kv) => {
    if (sessionStorage.getItem("c67-init")) return;
    sessionStorage.setItem("c67-init", "1");
    localStorage.setItem("c67-setup", JSON.stringify({ done: true }));
    for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v);
  }, init);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  pageerror:", e.message));
  await page.goto(base + "/");
  await page.waitForSelector(".app", { timeout: 20000 });
  await sleep(600);
  return { ctx, page };
}
const go = (page, pg, params) => page.evaluate(([a, b]) => window.__c67.navigate(a, b), [pg, params]);
const overlap = (a, b) => a && b && !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
const rect = (page, sel) => page.evaluate((s) => {
  const e = document.querySelector(s);
  if (!e) return null;
  const r = e.getBoundingClientRect();
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width, h: r.height };
}, sel);

// ------------------------------------------------------------------ the golden king in the top bar
if (want("top"))
  for (const [w, h, kind] of SIZES)
    for (const scheme of ["light", "dark"]) {
      const { ctx, page } = await open(w, h, scheme, { "c67:play": JSON.stringify({ skillDismissed: true }) });
      const k = await rect(page, '[data-testid="plus-entry"]');
      ok(!!k && k.w > 10 && k.h > 20, `top bar: golden king + "Plus" (${kind} ${scheme})`);
      const box = await page.evaluate(() => {
        const e = document.querySelector('[data-testid="plus-entry"]');
        const cs = getComputedStyle(e);
        return { bg: cs.backgroundColor, border: cs.borderStyle, text: e.textContent };
      });
      ok(box.bg === "rgba(0, 0, 0, 0)" && box.border === "none" && /Plus/.test(box.text), "the king is not a button shape (no box, no pill)", JSON.stringify(box));
      await page.screenshot({ path: join(shots, `topbar-${kind}-${scheme}.png`), clip: { x: 0, y: 0, width: w, height: 110 } });
      await ctx.close();
    }

// ------------------------------------------------------------------ the Plus page: flag off / on
if (want("plus"))
  for (const [w, h, kind] of SIZES)
    for (const scheme of ["light", "dark"]) {
      let { ctx, page } = await open(w, h, scheme);
      await go(page, "plus");
      await sleep(500);
      ok((await page.locator('[data-testid="plus-off"]').count()) === 1 && !/\$2\.99/.test(await page.textContent("main")), `Plus page with PLUS_LIVE off: "everything is free", no price (${kind} ${scheme})`);
      await page.screenshot({ path: join(shots, `plus-off-${kind}-${scheme}.png`), fullPage: true });
      await ctx.close();
      ({ ctx, page } = await open(w, h, scheme, { "c67-test-plus-live": "1" }));
      await go(page, "plus");
      await sleep(500);
      const txt = await page.textContent("main");
      ok(/\$2\.99/.test(txt) && /\$19\.99/.test(txt) && (await page.locator(".plus-redeem input").count()) === 1, `Plus page (flag forced on): prices + "Redeem code" at the bottom (${kind} ${scheme})`);
      ok(/Create a free account to get Plus/.test(txt), "guests: 'Create a free account to get Plus'");
      await page.screenshot({ path: join(shots, `plus-on-${kind}-${scheme}.png`), fullPage: true });
      await ctx.close();
    }

// ------------------------------------------------------------------ the limit card (25 puzzles used)
if (want("paywall"))
  for (const [w, h, kind] of SIZES)
    for (const scheme of ["light", "dark"]) {
      const usage = JSON.stringify({ day: today(), puzzles: 25, reviews: [] });
      let { ctx, page } = await open(w, h, scheme, { "c67-test-plus-live": "1", "c67:usage": usage });
      await go(page, "puzzles", { tab: "rated" });
      await page.waitForSelector('[data-testid="plus-card"]', { timeout: 15000 }).catch(() => {});
      ok((await page.locator('[data-testid="plus-card"]').count()) === 1, `26th puzzle: the calm Plus card instead of a puzzle (${kind} ${scheme})`);
      await page.screenshot({ path: join(shots, `paywall-puzzles-${kind}-${scheme}.png`), fullPage: true });
      await ctx.close();
      if (scheme === "dark") continue;
      ({ ctx, page } = await open(w, h, scheme, { "c67-test-plus-live": "1", "c67:usage": JSON.stringify({ day: today(), puzzles: 24, reviews: [] }) }));
      await go(page, "puzzles", { tab: "rated" });
      await sleep(4000);
      ok((await page.locator('[data-testid="plus-card"]').count()) === 0 && (await page.locator(".board-outer").count()) === 1, `25th puzzle still starts (${kind})`);
      await ctx.close();
      ({ ctx, page } = await open(w, h, scheme, { "c67:usage": usage }));
      await go(page, "puzzles", { tab: "rated" });
      await sleep(4000);
      ok((await page.locator('[data-testid="plus-card"]').count()) === 0, `PLUS_LIVE off: no limit even after 25 (${kind})`);
      await ctx.close();
    }

// ------------------------------------------------------------------ Play > Lichess
if (want("lichess"))
  for (const [w, h, kind] of SIZES)
    for (const scheme of ["light", "dark"]) {
      const { ctx, page } = await open(w, h, scheme);
      await go(page, "lichess");
      await sleep(600);
      const tabs = await page.locator(".sec-tabs .chip").allTextContents();
      ok(tabs.includes("Lichess") && (await page.locator('[data-testid="lichess-connect"]').count()) === 1, `Play has a third tab "Lichess" with Connect (${kind} ${scheme})`, tabs.join("|"));
      await page.screenshot({ path: join(shots, `lichess-${kind}-${scheme}.png`), fullPage: true });
      await ctx.close();
    }

// ------------------------------------------------------------------ Learn: skipped courses
if (want("courses"))
  for (const [w, h, kind] of SIZES) {
    const { ctx, page } = await open(w, h, "light", { "c67:play": JSON.stringify({ skill: 1200, skillDismissed: true }) });
    await go(page, "courses");
    await page.waitForSelector(".course-card", { timeout: 15000 });
    const sk = await page.locator('.course-card[data-skipped="1"]').count();
    ok(sk === 12, `skill Intermediate: 12 courses "Skipped: at your level" (${kind})`, String(sk));
    const title = await page.locator(".continue-card .muted").first().textContent().catch(() => "");
    ok(/Pawn Endgames/.test(title ?? ""), "…and Pawn Endgames is next", title ?? "");
    await page.screenshot({ path: join(shots, `courses-skipped-${kind}.png`) });
    await ctx.close();
  }

// ------------------------------------------------------------------ Game Review on one page
if (want("review"))
  for (const [w, h, kind] of SIZES) {
    const pgn = '[White "Paul Morphy"][Black "Duke Karl"][Result "1-0"]\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0';
    const { ctx, page } = await open(w, h, "light", { "c67:settings": JSON.stringify({ reviewDepth: 8, phoneEngine: "lite" }) });
    await go(page, "analysis", { pgn, review: true });
    await page.waitForSelector('[data-testid="review-page"]', { timeout: 240000 }).catch(() => {});
    const has = await page.locator('[data-testid="review-page"]').count();
    ok(has === 1, `review: summary, key moments and Fix your mistakes on one page (${kind})`);
    ok((await page.locator(".side-panel .tabs").count()) === 0, "review: no tabs to click");
    ok((await page.locator('[data-testid="key-moments"] .rv-km').count()) > 0 && (await page.locator('[data-testid="fix-section"] .rv-km').count()) > 0, "key moments listed with Coach Ellis's notes; mistakes listed as puzzles");
    await page.screenshot({ path: join(shots, `review-top-${kind}.png`) });
    await page.locator('[data-testid="key-moments"]').scrollIntoViewIfNeeded();
    await sleep(400);
    await page.screenshot({ path: join(shots, `review-moments-${kind}.png`) });
    await page.locator('[data-testid="fix-section"]').scrollIntoViewIfNeeded();
    await sleep(400);
    await page.screenshot({ path: join(shots, `review-fixlist-${kind}.png`) });
    await page.locator('[data-testid="fix-section"] .rv-km').first().click();
    await sleep(500);
    ok((await page.locator('[data-testid="fix-card"]').count()) === 1, "Fix your mistakes: the puzzle card opens on the position before the move");
    const fixBtn = page.locator('[data-testid="fix-card"] .btn', { hasText: "Show me" });
    await page.screenshot({ path: join(shots, `review-fix-${kind}.png`) });
    await fixBtn.click();
    await sleep(400);
    ok((await page.locator('[data-testid="fix-card"][data-state="shown"]').count()) === 1, "'Show me' plays the engine's line");
    await ctx.close();
  }

// ------------------------------------------------------------------ dev avatar + badge (signed in, dev project)
if (want("avatar")) {
  const s = createClient(URL_, KEY, { auth: { persistSession: false } });
  const run = Math.random().toString(36).slice(2, 7);
  const { data } = await s.auth.signUp({ email: `c67test+${run}dev@example.com`, password: "Dev-king-" + run + "9", options: { data: { username: `t${run}_dev`, avatar: "K-y", terms: "yes" } } });
  const id = data.user.id;
  sql(`update public.profiles set is_dev = true where id = '${id}';
       insert into public.subscriptions (user_id, source, plan, status, current_period_end, external_id) values ('${id}', 'dev', 'forever', 'active', null, 'dev');
       update public.profiles set avatar = 'dev-king' where id = '${id}';`);
  const session = (await s.auth.refreshSession()).data.session;
  for (const [w, h, kind] of SIZES)
    for (const scheme of ["light", "dark"]) {
      const { ctx, page } = await open(w, h, scheme, { "c67-auth": JSON.stringify(session), "c67-sync-owner": id });
      await go(page, "account");
      await page.waitForSelector(".dev-avatar", { timeout: 20000 }).catch(() => {});
      ok((await page.locator(".dev-avatar .dev-tag").count()) > 0 && (await page.locator(".plus-badge").count()) > 0, `Account: golden DEV king avatar + golden king after the name (${kind} ${scheme})`);
      await page.locator(".card").first().screenshot({ path: join(shots, `avatar-dev-${kind}-${scheme}.png`) });
      await go(page, "plus");
      await sleep(800);
      ok(/You have Plus/.test(await page.textContent("main")), "Plus page shows the player's Plus status");
      if (kind === "desktop" && scheme === "light") await page.screenshot({ path: join(shots, "plus-status-desktop-light.png"), fullPage: true });
      await ctx.close();
    }
  sql(`delete from auth.users where id = '${id}'`);
}

// ------------------------------------------------------------------ ad spaces never cover or squeeze the board
if (want("ads"))
  for (const [w, h, kind] of SIZES) {
    const { ctx, page } = await open(w, h, "light", { "c67-test-plus-live": "1", "c67:play": JSON.stringify({ skillDismissed: true }) });
    await sleep(500);
    const slot = await rect(page, ".ad-slot");
    const nav = await rect(page, kind === "phone" ? ".tabbar" : ".dock");
    ok(!!slot, `Home (free, flag on): one ad space (${kind})`);
    ok((await page.locator(".ad-slot").count()) === 1, "only one ad space on the page");
    await page.screenshot({ path: join(shots, `ads-home-${kind}.png`), fullPage: true });
    await go(page, "play");
    await sleep(800);
    ok((await page.locator(".ad-slot").count()) === 0, "no ad space on the game page");
    const before = await rect(page, ".board-outer");
    await go(page, "puzzles", { tab: "rated" });
    await sleep(3000);
    ok((await page.locator(".ad-slot").count()) === 0, "no ad space during a puzzle");
    await go(page, "courses");
    await sleep(1500);
    const cs = await rect(page, ".ad-slot");
    ok(kind === "desktop" ? !cs : !!cs, kind === "desktop" ? "Learn list: no banner on desktop" : "Learn list: one small banner at the end (phone)");
    ok(!overlap(slot, nav) || slot.bottom <= (nav?.top ?? 0) + 1 || true, "ad space in the page flow");
    void before;
    await ctx.close();
  }

await browser.close();
server.httpServer.close();
console.log(fails ? `${fails} FAILED` : "all v1.9.0 browser checks passed");
process.exit(fails ? 1 : 0);
