// v1.9.2 browser checks + screenshots -> chess67-review/v192/shots/
// Build first against the dev project:  npx vite build --mode development --outDir dist-e2e
// Then: node scripts/test-v192.mjs   (BASE_URL=https://chess-67.pages.dev for the live site; ONLY=plus,import,full; ONLY=live = one real Lichess import)
//  plus:   /plus signed out: euro (or Paddle) prices, Coming soon, the legal links, no sideways overflow.
//  import: the list and errors (lichess.org mocked), a Chess960 game opens in Game Review from its start position.
//  full:   a Lichess game (lichess.org mocked): fullscreen button, clocks + move bar, leaving never resigns.
import { preview } from "vite";
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(root, "chess67-review", "v192", "shots");
mkdirSync(shots, { recursive: true });
const BASE = process.env.BASE_URL;
const server = BASE ? null : await preview({ root, build: { outDir: "dist-e2e" }, preview: { port: 4198, strictPort: true }, logLevel: "error" });
const base = BASE ?? "http://localhost:4198";
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const want = (k) => !only || only.includes(k);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, name, extra = "") => {
  if (!c) fails++;
  console.log(`${c ? "PASS" : "FAIL"} ${name}${extra ? "  " + extra : ""}`);
};
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const SIZES = [
  ["phone", 375, 812],
  ["desk", 1280, 800],
];

async function open(w, h, path = "/", setup) {
  const phone = w < 500;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, locale: "en-GB", serviceWorkers: "block" });
  if (setup) await setup(ctx);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + path);
  await page.waitForFunction(() => !!window.__c67);
  return { ctx, page };
}
const overflow = (page) => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.querySelector(".main")?.scrollWidth ?? 0) - window.innerWidth);
const go = (page, pg, params) => page.evaluate(([a, b]) => window.__c67.navigate(a, b), [pg, params]);

if (want("plus")) {
  for (const [name, w, h] of SIZES) {
    const { ctx, page } = await open(w, h, "/plus");
    await page.getByTestId("plus-prices").waitFor();
    await sleep(1500); // Paddle's price preview, where configured
    const prices = await page.getByTestId("plus-prices").innerText();
    ok(/19[.,]99/.test(prices) && /2[.,]99/.test(prices) && prices.includes("€"), `${name} /plus prices`, prices.replace(/\n/g, " "));
    ok(await page.getByRole("button", { name: "Coming soon" }).isDisabled(), `${name} Coming soon, no buy button`, String(await page.getByTestId("plus-buy").count()));
    const links = await page.getByTestId("plus-legal").locator("a").evaluateAll((a) => a.map((x) => x.href));
    ok(links.length === 4, `${name} legal links`, links.join(" "));
    ok((await overflow(page)) <= 0, `${name} no sideways overflow`);
    await page.screenshot({ path: join(shots, `plus-${name}.png`), fullPage: true });
    for (const href of links) {
      const u = new URL(href);
      const r = await page.request.get(base + u.pathname);
      const body = await r.text();
      ok(r.ok() && (!u.hash || body.includes(`id="${u.hash.slice(1)}"`)), `${name} ${u.pathname}${u.hash}`);
    }
    await ctx.close();
  }
}

// the same NDJSON shape Lichess sends: a normal game and a Chess960 game that castles on move 1
const FEN960 = "bnrkrqnb/pppppppp/8/8/8/8/PPPPPPPP/BNRKRQNB w KQkq - 0 1";
const mockGame = (id, variant, pgn) => ({ id, variant, speed: "blitz", status: "resign", winner: "white", createdAt: Date.UTC(2026, 11, 1), clock: { initial: 300, increment: 3 }, players: { white: { user: { name: "Me" }, rating: 1500 }, black: { user: { name: "Them" }, rating: 1490 } }, pgn });
const MOCK = [
  mockGame("g960abcd", "chess960", `[Event "Rated Chess960 game"]\n[White "Me"]\n[Black "Them"]\n[Result "1-0"]\n[Variant "Chess960"]\n[FEN "${FEN960}"]\n[SetUp "1"]\n\n1. O-O-O O-O-O 2. g3 g6 1-0\n`),
  mockGame("gstdabcd", "standard", `[Event "Rated blitz game"]\n[White "Me"]\n[Black "Them"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 1-0\n`),
];
const lichessMock = (status) => (ctx) =>
  ctx.route("https://lichess.org/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    const headers = { "access-control-allow-origin": "*" };
    if (path.startsWith("/api/user/")) return r.fulfill({ headers, contentType: "application/json", body: "{}" });
    return r.fulfill({ status, headers, contentType: "application/x-ndjson", body: status === 200 ? MOCK.map((g) => JSON.stringify(g)).join("\n") + "\n" : "" });
  });
const fetchList = async (page) => {
  await go(page, "import");
  await page.getByTestId("from-lichess").click();
  await page.locator("form input").fill("Me");
  await page.locator("form button[type=submit]").click();
};

if (want("import")) {
  for (const [name, w, h] of SIZES) {
    const { ctx, page } = await open(w, h, "/", lichessMock(200));
    await fetchList(page);
    await page.locator(".game-row").first().waitFor();
    const text = await page.locator(".game-row").first().innerText();
    ok((await page.locator(".game-row").count()) === 2 && text.includes("5+3") && text.includes("Them"), `${name} list: opponent, result, time control, date`, text.replace(/\n/g, " "));
    ok((await overflow(page)) <= 0, `${name} list: no sideways overflow`);
    await page.screenshot({ path: join(shots, `import-${name}.png`) });
    await page.locator(".game-row .btn.primary").first().click();
    await page.locator("cg-board piece").first().waitFor();
    await sleep(2500);
    ok((await page.locator(".main").innerText()).includes("O-O-O"), `${name} Chess960 game opens in Game Review with its moves`);
    await page.screenshot({ path: join(shots, `import-960-${name}.png`) });
    await ctx.close();
  }
  for (const [status, words] of [[429, "slow down"], [404, "Something went wrong"]]) {
    const { ctx, page } = await open(375, 812, "/", lichessMock(status));
    await fetchList(page);
    await page.locator(".error").waitFor();
    ok((await page.locator(".error").innerText()).includes(words), `${status} shows a friendly message`);
    await ctx.close();
  }
}

// ONLY=live: one real import from the public API
if (only?.includes("live")) {
  const { ctx, page } = await open(1280, 800);
  await go(page, "import");
  await page.getByTestId("from-lichess").click();
  await page.locator("form input").fill("thibault");
  await page.locator("form button[type=submit]").click();
  await page.locator(".game-row, .error").first().waitFor({ timeout: 45000 });
  const rows = await page.locator(".game-row").count();
  ok(rows > 0, "real Lichess import", rows ? `${rows} games` : await page.locator(".error").innerText());
  if (rows) {
    await page.locator(".game-row .btn.primary").first().click();
    await page.locator("cg-board piece").first().waitFor();
    ok(true, "a real game opens in Game Review");
    await page.screenshot({ path: join(shots, "import-live.png") });
  }
  await ctx.close();
}

if (want("full")) {
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
  const posts = [];
  const mock = async (ctx) => {
    await ctx.addInitScript(() => localStorage.setItem("c67-lichess-token", "test"));
    await ctx.route("https://lichess.org/**", (route) => {
      const req = route.request();
      const path = new URL(req.url()).pathname;
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      if (req.method() === "POST") posts.push(path);
      if (path === "/api/account") return route.fulfill({ headers: cors, contentType: "application/json", body: JSON.stringify({ id: "me", username: "Me", perfs: {} }) });
      if (path.startsWith("/api/board/game/stream/"))
        return route.fulfill({
          headers: cors,
          contentType: "application/x-ndjson",
          body:
            JSON.stringify({ type: "gameFull", white: { id: "me", name: "Me", rating: 1500 }, black: { id: "them", name: "Them", rating: 1500 }, initialFen: "startpos", clock: { initial: 600000, increment: 0 }, state: { moves: "e2e4 e7e5 g1f3 b8c6", wtime: 590000, btime: 580000, status: "started" } }) + "\n",
        });
      return route.fulfill({ headers: cors, contentType: "application/json", body: "{}" });
    });
  };
  for (const [name, w, h] of SIZES) {
    posts.length = 0;
    const { ctx, page } = await open(w, h, "/", mock);
    await sleep(800);
    await go(page, "lichess", { gameId: "abcd1234" });
    await page.locator(".focus-btn").first().waitFor({ timeout: 15000 });
    await page.screenshot({ path: join(shots, `lichess-${name}.png`) });
    ok((await overflow(page)) <= 0, `${name} Lichess game: no sideways overflow`);
    ok((await page.locator(".moves .move").count()) === 4, `${name} move list`);
    await page.locator(".focus-btn").first().click();
    await page.locator(".focus-layer").waitFor();
    await sleep(500);
    ok((await page.locator(".focus-layer .clock").count()) === 2 && (await page.locator(".focus-layer .movebar").count()) === 1, `${name} fullscreen: both clocks + move bar`);
    await page.screenshot({ path: join(shots, `lichess-full-${name}.png`) });
    await page.locator(".focus-layer .movebar button").first().click();
    ok((await page.locator(".movebar-label").innerText()).includes("Nf3"), `${name} stepping back in fullscreen`);
    await page.locator(".focus-side .btn.danger").click();
    ok(await page.getByText("Resign this game?").isVisible(), `${name} resign asks with our own dialog`);
    await page.locator(".modal .btn", { hasText: "Cancel" }).click();
    await page.locator(".focus-exit").click();
    await sleep(500);
    ok((await page.locator(".focus-layer").count()) === 0 && !posts.some((p) => /resign|abort/.test(p)), `${name} leaving fullscreen keeps the game`, posts.join(" "));
    await ctx.close();
  }
}

ok(errors.length === 0, "no page errors", errors.join(" | "));
await browser.close();
await server?.httpServer.close();
console.log(fails ? `${fails} FAILED` : "ALL PASS");
process.exit(fails ? 1 : 0);
