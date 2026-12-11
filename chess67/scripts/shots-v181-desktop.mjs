// v1.8.1 desktop app check: the three window modes (Windowed / Windowed fullscreen / Fullscreen), F11, Esc, and the
// windowed size + position coming back. Drives the built app through WebView2's DevTools port and captures the
// whole screen (so the title bar / borders show).
// Build first: npx tauri build --no-bundle. Then: node scripts/shots-v181-desktop.mjs <outDir>
import { chromium } from "playwright-core";
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2] || join(root, "web-test-shots", "v181", "desktop");
mkdirSync(out, { recursive: true });
const exe = join(root, "src-tauri", "target", "release", "chess67.exe");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, name, extra = "") => {
  if (!c) fails++;
  console.log(`${c ? "ok  " : "FAIL"} ${name}${!c && extra ? "  " + extra : ""}`);
};
/** a picture of the whole primary screen */
function screen(file) {
  const ps = `Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $bmp=New-Object System.Drawing.Bitmap $b.Width,$b.Height; $g=[System.Drawing.Graphics]::FromImage($bmp); $g.CopyFromScreen($b.Location,[System.Drawing.Point]::Empty,$b.Size); $bmp.Save('${file.replace(/'/g, "''")}'); $g.Dispose(); $bmp.Dispose()`;
  execFileSync("powershell", ["-NoProfile", "-Command", ps]);
}

async function launch() {
  const app = spawn(exe, [], { env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: "--remote-debugging-port=9333" }, stdio: "ignore" });
  let browser;
  for (let i = 0; i < 60 && !browser; i++) {
    await sleep(500);
    browser = await chromium.connectOverCDP("http://127.0.0.1:9333").catch(() => null);
  }
  if (!browser) throw new Error("no DevTools connection to the app");
  let page;
  for (let i = 0; i < 40 && !page; i++) {
    page = browser.contexts().flatMap((c) => c.pages()).find((p) => !p.url().startsWith("devtools"));
    if (!page) await sleep(250);
  }
  await page.waitForFunction(() => window.__c67?.navigate && window.__TAURI__, null, { timeout: 30000 });
  await sleep(1500);
  return { app, browser, page };
}
const win = (page) =>
  page.evaluate(async () => {
    const w = window.__TAURI__.window.getCurrentWindow();
    const mon = await window.__TAURI__.window.currentMonitor();
    const p = await w.outerPosition();
    const s = await w.outerSize();
    return { full: await w.isFullscreen(), deco: await w.isDecorated(), x: p.x, y: p.y, w: s.width, h: s.height, mon: mon && { x: mon.position.x, y: mon.position.y, w: mon.size.width, h: mon.size.height } };
  });
const pick = async (page, label) => {
  await page.evaluate(() => window.__c67.navigate("settings", { section: "display" }));
  await sleep(500);
  await page.locator(".seg button", { hasText: new RegExp(`^${label}$`) }).click();
  await sleep(1500);
};

let { app, browser, page } = await launch();
let W0;
try {
  // start from Windowed at a known size + position
  await pick(page, "Windowed");
  await page.evaluate(async () => {
    const T = window.__TAURI__;
    const w = T.window.getCurrentWindow();
    await w.setSize(new T.dpi.PhysicalSize(1200, 780));
    await w.setPosition(new T.dpi.PhysicalPosition(140, 90));
  });
  await sleep(1200);
  let s = await win(page);
  const W = (W0 = s); // the window's outer size + position, to compare after F11 / a restart
  ok(!s.full && s.deco, "Windowed: normal window with a title bar", JSON.stringify(s));
  await page.evaluate(() => window.__c67.navigate("settings", { section: "display" }));
  await sleep(600);
  screen(join(out, "1-windowed.png"));

  await pick(page, "Windowed fullscreen");
  s = await win(page);
  ok(!s.full && !s.deco && s.mon && s.x === s.mon.x && s.y === s.mon.y && s.w === s.mon.w && s.h === s.mon.h, "Windowed fullscreen: no border, exactly the monitor", JSON.stringify(s));
  screen(join(out, "2-windowed-fullscreen.png"));

  await page.keyboard.press("F11");
  await sleep(1500);
  s = await win(page);
  ok(!s.full && s.deco && s.w === W.w && s.h === W.h && s.x === W.x && s.y === W.y, "F11: back to the window at its old size + position", JSON.stringify(s));
  await page.keyboard.press("F11");
  await sleep(1500);
  s = await win(page);
  ok(!s.deco && s.w === s.mon.w, "F11 again: the chosen fullscreen mode (windowed fullscreen)", JSON.stringify(s));

  await pick(page, "Fullscreen");
  s = await win(page);
  ok(s.full, "Fullscreen: setFullscreen(true)", JSON.stringify(s));
  screen(join(out, "3-fullscreen.png"));

  // Esc never leaves fullscreen (v1.8.2); it still closes the dialog
  await page.evaluate(() => window.__c67.navigate("settings", { section: "data" }));
  await sleep(400);
  await page.locator("button", { hasText: /^Paste backup text$/ }).click(); // a harmless dialog (this is the real app's data)
  await sleep(400);
  await page.keyboard.press("Escape");
  await sleep(1200);
  s = await win(page);
  ok(s.full, "Esc with a dialog open: still fullscreen", JSON.stringify(s));
  if (await page.locator(".modal").count()) await page.locator(".modal-back").click({ position: { x: 5, y: 5 } });
  await sleep(300);
  await page.keyboard.press("Escape");
  await sleep(1500);
  s = await win(page);
  ok(s.full, "v1.8.2: Esc without a dialog: still fullscreen (only F11 / the buttons switch)", JSON.stringify(s));
  await page.keyboard.press("F11");
  await sleep(1500);
  s = await win(page);
  ok(!s.full && s.deco, "F11 leaves fullscreen", JSON.stringify(s));

  // the choice is applied on the next start
  await pick(page, "Windowed fullscreen");
} finally {
  await browser.close().catch(() => {});
  app.kill();
  try {
    execFileSync("taskkill", ["/IM", "chess67.exe", "/F"], { stdio: "ignore" });
  } catch {}
}
await sleep(2000);
({ app, browser, page } = await launch());
try {
  await sleep(2000);
  const s = await win(page);
  ok(!s.deco && s.mon && s.w === s.mon.w && s.h === s.mon.h, "restart: Windowed fullscreen applied on start", JSON.stringify(s));
  // leave the app in Windowed mode for the user
  await pick(page, "Windowed");
  const back = await win(page);
  ok(back.deco && back.w === W0.w && back.h === W0.h && back.x === W0.x && back.y === W0.y, "restart + Windowed: the remembered size + position", JSON.stringify(back));
} finally {
  await browser.close().catch(() => {});
  app.kill();
  try {
    execFileSync("taskkill", ["/IM", "chess67.exe", "/F"], { stdio: "ignore" });
  } catch {}
}
console.log(fails ? `${fails} desktop check(s) failed` : "all v1.8.1 desktop window-mode checks passed");
process.exit(fails ? 1 : 0);
