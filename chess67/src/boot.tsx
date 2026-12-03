import { registerPlugin } from "@capacitor/core";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./styles.css";
import "./design-v15.css";
import { PIECE_SETS, UI_THEMES, settingsStore } from "./lib/store.ts";
import { isAndroidApp, isIOS, isStandalone, isWeb, registerServiceWorker } from "./lib/platform.ts";
import { audioState, unlockAudio } from "./lib/sound.ts";
import { musicState } from "./lib/music.ts";
import { focusState } from "./lib/focus.ts";
import { navigate } from "./lib/nav.ts";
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
/** the theme in use: the user's pick, or with "Match device" Oxford Blue (light) / Chapel (dark) */
function effectiveTheme(): (typeof UI_THEMES)[number] {
  const st = settingsStore.get();
  const id = st.themeMatchDevice ? (darkQuery?.matches ? "chapel" : "oxford") : st.uiTheme;
  return UI_THEMES.find((t) => t.id === id) ?? UI_THEMES[0];
}
const applyTheme = () => {
  const t = effectiveTheme();
  document.documentElement.dataset.ui = t.id;
  // the older CSS layers still key their dark-mode tweaks off data-theme
  document.documentElement.dataset.theme = t.dark ? "dark" : "light";
  // the browser/status bar sits over the page's own ground on phones, so the theme's ground colour
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.bg);
  // Android: match the status/nav bar icon colour to the theme (native ThemeBars plugin in MainActivity).
  if (isAndroid) ThemeBars.set({ light: !t.dark }).catch(() => {});
};
applyTheme();
settingsStore.subscribe(applyTheme);
darkQuery?.addEventListener("change", applyTheme);

// Disable the browser context menu (right-click is used for drawing arrows), except in text fields.
window.addEventListener("contextmenu", (e) => {
  const t = e.target as HTMLElement;
  if (!(t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)) e.preventDefault();
});

registerServiceWorker();

// small hook for the automated browser tests (scripts/test-web.mjs)
(window as unknown as { __c67: unknown }).__c67 = {
  navigate,
  audioState,
  musicState,
  focusState,
  engineState: () => ({ use: { ...engineUse }, download: { loaded: engineDownload.loaded, total: engineDownload.total, done: engineDownload.done } }),
};

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
