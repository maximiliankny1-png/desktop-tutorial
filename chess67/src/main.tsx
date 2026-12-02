import { registerPlugin } from "@capacitor/core";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./styles.css";
import { PIECE_SETS, settingsStore } from "./lib/store.ts";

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
const cap = (window as unknown as { Capacitor?: { getPlatform?: () => string } }).Capacitor;
if (cap?.getPlatform?.() === "android") document.documentElement.classList.add("native-android");

// App theme (dark / light)
const isAndroid = cap?.getPlatform?.() === "android";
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
const applyTheme = () => {
  const dark = settingsStore.get().appTheme === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#121417" : "#faf6ef");
  // Android: match the status/nav bar icon colour to the theme (native ThemeBars plugin in MainActivity).
  if (isAndroid) ThemeBars.set({ light: !dark }).catch(() => {});
};
applyTheme();
settingsStore.subscribe(applyTheme);

// Disable the browser context menu (right-click is used for drawing arrows), except in text fields.
window.addEventListener("contextmenu", (e) => {
  const t = e.target as HTMLElement;
  if (!(t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)) e.preventDefault();
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
