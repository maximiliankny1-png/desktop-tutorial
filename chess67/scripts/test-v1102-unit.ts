// v1.10.2: one-click updates (pure rules). Run: node --experimental-strip-types scripts/test-v1102-unit.ts
import assert from "node:assert/strict";
import { latestJson, releaseInfo, toDownloads, type GhRelease } from "../src/lib/downloads.ts";
import { updateOffer } from "../src/lib/updateRules.ts";

const asset = (name: string) => ({ name, size: 1, browser_download_url: `https://x/${name}`, digest: "sha256:ab" });
const rel = (names: string[], body = ""): GhRelease => ({ tag_name: "chess67-v1.10.2", published_at: "2026-12-15T00:00:00Z", body, assets: names.map(asset) });
const WIN = ["Chess.67_1.10.2_x64-setup.exe", "Chess.67_1.10.2_x64-setup.exe.sig", "Chess67.apk"];
const ALL = [...WIN, "Chess.67_1.10.2_amd64.AppImage", "Chess.67_1.10.2_amd64.AppImage.sig", "Chess.67_1.10.2_amd64.deb", "Chess.67_1.10.2_universal.dmg", "Chess.67.app.tar.gz", "Chess.67.app.tar.gz.sig"];

// release notes -> "What's new" (max 3) and min-version
const body = "Downloads...\n\n## What's new\n- One-click updates\n* Fixed ratings\n- Three\n- Four\n\n## Other\n- no\nmin-version: 1.9.0\n";
assert.deepEqual(releaseInfo(body), { notes: ["One-click updates", "Fixed ratings", "Three"], min_version: "1.9.0" });
assert.deepEqual(releaseInfo(body.replace(/\n/g, "\r\n")), releaseInfo(body));
assert.deepEqual(releaseInfo("nothing"), { notes: [], min_version: null });

// a platform can self-update only with its file AND signature
assert.deepEqual(toDownloads(rel(ALL)).updater, ["windows", "appimage", "mac"]);
assert.deepEqual(toDownloads(rel(WIN)).updater, ["windows"]);

const l = latestJson(rel(ALL, body), (n) => "SIG " + n);
assert.equal(l.version, "1.10.2");
assert.deepEqual(Object.keys(l.platforms).sort(), ["darwin-aarch64", "darwin-x86_64", "linux-x86_64", "windows-x86_64"]);
assert.equal(l.platforms["windows-x86_64"].signature, "SIG Chess.67_1.10.2_x64-setup.exe.sig");
assert.equal(l.platforms["darwin-aarch64"].url, "https://x/Chess.67.app.tar.gz");
assert.deepEqual(Object.keys(latestJson(rel(WIN), () => "s").platforms), ["windows-x86_64"]);

const dl = toDownloads(rel(WIN, body));
assert.equal(updateOffer(dl, "1.10.1", "windows")?.version, "1.10.2");
assert.equal(updateOffer(dl, "1.10.1", "android")?.version, "1.10.2");
assert.equal(updateOffer(dl, "1.10.1", "web")?.version, "1.10.2");
assert.equal(updateOffer(dl, "1.10.1", "mac"), null, "no mac files yet");
assert.equal(updateOffer(dl, "1.10.1", "appimage"), null);
assert.equal(updateOffer(dl, "1.10.1", "deb"), null);
assert.equal(updateOffer(toDownloads(rel(ALL)), "1.10.1", "deb")?.version, "1.10.2");
assert.equal(updateOffer(dl, "1.10.2", "windows"), null);
assert.equal(updateOffer(dl, "1.11.0", "web"), null);
assert.equal(updateOffer(null, "1.10.1", "web"), null);
assert.equal(updateOffer(dl, "1.10.1", "windows")?.forced, false);
assert.equal(updateOffer(dl, "1.8.4", "windows")?.forced, true);
assert.deepEqual(updateOffer(dl, "1.8.4", "windows")?.notes, ["One-click updates", "Fixed ratings", "Three"]);
console.log("v1.10.2 update rules: ok");
