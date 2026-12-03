// Where the app is running: Tauri desktop app, Capacitor Android app, or a plain browser (chess-67.pages.dev).
// Native-only calls are guarded with these flags; the website falls back to web APIs.

type W = Window & {
  __TAURI__?: unknown;
  __TAURI_INTERNALS__?: unknown;
  Capacitor?: { getPlatform?: () => string; isNativePlatform?: () => boolean };
};
const w = (typeof window !== "undefined" ? window : {}) as W;

export const APP_VERSION: string = __APP_VERSION__;
export const WEBSITE = "https://chess-67.pages.dev";

export const isTauri = !!(w.__TAURI__ || w.__TAURI_INTERNALS__);
export const isAndroidApp = w.Capacitor?.getPlatform?.() === "android";
/** running inside one of our installed apps (not a browser) */
export const isNativeApp = isTauri || !!w.Capacitor?.isNativePlatform?.();
export const isWeb = !isNativeApp;

const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
/** iPhone / iPad (iPadOS reports itself as a Mac with touch) */
export const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof navigator !== "undefined" && navigator.maxTouchPoints > 1);
/** real Safari (Chrome/Firefox/Edge on iOS and in-app browsers can't add to the home screen the same way) */
export const isIOSSafari = isIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram|Line\//.test(ua);

/** opened from the home screen (installed web app) */
export function isStandalone(): boolean {
  return (
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    (typeof matchMedia !== "undefined" && matchMedia("(display-mode: standalone)").matches)
  );
}

/** Offline support for the website: cache the app shell, engine, Maia, sounds and data (see vite.config.ts). */
export function registerServiceWorker() {
  if (!isWeb || !import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  const register = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
  // the app starts after its language file has loaded (main.tsx), often after "load" has already fired
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}

// ---------------------------------------------------------------- install prompt (Android Chrome etc.)

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
let deferred: BeforeInstallPromptEvent | null = null;
const installSubs = new Set<() => void>();
if (isWeb && typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    installSubs.forEach((f) => f());
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    installSubs.forEach((f) => f());
  });
}
export function canPromptInstall() {
  return deferred != null;
}
export function onInstallAvailable(f: () => void) {
  installSubs.add(f);
  return () => {
    installSubs.delete(f);
  };
}
export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  const d = deferred;
  deferred = null;
  await d.prompt();
  const r = await d.userChoice.catch(() => ({ outcome: "dismissed" as const }));
  return r.outcome === "accepted";
}
