// v1.10.2 one-click updates: every app (and an old open tab of the website) compares itself with the website's
// /downloads.json (written at every deploy from the newest GitHub release). Desktop installs with the Tauri updater
// (latest.json), Android downloads the APK and opens the installer, the website reloads. components/UpdateModal.tsx
import { registerPlugin } from "@capacitor/core";
import { APP_VERSION, isAndroidApp, isTauri, WEBSITE } from "./platform.ts";
import type { DownloadsJson } from "./downloads.ts";
import { updateOffer, type AppKind, type UpdateOffer } from "./updateRules.ts";
export { compareVersions, updateOffer, type UpdateOffer } from "./updateRules.ts";

export const DOWNLOAD_PAGE = `${WEBSITE}/download`;

interface TauriGlobal {
  core: { invoke<T>(cmd: string): Promise<T> };
  opener?: { openUrl(u: string): Promise<void> };
  updater: {
    check(): Promise<{
      downloadAndInstall(on: (e: { event: string; data?: { contentLength?: number; chunkLength?: number } }) => void): Promise<void>;
    } | null>;
  };
  process: { relaunch(): Promise<void> };
}
const tauri = () => (window as unknown as { __TAURI__: TauriGlobal }).__TAURI__;

export const AppUpdate = registerPlugin<{
  canInstall(): Promise<{ allowed: boolean }>;
  openInstallSettings(): Promise<void>;
  download(o: { url: string; sha256: string | null }): Promise<void>;
  install(): Promise<void>;
  addListener(e: "progress", f: (p: { loaded: number; total: number }) => void): Promise<{ remove(): Promise<void> }>;
}>("AppUpdate");

let kind: Promise<AppKind> | null = null;
export function appKind(): Promise<AppKind> {
  kind ??= isAndroidApp
    ? Promise.resolve<AppKind>("android")
    : isTauri
      ? tauri().core.invoke<AppKind>("install_kind")
      : Promise.resolve<AppKind>("web");
  return kind;
}

let latest: DownloadsJson | null = null;
export async function checkForUpdate(): Promise<UpdateOffer | null> {
  const k = await appKind();
  const r = await fetch(`${k === "web" ? "" : WEBSITE}/downloads.json`, { cache: "no-store" });
  if (!r.ok) return null;
  latest = (await r.json()) as DownloadsJson;
  return updateOffer(latest, APP_VERSION, k);
}

export function openExternal(url: string) {
  const t = isTauri ? tauri() : null;
  if (t?.opener) void t.opener.openUrl(url);
  else window.open(url, isAndroidApp ? "_system" : "_blank", "noopener");
}

/** website: drop the app files the service worker kept, then load the new build */
export async function reloadWeb() {
  try {
    for (const name of await caches.keys()) if (name.startsWith("chess67-")) await caches.delete(name);
    await (await navigator.serviceWorker?.getRegistration())?.update();
  } catch {
    /* no service worker / cache storage: a plain reload is enough */
  }
  location.reload();
}

export async function updateDesktop(progress: (fraction: number) => void) {
  const u = await tauri().updater.check();
  if (!u) throw new Error("no update in latest.json");
  // running engines would keep their program file locked while the installer replaces it
  await tauri().core.invoke("sf_stop_all");
  let total = 0;
  let got = 0;
  await u.downloadAndInstall((e) => {
    if (e.event === "Started") total = e.data?.contentLength ?? 0;
    else if (e.event === "Progress") {
      got += e.data?.chunkLength ?? 0;
      if (total) progress(got / total);
    } else if (e.event === "Finished") progress(1);
  });
  await tauri().process.relaunch(); // Windows: the installer has already restarted the app
}

export async function updateAndroid(progress: (fraction: number) => void) {
  const apk = latest?.assets.android;
  if (!apk) throw new Error("no APK");
  const l = await AppUpdate.addListener("progress", (p) => progress(p.total ? p.loaded / p.total : 0));
  try {
    await AppUpdate.download({ url: apk.url, sha256: apk.sha256 });
    await AppUpdate.install();
  } finally {
    void l.remove();
  }
}
