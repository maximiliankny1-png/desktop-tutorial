// v1.8.2 website: More > Download the app. The links come from /downloads.json, written at deploy time by
// scripts/downloads-json.mjs from the newest chess67-v* GitHub release (never from the visitor's browser), so
// "latest" can't point at another project's release in the same repo. Pure helpers here (unit-tested).

export type Platform = "windows" | "mac" | "linux" | "android" | "ios";
export type AssetKind = "windows" | "mac" | "appimage" | "deb" | "android";

export interface DownloadAsset {
  name: string;
  url: string;
  size: number;
  sha256: string | null;
}
export interface DownloadsJson {
  version: string;
  tag: string;
  date: string;
  assets: Partial<Record<AssetKind, DownloadAsset>>;
}

/** the visitor's system from the user agent (iPadOS reports a Mac: touch points tell them apart) */
export function detectPlatform(ua: string, touchPoints = 0): Platform | null {
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && touchPoints > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  if (/Windows/i.test(ua)) return "windows";
  if (/Macintosh|Mac OS X/i.test(ua)) return "mac";
  if (/Linux|X11|CrOS/i.test(ua)) return "linux";
  return null;
}

const TAG = /^chess67-v(\d+)\.(\d+)\.(\d+)$/;
const KIND: [AssetKind, RegExp][] = [
  ["windows", /_x64-setup\.exe$/i],
  ["mac", /\.dmg$/i],
  ["appimage", /\.AppImage$/i],
  ["deb", /\.deb$/i],
  ["android", /\.apk$/i],
];

export interface GhRelease {
  tag_name: string;
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string;
  assets: { name: string; size: number; browser_download_url: string; digest?: string | null }[];
}

/** the newest Chess 67 release (chess67-vX.Y.Z only; drafts, pre-releases and other tags in the repo are ignored) */
export function pickRelease(list: GhRelease[]): GhRelease | null {
  const ok = list.filter((r) => !r.draft && !r.prerelease && TAG.test(r.tag_name) && r.assets.some((a) => /\.(exe|apk)$/i.test(a.name)));
  const v = (r: GhRelease) => r.tag_name.match(TAG)!.slice(1).map(Number);
  ok.sort((a, b) => {
    const x = v(a);
    const y = v(b);
    return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
  });
  return ok[0] ?? null;
}

export function toDownloads(r: GhRelease): DownloadsJson {
  const assets: DownloadsJson["assets"] = {};
  for (const [kind, re] of KIND) {
    const a = r.assets.find((x) => re.test(x.name));
    if (a) assets[kind] = { name: a.name, url: a.browser_download_url, size: a.size, sha256: a.digest?.startsWith("sha256:") ? a.digest.slice(7) : null };
  }
  return { version: r.tag_name.replace(/^chess67-v/, ""), tag: r.tag_name, date: r.published_at ?? "", assets };
}

export const formatSize = (bytes: number) => `${Math.round(bytes / 1e6)} MB`;
