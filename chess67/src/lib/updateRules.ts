// v1.9.1: pure update-check rules (tested in Node; lib/update.ts uses them)
import type { DownloadsJson } from "./downloads.ts";

/** -1 / 0 / 1 for dotted versions ("1.9.1" vs "1.10.0") */
export function compareVersions(a: string, b: string): number {
  const x = a.split(".").map((n) => parseInt(n, 10) || 0);
  const y = b.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

/** the APK to offer, or null when this app is up to date (pure: tested) */
export function updateFrom(dl: DownloadsJson | null, current: string): { version: string; url: string } | null {
  const apk = dl?.assets?.android;
  if (!dl || !apk?.url || compareVersions(dl.version, current) <= 0) return null;
  return { version: dl.version, url: apk.url };
}

