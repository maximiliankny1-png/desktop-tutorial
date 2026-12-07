// v1.8.1 QA screenshots: Puzzles at 375x812 and 360x740 (normal + focus mode), Settings at 1280x800 (two categories)
// and 375x812 (list + a category page), light and dark. Also checks that the board and the Hint / Solution / Next
// puzzle row fit above the phone tab bar without scrolling.
// Build first (npm run build), then: node scripts/shots-v181.mjs <outDir>
import { preview } from "vite";
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2] || join(root, "web-test-shots", "v181");
mkdirSync(out, { recursive: true });
const server = await preview({ root, preview: { port: 4191, strictPort: true }, logLevel: "error" });
const base = "http://localhost:4191";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: "chrome" });
let fails = 0;
const ok = (c, name, extra = "") => {
  if (!c) fails++;
  console.log(`${c ? "ok  " : "FAIL"} ${name}${!c && extra ? "  " + extra : ""}`);
};

async function open(w, h, phone, scheme) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1, colorScheme: scheme });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem("c67-onboarded", "1"));
  await page.goto(base + "/");
  await page.waitForSelector(".dock, .tabbar, nav", { timeout: 20000 });
  await sleep(600);
  return { ctx, page };
}
const go = (page, pg, params) => page.evaluate(([a, b]) => window.__c67.navigate(a, b), [pg, params]);

for (const scheme of ["light", "dark"]) {
  // ---------------------------------------------------------------- puzzles on phones
  for (const [w, h] of [
    [375, 812],
    [360, 740],
  ]) {
    const { ctx, page } = await open(w, h, true, scheme);
    await go(page, "puzzles");
    await page.waitForSelector(".board-cg cg-board", { timeout: 30000 });
    await sleep(1500);
    await page.evaluate(() => (document.querySelector(".main") ?? document.scrollingElement).scrollTo(0, 0));
    await sleep(300);
    await page.screenshot({ path: join(out, `puzzles-${w}x${h}-${scheme}.png`) });
    const m = await page.evaluate(() => {
      const board = document.querySelector(".board-cg")?.getBoundingClientRect();
      const row = document.querySelector(".puz-actions")?.getBoundingClientRect();
      const nav = document.querySelector(".tabbar, .dock")?.getBoundingClientRect();
      const btns = [...document.querySelectorAll(".puz-actions .btn")].map((b) => b.getBoundingClientRect()).map((r) => [Math.round(r.width), Math.round(r.height)]);
      return { board: board && [board.top, board.bottom], row: row && [row.top, row.bottom], nav: nav && nav.top, vh: innerHeight, btns };
    });
    if (scheme === "light") {
      const limit = Math.min(m.nav ?? m.vh, m.vh);
      ok(m.board && m.board[0] >= 0 && m.board[1] <= limit, `${w}x${h}: whole board visible`, JSON.stringify(m));
      ok(m.row && m.row[1] <= limit, `${w}x${h}: Hint / Solution / Next row visible above the tab bar`, JSON.stringify(m));
      ok(m.btns.length >= 3 && m.btns.every(([bw, bh]) => bw >= 44 && bh >= 44), `${w}x${h}: buttons at least 44x44`, JSON.stringify(m.btns));
    }
    // solved / failed state: Next puzzle becomes the main button
    if (w === 375) {
      await page.locator(".puz-actions .btn").nth(1).click();
      await sleep(2500);
      await page.screenshot({ path: join(out, `puzzles-solution-${w}x${h}-${scheme}.png`) });
      if (scheme === "light") ok(await page.locator(".puz-actions .btn.next:not([disabled])").count(), "after the solution, Next puzzle is the highlighted button");
      await page.locator(".puz-actions .btn.next").click();
      await sleep(1500);
    }
    // focus mode
    const fb = page.locator(".focus-btn").first();
    if (await fb.count()) {
      await fb.click();
      await sleep(800);
      await page.screenshot({ path: join(out, `puzzles-focus-${w}x${h}-${scheme}.png`) });
      const f = await page.evaluate(() => [...document.querySelectorAll(".focus-layer .puz-actions .btn")].map((b) => b.getBoundingClientRect()).map((r) => [Math.round(r.width), Math.round(r.height), Math.round(r.bottom)]));
      if (scheme === "light") ok(f.length >= 3 && f.every(([bw, bh, bb]) => bw >= 44 && bh >= 44 && bb <= h), `${w}x${h} focus: Hint / Solution / Next visible, 44x44+`, JSON.stringify(f));
    }
    await ctx.close();
  }
  // focus mode on tablet + desktop
  for (const [w, h, phone] of [
    [820, 1180, true],
    [1280, 800, false],
  ]) {
    const { ctx, page } = await open(w, h, phone, scheme);
    await go(page, "puzzles");
    await page.waitForSelector(".board-cg cg-board", { timeout: 30000 });
    await sleep(1200);
    if (scheme === "light") await page.screenshot({ path: join(out, `puzzles-${w}x${h}-${scheme}.png`) });
    const fb = page.locator(".focus-btn").first();
    if (await fb.count()) {
      await fb.click();
      await sleep(800);
      await page.screenshot({ path: join(out, `puzzles-focus-${w}x${h}-${scheme}.png`) });
      const f = await page.evaluate(() => [...document.querySelectorAll(".focus-layer .puz-actions .btn")].map((b) => b.getBoundingClientRect()).map((r) => [Math.round(r.width), Math.round(r.height), Math.round(r.bottom)]));
      if (scheme === "light") ok(f.length >= 3 && f.every(([bw, bh, bb]) => bw >= 44 && bh >= 44 && bb <= h), `${w}x${h} focus: Hint / Solution / Next visible, 44x44+`, JSON.stringify(f));
    }
    await ctx.close();
  }

  // ---------------------------------------------------------------- settings
  {
    const { ctx, page } = await open(1280, 800, false, scheme);
    await go(page, "settings");
    await sleep(800);
    await page.screenshot({ path: join(out, `settings-1280-${scheme}.png`) });
    const cats = page.locator(".set-cat");
    if ((await cats.count()) > 2) {
      await cats.nth(2).click();
      await sleep(400);
      await page.screenshot({ path: join(out, `settings-1280-cat3-${scheme}.png`) });
      const s = page.locator(".set-search input");
      await s.fill("sound");
      await sleep(400);
      await page.screenshot({ path: join(out, `settings-1280-search-${scheme}.png`) });
    }
    await ctx.close();
  }
  {
    const { ctx, page } = await open(375, 812, true, scheme);
    await go(page, "settings");
    await sleep(800);
    await page.screenshot({ path: join(out, `settings-375-${scheme}.png`) });
    const cats = page.locator(".set-cat");
    if ((await cats.count()) > 1) {
      await cats.nth(1).click();
      await sleep(400);
      await page.screenshot({ path: join(out, `settings-375-cat2-${scheme}.png`) });
    }
    await ctx.close();
  }
}
await browser.close();
await server.close();
console.log(fails ? `${fails} check(s) failed` : "all v1.8.1 layout checks passed");
process.exit(fails ? 1 : 0);
