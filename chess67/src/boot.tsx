import { registerPlugin } from "@capacitor/core";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./styles.css";
import "./design-v16.css";
import "./online.css";
import "./design-v111.css";
import { APPEARANCE_BG, PIECE_SETS, playStore, settingsStore } from "./lib/store.ts";
import { initWindowMode } from "./lib/windowMode.ts";
import { isAndroidApp, isIOS, isStandalone, isWeb, registerServiceWorker } from "./lib/platform.ts";
import { audioState, unlockAudio } from "./lib/sound.ts";
import { musicState } from "./lib/music.ts";
import { focusState } from "./lib/focus.ts";
import { navigate } from "./lib/nav.ts";
import { initCursor } from "./lib/cursor.ts";
import { accountState, handleAuthLink, initAccount, readAuthLink } from "./lib/account.ts";
import { readInvite, setPendingInvite } from "./lib/social.ts";
import { hasStoredSession, ONLINE } from "./lib/supa.ts";
import "./lib/online.ts";
import { engineDownload, engineUse } from "./engines/stockfish.ts";

// Piece images for every set: .pieces-<set> piece.<role>.<color>
const roles: Record<string, string> = { pawn: "P", knight: "N", bishop: "B", rook: "R", queen: "Q", king: "K" };
const css: string[] = [];
for (const set of PIECE_SETS) {
  for (const [role, l] of Object.entries(roles)) {
    for (const [color, c] of [
      ["white", "w"],
      ["black", "b"],
    ]) {
      css.push(`.pieces-${set.id} piece.${role}.${color}{background-image:url(/pieces/${set.id}/${c}${l}.svg)}`);
    }
  }
}
const style = document.createElement("style");
style.textContent = css.join("\n");
document.head.appendChild(style);

/** back from Lichess's sign-in: to Import if the connect button there started it, else Play > Lichess */
function backFromLichess() {
  const back = sessionStorage.getItem("c67-lichess-open");
  sessionStorage.removeItem("c67-lichess-open");
  if (back === "import") navigate("import", { tab: "lichess" });
  else navigate("lichess");
}

// External links (e.g. "Open on YouTube") open in the system browser on desktop.
document.addEventListener("click", (e) => {
  const a = (e.target as HTMLElement).closest?.("a[target=_blank]") as HTMLAnchorElement | null;
  const tauri = (window as unknown as { __TAURI__?: { opener?: { openUrl: (u: string) => Promise<void> } } }).__TAURI__;
  if (a && tauri?.opener) {
    e.preventDefault();
    void tauri.opener.openUrl(a.href);
  }
});

// Android (Capacitor): the WebView is edge-to-edge but reports no safe-area insets,
// so reserve space for the status bar and gesture bar ourselves.
if (isAndroidApp) document.documentElement.classList.add("native-android");
// Website: iOS home-screen app draws under the status bar (black-translucent), so pad with env(safe-area-inset-*).
if (isWeb) document.documentElement.classList.add("web");
if (isWeb && isIOS) document.documentElement.classList.add("ios");
if (isWeb && isStandalone()) document.documentElement.classList.add("standalone");

// iOS Safari (and Chrome's autoplay policy) only allow sound after a user gesture: unlock audio on the first tap/key.
const unlockEvents = ["touchend", "pointerup", "click", "keydown"] as const;
const onFirstGesture = () => {
  if (unlockAudio()) unlockEvents.forEach((ev) => window.removeEventListener(ev, onFirstGesture, true));
};
unlockEvents.forEach((ev) => window.addEventListener(ev, onFirstGesture, true));

// App theme (dark / light)
const isAndroid = isAndroidApp;
const ThemeBars = registerPlugin<{ set(o: { light: boolean }): Promise<void>; insets(): Promise<{ top: number; bottom: number }> }>("ThemeBars");
// Android: use the real status bar / gesture bar heights (camera cutouts make them vary per phone).
if (isAndroid) {
  const readInsets = (tries: number) =>
    ThemeBars.insets()
      .then(({ top, bottom }) => {
        if (top > 0) {
          document.documentElement.style.setProperty("--sat", `${top}px`);
          document.documentElement.style.setProperty("--sab", `${bottom}px`);
        } else if (tries > 0) setTimeout(() => readInsets(tries - 1), 300);
      })
      .catch(() => {});
  readInsets(10);
}
const darkQuery = typeof matchMedia !== "undefined" ? matchMedia("(prefers-color-scheme: dark)") : null;
/** light or dark: the user's pick, or the device's with "Match device" (the default) */
function isDark(): boolean {
  const a = settingsStore.get().appearance;
  return a === "dark" || (a !== "light" && !!darkQuery?.matches);
}
const applyTheme = () => {
  const dark = isDark();
  delete document.documentElement.dataset.ui;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  // the browser/status bar sits over the page's own ground on phones
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? APPEARANCE_BG.dark : APPEARANCE_BG.light);
  // Android: match the status/nav bar icon colour to the mode (native ThemeBars plugin in MainActivity).
  if (isAndroid) ThemeBars.set({ light: !dark }).catch(() => {});
  // Desktop app: the window's title bar follows the app's mode, not the system's (v1.7).
  const tw = (window as unknown as { __TAURI__?: { window?: { getCurrentWindow?: () => { setTheme?(t: string): Promise<void> } } } }).__TAURI__;
  tw?.window?.getCurrentWindow?.()?.setTheme?.(dark ? "dark" : "light").catch(() => {});
};
applyTheme();
settingsStore.subscribe(applyTheme);
// v1.8.1: Reduce motion (Settings > Display) switches off interface animations
const applyMotion = () => document.documentElement.classList.toggle("reduce-motion", !!settingsStore.get().reduceMotion);
applyMotion();
settingsStore.subscribe(applyMotion);
// v1.8.1 desktop app: window mode + interface size, F11 / Esc
initWindowMode();
// v1.11: buttons lean toward the cursor (mouse only)
initCursor();
darkQuery?.addEventListener("change", applyTheme);

// Disable the browser context menu (right-click is used for drawing arrows), except in text fields.
window.addEventListener("contextmenu", (e) => {
  const t = e.target as HTMLElement;
  if (!(t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)) e.preventDefault();
});

registerServiceWorker();

// v1.9.2: the public Plus page, chess-67.pages.dev/plus (works signed out, and while Plus isn't on sale)
if (location.pathname === "/plus" || location.pathname === "/plus/") navigate("plus");

// v1.10.2: chess-67.pages.dev/download (the update popup's fallback link)
if (location.pathname === "/download" || location.pathname === "/download/") navigate("more", { section: "download" });

// v1.8 online: restore the account (the Supabase library loads only if there is one), invite links
// (chess-67.pages.dev/add/NAME) and email links (/auth/callback) on the website and in the Android app (App Links).
import("./lib/sync.ts"); // registers its account hook before the account starts
function openLink(href: string, auth = false) {
  const invite = readInvite(href);
  if (invite) {
    setPendingInvite(invite);
    if (location.pathname !== "/") history.replaceState(null, "", "/");
    navigate(accountState().user || hasStoredSession() ? "friends" : "account");
    return true;
  }
  const link = auth ? readAuthLink(href) : null; // on a page load initAccount() handles it
  if (link) {
    void handleAuthLink(link).then(() => navigate("account"));
    return true;
  }
  return false;
}
if (ONLINE) {
  const link = readAuthLink(location.href);
  void initAccount().then(() => {
    if (link) navigate("account");
  });
  openLink(location.href);
  // v1.9.0 Plus: server flags + the player's Plus state; a desktop app's checkout link opens Paddle here
  void import("./lib/plus.ts").then((m) => m.initPlus());
  // v1.9.0 Play on Lichess: the stored connection, or Lichess's answer after "Connect Lichess"
  void import("./lib/lichess.ts").then((m) => m.initLichess().then(() => { if (m.lichessState().token && location.search === "" && sessionStorage.getItem("c67-lichess-open")) { backFromLichess(); } }));
  if (location.search.includes("plus-checkout=1")) void import("./lib/payments.ts").then((m) => m.handleCheckoutLink(location.href));
  if (location.search.includes("plus-done=1")) {
    history.replaceState(null, "", "/");
    navigate("plus");
  }
  if (isAndroidApp)
    void import("@capacitor/app").then(({ App: CapApp }) => {
      void CapApp.addListener("appUrlOpen", ({ url }) => {
        if (url.includes("/auth/callback/lichess")) {
          void import("./lib/lichess.ts").then((m) => m.handleLichessRedirect(url)).then(backFromLichess);
          return;
        }
        void initAccount().then(() => openLink(url, true));
      });
    });
}

// small hook for the automated browser tests (scripts/test-web.mjs)
(window as unknown as { __c67: unknown }).__c67 = {
  navigate,
  audioState,
  musicState,
  focusState,
  // v1.8.2 tests (scripts/test-v182.mjs)
  settings: () => settingsStore.get(),
  // v1.8.4 tests (scripts/test-v184.mjs)
  play: () => playStore.get(),
  // v1.9.0 tests (scripts/test-v190.mjs)
  plus: () => import("./lib/plus.ts").then((m) => ({ state: m.plusState(), usage: m.readUsage(), live: m.plusLive(), unlocked: m.unlocked() })),
  courses: () => import("./lib/courses.ts").then((m) => m.courseStore.get()),
  setSettings: (p: Parameters<typeof settingsStore.set>[0]) => settingsStore.set(p),
  syncNow: () => import("./lib/sync.ts").then((m) => m.syncNow(true)),
  syncState: () => import("./lib/sync.ts").then((m) => m.syncDebug()),
  engineState: () => ({ use: { ...engineUse }, download: { loaded: engineDownload.loaded, total: engineDownload.total, done: engineDownload.done } }),
};

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
