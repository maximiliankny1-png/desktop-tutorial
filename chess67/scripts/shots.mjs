// QA screenshots: `node scripts/shots.mjs <base-url> <out-dir>` (default: the built site via vite preview, web-test-shots/qa).
// Home, Play setup, a game in progress, Game Review, Openings trainer, Puzzles and More at 375x812 (phone) and 1280x800
// (desktop), light and dark. Used for the before/after sets of each release.
import { preview } from "vite";
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let base = process.argv[2];
const out = process.argv[3] || join(root, "web-test-shots", "qa");
mkdirSync(out, { recursive: true });
let server;
if (!base || base === "-") {
  server = await preview({ root, preview: { port: 4198, strictPort: true }, logLevel: "error" });
  base = "http://localhost:4198";
}
base = base.replace(/\/$/, "");
const LEGAL = '[White "Legal"]\n[Black "Saint Brie"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0';
const SIZES = [
  { name: "phone", opts: { viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36" } },
  { name: "desktop", opts: { viewport: { width: 1280, height: 800 } } },
];

const browser = await chromium.launch({ channel: "chrome" });
const go = async (page, p, params) => {
  await page.waitForFunction(() => window.__c67?.navigate, null, { timeout: 20000 });
  return page.evaluate(([p, params]) => window.__c67.navigate(p, params), [p, params]);
};
async function squareXY(page, sq) {
  const board = page.locator(".board-cg cg-board").first();
  await board.scrollIntoViewIfNeeded();
  const r = await board.boundingBox();
  const f = sq.charCodeAt(0) - 97;
  return { x: r.x + ((f + 0.5) * r.width) / 8, y: r.y + ((8 - Number(sq[1]) + 0.5) * r.height) / 8 };
}
async function tap(page, size, sq) {
  const { x, y } = await squareXY(page, sq);
  if (size.opts.hasTouch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}

for (const size of SIZES)
  for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext(size.opts);
    await ctx.addInitScript((theme) => {
      if (sessionStorage.getItem("c67shots")) return;
      sessionStorage.setItem("c67shots", "1");
      const s = JSON.parse(localStorage.getItem("c67:settings") || "{}");
      Object.assign(s, { appearance: theme, uiMigrated16: true, language: "en", botSpeed: "instant", reviewDepth: 8 });
      localStorage.setItem("c67:settings", JSON.stringify(s));
      const p = JSON.parse(localStorage.getItem("c67:play") || "{}");
      Object.assign(p, { color: "w", time: "none", elo: 1100 });
      localStorage.setItem("c67:play", JSON.stringify(p));
      localStorage.setItem("c67:installHintSeen", "true");
    }, theme);
    const page = await ctx.newPage();
    const shot = (n) => page.screenshot({ path: join(out, `${size.name}-${theme}-${n}.png`) });
    await page.goto(base + "/", { waitUntil: "load" });
    await page.waitForSelector(".main");
    await page.waitForTimeout(1500);
    await shot("1-home");
    await go(page, "play");
    await page.waitForTimeout(800);
    await shot("2-play-setup");
    await page.locator("button.btn.primary.big", { hasText: "Play" }).click();
    await page.waitForSelector(".board-cg piece.white.pawn");
    await page.waitForTimeout(500);
    for (const m of ["e2e4", "g1f3"]) {
      await tap(page, size, m.slice(0, 2));
      await page.waitForTimeout(120);
      await tap(page, size, m.slice(2, 4));
      await page.waitForTimeout(1800);
    }
    await page.evaluate(() => document.querySelector(".main")?.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await shot("3-game");
    await page.evaluate(() => (window.__c67review = undefined));
    await go(page, "analysis", { pgn: LEGAL, review: true });
    await page.waitForTimeout(2500);
    // v1.7.3 asked about the 99 MB engine on phone web: answer with the small net so the review runs
    const ask = page.locator("button", { hasText: /small|lite|built-in/i }).first();
    if (await ask.isVisible().catch(() => false)) {
      await shot("4-review-engine-prompt");
      await ask.click().catch(() => {});
    }
    await page.waitForFunction(() => window.__c67review, null, { timeout: 300000 }).catch(() => {});
    await page.waitForTimeout(1000);
    await shot("4-review");
    await go(page, "learn");
    await page.waitForTimeout(2500);
    await shot("5-openings");
    await go(page, "puzzles", { tab: "rated" });
    await page.waitForTimeout(2500);
    await shot("6-puzzles");
    await go(page, "more");
    await page.waitForTimeout(800);
    await shot("7-more");
    console.log(`${size.name} ${theme}: done`);
    await ctx.close();
  }
await browser.close();
await server?.httpServer?.close();
process.exit(0);
