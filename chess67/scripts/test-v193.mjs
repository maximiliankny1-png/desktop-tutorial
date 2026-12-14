// v1.9.3 browser checks. Build first: npx vite build --mode development --outDir dist-e2e
// Then: node scripts/test-v193.mjs   (BASE_URL=https://chess-67.pages.dev for the live site)
import { preview } from "vite";
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(root, "chess67-review", "v193", "shots");
mkdirSync(shots, { recursive: true });
const BASE = process.env.BASE_URL;
const server = BASE ? null : await preview({ root, build: { outDir: "dist-e2e" }, preview: { port: 4198, strictPort: true }, logLevel: "error" });
const base = BASE ?? "http://localhost:4198";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, name, extra = "") => {
  if (!c) fails++;
  console.log(`${c ? "PASS" : "FAIL"} ${name}${extra ? "  " + extra : ""}`);
};
const browser = await chromium.launch({ channel: "chrome", args: ["--autoplay-policy=no-user-gesture-required"] });
const errors = [];
const NEW_SETS = ["meridian", "firi", "kiwen-suwi", "letter", "mono", "shahi-ivory-brown", "walnut", "slate", "punch"];
const NEW_SOUNDS = ["10_glass", "11_woodblock", "12_hand_drum", "13_droplet"];
const PGN = `[Event "t"]\n[White "Me"]\n[Black "Them"]\n[Result "1-0"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0\n`;

for (const [name, w, h] of [["phone", 375, 812], ["desk", 1280, 800]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500, locale: "en-GB", serviceWorkers: "block" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForFunction(() => !!window.__c67);
  const go = (pg, p) => page.evaluate(([a, b]) => window.__c67.navigate(a, b), [pg, p]);
  const review = () => page.locator('[data-sec="review"]:visible').first().click();

  // Lichess import without a connected account
  await go("import");
  await page.getByTestId("from-lichess").click();
  await page.getByTestId("lichess-connect").waitFor();
  const text = await page.locator(".main").innerText();
  ok(text.includes("Connect your Lichess account to import games") && !text.includes("Something went wrong"), `${name} Lichess import asks to connect`);
  await page.screenshot({ path: join(shots, `lichess-${name}.png`) });

  // Game Review: kept while the app is open, empty after a reload
  await page.evaluate((pgn) => {
    const games = [{ id: "pgn-t", pgn, white: "Me", black: "Them", result: "1-0", date: "2026-12-01T10:00:00.000Z", source: "pgn" }];
    localStorage.setItem("c67:games", JSON.stringify({ games }));
  }, PGN);
  await page.reload();
  await page.waitForFunction(() => !!window.__c67);
  await review();
  await page.locator(".game-row").first().waitFor();
  ok((await page.locator("cg-board").count()) === 0, `${name} after a start, Review restores nothing`);
  await page.locator(".game-row").first().click();
  await page.locator("cg-board piece").first().waitFor();
  await go("home");
  await review();
  await page.locator("cg-board piece").first().waitFor({ timeout: 5000 }).catch(() => {});
  ok((await page.locator("cg-board piece").count()) > 0, `${name} switching tabs keeps the game`);
  await page.reload();
  await page.waitForFunction(() => !!window.__c67);
  await review();
  await page.locator(".game-row").first().waitFor({ timeout: 5000 }).catch(() => {});
  ok((await page.locator(".game-row").count()) === 1 && (await page.locator("cg-board").count()) === 0, `${name} after a reload: empty again, the game is still in My games`);

  // new piece and sound sets in Settings
  await go("settings", { section: "custom" });
  await page.locator(".piece-opt").first().waitFor();
  await page.waitForFunction(() => [...document.querySelectorAll(".piece-opt img")].every((i) => i.complete), null, { timeout: 60000 });
  const broken = await page.locator(".piece-opt img").evaluateAll((a) => a.filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src));
  ok((await page.locator(".piece-opt").count()) === 23 && !broken.length, `${name} 23 piece sets with previews`, broken.join(" "));
  await page.screenshot({ path: join(shots, `pieces-${name}.png`), fullPage: true });
  for (const set of NEW_SETS) {
    for (const c of "wb")
      for (const k of "KQRBNP") {
        const r = await page.request.get(`${base}/pieces/${set}/${c}${k}.svg`);
        if (!(r.headers()["content-type"] ?? "").includes("svg")) ok(false, `${set}/${c}${k}.svg`);
      }
  }
  await page.evaluate(() => window.__c67.setSettings({ pieceSet: "walnut" }));
  await review();
  await page.locator(".game-row").first().click().catch(() => {});
  await page.locator("cg-board piece").first().waitFor();
  await sleep(500);
  await page.screenshot({ path: join(shots, `walnut-${name}.png`) });
  await page.evaluate(() => window.__c67.setSettings({ pieceSet: "staunty" }));
  await page.reload();
  await page.waitForFunction(() => !!window.__c67);
  ok((await page.evaluate(() => window.__c67.settings().pieceSet)) === "cburnett", `${name} a removed set stays on Classic`);
  for (const set of NEW_SOUNDS) {
    const good = await page.evaluate(async (s) => {
      const a = new AudioContext();
      for (const f of ["move1", "move2", "move3", "capture", "check", "castle", "end"]) {
        const d = await a.decodeAudioData(await (await fetch(`/sounds/${s}/${f}.mp3`)).arrayBuffer());
        if (d.duration < 0.05) return f;
      }
      return "";
    }, set);
    ok(!good, `${name} ${set} decodes`, good);
  }
  await go("settings", { section: "audio" });
  await sleep(500);
  ok((await page.locator(".main").innerText()).includes("Hand drum"), `${name} new sounds listed in Settings`);
  await page.screenshot({ path: join(shots, `sounds-${name}.png`), fullPage: true });
  await ctx.close();
}
ok(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
await server?.close?.();
server?.httpServer.close();
console.log(fails ? `${fails} FAILED` : "all passed");
process.exit(fails ? 1 : 0);
