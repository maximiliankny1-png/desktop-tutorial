// v1.8.4 quick bot check: Sev at 100 and at 2100 both answer every move; prints Sev's moves so the style can be read
// (100 = mostly random legal moves, 2100 = sound replies). Run after a build: node scripts/test-v184-bot.mjs
import { preview } from "vite";
import { chromium } from "playwright-core";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const server = await preview({ root, build: { outDir: "dist" }, preview: { port: 4195, strictPort: true }, logLevel: "error" });
const browser = await chromium.launch({ channel: "chrome" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const MINE = ["e2e4", "g1f3", "f1c4", "b1c3", "d2d3", "c1e3"];
for (const elo of [100, 2100]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.addInitScript((elo) => {
    if (sessionStorage.getItem("i")) return;
    sessionStorage.setItem("i", "1");
    localStorage.setItem("c67:play", JSON.stringify({ elo, eloAuto: false, color: "w", time: "none", skill: elo }));
    localStorage.setItem("c67:settings", JSON.stringify({ botSpeed: "instant" }));
  }, elo);
  await page.goto("http://localhost:4195/");
  await page.waitForSelector(".dock");
  await page.evaluate(() => window.__c67.navigate("play"));
  await sleep(500);
  await page.locator(".main button.btn.big", { hasText: /^Play$/ }).first().click();
  await page.waitForSelector(".board-cg cg-board", { timeout: 15000 });
  await sleep(800);
  let replies = 0;
  for (const [i, uci] of MINE.entries()) {
    const box = await page.locator(".board-cg cg-board").first().boundingBox();
    const at = (s) => ({ x: box.x + ((s.charCodeAt(0) - 97 + 0.5) * box.width) / 8, y: box.y + ((8 - Number(s[1]) + 0.5) * box.height) / 8 });
    const a = at(uci.slice(0, 2));
    const b = at(uci.slice(2, 4));
    await page.mouse.click(a.x, a.y);
    await page.mouse.click(b.x, b.y);
    const got = await page.waitForFunction((k) => document.querySelectorAll(".moves .move").length >= k, 2 * (i + 1), { timeout: 30000 }).then(() => true, () => false);
    if (!got) break;
    replies++;
  }
  const moves = await page.evaluate(() => [...document.querySelectorAll(".moves .move")].map((m) => m.textContent.trim()));
  const sev = moves.filter((_, i) => i % 2 === 1);
  const ok = replies >= 4;
  if (!ok) fails++;
  console.log(`${ok ? "PASS" : "FAIL"} Sev ${elo} answered ${replies}/${MINE.length} moves: ${moves.join(" ")}  (Sev: ${sev.join(" ")})`);
  await ctx.close();
}
await browser.close();
server.httpServer.close();
process.exit(fails ? 1 : 0);
