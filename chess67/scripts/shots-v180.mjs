// v1.8.0 QA screenshots: sign-in, sign-up, friends, a challenge received, a live game, the end of a live game, profile,
// each at 375x812 and 1280x800, light and dark (28 shots). Two throw-away players on the chess67-dev project.
// Build first (see test-v180-e2e.mjs), then: node scripts/shots-v180.mjs [outDir]
import { preview } from "vite";
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2] || join(root, "web-test-shots", "v180");
mkdirSync(out, { recursive: true });
const server = await preview({ root, build: { outDir: "dist-e2e" }, preview: { port: 4189, strictPort: true }, logLevel: "error" });
const base = "http://localhost:4189";
const run = Math.random().toString(36).slice(2, 6);
const PW = "Bishop-pair-" + run + "7";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ channel: "chrome" });

async function player(tag) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(base + "/");
  await page.waitForSelector(".dock");
  return { ctx, page, username: tag === "a" ? `Mira_${run}` : `Teo_${run}`, email: `c67shots+${run}${tag}@example.com` };
}
const go = (p, pg, params) => p.page.evaluate(([a, b]) => window.__c67.navigate(a, b), [pg, params]);
let n = 0;
/** the same state in the four variants */
async function shot(p, name, prepare) {
  for (const [w, h, tag] of [
    [375, 812, "phone"],
    [1280, 800, "desktop"],
  ])
    for (const scheme of ["light", "dark"]) {
      await p.page.setViewportSize({ width: w, height: h });
      await p.page.emulateMedia({ colorScheme: scheme });
      await sleep(500);
      if (prepare) await prepare();
      await p.page.screenshot({ path: join(out, `${name}-${tag}-${scheme}.png`) });
      n++;
    }
  await p.page.setViewportSize({ width: 1280, height: 800 });
  await p.page.emulateMedia({ colorScheme: "light" });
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
async function move(p, uci) {
  const a = await sq(p.page, uci.slice(0, 2));
  await p.page.mouse.click(a.x, a.y);
  await sleep(100);
  const b = await sq(p.page, uci.slice(2, 4));
  await p.page.mouse.click(b.x, b.y);
}
const plies = (p, k) => p.page.waitForFunction((k) => document.querySelectorAll(".moves .move").length >= k, k, { timeout: 20000 });

const A = await player("a");
const B = await player("b");
try {
  await go(A, "account");
  await A.page.waitForSelector('input[name="login"]');
  await shot(A, "sign-in");
  await go(A, "account", { mode: "signup" });
  await A.page.fill('input[name="username"]', A.username);
  await A.page.fill('input[name="email"]', A.email);
  await A.page.fill('input[name="new-password"]', PW);
  await shot(A, "sign-up");
  for (const p of [A, B]) {
    await go(p, "account", { mode: "signup" });
    await p.page.fill('input[name="username"]', p.username);
    await p.page.fill('input[name="email"]', p.email);
    await p.page.fill('input[name="new-password"]', PW);
    await p.page.check(".check-row input");
    await sleep(700);
    await p.page.click("form button.btn.primary.big");
    await p.page.waitForSelector(`.account-grid h2:has-text("${p.username}")`, { timeout: 20000 });
  }
  // friends
  await go(A, "friends");
  await A.page.fill(".friends-page input", B.username);
  await A.page.click(".friends-page form button.btn.primary");
  await go(B, "friends");
  await B.page.waitForSelector("text=wants to be friends", { timeout: 20000 });
  await B.page.click(".friend-row >> text=Accept");
  await A.page.waitForSelector(".friend-row .dot.on", { timeout: 60000 });
  await go(A, "friends");
  await sleep(800);
  await shot(A, "friends");
  // challenge received
  await A.page.click(`.friend-row:has-text("${B.username}") >> text=Challenge`);
  await A.page.click('.modal .seg button:has-text("5 | 0")');
  await A.page.click(".modal >> text=Send challenge");
  await go(B, "online");
  await B.page.waitForSelector(".challenge-toast", { timeout: 20000 });
  await shot(B, "challenge-received");
  // live game
  await B.page.click(".challenge-toast >> text=Accept");
  await A.page.waitForSelector(".board-cg cg-board", { timeout: 20000 });
  await B.page.waitForSelector(".board-cg cg-board", { timeout: 20000 });
  await sleep(800);
  const white = (await A.page.locator(".board-cg.orientation-black, .board-cg .orientation-black").count()) ? B : A;
  const black = white === A ? B : A;
  for (const [p, u, k] of [
    [white, "e2e4", 1],
    [black, "e7e5", 2],
    [white, "g1f3", 3],
    [black, "b8c6", 4],
    [white, "f1c4", 5],
    [black, "g8f6", 6],
  ]) {
    await move(p, u);
    await plies(white === p ? black : white, k);
  }
  await A.page.locator(".chat-presets .chip").first().click();
  await sleep(1500);
  await shot(A, "live-game");
  // the end of a live game
  await A.page.click("text=Resign");
  await A.page.click(".modal button.primary");
  await B.page.waitForSelector(".result-banner", { timeout: 20000 });
  await shot(B, "live-game-end");
  await B.page.click(".result-banner >> text=Close");
  // profile
  await go(B, "account");
  await B.page.waitForSelector(".account-grid");
  await sleep(1000);
  await shot(B, "profile");
} catch (e) {
  console.log("FAIL", e.message.split("\n")[0]);
  await A.page.screenshot({ path: join(out, "fail-a.png") }).catch(() => {});
  await B.page.screenshot({ path: join(out, "fail-b.png") }).catch(() => {});
}
// clean up: delete both throw-away accounts
for (const p of [A, B]) {
  try {
    await go(p, "account");
    await p.page.click(".account-grid >> text=Delete account", { timeout: 5000 });
    await p.page.fill(".modal input", p.username);
    await p.page.click(".modal button.danger");
    await p.page.waitForSelector('input[name="login"]', { timeout: 20000 });
  } catch {
    console.log("could not delete", p.username);
  }
}
await browser.close();
await server.httpServer.close();
console.log(`${n} screenshots in ${out}`);
process.exit(n === 28 ? 0 : 1);
