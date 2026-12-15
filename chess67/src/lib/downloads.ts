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
  /** v1.10.2: apps older than this must update (null = none) */
  min_version?: string | null;
  /** v1.10.2: 2-3 "What's new" lines from the release notes */
  notes?: string[];
  /** v1.10.2: desktop systems whose self-update files (file + signature) are in this release */
  updater?: UpdaterKind[];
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
  body?: string | null;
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
  const updater = UPDATER.filter((u) => updaterFiles(r, u.re)).map((u) => u.kind);
  return { version: r.tag_name.replace(/^chess67-v/, ""), tag: r.tag_name, date: r.published_at ?? "", assets, ...releaseInfo(r.body ?? ""), updater };
}

export type UpdaterKind = "windows" | "appimage" | "mac";
const UPDATER: { kind: UpdaterKind; re: RegExp; platforms: string[] }[] = [
  { kind: "windows", re: /_x64-setup\.exe$/i, platforms: ["windows-x86_64"] },
  { kind: "appimage", re: /\.AppImage$/i, platforms: ["linux-x86_64"] },
  { kind: "mac", re: /\.app\.tar\.gz$/i, platforms: ["darwin-x86_64", "darwin-aarch64"] },
];
/** the file the updater installs and its signature, only when both are uploaded */
function updaterFiles(r: GhRelease, re: RegExp) {
  const file = r.assets.find((x) => re.test(x.name));
  const sig = file && r.assets.find((x) => x.name === `${file.name}.sig`);
  return file && sig ? { file, sig } : null;
}

/** "## What's new" bullet lines (max 3) and a "min-version: X.Y.Z" line from the release notes */
export function releaseInfo(body: string): { notes: string[]; min_version: string | null } {
  const lines = body.split(/\r?\n/);
  const notes: string[] = [];
  let inNews = false;
  for (const l of lines) {
    if (/^#+\s/.test(l)) inNews = /what.s new/i.test(l);
    else if (inNews && /^\s*[-*]\s+\S/.test(l) && notes.length < 3) notes.push(l.replace(/^\s*[-*]\s+/, "").trim());
  }
  const min = body.match(/^min[-_]version:\s*(\d+\.\d+\.\d+)\s*$/im);
  return { notes, min_version: min?.[1] ?? null };
}

/** latest.json for the Tauri updater; `signature` returns the content of a .sig asset */
export function latestJson(r: GhRelease, signature: (sigName: string) => string) {
  const platforms: Record<string, { signature: string; url: string }> = {};
  for (const u of UPDATER) {
    const f = updaterFiles(r, u.re);
    if (!f) continue;
    const entry = { signature: signature(f.sig.name), url: f.file.browser_download_url };
    for (const p of u.platforms) platforms[p] = entry;
  }
  const d = toDownloads(r);
  return { version: d.version, notes: (d.notes ?? []).join("\n"), pub_date: d.date, platforms };
}

export const formatSize = (bytes: number) => `${Math.round(bytes / 1e6)} MB`;
