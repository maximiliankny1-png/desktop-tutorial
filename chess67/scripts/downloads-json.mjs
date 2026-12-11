// v1.8.2: writes <outDir>/downloads.json (More > Download the app on the website) from the newest chess67-v* GitHub
// release: file names, direct links to that release's files, sizes and SHA-256 (GitHub's asset digest, else hashed
// here). Runs at deploy time (`npm run deploy`), so visitors never call the GitHub API.
// Usage: node scripts/downloads-json.mjs [outDir=dist]
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { pickRelease, toDownloads } from "../src/lib/downloads.ts";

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
const rel = pickRelease(await res.json());
if (!rel) throw new Error("no chess67-v* release found");
const data = toDownloads(rel);
for (const a of Object.values(data.assets)) {
  if (a.sha256) continue;
  const r = await fetch(a.url, { headers: { "User-Agent": "chess67-deploy" } });
  a.sha256 = createHash("sha256").update(Buffer.from(await r.arrayBuffer())).digest("hex");
}
writeFileSync(join(out, "downloads.json"), JSON.stringify(data, null, 1));
console.log(`downloads.json: ${data.tag}, ${Object.keys(data.assets).join(", ")}`);
