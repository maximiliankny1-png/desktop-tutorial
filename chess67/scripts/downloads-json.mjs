// v1.8.2: writes <outDir>/downloads.json (More > Download the app on the website) from the newest chess67-v* GitHub
// release: file names, direct links to that release's files, sizes and SHA-256 (GitHub's asset digest, else hashed
// here). Runs at deploy time (`npm run deploy`), so visitors never call the GitHub API.
// Usage: node scripts/downloads-json.mjs [outDir=dist]
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { latestJson, pickRelease, toDownloads } from "../src/lib/downloads.ts";

const REPO = "maximiliankny1-png/desktop-tutorial";
const out = process.argv[2] || "dist";

let token = process.env.GITHUB_TOKEN || "";
if (!token) {
  try {
    token = execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
  } catch {
    /* public repo: works without a token, at a lower rate limit */
  }
}
const headers = { Accept: "application/vnd.github+json", "User-Agent": "chess67-deploy", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=40`, { headers });
if (!res.ok) throw new Error(`GitHub API ${res.status}`);
const all = await res.json();
const rel = pickRelease(all);
if (!rel) throw new Error("no chess67-v* release found");
const data = toDownloads(rel);

// v1.10.2: apps offer this version as soon as it's published, so every file must be up first. --allow-missing
// publishes anyway (the systems without a file are simply not offered the update).
const missing = ["windows", "mac", "appimage", "deb", "android"].filter((k) => !data.assets[k]);
for (const k of ["windows", "appimage", "mac"]) if (!data.updater.includes(k)) missing.push(`${k} updater files`);
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
if (data.version !== pkg.version) missing.push(`release ${data.version} matching this build (${pkg.version})`);
// --allow-missing=mac (GitHub Actions): only the macOS files may be missing
if (process.argv.includes("--allow-missing=mac")) missing.splice(0, missing.length, ...missing.filter((m) => !m.startsWith("mac")));
if (missing.length && !process.argv.includes("--allow-missing")) throw new Error(`release ${rel.tag_name} is incomplete: ${missing.join(", ")}`);

// a release without a .dmg: the website keeps offering the newest older one (no update popup on Mac: no updater files)
for (let older = all; !data.assets.mac; ) {
  older = older.filter((r) => r.tag_name !== pickRelease(older)?.tag_name);
  const prev = pickRelease(older);
  if (!prev) break;
  const mac = toDownloads(prev).assets.mac;
  if (mac) data.assets.mac = mac;
}

const sigs = {};
for (const a of rel.assets.filter((x) => x.name.endsWith(".sig"))) {
  const r = await fetch(a.browser_download_url, { headers: { "User-Agent": "chess67-deploy" } });
  if (!r.ok) throw new Error(`${a.name}: ${r.status}`);
  sigs[a.name] = (await r.text()).trim();
}
for (const a of Object.values(data.assets)) {
  if (a.sha256) continue;
  const r = await fetch(a.url, { headers: { "User-Agent": "chess67-deploy" } });
  a.sha256 = createHash("sha256").update(Buffer.from(await r.arrayBuffer())).digest("hex");
}
writeFileSync(join(out, "latest.json"), JSON.stringify(latestJson(rel, (n) => sigs[n]), null, 1));
writeFileSync(join(out, "downloads.json"), JSON.stringify(data, null, 1));
console.log(`downloads.json: ${data.tag}, ${Object.keys(data.assets).join(", ")}`);
