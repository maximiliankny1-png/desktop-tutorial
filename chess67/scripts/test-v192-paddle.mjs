// v1.9.2 Paddle SANDBOX test on the dev project: buy Plus with Paddle's test card, check the webhook / Plus, then
// cancel in the customer portal. Build first: VITE_PLUS_TEST=1 npx vite build --mode development --outDir dist-e2e
// Then: PLAN=monthly|yearly node scripts/test-v192-paddle.mjs
import { preview } from "vite";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = join(root, "chess67-review", "v192", "shots");
const plan = process.env.PLAN === "yearly" ? "yearly" : "monthly";
const URL_ = "https://mxjjwtahnrluwwtrosse.supabase.co";
const KEY = "sb_publishable_srjyWx2FB-8CE7A9CEGN6Q_Sllyx_jR";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, name, extra = "") => {
  if (!c) fails++;
  console.log(`${c ? "PASS" : "FAIL"} ${name}${extra ? "  " + extra : ""}`);
};

const run = Math.random().toString(36).slice(2, 7);
const PW = "Rook-lift-" + run + "9";
const name = `c67p${run}`;
const email = `c67v192-${run}@example.com`;
const s = createClient(URL_, KEY, { auth: { persistSession: false } });
const up = await s.auth.signUp({ email, password: PW, options: { data: { username: name, avatar: "N-y", terms: "yes" } } });
if (up.error) throw new Error("sign-up " + up.error.message);
console.log("account", name, plan);
const sub = async () => (await s.from("subscriptions").select("plan,status,current_period_end,source").eq("user_id", up.data.user.id)).data?.[0];
const myPlus = async () => (await s.rpc("my_plus")).data;

const server = await preview({ root, build: { outDir: "dist-e2e" }, preview: { port: 4197, strictPort: true }, logLevel: "error" });
const browser = await chromium.launch({ channel: "chrome", headless: !process.env.HEADED });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-GB", serviceWorkers: "block" });
await ctx.addInitScript(() => {
  localStorage.setItem("c67-test-plus-live", "1");
  localStorage.setItem("c67:play", JSON.stringify({ skillDismissed: true }));
});
const page = await ctx.newPage();
ctx.on("response", async (r) => {
  if (/paddle/.test(r.url()) && r.status() >= 400) console.log("paddle", r.status(), r.url().split("?")[0], (await r.text().catch(() => "")).slice(0, 600));
});
page.on("console", (m) => /paddle/i.test(m.text()) && console.log("console", m.text().slice(0, 300)));
const shot = (p, n) => p.screenshot({ path: join(shots, `paddle-${plan}-${n}.png`) });
try {
  await page.goto("http://localhost:4197/");
  await page.waitForFunction(() => !!window.__c67);
  await page.evaluate(() => window.__c67.navigate("account"));
  await page.fill('input[name="login"]', name);
  await page.fill('input[name="password"]', PW);
  await page.click("form button.btn.primary.big");
  await page.locator(".account-grid").waitFor({ timeout: 20000 });
  await page.evaluate(() => window.__c67.navigate("plus"));
  await page.locator(".plus-plan").first().waitFor();
  await sleep(3000);
  console.log("prices shown:", (await page.locator(".plus-plans").innerText()).replace(/\n/g, " "));
  await page.getByRole("radio", { name: plan === "yearly" ? /Yearly/ : /Monthly/ }).click();
  await page.locator(".plus-waiver input").check();
  await page.getByTestId("plus-buy").click();
  const frame = page.frameLocator('iframe[name="paddle_frame"]');
  await sleep(8000);
  await shot(page, "1-checkout");
  writeFileSync(join(shots, "paddle-frame.txt"), await frame.locator("body").innerText().catch((e) => e.message));
  const inputs = async () => frame.locator("input, select, button").evaluateAll((els) => els.map((e) => `${e.tagName} ${e.getAttribute("name") ?? ""} ${e.getAttribute("data-testid") ?? ""} ${e.type ?? ""} ${(e.innerText || "").slice(0, 30)}`));
  console.log((await inputs().catch((e) => [e.message])).join("\n"));
  // country / postcode step, when Paddle asks for it
  const country = frame.locator('select[name="countryCode"]');
  if (await country.count()) await country.selectOption("BG");
  const zip = frame.locator('input[name="postcode"]');
  if (await zip.count()) await zip.fill("1504");
  const card = frame.locator('input[name="cardNumber"]');
  if (!(await card.count())) {
    await frame.locator('button[type="submit"]').first().click();
    await card.waitFor({ timeout: 20000 });
  }
  await card.fill("4242424242424242");
  await frame.locator('input[name="cardHolder"], input[name="nameOnCard"]').first().fill("Test Player");
  await frame.locator('input[name="expiry"], input[name="expiryDate"]').first().fill("1230");
  await frame.locator('input[name="cvv"], input[name="cvc"]').first().fill("100");
  await shot(page, "2-card");
  await frame.locator('button[type="submit"]').last().click();
  let row;
  for (let i = 0; i < 45 && !row; i++) {
    await sleep(2000);
    row = await sub();
  }
  await shot(page, "3-paid");
  ok(row?.status === "active" && row.plan === plan && row.source === "paddle", "webhook wrote the subscription", JSON.stringify(row ?? null));
  ok(!!(await myPlus()), "my_plus says Plus", JSON.stringify(await myPlus()));
  await page.reload();
  await page.waitForFunction(() => !!window.__c67);
  await sleep(5000);
  await page.evaluate(() => window.__c67.navigate("plus"));
  await page.locator(".plus-status").waitFor({ timeout: 20000 });
  const st = await page.evaluate(() => window.__c67.plus());
  ok(st.unlocked && st.state.plus, "app: limits gone", JSON.stringify({ unlocked: st.unlocked, live: st.live }));
  ok((await page.locator(".topbar .gold-king, .gold-king").count()) > 0, "golden king shows");
  await shot(page, "4-plus");
  // cancel in Paddle's customer portal
  const popup = ctx.waitForEvent("page", { timeout: 30000 });
  await page.getByRole("button", { name: "Manage subscription" }).click();
  const portal = await popup;
  await portal.waitForLoadState("networkidle").catch(() => {});
  await sleep(4000);
  await shot(portal, "5-portal");
  await portal.getByText(/cancel subscription|cancel plan/i).first().click({ timeout: 20000 });
  await sleep(4000);
  await shot(portal, "6-cancel");
  await portal.getByRole("button", { name: /cancel subscription|confirm|yes, cancel|cancel plan/i }).last().click({ timeout: 20000 });
  await sleep(8000);
  await shot(portal, "7-cancelled");
  // the webhook: Paddle cancels at the end of the paid period (subscription.updated with a scheduled change)
  for (let i = 0; i < 30; i++) {
    await sleep(2000);
    row = await sub();
    if (row?.status !== "active") break;
  }
  console.log("after cancel:", JSON.stringify(row), "my_plus:", JSON.stringify(await myPlus()));
  ok(row?.status === "canceled" || row?.status === "ended", "cancel arrived by webhook", row?.status);
  await page.reload();
  await page.waitForFunction(() => !!window.__c67);
  await sleep(4000);
  await page.evaluate(() => window.__c67.navigate("plus"));
  await sleep(2000);
  console.log("Plus page:", (await page.locator(".plus-page").innerText()).split("\n").slice(0, 8).join(" | "));
  await shot(page, "8-after");
} catch (e) {
  ok(false, "stopped", e.message.split("\n").slice(0, 3).join(" "));
  await shot(page, "x-error").catch(() => {});
}
await browser.close();
await server.httpServer.close();
console.log(fails ? `${fails} FAILED` : "ALL PASS");
process.exit(fails ? 1 : 0);
