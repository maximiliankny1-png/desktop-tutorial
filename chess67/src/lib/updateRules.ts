// v1.9.1 / v1.10.2: pure update-check rules (tested in Node; lib/update.ts uses them)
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

export type AppKind = "web" | "android" | "windows" | "mac" | "appimage" | "deb";

export interface UpdateOffer {
  version: string;
  notes: string[];
  /** below min_version: no "Later" */
  forced: boolean;
}

/** the update to offer, or null when up to date or this system's file isn't in the release yet */
export function updateOffer(dl: DownloadsJson | null, current: string, kind: AppKind): UpdateOffer | null {
  if (!dl?.version || compareVersions(dl.version, current) <= 0) return null;
  const has =
    kind === "web" ? true
    : kind === "android" ? !!dl.assets?.android
    : kind === "deb" ? !!dl.assets?.deb
    : !!dl.updater?.includes(kind);
  if (!has) return null;
  return { version: dl.version, notes: (dl.notes ?? []).slice(0, 3), forced: !!dl.min_version && compareVersions(current, dl.min_version) < 0 };
}
