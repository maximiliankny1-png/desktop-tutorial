// v1.10.2: the update popup on the built website (downloads.json mocked). Run: npm run build, npm run preview, then
// node scripts/test-v1102.mjs [url] [screenshot dir]
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const url = process.argv[2] || "http://localhost:4173";
const shots = process.argv[3];
const browser = await chromium.launch({ channel: "chrome" });

async function open({ version, min, current }) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.route("**/downloads.json", (r) => r.fulfill({ json: { version, tag: "t", date: "", assets: {}, min_version: min, notes: ["One-click updates"] } }));
  if (current) await page.addInitScript((c) => localStorage.setItem("c67:current", JSON.stringify(c)), current);
  await page.goto(url);
  await page.waitForTimeout(6000);
  return { page, ctx, modal: page.getByTestId("update-modal") };
}

let t = await open({ version: "9.0.0" });
assert.equal(await t.modal.count(), 1, "newer version: popup");
assert.match(await t.modal.innerText(), /Chess 67 9\.0\.0[\s\S]*One-click updates[\s\S]*Later[\s\S]*Reload/);
if (shots) await t.page.screenshot({ path: `${shots}/update.png` });
await t.page.getByRole("button", { name: "Later" }).click();
assert.equal(await t.modal.count(), 0, "Later hides it");
await t.page.reload();
await t.modal.waitFor({ timeout: 10000 }); // back on the next start
await t.ctx.close();

t = await open({ version: "9.0.0", min: "8.0.0" });
assert.equal(await t.page.getByRole("button", { name: "Later" }).count(), 0, "below min_version: no Later");
await t.ctx.close();

t = await open({ version: "1.0.0" });
assert.equal(await t.modal.count(), 0, "not newer: nothing");
await t.ctx.close();

t = await open({ version: "9.0.0", current: { moves: ["e2e4"], savedAt: Date.now(), elo: 1000, userColor: "w", startFen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", clock: null, id: "x", timeLabel: "-", timePref: "none" } });
assert.equal(await t.modal.count(), 0, "a game is on: wait");
await t.page.evaluate(() => localStorage.removeItem("c67:current"));
await t.modal.waitFor({ timeout: 3000 });
await t.ctx.close();

// a new player: Sev's level and the rating card start at the same number
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
const page = await ctx.newPage();
await page.goto(url);
await page.getByText("Play Sev · 1000").waitFor({ timeout: 10000 });
await ctx.close();

await browser.close();
console.log("v1.10.2 popup: ok");
