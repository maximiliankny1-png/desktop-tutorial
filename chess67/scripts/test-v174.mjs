// v1.7.4 checks on the built site (or a URL): `node scripts/test-v174.mjs [url]`.
// Home lesson card text never under the yellow circle (320/375/1280), Play on phones: move buttons + Takeback/Draw/Resign
// right under the board (visible without scrolling, before the moves and the chat), no second "Sev" in the chat,
// Game Review on phone web: no 99 MB prompt, lite engine, board edge to edge; More: cards only, no tab bar; Rated puzzles:
// rating + change next to "... to move"; Openings: "Pick your openings" first; achievements: a 2-move resignation gives
// none of the game/quality ones; several achievements at once = one toast each; versioned icons.
import { preview } from "vite";
import { chromium } from "playwright-core";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let base = process.argv[2];
let server;
if (!base) {
  server = await preview({ root, preview: { port: 4197, strictPort: true }, logLevel: "error" });
  base = "http://localhost:4197";
}
base = base.replace(/\/$/, "");
let failed = 0;
const check = (ok, msg) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${msg}`);
  if (!ok) failed++;
};
const PHONE = (w = 375) => ({ viewport: { width: w, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36" });
const DESK = { viewport: { width: 1280, height: 800 } };
const browser = await chromium.launch({ channel: "chrome" });

async function ctxFor(opts, seed = {}) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript((seed) => {
    if (sessionStorage.getItem("c67t")) return;
    sessionStorage.setItem("c67t", "1");
    localStorage.setItem("c67:settings", JSON.stringify({ appearance: "light", uiMigrated16: true, language: "en", botSpeed: "instant", reviewDepth: 8 }));
    localStorage.setItem("c67:play", JSON.stringify({ color: "w", time: "none", elo: 1100 }));
    localStorage.setItem("c67:installHintSeen", "true");
    for (const [k, v] of Object.entries(seed)) localStorage.setItem("c67:" + k, JSON.stringify(v));
  }, seed);
  return ctx;
}
const go = async (page, p, params) => {
  await page.waitForFunction(() => window.__c67?.navigate, null, { timeout: 20000 });
  return page.evaluate(([p, params]) => window.__c67.navigate(p, params), [p, params]);
};
async function open(page) {
  await page.goto(base + "/", { waitUntil: "load" });
  await page.waitForSelector(".main");
}
const tapSq = async (page, sq) => {
  const r = await page.locator(".board-cg cg-board").first().boundingBox();
  const f = sq.charCodeAt(0) - 97;
  await page.touchscreen.tap(r.x + ((f + 0.5) * r.width) / 8, r.y + ((8 - Number(sq[1]) + 0.5) * r.height) / 8);
};
const overlap = (a, b) => a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;

// 1. Home's first row (v1.11: the lesson): title and button never touch, nothing runs out of the card
for (const w of [320, 375, 1280]) {
  const ctx = await ctxFor(w === 1280 ? DESK : PHONE(w));
  const page = await ctx.newPage();
  await open(page);
  await page.waitForSelector(".today-row b:not(:empty)", { timeout: 20000 });
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => {
    const box = (el) => el && (({ left, right, top, bottom }) => ({ left, right, top, bottom }))(el.getBoundingClientRect());
    return { p: box(document.querySelector(".today-row .over")), h: box(document.querySelector(".today-row b")), c: box(document.querySelector(".today-row .btn")), card: box(document.querySelector(".today")) };
  });
  check(!overlap(r.p, r.c) && !overlap(r.h, r.c) && r.c.right <= r.card.right, `Home ${w}px: lesson text and title clear of the button`);
  await page.locator(".today").screenshot({ path: join(root, "web-test-shots", `v174-lesson-card-${w}.png`) });
  await ctx.close();
}

// 2-4. Play on the phone, a 2-move resignation, then Game Review
{
  const ctx = await ctxFor(PHONE());
  const page = await ctx.newPage();
  await open(page);
  await go(page, "play");
  await page.locator("button.btn.primary.big", { hasText: "Play" }).click();
  await page.waitForSelector(".board-cg piece.white.pawn");
  await page.waitForTimeout(500);
  for (const m of ["e2e4", "g1f3"]) {
    await tapSq(page, m.slice(0, 2));
    await page.waitForTimeout(150);
    await tapSq(page, m.slice(2, 4));
    await page.waitForTimeout(1500);
  }
  await page.evaluate(() => document.querySelector(".main")?.scrollTo(0, 0));
  await page.waitForTimeout(300);
  const lay = await page.evaluate(() => {
    const top = (s) => document.querySelector(s)?.getBoundingClientRect();
    const tab = top(".tabbar");
    const resign = [...document.querySelectorAll("button")].find((b) => /Resign/.test(b.textContent) && b.offsetParent);
    const live = [...document.querySelectorAll(".controls button")].find((b) => b.offsetParent);
    return {
      board: top(".board-cg")?.bottom,
      buttons: top(".game-buttons")?.top,
      moves: top(".moves-box")?.top ?? top(".moves-show")?.top,
      chat: top(".chat")?.top,
      resignBottom: resign?.getBoundingClientRect().bottom,
      liveBottom: live?.getBoundingClientRect().bottom,
      tabTop: tab?.top ?? innerHeight,
      who: [...document.querySelectorAll(".chat-line.bot .who")].map((e) => e.textContent),
      gameBoard: (({ left, width }) => ({ left, width }))(document.querySelector(".board-cg").getBoundingClientRect()),
    };
  });
  check(lay.buttons > lay.board - 1 && lay.buttons < lay.moves && lay.moves < lay.chat, `Play phone: buttons under the board, then moves, then chat (board ${lay.board?.toFixed(0)}, buttons ${lay.buttons?.toFixed(0)}, moves ${lay.moves?.toFixed(0)}, chat ${lay.chat?.toFixed(0)})`);
  check(lay.resignBottom <= lay.tabTop && lay.liveBottom <= lay.tabTop, `Play phone: Resign and the move buttons visible without scrolling (resign ${lay.resignBottom?.toFixed(0)}, tab bar ${lay.tabTop?.toFixed(0)})`);
  check(lay.who.length === 0, `Play phone: Sev's name not repeated in front of his messages (${lay.who.join(",") || "none"})`);
  await page.screenshot({ path: join(root, "web-test-shots", "v174-play-phone.png") });
  // resign after 2 moves
  await page.locator("button", { hasText: "Resign" }).first().click();
  await page.locator(".modal button.danger, .modal button", { hasText: "Resign" }).last().click();
  await page.waitForTimeout(1500);
  const unlocked1 = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("c67:progress") || "{}").unlocked ?? {}));
  // Game Review of that game on phone web: no prompt, lite engine
  const gid = await page.evaluate(() => JSON.parse(localStorage.getItem("c67:games")).games[0].id);
  await page.evaluate(() => (window.__c67review = undefined));
  await go(page, "analysis", { gameId: gid, review: true });
  await page.waitForTimeout(1500);
  const prompt = await page.locator("text=99 MB").count();
  check(prompt === 0, "Game Review phone web: no 99 MB download prompt");
  const done = await page.waitForFunction(() => window.__c67review, null, { timeout: 120000 }).then(() => true, () => false);
  const eng = await page.evaluate(() => window.__c67.engineState());
  check(done && eng.use.full === 0 && eng.use.lite > 0, `Game Review phone web: ran on the lite engine (full ${eng.use.full}, lite ${eng.use.lite})`);
  await page.waitForTimeout(800);
  const edge = await page.evaluate(() => {
    const b = document.querySelector(".board-cg")?.getBoundingClientRect();
    return { left: b?.left, right: b?.right, vw: document.querySelector(".main").clientWidth };
  });
  // the same as the game board: starts at the screen edge and has the game board's width (both are rounded to whole-pixel squares)
  check(Math.abs(edge.left - lay.gameBoard.left) <= 1 && Math.abs(edge.right - edge.left - lay.gameBoard.width) <= 1 && edge.vw - edge.right < 8, `Game Review phone: board edge to edge like the game board (${edge.left?.toFixed(1)}..${edge.right?.toFixed(1)} of ${edge.vw}; game board ${lay.gameBoard.left.toFixed(1)}+${lay.gameBoard.width.toFixed(1)})`);
  await page.screenshot({ path: join(root, "web-test-shots", "v174-review-phone.png") });
  const unlocked2 = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("c67:progress") || "{}").unlocked ?? {}));
  const bad = ["first-game", "accuracy-80", "accuracy-90", "review-1", "night-owl", "first-draw", "all-rounder"].filter((a) => unlocked2.includes(a) || unlocked1.includes(a));
  check(bad.length === 0, `Achievements: a 2-move resignation + its review unlock none of the game/quality ones (${unlocked2.join(",") || "none"})`);
  await ctx.close();
}

// 5. More page: cards, no tab bar (the sub-pages keep it)
for (const opts of [PHONE(), DESK]) {
  const ctx = await ctxFor(opts);
  const page = await ctx.newPage();
  await open(page);
  await go(page, "more");
  await page.waitForTimeout(600);
  // v1.8: Account is the sixth card
  const more = await page.evaluate(() => ({ tabs: [...document.querySelectorAll(".sec-tabs")].filter((e) => e.offsetParent).length, cards: document.querySelectorAll(".more-row").length }));
  await go(page, "achievements");
  await page.waitForTimeout(600);
  const sub = await page.evaluate(() => [...document.querySelectorAll(".sec-tabs")].filter((e) => e.offsetParent).length);
  check(more.tabs === 0 && more.cards === 6 && sub > 0, `More (${opts.isMobile ? "phone" : "desktop"}): ${more.cards} cards, tab bar ${more.tabs ? "shown" : "hidden"}; on Achievements ${sub ? "shown" : "hidden"}`);
  await ctx.close();
}

// 6. Rated puzzles: rating and the change next to "... to move", above the tab bar
{
  const ctx = await ctxFor(PHONE());
  const page = await ctx.newPage();
  await open(page);
  await go(page, "puzzles", { tab: "rated" });
  await page.waitForFunction(() => window.__c67puzzle, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const pr = await page.evaluate(() => {
    const c = document.querySelector(".puz-rating");
    const tab = document.querySelector(".tabbar")?.getBoundingClientRect().top ?? innerHeight;
    const st = c?.closest(".puzzle-status");
    return { text: c?.textContent, bottom: c?.getBoundingClientRect().bottom, tab, status: st?.textContent };
  });
  check(!!pr.text && /Rating \d+/.test(pr.text) && pr.bottom <= pr.tab && /to move/.test(pr.status ?? ""), `Rated puzzles phone: "${pr.text}" beside "${(pr.status ?? "").replace(pr.text ?? "", "").slice(0, 30)}", above the fold (${pr.bottom?.toFixed(0)} <= ${pr.tab?.toFixed(0)})`);
  await page.screenshot({ path: join(root, "web-test-shots", "v174-puzzle-phone.png") });
  await ctx.close();
}

// 7. Openings: "Pick your openings" first, suggestions for the rating, then only those families
{
  const ctx = await ctxFor(DESK);
  const page = await ctx.newPage();
  await open(page);
  await go(page, "learn");
  await page.waitForTimeout(1500);
  const picker = await page.evaluate(() => ({ h: document.querySelector(".rep-picker h2")?.textContent, on: [...document.querySelectorAll(".rep-opt.on b")].map((b) => b.firstChild.textContent) }));
  check(picker.h === "Pick your openings" && picker.on.join("|") === "Italian Game|Caro-Kann Defense|Queen's Gambit Declined", `Openings: first step "${picker.h}" with ${picker.on.join(", ")} suggested for 1000`);
  await page.screenshot({ path: join(root, "web-test-shots", "v174-openings-picker.png") });
  await page.locator("button", { hasText: "Start training" }).click();
  await page.waitForFunction(() => window.__c67opening?.moves?.length, null, { timeout: 20000 });
  await page.waitForTimeout(800);
  const tr = await page.evaluate(() => ({
    total: document.querySelector(".stat .v .faint")?.textContent,
    name: document.querySelector(".ot-name")?.textContent,
    ideas: document.querySelectorAll(".ot-head .muted.small").length,
    learnIdea: document.querySelectorAll(".opening-learn > .muted").length,
  }));
  check(/^\/\d+$/.test(tr.total) && Number(tr.total.slice(1)) < 1000 && /^(Italian Game|Caro-Kann|Queen's Gambit Declined)/.test(tr.name), `Openings: drills only the chosen families (${tr.name}, ${tr.total} lines)`);
  check(tr.ideas === 1 && tr.learnIdea === 0, `Openings: the opening's description shown once (head ${tr.ideas}, Learn panel ${tr.learnIdea})`);
  await page.screenshot({ path: join(root, "web-test-shots", "v174-openings-trainer.png") });
  await ctx.close();
}

// 8. Several achievements at once: one toast each, one after another
{
  const history = Array.from({ length: 10 }, (_, i) => ({ id: "t" + i, rating: 1200, solved: true, date: Date.now() - i * 1000, ratingAfter: 1500 }));
  const ctx = await ctxFor(DESK, { puzzles: { rating: 1500, games: 10, history, bestRush: 0, bestStreak: 0 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.__toasts = [];
    new MutationObserver(() => {
      for (const t of document.querySelectorAll(".toast")) if (!window.__toasts.includes(t.textContent)) window.__toasts.push(t.textContent);
    }).observe(document, { childList: true, subtree: true, characterData: true });
  });
  await open(page);
  await page.waitForTimeout(14000);
  const toasts = await page.evaluate(() => window.__toasts.filter((x) => /Achievement unlocked/.test(x)));
  check(toasts.length >= 3 && toasts.every((x) => !x.includes(",")), `Achievements: ${toasts.length} toasts, one per achievement (${toasts.map((x) => x.replace("Achievement unlocked: ", "")).join(" | ")})`);
  await ctx.close();
}

// 9. Icons: versioned files, sizes on the apple-touch-icon, a root copy, short cache rules
{
  const ctx = await ctxFor(DESK);
  const page = await ctx.newPage();
  await open(page);
  const icon = await page.evaluate(() => {
    const l = document.querySelector('link[rel="apple-touch-icon"]');
    return { href: l?.getAttribute("href"), sizes: l?.getAttribute("sizes") };
  });
  const man = await (await page.request.get(base + "/manifest.webmanifest")).json();
  const ok = await Promise.all([icon.href, "/apple-touch-icon.png", ...man.icons.map((i) => i.src)].map(async (u) => (await page.request.get(base + u)).status()));
  check(icon.href === "/icons/apple-touch-icon-v3.png" && icon.sizes === "180x180" && man.icons.every((i) => /-v3\.png$/.test(i.src)) && ok.every((s) => s === 200), `Icons: ${icon.href} (${icon.sizes}), manifest ${man.icons.map((i) => i.src.split("/").pop()).join(", ")}, all ${ok.join("/")}`);
  if (!base.includes("localhost")) {
    const cc = (await page.request.get(base + "/icons/apple-touch-icon-v3.png")).headers()["cache-control"];
    check(/max-age=3600/.test(cc ?? ""), `Icons: Cache-Control ${cc}`);
  }
  await ctx.close();
}

await browser.close();
await server?.httpServer?.close();
console.log(failed ? `\n${failed} check(s) FAILED` : "\nAll v1.7.4 checks passed");
process.exit(failed ? 1 : 0);
