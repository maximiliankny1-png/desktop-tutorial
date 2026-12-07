// Focus mode (v1.4): only the board, the players/clocks and a minimal move bar.
// Uses the real Fullscreen API where there is one (desktop browsers, Android Chrome), the Tauri window on the
// desktop app, and on iPhone Safari (no element fullscreen) just the CSS focus layout. Esc or the exit button leaves.
import { useSyncExternalStore } from "react";
import { isTauri } from "./platform.ts";
import { windowModeNow } from "./windowMode.ts";

let on = false;
/** how focus mode is shown: real fullscreen, or only the CSS layout (iPhone, Android WebView) */
let kind: "fullscreen" | "css" = "css";
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

type TauriWin = { setFullscreen(v: boolean): Promise<void> };
const tauriWindow = (): TauriWin | null => {
  const t = (window as unknown as { __TAURI__?: { window?: { getCurrentWindow?: () => TauriWin } } }).__TAURI__;
  return t?.window?.getCurrentWindow?.() ?? null;
};

type FsDoc = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => Promise<void> };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };

function fullscreenElement() {
  const d = document as FsDoc;
  return d.fullscreenElement ?? d.webkitFullscreenElement ?? null;
}

export function focusSupportsFullscreen(): boolean {
  if (isTauri) return !!tauriWindow();
  const el = document.documentElement as FsEl;
  return !!(document.fullscreenEnabled && el.requestFullscreen) || !!el.webkitRequestFullscreen;
}

export async function enterFocus() {
  if (on) return;
  on = true;
  kind = "css";
  document.documentElement.classList.add("focus-mode");
  emit();
  try {
    if (isTauri) {
      const w = tauriWindow();
      // v1.8.1: already fullscreen / windowed fullscreen (window mode): only the focus layout, leave the window alone
      if (w && windowModeNow() === "windowed") {
        await w.setFullscreen(true);
        kind = "fullscreen";
      }
    } else {
      const el = document.documentElement as FsEl;
      if (document.fullscreenEnabled && el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: "hide" });
        kind = "fullscreen";
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
        kind = "fullscreen";
      }
    }
  } catch {
    kind = "css"; // refused (iPhone, some WebViews): the CSS layout alone still hides everything else
  }
  emit();
}

export async function exitFocus() {
  if (!on) return;
  on = false;
  document.documentElement.classList.remove("focus-mode");
  emit();
  try {
    if (isTauri) {
      if (kind === "fullscreen") await tauriWindow()?.setFullscreen(false);
    }
    else if (fullscreenElement()) {
      const d = document as FsDoc;
      await (d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen?.());
    }
  } catch {
    /* already out */
  }
}

export function toggleFocus() {
  return on ? exitFocus() : enterFocus();
}

if (typeof document !== "undefined") {
  // the browser's own Esc / swipe leaves fullscreen: leave focus mode with it
  const onFsChange = () => {
    if (on && kind === "fullscreen" && !fullscreenElement() && !isTauri) void exitFocus();
  };
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && on) {
      e.preventDefault(); // handled: the window mode's Esc (leave fullscreen) waits for the next press
      void exitFocus();
    }
  });
}

export function useFocusMode(): boolean {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => on,
  );
}

export const focusState = () => ({ on, kind });
