// v1.8.2 unit tests: settings / board / Sev level survive a sync (newest change wins), the chess.com rating drives Sev,
// the first-start setup rules, the download page's release picking.
// Run: node --experimental-strip-types --no-warnings scripts/test-v182-unit.ts (part of npm test)
import { mergeKey, forAccount, newest } from "../src/lib/merge.ts";
import { pickMyRating, autoSevLevel, recommendedElo } from "../src/lib/myRating.ts";
import { setupOnStart, afterNotNow, afterDone, readSetup, nameIdeas, MAX_SKIPS } from "../src/lib/setup.ts";
import { usernameProblem } from "../src/lib/usernames.ts";
import { detectPlatform, pickRelease, toDownloads, type GhRelease } from "../src/lib/downloads.ts";

let fails = 0;
let n = 0;
function ok(cond: unknown, name: string) {
  n++;
  if (!cond) {
    fails++;
    console.log("FAIL", name);
  }
}

// ---------------------------------------------------------------- 1 + 2: settings and the board survive syncs
{
  const T = 1_800_000_000_000;
  // the account copy is older (no times: written by 1.8.0/1.8.1, or an earlier change on another device)
  const account = { boardTheme: "green", pieceSet: "staunty", displayName: "", volume: 0.6, coordinates: true };
  // this device: the user changed name, board, pieces, volume just now
  const local = { boardTheme: "purple", pieceSet: "maestro", displayName: "Max", volume: 0.3, coordinates: false, _ts: { boardTheme: T, pieceSet: T, displayName: T, volume: T, coordinates: T } };
  const m = mergeKey("settings", local, account);
  ok(m.boardTheme === "purple" && m.pieceSet === "maestro" && m.displayName === "Max" && m.volume === 0.3 && m.coordinates === false, "1.8.2: local changes beat an older account copy (1.8.0 put the account's back)");
  // many sync rounds against the stale account copy (each round: merge, push, merge again): nothing reverts
  let dev: Record<string, unknown> = local;
  let acc: Record<string, unknown> = account;
  for (let i = 0; i < 20; i++) {
    dev = mergeKey("settings", dev, acc);
    acc = forAccount("settings", dev);
  }
  ok(dev.boardTheme === "purple" && dev.pieceSet === "maestro" && acc.boardTheme === "purple", "20 sync rounds: the board theme and pieces stay");
  // another device changed the board later: that newer change wins here too
  const other = { ...acc, boardTheme: "ice", _ts: { ...(acc._ts as object), boardTheme: T + 5000 } };
  const m2 = mergeKey("settings", dev, other);
  ok(m2.boardTheme === "ice" && m2.pieceSet === "maestro", "a newer change from another device wins, field by field");
  // a fresh device (defaults, no times) takes the account's settings
  const fresh = mergeKey("settings", { boardTheme: "vinyl", pieceSet: "staunty" }, acc);
  ok(fresh.boardTheme === "purple" && fresh.pieceSet === "maestro", "a new device without changes gets the account's settings");
  // device-only settings and their times never travel
  const dv = forAccount("settings", { ...local, phoneEngine: "full", windowMode: "fullscreen", _ts: { ...local._ts, phoneEngine: T, windowMode: T } });
  ok(!("phoneEngine" in dv) && !("windowMode" in dv) && !("phoneEngine" in (dv._ts as object)), "device-only settings stay out of the account (with their times)");
  ok(newest({ a: 1 }, { a: 2 }, "remote").a === 2 && newest({ a: 1 }, { a: 2 }, "local").a === 1, "without times: the old fallback rule");
}
// Sev's level, colour, time (play) and the chosen openings (openingTrainer)
{
  const T = 1_800_000_000_000;
  const p = mergeKey("play", { elo: 1450, color: "w", rating: 1100, ratingHistory: [{ t: 5, r: 1100, opp: 1200, s: 1 }], _ts: { elo: T, color: T } }, { elo: 1200, color: "random", rating: 1000, ratingHistory: [{ t: 1, r: 1000, opp: 1000, s: 0 }] });
  ok(p.elo === 1450 && p.color === "w" && p.rating === 1100, "Sev's level and colour: the newer local pick stays");
  const o = mergeKey("openingTrainer", { families: ["italian"], cards: {}, _ts: { families: T } }, { families: ["italian", "caro-kann"], cards: {}, _ts: { families: T - 1000 } });
  ok(JSON.stringify(o.families) === '["italian"]', "removing an opening sticks (newer pick wins)");
  const o2 = mergeKey("openingTrainer", { families: ["italian"], cards: {} }, { families: ["caro-kann"], cards: {} });
  ok(o2.families.length === 2, "without times both picks are joined (1.8.0 rule)");
  const pz = mergeKey("puzzles", { difficulty: 200, games: 1, _ts: { difficulty: T } }, { difficulty: 0, games: 3 });
  ok(pz.difficulty === 200 && pz.games === 3, "puzzle difficulty: newest wins");
}

// ---------------------------------------------------------------- 6: Sev uses the chess.com rating
{
  const s = { chessComUser: "MaxK", chessComRating: "blitz" as const };
  const cc = { user: "maxk", at: 1, rapid: 1500, blitz: 1450, bullet: 1300 };
  ok(pickMyRating(s, cc, null, 900).value === 1450 && pickMyRating(s, cc, null, 900).source === "chess.com", "imported chess.com rating (blitz) beats the Sev rating");
  ok(pickMyRating({ ...s, chessComRating: "rapid" }, { ...cc, rapid: null }, null, 900).value === 1450, "missing kind: the next chess.com rating");
  const card = { user: "MaxK", ratings: [{ label: "Rapid", value: 1520 }, { label: "Blitz", value: 1460 }, { label: "Bullet", value: null }, { label: "Daily", value: 1700 }] };
  ok(pickMyRating(s, null, card, 900).value === 1460, "the chess.com card's stored ratings count too");
  ok(pickMyRating({ chessComUser: "", chessComRating: "rapid" }, cc, card, 900).source === "sev", "no linked account: the Sev rating");
  ok(pickMyRating({ ...s, chessComUser: "someoneelse" }, cc, null, 900).value === 900, "ratings of another chess.com user don't count");
  const r = pickMyRating(s, cc, null, 900);
  ok(autoSevLevel(r, { elo: 1200 }) === recommendedElo(1450) && recommendedElo(1450) === 1500, "Sev's default level follows the chess.com rating (rating + 50)");
  ok(autoSevLevel(r, { elo: 1200, eloAuto: false }) === null, "a level the user picked stays");
  ok(autoSevLevel({ value: 900, source: "sev" }, { elo: 1200 }) === null, "no chess.com rating: the level isn't changed");
}

// ---------------------------------------------------------------- Part B: first-start setup rules
{
  const fresh = readSetup(null);
  ok(setupOnStart({ app: true, online: true, signedIn: false, state: fresh }) === "setup", "app, first start, online: the setup");
  ok(setupOnStart({ app: false, online: true, signedIn: false, state: fresh }) === null, "website: never");
  ok(setupOnStart({ app: true, online: true, signedIn: true, state: fresh }) === null, "signed in: never");
  ok(setupOnStart({ app: true, online: false, signedIn: false, state: fresh }) === "offline", "offline: the short note");
  let st = fresh;
  for (let i = 0; i < MAX_SKIPS - 1; i++) st = afterNotNow(st);
  ok(setupOnStart({ app: true, online: true, signedIn: false, state: st }) === "setup", "after 2x Not now it still comes back");
  st = afterNotNow(st);
  ok(setupOnStart({ app: true, online: true, signedIn: false, state: st }) === null, "after 3x Not now: only through More > Account");
  ok(setupOnStart({ app: true, online: true, signedIn: false, state: afterDone(fresh) }) === null, "done: never again");
  ok(readSetup("{bad json").skipped === 0, "a broken stored value reads as fresh");
  const ideas = nameIdeas("knightrider", 1_800_000_000_000);
  ok(ideas.length >= 3 && ideas.every((i) => !usernameProblem(i) && i !== "knightrider" && i.length <= 20), "name ideas are valid usernames");
  ok(nameIdeas("abcdefghijklmnopqrst").every((i) => i.length <= 20), "name ideas stay within 20 characters");
}

// ---------------------------------------------------------------- Part A: download section
{
  ok(detectPlatform("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140") === "windows", "UA: Windows");
  ok(detectPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) Safari/605") === "mac", "UA: Mac");
  ok(detectPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) Safari/605", 5) === "ios", "UA: iPad (desktop mode)");
  ok(detectPlatform("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)") === "ios", "UA: iPhone");
  ok(detectPlatform("Mozilla/5.0 (Linux; Android 15; Pixel 8)") === "android", "UA: Android (not Linux)");
  ok(detectPlatform("Mozilla/5.0 (X11; Linux x86_64)") === "linux", "UA: Linux");
  const a = (name: string) => ({ name, size: 100e6, browser_download_url: `https://x/${name}`, digest: "sha256:ab" });
  const rels: GhRelease[] = [
    { tag_name: "v9.9.9", assets: [a("Other_setup.exe")] },
    { tag_name: "chess67-v1.9.0", assets: [a("Chess.67_1.9.0_x64-setup.exe")] },
    { tag_name: "chess67-v1.10.0", prerelease: true, assets: [a("Chess.67_1.10.0_x64-setup.exe")] },
    { tag_name: "chess67-v1.10.1", draft: true, assets: [a("Chess.67_1.10.1_x64-setup.exe")] },
    { tag_name: "chess67-v1.8.2", assets: [a("Chess.67_1.8.2_x64-setup.exe"), a("Chess.67_1.8.2_universal.dmg"), a("Chess.67_1.8.2_amd64.AppImage"), a("Chess.67_1.8.2_amd64.deb"), a("Chess67.apk")] },
    { tag_name: "chess67-v1.11.0", assets: [] },
  ];
  ok(pickRelease(rels)?.tag_name === "chess67-v1.9.0", "newest chess67-v* release; other tags, drafts, pre-releases and empty releases ignored");
  const d = toDownloads(rels[4]);
  ok(d.version === "1.8.2" && Object.keys(d.assets).sort().join() === "android,appimage,deb,mac,windows" && d.assets.mac?.sha256 === "ab", "all five files with size and SHA-256");
}

console.log(`v1.8.2 unit: ${n - fails}/${n} passed`);
if (fails) process.exit(1);
