// Website test (chess-67.pages.dev): `npm run build && npm run test:web` tests the built site through `vite preview`;
// `npm run test:web -- https://chess-67.pages.dev` tests the live site.
// Needs Google Chrome and Playwright WebKit (`npx playwright-core install webkit`).
//
// Devices: desktop Chrome, Pixel 7 (Chrome) and iPhone 14 (WebKit, home-screen app: notch + home bar insets simulated).
// Checks: every page in light + dark (0 page errors, nothing under the tab bar / status bar, no overlapping buttons,
// no sideways scrolling), a game vs Sev, a Game Review, a lesson video embed, a puzzle, sounds after a tap,
// offline reload (service worker) with Stockfish + Maia, data export / import, and the iPhone install hint.
// v1.4: focus mode (board fills the screen, Esc / exit button leaves), a queue of 3 premoves vs Sev (numbered red
// squares, played one per reply, cleared by tapping an empty square), Game Review navigation visible under the board
// on phones without scrolling (swipe bar works), and Home music that plays only on Home.
// v1.5: every page in all five themes (Oxford Blue, Reading Room, Chapel, Exam Schools, Club Room) with the overlap
// check and a contrast check (body text and accent buttons >= 4.5:1), the interface in German, Finnish and Arabic
// (right-to-left, board and moves stay left-to-right), Sev's faces (four moods, 150 ms crossfade, never on the board),
// Coach Ellis's speech bubble in Game Review (desktop: right panel above the moves; phone: under the move bar), and the
// full-NNUE Stockfish 19 used for reviews on the web, also offline after the first download.
// v1.6 "Today's three": one design in light + dark (Settings > Appearance), chess-piece navigation (desktop: a floating
// dock, shrunk on board pages; phone: a six-piece tab bar reaching the bottom edge), section tabs, every page in light and
// dark with the overlap check, contrast >= 4.5:1 for text, muted text and buttons in both modes, the marker heading
// (one per screen), and Review's move bar visible under the board without scrolling.
// v1.11: the desktop dock became a sidebar (design-v111.css); headings lost the yellow marker.
// Screenshots: scripts/../web-test-shots/ (or TEST_SHOTS=dir).
import { preview } from "vite";
import { chromium, webkit, devices } from "playwright-core";
import { mkdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = process.env.TEST_SHOTS || join(root, "web-test-shots");
mkdirSync(shots, { recursive: true });
const only = process.env.TEST_DEVICES?.split(",");

let base = process.argv[2];
let server;
if (!base) {
  server = await preview({ root, preview: { port: 4199, strictPort: true }, logLevel: "error" });
  base = "http://localhost:4199";
}
base = base.replace(/\/$/, "");
console.log(`Testing ${base}`);

let failed = 0;
const check = (ok, msg) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${msg}`);
  if (!ok) failed++;
};

const THEMES = ["light", "dark"];
const LANGS = (process.env.TEST_LANGS ?? "de,fi,ar").split(",").filter(Boolean);
const PAGES = ["home", "courses", "puzzles", "play", "learn", "coords", "analysis", "editor", "import", "library", "achievements", "settings", "more"];
const LEGAL = '[White "Legal"]\n[Black "Saint Brie"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0';
const IPHONE_INSETS = { top: 47, bottom: 34, left: 0, right: 0 };

const DEVICES = [
  { name: "desktop", engine: chromium, opts: { viewport: { width: 1366, height: 860 } } },
  { name: "pixel7", engine: chromium, opts: { ...devices["Pixel 7"] } },
  // the home-screen app on iPhone 14 uses the whole 390x844 screen, under the notch and home bar
  { name: "iphone14", engine: webkit, opts: { ...devices["iPhone 14"], viewport: { width: 390, height: 844 } }, insets: IPHONE_INSETS },
].filter((d) => !only || only.includes(d.name));

async function newContext(browser, dev, theme, { hintSeen = true, lang = "en" } = {}) {
  const ctx = await browser.newContext({ ...dev.opts, acceptDownloads: true });
  await ctx.addInitScript(
    ({ theme, hintSeen, lang }) => {
      if (sessionStorage.getItem("c67test")) return; // only seed on the first load of this tab
      sessionStorage.setItem("c67test", "1");
      const s = JSON.parse(localStorage.getItem("c67:settings") || "{}");
      Object.assign(s, { appearance: theme, uiMigrated16: true, language: lang, botSpeed: "instant", reviewDepth: 8, phoneEngine: "full" });
      localStorage.setItem("c67:settings", JSON.stringify(s));
      const p = JSON.parse(localStorage.getItem("c67:play") || "{}");
      Object.assign(p, { color: "w", time: "none", elo: 1100 });
      localStorage.setItem("c67:play", JSON.stringify(p));
      if (hintSeen) localStorage.setItem("c67:installHintSeen", "true");
    },
    { theme, hintSeen, lang },
  );
  return ctx;
}

/** iPhone notch/home bar: WebKit in Playwright reports no safe-area insets, so bake them into the CSS. */
async function fakeInsets(page, insets) {
  if (!insets) return;
  await page.evaluate(async (ins) => {
    document.documentElement.classList.add("standalone");
    for (const l of [...document.querySelectorAll('link[rel="stylesheet"]')]) {
      const css = await (await fetch(l.href)).text();
      const s = document.createElement("style");
      s.textContent = css.replace(/env\(\s*safe-area-inset-(top|bottom|left|right)\s*(,[^)]*)?\)/g, (_, k) => ins[k] + "px");
      document.head.appendChild(s);
      l.remove();
    }
  }, insets);
}

async function open(page, dev) {
  await page.goto(base + "/", { waitUntil: "load" });
  await page.waitForSelector(".main");
  await fakeInsets(page, dev.insets);
}

// the app starts after its language file loads, so wait for its test hook first
const go = async (page, p, params) => {
  await page.waitForFunction(() => window.__c67?.navigate, null, { timeout: 20000 });
  return page.evaluate(([p, params]) => window.__c67.navigate(p, params), [p, params]);
};

/** Layout problems on the current page: things under the tab bar / status bar, overlapping buttons, sideways scroll. */
async function layoutIssues(page) {
  return page.evaluate(async () => {
    const issues = [];
    const main = document.querySelector(".main");
    const nav = document.querySelector(".tabbar, .dock");
    const navR = nav && getComputedStyle(nav).display !== "none" ? nav.getBoundingClientRect() : null;
    const navTop = navR ? navR.top : Infinity;
    const underNav = (r) => !!navR && r.bottom > navR.top + 1 && r.right > navR.left + 1 && r.left < navR.right - 1;
    const topInset = parseFloat(getComputedStyle(document.body, "::before").height) || 0;
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return null;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.opacity === "0") return null;
      if (el.closest(".modal-back, .sheet, .toast, .install-hint")) return null;
      return r;
    };
    const name = (el) => (el.innerText || el.getAttribute("aria-label") || el.tagName).trim().split("\n")[0].slice(0, 30);
    const sel = "button, a[href], input, select, textarea, [role=button], h1, h2, .card";
    const clipped = (el, r) => {
      // inside a scroll box that hides it (e.g. a sideways chip row): not on screen
      for (let p = el.parentElement; p && p !== main; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (/(auto|scroll|hidden)/.test(cs.overflow + cs.overflowX + cs.overflowY)) {
          const pr = p.getBoundingClientRect();
          if (r.bottom <= pr.top || r.top >= pr.bottom || r.right <= pr.left || r.left >= pr.right) return true;
        }
      }
      return false;
    };
    // top: at scroll 0 nothing may start under the status bar
    main.scrollTop = 0;
    await frame();
    if (topInset > 0)
      for (const el of main.querySelectorAll(sel)) {
        const r = visible(el);
        if (r && r.top < topInset - 1 && r.bottom > 0 && !clipped(el, r)) issues.push(`under status bar: ${name(el)} (top ${Math.round(r.top)})`);
      }
    // bottom: scrolled all the way down, nothing may sit under the tab bar
    main.scrollTop = main.scrollHeight;
    window.scrollTo(0, document.body.scrollHeight);
    await frame();
    for (const el of main.querySelectorAll(sel)) {
      const r = visible(el);
      if (r && underNav(r) && r.top < innerHeight && !clipped(el, r)) issues.push(`under tab bar: ${name(el)} (bottom ${Math.round(r.bottom)} > ${Math.round(navTop)})`);
      if (r && r.bottom > innerHeight + 1 && main.scrollHeight - main.clientHeight - main.scrollTop < 2 && !clipped(el, r) && navTop === Infinity && getComputedStyle(main).overflowY !== "visible")
        issues.push(`cut off at the bottom: ${name(el)}`);
    }
    // overlapping controls
    const btns = [...main.querySelectorAll("button, a[href], input, select, [role=button]")]
      .map((el) => [el, visible(el)])
      .filter(([el, r]) => r && !clipped(el, r));
    for (let i = 0; i < btns.length; i++)
      for (let j = i + 1; j < btns.length; j++) {
        const [a, ra] = btns[i];
        const [b, rb] = btns[j];
        if (a.contains(b) || b.contains(a)) continue;
        const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
        const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (w > 3 && h > 3) issues.push(`overlap: "${name(a)}" / "${name(b)}"`);
      }
    // sideways scrolling
    if (document.documentElement.scrollWidth > innerWidth + 1) issues.push(`page scrolls sideways (${document.documentElement.scrollWidth} > ${innerWidth})`);
    if (main.scrollWidth > main.clientWidth + 1) issues.push(`main scrolls sideways (${main.scrollWidth} > ${main.clientWidth})`);
    main.scrollTop = 0;
    return [...new Set(issues)].slice(0, 12);
  });
}

/** centre of a square on the (white-oriented) board in page coordinates */
async function squareXY(page, sq) {
  const board = page.locator(".board-cg cg-board").first();
  // phones: bring the whole board above the tab bar first, like a person would scroll to it
  await board.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const nav = document.querySelector(".tabbar");
    const bottom = nav && getComputedStyle(nav).display !== "none" ? nav.getBoundingClientRect().top : innerHeight;
    const top = parseFloat(getComputedStyle(document.body, "::before").height) || 0;
    if (r.top < top || r.bottom > bottom) {
      const main = document.querySelector(".main");
      main.scrollTop += r.top - top - Math.max(0, (bottom - top - r.height) / 2);
    }
  });
  await page.waitForTimeout(150);
  const r = await board.boundingBox();
  const f = sq.charCodeAt(0) - 97;
  const rank = Number(sq[1]);
  return { x: r.x + ((f + 0.5) * r.width) / 8, y: r.y + ((8 - rank + 0.5) * r.height) / 8 };
}
async function tapSquare(page, dev, sq) {
  // v1.9.0: on scrolling pages (openings trainer) the floating dock can cover the bottom rank: scroll the board clear first
  await page.evaluate(() => {
    const b = document.querySelector(".board-cg")?.getBoundingClientRect();
    const dock = document.querySelector(".dock, .tabbar")?.getBoundingClientRect();
    if (b && dock && b.bottom > dock.top - 4) document.querySelector(".board-cg").scrollIntoView({ block: "center" });
  });
  const { x, y } = await squareXY(page, sq);
  if (dev.opts.hasTouch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}
async function move(page, dev, uci) {
  await tapSquare(page, dev, uci.slice(0, 2));
  await page.waitForTimeout(120);
  await tapSquare(page, dev, uci.slice(2, 4));
}
const blackPieces = (page) => page.evaluate(() => [...document.querySelectorAll(".board-cg piece.black")].map((p) => p.className + p.style.transform).sort().join("|"));

/** v1.9.1: Play picks an unfinished Sev game back up, so a check that needs the set-up page drops the saved game first
 * (leaving Play saves it, hence leave, drop, then open Play) */
async function freshPlay(page, params) {
  await page.evaluate(() => localStorage.removeItem("c67:current"));
  await go(page, "play", params);
  await page.waitForTimeout(300);
  if (await page.locator("button.btn.primary.big", { hasText: "Play" }).count()) return;
  // we were on Play: leaving it saved the game again
  await go(page, "more");
  await page.evaluate(() => localStorage.removeItem("c67:current"));
  await go(page, "play", params);
}

async function playVsSev(page, dev, label) {
  await freshPlay(page);
  await page.locator("button.btn.primary.big", { hasText: "Play" }).click();
  await page.waitForSelector(".board-cg piece.white.pawn");
  await page.waitForTimeout(500);
  let ok = true;
  for (const uci of ["e2e4", "d2d4"]) {
    const before = await blackPieces(page);
    await move(page, dev, uci);
    try {
      await page.waitForFunction((b) => [...document.querySelectorAll(".board-cg piece.black")].map((p) => p.className + p.style.transform).sort().join("|") !== b, before, { timeout: 45000 });
      await page.waitForTimeout(400);
    } catch {
      ok = false;
      break;
    }
  }
  check(ok, `${label}: game vs Sev (2 moves, Sev replied both times)`);
}


/** v1.4 focus mode: the board becomes the largest square that fits, everything but players/clocks/move bar is hidden */
async function focusMode(page, dev) {
  await page.locator(".focus-btn").first().click();
  await page.waitForSelector(".focus-layer", { timeout: 5000 });
  await page.waitForTimeout(500);
  const f = await page.evaluate(() => {
    const layer = document.querySelector(".focus-layer").getBoundingClientRect();
    const b = document.querySelector(".focus-layer cg-board").getBoundingClientRect();
    const stack = document.querySelector(".focus-stack").getBoundingClientRect();
    // what's on top in the middle of where the side panel / tab bar would be: must be the focus layer
    const covered = [document.querySelector(".side-panel"), document.querySelector(".tabbar")]
      .filter((e) => e && getComputedStyle(e).display !== "none")
      .every((e) => {
        const r = e.getBoundingClientRect();
        const x = Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2));
        const y = Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2));
        return !!document.elementFromPoint(x, y)?.closest(".focus-layer");
      });
    const cs = getComputedStyle(document.querySelector(".focus-layer"));
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    return {
      w: b.width,
      h: b.height,
      inView: b.top >= layer.top - 1 && b.bottom <= layer.bottom + 1 && stack.bottom <= innerHeight + 1,
      fitsW: innerWidth - padX - b.width,
      fitsH: innerHeight - padY - stack.height,
      covered,
      state: window.__c67.focusState(),
      hasExit: !!document.querySelector(".focus-exit"),
      hasBar: !!document.querySelector(".focus-movebar .movebar"),
      side: [...document.querySelectorAll(".focus-side button")].map((b) => b.textContent.trim()),
    };
  });
  // largest square: limited either by the width or by the height (whichever runs out first), within a few px
  const largest = f.fitsW < 12 || f.fitsH < 12;
  check(
    Math.abs(f.w - f.h) < 1 && f.inView && largest && f.covered && f.hasExit && f.hasBar,
    `${dev.name}: focus mode (board ${Math.round(f.w)}px, spare ${Math.round(f.fitsW)}x${Math.round(f.fitsH)}, ${f.state.kind}, rest hidden: ${f.covered})`,
  );
  // v1.7: Resign, Offer draw and Take back stay beside the board; nothing else
  check(
    f.side.length === 3 && f.side.some((x) => /Resign/.test(x)) && f.side.some((x) => /Draw/.test(x)) && f.side.some((x) => /Takeback/.test(x)),
    `${dev.name}: focus mode keeps the game actions (${f.side.join(", ")})`,
  );
  await page.screenshot({ path: join(shots, `${dev.name}-focus.png`) });
  if (!dev.opts.hasTouch) {
    // v1.8.2: Esc no longer leaves focus mode / fullscreen
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    check(await page.evaluate(() => window.__c67.focusState().on), `${dev.name}: Esc keeps focus mode (v1.8.2)`);
  }
  if (dev.opts.hasTouch) await page.locator(".focus-exit").tap();
  else await page.locator(".focus-exit").click();
  await page.waitForTimeout(400);
  const left = await page.locator(".focus-layer").count();
  check(left === 0 && !(await page.evaluate(() => window.__c67.focusState().on)), `${dev.name}: focus mode left with the exit button`);
}

/** v1.7: the move list has an X to hide it and a small button to bring it back; the choice is remembered */
async function moveListToggle(page, dev) {
  const shown0 = await page.locator(".side-panel .moves").count();
  await page.locator(".moves-hide").first().click();
  await page.waitForTimeout(200);
  const hidden = (await page.locator(".side-panel .moves").count()) === 0 && (await page.locator(".moves-show").count()) === 1;
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("c67:play") || "{}").showMoves);
  await page.locator(".moves-show").click();
  await page.waitForTimeout(200);
  const back = (await page.locator(".side-panel .moves").count()) === 1;
  check(shown0 === 1 && hidden && saved === false && back, `${dev.name}: move list shown by default, X hides it (saved: ${saved}), button brings it back`);
}

/** v1.7 phones: the board runs edge to edge in games and in Openings > Explorer: no frame, no padding, no gap */
async function boardEdges(page, dev) {
  const m = await page.evaluate(() => {
    const o = document.querySelector(".board-page .board-outer").getBoundingClientRect();
    const c = document.querySelector(".board-page cg-container").getBoundingClientRect();
    const cs = getComputedStyle(document.querySelector(".board-page .board-outer"));
    const main = document.querySelector(".main");
    const m = main.getBoundingClientRect();
    return { left: o.left - m.left - main.clientLeft, right: m.left + main.clientLeft + main.clientWidth - o.right, gap: o.width - c.width, shadow: cs.boxShadow, tol: 8 / devicePixelRatio };
  });
  check(Math.abs(m.left) < 1 && m.right >= -0.5 && m.right < m.tol && m.gap < 1 && m.shadow === "none", `${dev.name}: game board edge to edge (squares are whole device pixels, at most ${m.tol.toFixed(1)}px left over) (left ${m.left.toFixed(1)}, right ${m.right.toFixed(1)}, gap ${m.gap.toFixed(2)}px, shadow ${m.shadow})`);
  await go(page, "learn");
  await page.waitForTimeout(600);
  await page.locator(".tabs button", { hasText: "Explorer" }).click();
  await page.waitForTimeout(800);
  const e = await page.evaluate(() => {
    const card = document.querySelector(".card.has-board").getBoundingClientRect();
    const o = document.querySelector(".card.has-board .board-outer").getBoundingClientRect();
    const c = document.querySelector(".card.has-board cg-container").getBoundingClientRect();
    return { dl: o.left - card.left, dr: card.right - o.right, dt: o.top - card.top, gap: o.width - c.width };
  });
  check(Math.abs(e.dl) < 1 && Math.abs(e.dr) < 1 && Math.abs(e.dt) < 1 && e.gap < 1.5, `${dev.name}: Explorer board fills its card (left ${e.dl.toFixed(1)}, right ${e.dr.toFixed(1)}, top ${e.dt.toFixed(1)}, gap ${e.gap.toFixed(2)})`);
  await page.screenshot({ path: join(shots, `${dev.name}-explorer.png`) });
}

/** v1.7: in dark mode no sticky/fixed bar is light, also after scrolling (Settings) */
async function darkStickyBars(page, dev) {
  await go(page, "settings", { section: "custom" }); // v1.8.1: Settings in categories
  await page.waitForTimeout(500);
  await page.evaluate(() => { document.querySelector(".main")?.scrollTo(0, 900); window.scrollTo(0, 900); });
  await page.waitForTimeout(300);
  const light = await page.evaluate(() => {
    const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] < 0.5)) return 0; return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
    return [...document.querySelectorAll("body *"), document.body, document.documentElement]
      .filter((e) => { const cs = getComputedStyle(e); return (cs.position === "sticky" || cs.position === "fixed" || e.matches(".topbar, html, body")) && e.getBoundingClientRect().height > 0; })
      .map((e) => ({ n: (e.className?.toString?.() || e.tagName).slice(0, 30), l: lum(getComputedStyle(e).backgroundColor) }))
      .filter((x) => x.l > 0.5);
  });
  // v1.7.2: marked headings are white in dark mode; Board vision shows a plain board (no label blobs)
  const markColor = await page.evaluate(() => getComputedStyle(document.querySelector(".mark")).color);
  check(/rgb\((2[3-5]\d), (2[3-5]\d), (2[3-5]\d)\)/.test(markColor), `${dev.name} dark: headings are white (${markColor})`);
  await go(page, "coords");
  await page.waitForTimeout(500);
  const blobs = await page.evaluate(() => [...document.querySelectorAll(".coords-board span")].filter((e) => { const b = getComputedStyle(e).backgroundColor; return b !== "rgba(0, 0, 0, 0)" && b !== "transparent"; }).length);
  check(blobs === 0, `${dev.name}: Board vision board has no label blobs (${blobs})`);
  await freshPlay(page);
  await page.waitForTimeout(500);
  const playH = await page.evaluate(() => [...document.querySelectorAll("button.btn.big")].find((b) => b.textContent.trim() === "Play")?.getBoundingClientRect().height ?? 0);
  check(playH >= 52, `${dev.name}: Play button is big (${playH}px)`);
  await go(page, "settings");
  await page.waitForTimeout(300);
  check(light.length === 0, `${dev.name} dark: sticky/fixed bars use the dark tokens after scrolling${light.length ? " -> light: " + light.map((x) => x.n).join(", ") : ""}`);
}

/** v1.7.2: Settings > Profile: a name and an uploaded picture show in the top bar / on the player bar */
async function profile(page, dev) {
  await go(page, "settings", { section: "profile" }); // v1.8.1: Settings in categories
  await page.waitForTimeout(400);
  await page.locator("#profile input[type=text]").fill("Magnus");
  // a tiny red PNG (1x1)
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await page.locator("#profile input[type=file]").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: png });
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("c67:settings") || "{}").avatarImage?.startsWith("data:image/jpeg"), null, { timeout: 5000 }).catch(() => {});
  await freshPlay(page);
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => ({
    photos: document.querySelectorAll("img.me-photo").length,
    name: [...document.querySelectorAll(".player-bar")].map((b) => b.textContent).join("|"),
  }));
  check(r.photos >= 1 && /Magnus/.test(r.name), `${dev.name}: profile name and picture shown (${r.photos} pictures, bars: ${r.name.slice(0, 60)})`);
  await go(page, "settings", { section: "profile" }); // v1.8.1: Settings in categories
  await page.waitForTimeout(300);
  await page.locator("#profile input[type=text]").fill("");
  await page.locator("#profile button", { hasText: "Remove picture" }).click();
}

/** v1.4 premove queue: 3 premoves while Sev thinks, shown as numbered red squares, played one per reply */
async function premoveQueue(page, dev) {
  await freshPlay(page, { key: "premoves" }); // a fresh Play page (the game from the previous check is still open)
  await page.locator("button.btn.primary.big", { hasText: "Play" }).click();
  await page.waitForSelector(".board-cg piece.white.pawn");
  await page.waitForTimeout(400);
  await page.evaluate(() => (window.__c67botDelay = 6000));
  await move(page, dev, "e2e4");
  await page.waitForTimeout(250);
  const thinking = await page.evaluate(() => [...document.querySelectorAll(".face[data-mood]")].find((e) => /^Sev/.test(e.getAttribute("aria-label") || ""))?.dataset.mood);
  check(thinking === "thinking", `${dev.name}: Sev's face shows "thinking" while Sev thinks (${thinking})`);
  for (const u of ["d2d4", "g1f3", "f1c4"]) {
    await move(page, dev, u);
    await page.waitForTimeout(200);
  }
  const q = await page.evaluate(() => ({
    n: Number(document.querySelector(".board-outer").dataset.premoves),
    red: document.querySelectorAll(".board-cg square.pmq").length,
    nums: [...document.querySelectorAll(".board-cg square.pmq-to")].map((e) => getComputedStyle(e, "::after").content).sort().join(""),
  }));
  const anim = await page.evaluate(() => document.querySelector(".board-outer").dataset.anim);
  check(anim === "off", `${dev.name}: no piece animation while premoves are queued (${anim})`);
  check(q.n === 3 && q.red >= 6 && q.nums === '"1""2""3"', `${dev.name}: 3 premoves queued (${q.n} queued, ${q.red} red squares, numbers ${q.nums})`);
  await page.screenshot({ path: join(shots, `${dev.name}-premoves.png`) });
  await page.evaluate(() => (window.__c67botDelay = 2500));
  // Sev replies: the first premove (d2-d4) plays straight after, the rest wait for the next replies
  await page.waitForFunction(() => Number(document.querySelector(".board-outer").dataset.premoves) < 3, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(400);
  const after1 = await page.evaluate(() => ({
    n: Number(document.querySelector(".board-outer").dataset.premoves),
    moves: [...document.querySelectorAll(".moves .move")].map((m) => m.textContent.trim()),
  }));
  const played = after1.moves[2] === "d4";
  check(played && (after1.n === 2 || after1.n === 0), `${dev.name}: first premove played after Sev's reply (moves ${after1.moves.join(" ")}, ${after1.n} left)`);
  // the rest play out over the next replies (or the queue is dropped if a move became illegal)
  await page.waitForFunction(() => Number(document.querySelector(".board-outer").dataset.premoves) === 0, null, { timeout: 30000 }).catch(() => {});
  const moves = await page.evaluate(() => [...document.querySelectorAll(".moves .move")].map((m) => m.textContent.trim()));
  const whites = moves.filter((_, i) => i % 2 === 0);
  check(
    (await page.evaluate(() => Number(document.querySelector(".board-outer").dataset.premoves))) === 0 && whites[1] === "d4",
    `${dev.name}: premove queue played one per reply (${moves.join(" ")})`,
  );
  // clearing: a fresh game, fixed position. Sev is held at 8 s, so after 1. e4 we queue two premoves and clear them
  // before Sev can reply at all: no check or capture from Sev can change the position (e5 is empty, Black hasn't moved).
  await page.evaluate(() => (window.__c67botDelay = 8000));
  await freshPlay(page, { key: "premoves-clear" });
  await page.locator("button.btn.primary.big", { hasText: "Play" }).click();
  await page.waitForSelector(".board-cg piece.white.pawn");
  await page.waitForTimeout(400);
  await move(page, dev, "e2e4");
  await page.waitForTimeout(250);
  await move(page, dev, "h2h3");
  await page.waitForTimeout(150);
  await move(page, dev, "b1c3");
  await page.waitForTimeout(150);
  const before = await page.evaluate(() => Number(document.querySelector(".board-outer").dataset.premoves));
  await tapSquare(page, dev, "e5");
  await page.waitForTimeout(150);
  const n = await page.evaluate(() => Number(document.querySelector(".board-outer").dataset.premoves));
  check(before === 2 && n === 0, `${dev.name}: tapping an empty square clears the premove queue (${before} -> ${n})`);
  await page.evaluate(() => (window.__c67botDelay = 0));
}

/** v1.4 phones: Game Review move navigation right under the board, reachable without scrolling */
async function reviewNav(page, dev) {
  const nav = await page.evaluate(() => {
    const main = document.querySelector(".main");
    main.scrollTop = 0;
    const el = document.querySelector(".review-nav");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const bar = document.querySelector(".tabbar");
    const limit = bar && getComputedStyle(bar).display !== "none" ? bar.getBoundingClientRect().top : innerHeight;
    const board = document.querySelector(".board-cg").getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, limit, boardBottom: board.bottom };
  });
  check(!!nav && nav.bottom <= nav.limit + 1 && nav.top >= nav.boardBottom - 1, `${dev.name}: review navigation under the board without scrolling${nav ? ` (nav ${Math.round(nav.top)}-${Math.round(nav.bottom)}, tab bar at ${Math.round(nav.limit)})` : " (missing)"}`);
  if (!nav) return;
  // step forward with the arrow: the current move shows in the bar, Coach Ellis explains it below
  for (let i = 0; i < 16; i++) await page.locator(".review-nav button[aria-label='Previous move']").click();
  for (let i = 0; i < 5; i++) await page.locator(".review-nav button[aria-label='Next move']").click();
  await page.waitForTimeout(300);
  const now = await page.evaluate(() => ({ move: document.querySelector(".review-nav .nav-strip .cur")?.textContent, cls: document.querySelector(".coach")?.dataset.cls }));
  check(now.move === "3. Bc4" && !!now.cls, `${dev.name}: review move bar shows the current move, the coach its classification (${now.move} · ${now.cls})`);
  // the swipe bar scrubs through the game
  const box = await page.locator(".swipebar").boundingBox();
  await page.mouse.move(box.x + 4, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height / 2, { steps: 6 });
  await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const end = await page.evaluate(() => document.querySelector(".review-nav .nav-strip .cur")?.textContent);
  check(end === "7. Nd5#", `${dev.name}: swipe bar scrubs to the last move (${end})`);
  await page.screenshot({ path: join(shots, `${dev.name}-review-nav.png`) });
}

/** v1.4 music: plays on Home after a tap, fades out on every other page, comes back on Home */
async function musicLobby(page, dev) {
  const hasAudio = await page.evaluate(() => !!(window.AudioContext || window.webkitAudioContext));
  if (!hasAudio) {
    console.log(`SKIP ${dev.name}: music (this Playwright browser build has no Web Audio; real Safari does)`);
    return;
  }
  // turn music on through the Settings switch (the store keeps its own copy of localStorage)
  await go(page, "settings", { section: "audio" }); // v1.8.1: Settings in categories
  await page.waitForTimeout(300);
  const sw = page.locator(".switch", { hasText: "Lobby music" });
  const on = await page.evaluate(() => window.__c67.musicState().enabled);
  if (!on) await sw.click();
  await go(page, "home");
  await page.waitForTimeout(300);
  // a tap on a plain heading (the next-lesson card itself would open Courses, which rightly stops the music)
  await page.locator(".home3 h1").first().click();
  const playing = await page.waitForFunction(() => window.__c67.musicState().playing && window.__c67.musicState().gain > 0.01, null, { timeout: 20000 }).then(() => true, () => false);
  const st = await page.evaluate(() => window.__c67.musicState());
  check(playing, `${dev.name}: music plays on Home after a tap (${st.track}, gain ${st.gain.toFixed(2)})`);
  // v1.7: lobby music everywhere except Puzzles and an active game
  for (const p of ["analysis", "courses"]) {
    await go(page, p);
    await page.waitForTimeout(1500);
    const m = await page.evaluate(() => window.__c67.musicState());
    check(m.playing && m.gain > 0.01, `${dev.name}: music keeps playing on ${p} (gain ${m.gain.toFixed(2)})`);
  }
  await go(page, "puzzles");
  await page.waitForTimeout(1500);
  let m = await page.evaluate(() => window.__c67.musicState());
  check(m.gain < 0.01, `${dev.name}: no music in Puzzles (gain ${m.gain.toFixed(2)})`);
  await freshPlay(page);
  await page.waitForTimeout(400);
  await page.locator(".main button.btn.big", { hasText: /^Play$/ }).first().click();
  await page.waitForTimeout(1600);
  m = await page.evaluate(() => window.__c67.musicState());
  check(m.gameOn && m.gain < 0.01, `${dev.name}: no music during a game (gameOn ${m.gameOn}, gain ${m.gain.toFixed(2)})`);
  await page.evaluate(() => window.__c67.navigate("home"));
  // not part of the first visit: the service worker doesn't precache it
  const pre = await page.evaluate(async () => {
    const sw = await fetch("/sw.js").then((x) => x.text()).catch(() => "");
    return /\/music\//.test(sw.match(/const FILES = (\{.*?\});/s)?.[1] ?? "") ;
  });
  check(!pre, `${dev.name}: music is not precached (loaded only when Home music plays)`);
  await go(page, "settings", { section: "audio" }); // v1.8.1: Settings in categories
  await page.waitForTimeout(200);
  if (await page.evaluate(() => window.__c67.musicState().enabled)) await sw.click();
}

/** WCAG contrast of the theme's text and accent-button colours, read from the live CSS */
async function contrast(page) {
  return page.evaluate(() => {
    const rgb = (c) => {
      const d = document.createElement("div");
      d.style.color = c;
      document.body.appendChild(d);
      const m = getComputedStyle(d).color.match(/[\d.]+/g).map(Number);
      d.remove();
      return m;
    };
    const lum = ([r, g, b]) => {
      const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const ratio = (a, b) => {
      const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p);
      return (x + 0.05) / (y + 0.05);
    };
    const v = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const out = {
      "text/bg": ratio(v("--text"), v("--bg")),
      "text/surface": ratio(v("--text"), v("--surface")),
      "muted/bg": ratio(v("--muted"), v("--bg")),
      "muted/surface": ratio(v("--muted"), v("--surface")),
      "muted/surface-1": ratio(v("--muted"), v("--s1")),
      "ink-2/surface-1": ratio(v("--ink-2"), v("--s1")),
      "ink/highlight": ratio(v("--hi-ink"), v("--hi")),
      "accent-ink/accent": ratio(v("--accent-ink"), v("--accent")),
    };
    // v1.11: headings are plain ink on the page ground (no yellow marker)
    const mark = document.querySelector(".mark");
    if (mark) out["heading"] = ratio(getComputedStyle(mark).color, v("--bg"));
    const tab = document.querySelector(".dock button.on, .tabbar button.on");
    if (tab) {
      const cs = getComputedStyle(tab);
      // v1.11: the active item sits on the sliding marker (a card), the button itself has no ground
      out["active nav piece"] = ratio(cs.color, v("--s1"));
      out["felt button"] = ratio(v("--felt-ink"), v("--felt"));
      out["felt text"] = ratio(v("--felt-text"), v("--bg"));
    }
    const btn = document.querySelector(".btn.primary");
    if (btn) {
      const cs = getComputedStyle(btn);
      out["primary button"] = ratio(cs.color, cs.backgroundColor);
    }
    return out;
  });
}

/** v1.5 Sev: four moods layered in one face (150 ms crossfade), on the player bar / chat, never on the board */
async function sevFaces(page, dev) {
  const f = await page.evaluate(() => {
    const faces = [...document.querySelectorAll(".face[data-mood]")];
    const sev = faces.filter((e) => /^Sev/.test(e.getAttribute("aria-label") || ""));
    const board = document.querySelector(".board-cg")?.getBoundingClientRect();
    const onBoard = sev.some((e) => {
      if (e.closest(".board-outer, .board-cg")) return true;
      const r = e.getBoundingClientRect();
      return board && r.width > 0 && r.left < board.right - 2 && r.right > board.left + 2 && r.top < board.bottom - 2 && r.bottom > board.top + 2;
    });
    const svg = sev[0]?.querySelector("svg");
    return {
      n: sev.length,
      moods: sev[0] ? sev[0].querySelectorAll("svg").length : 0,
      mood: sev[0]?.dataset.mood,
      fade: svg ? getComputedStyle(svg).transitionDuration : "",
      onBoard,
    };
  });
  check(f.n >= 1 && f.moods === 4 && /0\.15s|150ms/.test(f.fade) && !f.onBoard, `${dev.name}: Sev's face (${f.n} shown, ${f.moods} moods, fade ${f.fade}, now ${f.mood}, on the board: ${f.onBoard})`);
  return f.mood;
}

/** v1.5 Coach Ellis: a speech bubble per move in Game Review; desktop: right panel above the move list, phone: under the move bar */
async function coachBubble(page, dev) {
  const c = await page.evaluate(() => {
    const el = document.querySelector(".coach");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const b = document.querySelector(".board-cg").getBoundingClientRect();
    const overBoard = r.left < b.right - 2 && r.right > b.left + 2 && r.top < b.bottom - 2 && r.bottom > b.top + 2;
    const panel = el.closest(".side-panel");
    const moves = document.querySelector(".side-panel .moves, .side-panel .move-tree, .side-panel .tree");
    const nav = document.querySelector(".review-nav");
    return {
      overBoard,
      inPanel: !!panel,
      aboveMoves: moves ? r.bottom <= moves.getBoundingClientRect().top + 1 : null,
      underNav: nav && getComputedStyle(nav).display !== "none" ? r.top >= nav.getBoundingClientRect().bottom - 1 : null,
      cls: el.dataset.cls,
      mood: el.querySelector(".face")?.dataset.mood,
      text: el.querySelector(".coach-bubble")?.innerText?.replace(/\s+/g, " ").trim() ?? "",
      title: el.querySelector(".coach-title")?.textContent?.trim() ?? "",
    };
  });
  if (!c) return check(false, `${dev.name}: Coach Ellis bubble shown in Game Review`);
  const want = { brilliant: "pleased", great: "pleased", best: "pleased", excellent: "neutral", good: "neutral", book: "neutral", inaccuracy: "concerned", mistake: "concerned", miss: "concerned", blunder: "facepalm" }[c.cls];
  const placed = dev.name === "desktop" ? c.inPanel && c.aboveMoves !== false : c.underNav !== false && !c.inPanel;
  check(
    !c.overBoard && placed && c.text.length > 20 && (!want || c.mood === want),
    `${dev.name}: Coach Ellis bubble (${c.cls} -> ${c.mood}, ${dev.name === "desktop" ? "right panel" : "under the move bar"}, "${c.text.slice(0, 60)}...")`,
  );
}

/** v1.5 languages: German, Finnish and Arabic (right to left) on Home, Play, Puzzles, Review and Settings */
async function languages(browser, dev) {
  for (const lang of LANGS) {
    const ctx = await newContext(browser, dev, "light", { lang });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => !/ResizeObserver loop/.test(e.message) && errors.push(e.message));
    await open(page, dev);
    const doc = await page.evaluate(() => ({ lang: document.documentElement.lang, dir: document.documentElement.dir }));
    const rtl = lang === "ar";
    check(doc.lang === lang && doc.dir === (rtl ? "rtl" : "ltr"), `${dev.name} ${lang}: <html lang="${doc.lang}" dir="${doc.dir}">`);
    for (const p of ["home", "play", "puzzles", "settings"]) {
      await go(page, p);
      await page.waitForTimeout(p === "home" || p === "puzzles" ? 1500 : 800);
      await page.screenshot({ path: join(shots, `${dev.name}-${lang}-${p}.png`) });
      const issues = await layoutIssues(page);
      check(issues.length === 0, `${dev.name} ${lang} ${p}: layout${issues.length ? " -> " + issues.join("; ") : ""}`);
    }
    // translated, not English: the Settings heading and the nav labels
    const words = await page.evaluate(() => ({ h1: document.querySelector("h1")?.textContent?.trim(), nav: [...document.querySelectorAll(".dock button, .tabbar button")].map((e) => e.textContent.trim()).filter(Boolean).slice(0, 5) }));
    check(words.h1 && words.h1 !== "Settings" && !words.nav.includes("Play"), `${dev.name} ${lang}: interface translated (${words.h1}; ${words.nav.join(", ")})`);
    // the board, moves and notation stay left to right
    await go(page, "analysis", { pgn: LEGAL });
    await page.waitForTimeout(1200);
    const ltr = await page.evaluate(() => {
      const d = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).direction : "none"; };
      const files = [...document.querySelectorAll(".board-cg coords.files coord")].map((c) => c.getBoundingClientRect().left);
      return { board: d(".board-cg"), moves: d(".moves, .move-tree, .tree"), filesLtr: files.length < 2 || files[0] < files[files.length - 1] };
    });
    check(ltr.board === "ltr" && ltr.moves !== "rtl" && ltr.filesLtr, `${dev.name} ${lang}: board and moves stay left to right (board ${ltr.board}, moves ${ltr.moves})`);
    await page.screenshot({ path: join(shots, `${dev.name}-${lang}-analysis.png`) });
    check(errors.length === 0, `${dev.name} ${lang}: no page errors${errors.length ? " -> " + errors.slice(0, 3).join(" | ") : ""}`);
    await ctx.close();
  }
}

async function runDevice(dev) {
  const browser = await dev.engine.launch(dev.engine === chromium ? { channel: "chrome" } : {});
  console.log(`\n== ${dev.name} ==`);

  // ---- every page, all five themes
  for (const theme of THEMES) {
    const ctx = await newContext(browser, dev, theme);
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => !/ResizeObserver loop/.test(e.message) && errors.push(e.message));
    await open(page, dev);
    const ui = await page.evaluate(() => ({ mode: document.documentElement.dataset.theme, meta: document.querySelector('meta[name="theme-color"]').content, bg: getComputedStyle(document.body).backgroundColor, font: getComputedStyle(document.body).fontFamily }));
    check(ui.mode === theme && ui.meta === (theme === "dark" ? "#111413" : "#f2f4f3") && /Sofia Sans/.test(ui.font), `${dev.name} ${theme}: mode applied (data-theme ${ui.mode}, theme-color ${ui.meta}, body ${ui.bg}, font ${ui.font.split(",")[0]})`);
    // one marker heading per screen
    const marks = await page.evaluate(() => [...document.querySelectorAll(".mark")].filter((m) => m.getBoundingClientRect().width > 0).length);
    check(marks === 1, `${dev.name} ${theme}: one marker on Home (${marks})`);
    if (dev.name === "desktop") {
      await go(page, "settings");
      await page.waitForTimeout(500);
      const cr = await contrast(page);
      const low = Object.entries(cr).filter(([, v]) => v < 4.5);
      check(low.length === 0, `${theme}: contrast >= 4.5 (${Object.entries(cr).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(", ")})`);
    }
    // the phone tab bar reaches the very bottom edge, and shows its seven names (v1.11: names, no pieces), none cut off
    if (dev.name !== "desktop") {
      await go(page, "home");
      await page.waitForTimeout(400);
      const tb = await page.evaluate(() => {
        const nav = document.querySelector(".tabbar");
        if (!nav) return null;
        const r = nav.getBoundingClientRect();
        const names = [...nav.querySelectorAll("button > span:not(.nav-badge)")].filter((s) => {
          const b = s.getBoundingClientRect();
          return s.textContent.trim() && getComputedStyle(s).display !== "none" && b.width > 0 && b.left >= 0 && b.right <= innerWidth;
        }).length;
        const pics = nav.querySelectorAll("img").length;
        const navBg = getComputedStyle(nav).backgroundColor;
        const htmlBg = getComputedStyle(document.documentElement).backgroundColor;
        return { bottom: r.bottom, vh: window.innerHeight, names, pics, buttons: nav.querySelectorAll("button").length, same: navBg === htmlBg, navBg, htmlBg };
      });
      check(
        !!tb && Math.abs(tb.bottom - tb.vh) < 1 && tb.same,
        `${dev.name} ${theme}: tab bar reaches the bottom edge in its own colour${tb ? ` (bottom ${tb.bottom}/${tb.vh}, bar ${tb.navBg}, below ${tb.htmlBg})` : " (missing)"}`,
      );
      check(!!tb && tb.names === 7 && tb.pics === 0 && tb.buttons === 7, `${dev.name} ${theme}: seven tabs (v1.8.2 Friends) visible by name (${tb?.names}/${tb?.buttons})`);
    } else {
      // v1.11: the seven tabs are a sidebar on the left, full height, and it never overlaps the page
      const dock = async () =>
        page.evaluate(() => {
          const d = document.querySelector(".dock");
          if (!d) return null;
          const r = d.getBoundingClientRect();
          const side = document.querySelector(".side").getBoundingClientRect();
          return { n: d.querySelectorAll(":scope > button img").length, w: Math.round(r.width), x: side.left, h: side.height === innerHeight, clear: side.right <= document.querySelector(".main").getBoundingClientRect().left + 1 };
        });
      const d1 = await dock();
      await go(page, "play");
      await page.waitForTimeout(600);
      const d2 = await dock();
      check([d1, d2].every((d) => d && d.n === 7 && d.x === 0 && d.h && d.clear), `${theme}: sidebar of seven tabs beside the page, also on board pages (${JSON.stringify(d1)} ${JSON.stringify(d2)})`);
    }
    if (theme === "dark") await darkStickyBars(page, dev);
    for (const p of PAGES) {
      await go(page, p);
      await page.waitForTimeout(p === "home" || p === "courses" || p === "puzzles" ? 1500 : 800);
      if (["home", "courses", "puzzles", "play"].includes(p))
        await page.screenshot({ path: join(shots, `${dev.name}-${theme}-${p}.png`) });
      const issues = await layoutIssues(page);
      check(issues.length === 0, `${dev.name} ${theme} ${p}: layout${issues.length ? " -> " + issues.join("; ") : ""}`);
    }
    check(errors.length === 0, `${dev.name} ${theme}: no page errors${errors.length ? " -> " + errors.slice(0, 3).join(" | ") : ""}`);
    await ctx.close();
  }

  // ---- interface languages
  await languages(browser, dev);

  // ---- features (light)
  const ctx = await newContext(browser, dev, "light");
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => !/ResizeObserver loop/.test(e.message) && errors.push(e.message));
  await open(page, dev);

  // sounds: unlocked by the first tap, all samples of the chosen set decoded
  await go(page, "settings");
  await page.locator("h1").first().click();
  await page.waitForFunction(() => window.__c67.audioState().loaded.length >= 6, null, { timeout: 20000 }).catch(() => {});
  const audio = await page.evaluate(() => window.__c67.audioState());
  const hasAudio = await page.evaluate(() => !!(window.AudioContext || window.webkitAudioContext));
  if (!hasAudio) console.log(`SKIP ${dev.name}: sounds (this Playwright browser build has no Web Audio; real Safari does)`);
  else check(audio.loaded.length >= 6 && audio.shared.length >= 2, `${dev.name}: sound files decoded (${audio.set}: ${audio.loaded.join(",")}; shared ${audio.shared.join(",")})`);
  if (hasAudio) check(audio.state === "running", `${dev.name}: audio running after the first tap (state ${audio.state})`);

  await playVsSev(page, dev, dev.name);
  await page.screenshot({ path: join(shots, `${dev.name}-game.png`) });
  await sevFaces(page, dev);
  await moveListToggle(page, dev);
  await focusMode(page, dev);
  if (dev.name !== "desktop") {
    await boardEdges(page, dev);
    await go(page, "play");
    await page.waitForTimeout(500);
  }
  await premoveQueue(page, dev);
  await musicLobby(page, dev);
  if (dev.name === "desktop") await profile(page, dev);

  // game review
  await page.evaluate(() => (window.__c67review = undefined));
  await go(page, "analysis", { pgn: LEGAL, review: true });
  const rv = await page
    .waitForFunction(() => window.__c67review, null, { timeout: 300000 })
    .then(() => page.evaluate(() => ({ w: window.__c67review.accuracy.w, b: window.__c67review.accuracy.b, n: window.__c67review.moves?.length })))
    .catch((e) => ({ error: e.message.split("\n")[0] }));
  check(!rv.error && rv.w > 0, `${dev.name}: Game Review finished (${rv.error ?? `accuracy W ${rv.w?.toFixed(1)} / B ${rv.b?.toFixed(1)}`})`);
  await page.waitForTimeout(800);
  await page.screenshot({ path: join(shots, `${dev.name}-light-review.png`) });
  // the same review in dark mode (pure CSS on data-theme)
  await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
  await page.waitForTimeout(200);
  await page.screenshot({ path: join(shots, `${dev.name}-dark-review.png`) });
  await page.evaluate(() => (document.documentElement.dataset.theme = "light"));
  const eng = await page.evaluate(() => window.__c67.engineState());
  check(eng.use.full + eng.use.native >= 1 && (eng.use.native > 0 || eng.download.done), `${dev.name}: Game Review used Stockfish 19 with the full network (full ${eng.use.full}, native ${eng.use.native}, lite ${eng.use.lite}, ${(eng.download.total / 1e6).toFixed(0)} MB)`);
  await coachBubble(page, dev);
  if (dev.name !== "desktop") await reviewNav(page, dev);

  // lesson video (YouTube embed)
  const lessonId = JSON.parse(readFileSync(join(root, "public/courses.json"), "utf8")).courses[0].lessons[0].id;
  await go(page, "courses", { lesson: lessonId });
  const iframe = page.locator('iframe[src*="youtube"]').first();
  const hasFrame = await iframe.waitFor({ timeout: 15000 }).then(() => true, () => false);
  let frameText = "";
  if (hasFrame) {
    await page.waitForTimeout(5000);
    const f = page.frames().find((fr) => fr.url().includes("youtube"));
    frameText = f ? await f.evaluate(() => document.body?.innerText ?? "").catch(() => "") : "";
  }
  const vErr = /error\s*1\d\d|unavailable|not available|playback.*(disabled|error)|watch.*on youtube.*only/i.test(frameText);
  check(hasFrame && !vErr, `${dev.name}: lesson video embed loads${vErr ? " -> " + frameText.slice(0, 80) : ""}`);
  await page.screenshot({ path: join(shots, `${dev.name}-lesson.png`) });

  // puzzle: solve the loaded puzzle with its own solution
  await page.evaluate(() => (window.__c67puzzle = undefined));
  await go(page, "puzzles");
  // the page opens on today's daily puzzle (or a rated one); read whichever is on the board once it has settled
  let puzzle = await page.waitForFunction(() => window.__c67puzzle, null, { timeout: 20000 }).then(() => true, () => false);
  await page.waitForTimeout(1500);
  puzzle = puzzle ? await page.evaluate(() => window.__c67puzzle) : null;
  if (puzzle) {
    const flipped = puzzle.fen.split(" ")[1] === "w"; // the opponent moves first, you play the other side
    const sqT = (s) => (flipped ? String.fromCharCode(201 - s.charCodeAt(0)) + String(9 - Number(s[1])) : s);
    let status = "";
    for (let i = 1; i < puzzle.moves.length; i += 2) {
      await page.waitForFunction(() => window.__c67puzzleStatus === "turn", null, { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(300);
      const u = puzzle.moves[i];
      await move(page, dev, sqT(u.slice(0, 2)) + sqT(u.slice(2, 4)));
      if (u.length > 4) await page.locator("promotion square, .promo piece, .promotion piece").first().click().catch(() => {});
      await page.waitForTimeout(700);
      status = await page.evaluate(() => window.__c67puzzleStatus);
      if (status === "wrong" || status === "failed") break;
    }
    await page.waitForFunction(() => window.__c67puzzleStatus === "solved", null, { timeout: 8000 }).catch(() => {});
    status = await page.evaluate(() => window.__c67puzzleStatus);
    check(status === "solved", `${dev.name}: puzzle loads and is solved with its solution (${puzzle.id}, status ${status})`);
  } else check(false, `${dev.name}: puzzle loads`);
  await page.screenshot({ path: join(shots, `${dev.name}-puzzle.png`) });

  // openings trainer: play a new line's book moves (the trainer shows them as arrows the first time)
  await go(page, "learn");
  // v1.7.4: a new user first picks openings (one for White, one against 1.e4, one against 1.d4)
  const pick = page.locator("button", { hasText: "Start training" });
  if (await pick.waitFor({ timeout: 8000 }).then(() => true, () => false)) await pick.click();
  const op = await page.waitForFunction(() => window.__c67opening?.moves?.length, null, { timeout: 20000 }).then(() => true, () => false);
  let opMode = "none";
  if (op) {
    for (let guard = 0; guard < 20; guard++) {
      await page.waitForFunction(() => { const o = window.__c67opening; return o && (o.mode === "done" || o.idx % 2 === (o.user === "w" ? 0 : 1)); }, null, { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(500);
      const o = await page.evaluate(() => window.__c67opening);
      opMode = o.mode;
      if (o.mode === "done" || o.idx >= o.moves.length) break;
      const flip = o.user === "b";
      const t = (q) => (flip ? String.fromCharCode(201 - q.charCodeAt(0)) + String(9 - Number(q[1])) : q);
      const u = o.moves[o.idx];
      await move(page, dev, t(u.slice(0, 2)) + t(u.slice(2, 4)));
    }
    await page.waitForTimeout(600);
    opMode = await page.evaluate(() => window.__c67opening?.mode);
  }
  check(opMode === "done", `${dev.name}: openings trainer line played to the end (mode ${opMode})`);
  await page.screenshot({ path: join(shots, `${dev.name}-openings.png`) });

  // data export / import
  await go(page, "settings", { section: "data" }); // v1.8.1: Settings in categories
  await page.waitForTimeout(400);
  const before = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("c67:")).length);
  const dl = page.waitForEvent("download", { timeout: 15000 });
  await page.locator("button", { hasText: "Export my data" }).click();
  const download = await dl.catch(() => null);
  let backupPath = null;
  if (download) backupPath = await download.path().catch(() => null);
  const backup = backupPath ? JSON.parse(readFileSync(backupPath, "utf8")) : null;
  check(!!backup && backup.app === "chess67" && Object.keys(backup.data).length === before, `${dev.name}: export my data (${download ? download.suggestedFilename() : "no download"}, ${backup ? Object.keys(backup.data).length : 0} keys)`);
  if (backup) {
    await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("c67:")).forEach((k) => localStorage.removeItem(k)));
    await page.reload({ waitUntil: "load" });
    await fakeInsets(page, dev.insets);
    await go(page, "settings", { section: "data" }); // v1.8.1: Settings in categories
    await page.locator('#data input[type="file"]').setInputFiles(backupPath);
    await page.locator(".modal button", { hasText: /^Import$/ }).click();
    await page.waitForEvent("load", { timeout: 15000 }).catch(() => {});
    await page.waitForSelector(".main");
    const restored = await page.evaluate(() => JSON.parse(localStorage.getItem("c67:settings") || "{}").botSpeed);
    const keys = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("c67:")).length);
    check(restored === "instant" && keys >= Object.keys(backup.data).length, `${dev.name}: import my data restores everything (${keys} keys)`);
  }

  // offline: service worker caches the whole app, reload with the network off, engine + Sev still work
  if (base.startsWith("http://localhost") || base.startsWith("https://")) {
    const ready = await page
      .waitForFunction(
        async () => {
          if (!navigator.serviceWorker?.controller) return false;
          for (const k of await caches.keys()) if (k.startsWith("chess67-") && (await (await caches.open(k)).match("/__chess67_files.json"))) return true;
          return false;
        },
        null,
        { timeout: 180000, polling: 1000 },
      )
      .then(() => true, () => false);
    check(ready, `${dev.name}: service worker installed and precached`);
    if (ready) {
      await ctx.setOffline(true);
      await page.reload({ waitUntil: "load" }).catch(() => {});
      const up = await page.waitForSelector(".main", { timeout: 15000 }).then(() => true, () => false);
      await fakeInsets(page, dev.insets).catch(() => {});
      const files = up
        ? await page.evaluate(async () => {
            const urls = ["/engine/stockfish-19-lite-single.wasm", "/maia/maia-1100.bin", "/sounds/2_crisp_tock/move1.mp3", "/puzzles/puzzles.txt", "/courses.json", "/engine/sf19/manifest.json"];
            const m = await fetch("/engine/sf19/manifest.json").then((x) => x.json()).catch(() => null);
            if (m) urls.push(...m.parts.map((p) => "/engine/sf19/" + p));
            const r = await Promise.all(urls.map((u) => fetch(u).then((x) => x.ok, () => false)));
            return urls.filter((_, i) => !r[i]);
          })
        : ["app"];
      check(up && files.length === 0, `${dev.name}: offline reload works${files.length ? " -> missing " + files.join(", ") : ""}`);
      if (up) {
        // a review offline: the full network comes from the service worker's engine cache
        await page.evaluate(() => (window.__c67review = undefined));
        await go(page, "analysis", { pgn: LEGAL, review: true });
        const done = await page.waitForFunction(() => window.__c67review, null, { timeout: 300000 }).then(() => true, () => false);
        const e2 = await page.evaluate(() => window.__c67.engineState());
        check(done && e2.use.full + e2.use.native >= 1 && e2.use.lite === 0, `${dev.name}: offline Game Review with the full network (full ${e2.use.full}, lite ${e2.use.lite})`);
        await playVsSev(page, dev, `${dev.name} offline`);
      }
      await ctx.setOffline(false);
    }
  }
  check(errors.length === 0, `${dev.name} features: no page errors${errors.length ? " -> " + errors.slice(0, 3).join(" | ") : ""}`);
  await ctx.close();

  // iPhone: the "Add to Home Screen" hint shows once in Safari, then never again
  if (dev.name === "iphone14") {
    const c2 = await newContext(browser, { ...dev, opts: devices["iPhone 14"] }, "light", { hintSeen: false });
    const p2 = await c2.newPage();
    await p2.goto(base + "/", { waitUntil: "load" });
    const shown = await p2.waitForSelector(".install-hint", { timeout: 8000 }).then(() => true, () => false);
    await p2.screenshot({ path: join(shots, `iphone14-install-hint.png`) });
    if (shown) await p2.locator(".install-hint button").click();
    await p2.reload({ waitUntil: "load" });
    await p2.waitForTimeout(4500);
    const again = await p2.locator(".install-hint").count();
    check(shown && again === 0, `iphone14: install hint shown once and dismissible`);
    await c2.close();
  }
  await browser.close();
}

for (const dev of DEVICES) await runDevice(dev);
if (server) await new Promise((r) => server.httpServer.close(r));
console.log(failed ? `\n${failed} check(s) FAILED` : "\nAll web checks passed");
process.exit(failed ? 1 : 0);
