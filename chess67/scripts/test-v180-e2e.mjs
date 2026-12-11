// v1.8.0 end-to-end test: two browser contexts = two players, against the chess67-dev Supabase project.
// sign up, sign in with username, add friend, challenge, a short game to mate, the rematch (colours swapped) with a
// disconnect + reconnect, a timeout game at 1+0, delete the account.
// Build first:  VITE_SUPABASE_URL=<dev url> VITE_SUPABASE_ANON_KEY=<dev key> npx vite build --outDir dist-e2e
// Run:          node scripts/test-v180-e2e.mjs   (Chrome needed; screenshots in web-test-shots/v180-e2e/)
import { preview } from "vite";
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(root, "web-test-shots", "v180-e2e");
mkdirSync(shots, { recursive: true });
const server = await preview({ root, build: { outDir: "dist-e2e" }, preview: { port: 4188, strictPort: true }, logLevel: "error" });
const base = "http://localhost:4188";
const run = Math.random().toString(36).slice(2, 7);
const PW = "Rook-lift-" + run + "9";

let n = 0;
let fails = 0;
const ok = (c, name) => {
  n++;
  if (!c) fails++;
  console.log(`${c ? "ok  " : "FAIL"} ${name}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ channel: "chrome" });
async function player(tag) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log(`  [${tag} page error] ${e.message}`));
  await page.goto(base + "/");
  await page.waitForSelector(".dock");
  return { tag, ctx, page, username: `e2e${run}${tag}`, email: `c67e2e+${run}${tag}@example.com` };
}
const go = (p, page, params) => p.page.evaluate(([pg, pr]) => window.__c67.navigate(pg, pr), [page, params]);
const shot = (p, name) => p.page.screenshot({ path: join(shots, `${name}.png`) });

/** centre of a square, whichever way the board faces */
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
/** waits until the live game shows this many moves */
const plies = (p, k, timeout = 15000) => p.page.waitForFunction((k) => document.querySelectorAll(".moves .move").length >= k, k, { timeout });

async function signUp(p) {
  await go(p, "account", { mode: "signup" });
  await p.page.fill('input[name="username"]', p.username);
  await p.page.fill('input[name="email"]', p.email);
  await p.page.fill('input[name="new-password"]', PW);
  const btn = p.page.locator("form button.btn.primary.big");
  const disabledBefore = await btn.isDisabled();
  await p.page.check(".check-row input");
  await sleep(700); // the name check
  await btn.click();
  await p.page.waitForSelector(`.account-grid h2:has-text("${p.username}")`, { timeout: 20000 });
  return disabledBefore;
}

const A = await player("a");
const B = await player("b");
try {
  // ------------------------------------------------------------------ sign up (the terms box is not pre-ticked)
  const unticked = await signUp(A);
  ok(unticked, "sign-up button stays off until the terms box is ticked");
  ok((await A.page.textContent(".account-grid h2")).includes(A.username), "A signed up and sees the profile");
  await signUp(B);
  ok((await B.page.textContent(".account-grid h2")).includes(B.username), "B signed up");
  await shot(A, "profile");

  // ------------------------------------------------------------------ sign out, sign in with the username
  await B.page.click("text=Sign out");
  await B.page.waitForSelector('input[name="login"]');
  await B.page.fill('input[name="login"]', B.username.toUpperCase());
  await B.page.fill('input[name="password"]', "wrong-password");
  await B.page.click("form button.btn.primary.big");
  await B.page.waitForSelector(".form-error");
  ok((await B.page.textContent(".form-error")).includes("Wrong username or password"), "wrong password: \"Wrong username or password\"");
  await B.page.fill('input[name="password"]', PW);
  await B.page.click("form button.btn.primary.big");
  await B.page.waitForSelector(".account-grid", { timeout: 20000 });
  ok(true, "signed in again with the username");

  // ------------------------------------------------------------------ add friend
  await go(A, "friends");
  await A.page.fill(".friends-page input", B.username);
  await A.page.click(".friends-page form button.btn.primary");
  await go(B, "friends");
  await B.page.waitForSelector("text=wants to be friends", { timeout: 15000 });
  await shot(B, "friends-request");
  ok(await B.page.locator(".nav-badge").count(), "B sees a badge on Play for the request");
  await B.page.click(".friend-row >> text=Accept");
  await A.page.waitForSelector(`.friend-row >> text=${B.username}`, { timeout: 15000 });
  await A.page.waitForSelector(".friend-row .dot.on", { timeout: 60000 });
  ok(true, "friends, and B shows online");
  await shot(A, "friends");

  // ------------------------------------------------------------------ challenge -> game to mate
  async function challenge(from, to, tc, color, rated) {
    await go(from, "friends");
    await from.page.click(`.friend-row:has-text("${to.username}") >> text=Challenge`);
    await from.page.click(`.modal .seg button:has-text("${tc.replace("+", " | ")}")`);
    if (color) await from.page.click(`.modal .seg button:has-text("${color}")`);
    const sw = from.page.locator('.modal .switch input[type="checkbox"]');
    if ((await sw.isChecked()) !== rated) await from.page.click(".modal .switch");
    await from.page.click(".modal >> text=Send challenge");
    await to.page.waitForSelector(".challenge-toast", { timeout: 20000 });
  }
  await challenge(A, B, "5+0", "White", false);
  await shot(B, "challenge-received");
  ok(true, "B gets the challenge toast");
  await B.page.click(".challenge-toast >> text=Accept");
  await Promise.all([A.page.waitForSelector(".board-cg cg-board", { timeout: 20000 }), B.page.waitForSelector(".board-cg cg-board", { timeout: 20000 })]);
  ok(true, "both players are on the live board");
  await sleep(800);
  await move(A, "f2f3");
  await plies(B, 1);
  await move(B, "e7e5");
  await plies(A, 2);
  await move(A, "g2g4");
  await plies(B, 3);
  await shot(B, "live-game");
  await move(B, "d8h4");
  await A.page.waitForSelector(".result-banner", { timeout: 15000 });
  await B.page.waitForSelector(".result-banner", { timeout: 15000 });
  ok((await B.page.textContent(".result-banner .title")).includes("You won"), "mate: B won");
  ok((await A.page.textContent(".result-banner")).includes("checkmate"), "A sees checkmate");
  await shot(A, "live-game-end");

  // ------------------------------------------------------------------ rematch (colours swapped) + disconnect / reconnect
  await B.page.click(".result-banner >> text=Rematch");
  await A.page.waitForSelector(".challenge-toast", { timeout: 20000 });
  ok((await A.page.textContent(".challenge-toast")).includes("rematch"), "A gets the rematch");
  await A.page.click(".challenge-toast >> text=Accept");
  await B.page.waitForFunction(() => !document.querySelector(".result-banner") && document.querySelectorAll(".moves .move").length === 0, null, { timeout: 20000 });
  await A.page.waitForSelector(".board-cg.orientation-black, .board-cg .orientation-black", { timeout: 20000 });
  ok(true, "rematch: A plays Black now");
  await sleep(800);
  await move(B, "e2e4");
  await plies(A, 1);
  await move(A, "e7e5");
  await plies(B, 2);
  await A.ctx.setOffline(true);
  await B.page.waitForSelector("text=Opponent disconnected", { timeout: 40000 });
  ok(true, "B sees \"Opponent disconnected\" with a countdown");
  await A.ctx.setOffline(false);
  await B.page.waitForFunction(() => !document.body.innerText.includes("Opponent disconnected"), null, { timeout: 60000 });
  ok(true, "A reconnected and the game goes on");
  await move(B, "g1f3");
  await plies(A, 3, 30000);
  await A.page.click("text=Resign");
  await A.page.click(".modal button.primary");
  await B.page.waitForSelector(".result-banner", { timeout: 15000 });
  ok((await B.page.textContent(".result-banner")).includes("resignation"), "resignation ends the rematch");
  await B.page.click(".result-banner >> text=Close");
  await A.page.click(".result-banner >> text=Close");

  // ------------------------------------------------------------------ 1+0 timeout
  await challenge(A, B, "1+0", "White", true);
  await B.page.click(".challenge-toast >> text=Accept");
  await A.page.waitForSelector(".board-cg cg-board");
  await sleep(1500);
  await move(A, "e2e4");
  await plies(B, 1);
  await move(B, "e7e5");
  await plies(A, 2);
  console.log("     (waiting about 60 s for White's clock)");
  await B.page.waitForSelector(".result-banner", { timeout: 90000 });
  ok((await B.page.textContent(".result-banner")).includes("timeout"), "1+0: White lost on time (server decided)");
  // v1.8.1: a rated game under 5 moves each isn't rated (RATED_MIN_PLY); this one has 2 plies
  ok(/Too short to be rated/.test(await B.page.textContent(".result-banner")), "rated: a 2-move game is too short to be rated");
  await B.page.click(".result-banner >> text=Close");

  // ------------------------------------------------------------------ Game Review works for an online game
  await B.page.click(".result-card >> text=Game Review");
  await B.page.waitForSelector(".board-cg", { timeout: 20000 });
  ok(true, "Game Review opens the online game");

  // ------------------------------------------------------------------ delete the account
  for (const p of [A, B]) {
    await go(p, "account");
    await p.page.click(".account-grid >> text=Delete account");
    await p.page.fill(".modal input", p.username);
    await p.page.click(".modal button.danger");
    await p.page.waitForSelector('input[name="login"]', { timeout: 20000 });
  }
  ok(true, "both accounts deleted");
} catch (e) {
  fails++;
  console.log("FAIL (exception)", e.message.split("\n")[0]);
  await shot(A, "fail-a").catch(() => {});
  await shot(B, "fail-b").catch(() => {});
}
await browser.close();
await server.httpServer.close();
console.log(`\n${n - fails}/${n} end-to-end checks passed`);
process.exit(fails ? 1 : 0);
