// v1.8.4 unit tests (npm test): live-board rules, per-player reset lists, new defaults, skill question, Sev's floor.
import { acceptServer, applyLocalMove, PENDING_MS, type LiveCore } from "../src/lib/liveMerge.ts";
import { DEVICE_SETTINGS, KEEP_ON_RESET, mergeKey } from "../src/lib/merge.ts";
import { randomShare } from "../src/engines/botLevel.ts";
import { SKILLS, SEV_MIN, skillPatch, skillAsked } from "../src/lib/skill.ts";
import { readFileSync } from "node:fs";

let fails = 0;
const ok = (c: boolean, name: string, extra = "") => {
  if (!c) fails++;
  console.log(`${c ? "PASS" : "FAIL"} v184 ${name}${!c && extra ? "  " + extra : ""}`);
};

// ------------------------------------------------------------------ live board
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const g0: LiveCore = { fen: START, moves: [], ply: 0, status: "active", white_ms: 60000, black_ms: 60000, last_move_at: "2026-12-11T10:00:00Z", inc_ms: 0, draw_offer: null, takeback_offer: null };
const g1 = applyLocalMove(g0, "e2e4", 1000, { w: 60000, b: 60000 })!;
ok(!!g1 && g1.ply === 1 && g1.moves[0] === "e2e4" && g1.fen.split(" ")[1] === "b", "a move shows at once (optimistic state)");
ok(applyLocalMove(g0, "e2e5", 1000, { w: 1, b: 1 }) === null, "an illegal move is refused locally");
const now = 10_000;
ok(!acceptServer(g1, g0, { ply: 1, at: now - 100 }, now), "an older server copy can't undo a move that isn't stored yet (15 s poll / reconnect)");
ok(acceptServer(g1, g0, { ply: 1, at: now - PENDING_MS - 1 }, now), "after 8 s without confirmation the server's copy wins (rejected move rolls back)");
ok(acceptServer(g1, { ...g1, white_ms: 59000 }, { ply: 1, at: now }, now), "the server's confirmation of the same move is taken");
ok(acceptServer(g1, g0, null, now), "a takeback (ply goes down, nothing waiting) is taken");
ok(acceptServer(g1, { ...g1, status: "finished" }, { ply: 1, at: now }, now), "the end of the game is always taken");
ok(!acceptServer({ ...g1, status: "finished" }, g1, null, now), "a stale 'active' copy can't reopen a finished game");
const g2 = applyLocalMove(g1, "e7e5", 2000, { w: 59000, b: 60000 })!;
ok(!acceptServer(g2, g1, { ply: 2, at: now }, now), "the opponent's broadcast move isn't undone by the server copy before it");

// ------------------------------------------------------------------ per-player data
ok(!KEEP_ON_RESET.includes("avatarImage") && DEVICE_SETTINGS.includes("avatarImage"), "the picture never travels but is reset with the player");
for (const k of ["chessComUser", "lichessUser", "displayName", "boardTheme", "pieceSet", "moveSound", "volume"]) ok(!KEEP_ON_RESET.includes(k), `${k} is reset on sign-out`);
for (const k of ["windowMode", "uiScale", "language", "appearance"]) ok(KEEP_ON_RESET.includes(k), `${k} stays on the device`);
const up = mergeKey("settings", { appearance: "dark", language: "de", boardTheme: "blue" }, {});
ok(!("appearance" in up) && !("language" in up) && up.boardTheme === "blue", "appearance + language never go to the account, the board does");

// ------------------------------------------------------------------ new defaults (source check: store.ts needs the browser)
const store = readFileSync(new URL("../src/lib/store.ts", import.meta.url), "utf8");
ok(/NEW_DEFAULTS = \{ boardTheme: "green", pieceSet: "cburnett", moveSound: "4_soft_felt", volume: 0\.4 \}/.test(store), "defaults: Green, Classic, Soft felt 40%");
ok(!/boardMigrated14: true/.test(store) && !/pieceSetMigrated: true/.test(store), "the v1.2 Staunty and v1.4 vinyl migrations are gone");
ok(/if \(!ts\[k\]\)/.test(store), "1.8.4 defaults only replace settings without a change stamp");
ok(/musicVolume: 0\.25/.test(store) && /autoQueen: false/.test(store) && /showDests: true/.test(store) && /reviewDepth: 14/.test(store) && /analysisLines: 3/.test(store), "unchanged defaults: music 25%, auto-queen off, dots on, depth 14, 3 lines");

// ------------------------------------------------------------------ skill question + Sev's floor
ok(JSON.stringify(SKILLS.map((s) => s.elo)) === "[100,400,800,1200,1800,2100]", "six levels 100 / 400 / 800 / 1200 / 1800 / 2100");
ok(SKILLS.every((s) => !/\d/.test(s.name)), "level names carry no numbers");
ok(JSON.stringify(skillPatch({ ratingGames: 0 }, 400)) === JSON.stringify({ skill: 400, elo: 400, rating: 400 }), "a new player's pick sets Sev's level and the starting rating");
ok(JSON.stringify(skillPatch({ ratingGames: 3, eloAuto: false }, 1800)) === JSON.stringify({ skill: 1800 }), "later: no change to a level the player set or a rating already played for");
ok(!skillAsked({}) && skillAsked({ skill: 100 }) && skillAsked({ skillDismissed: true }), "the Home card shows until answered or dismissed");
ok(SEV_MIN === 100 && randomShare(100) >= 0.85 && randomShare(249) > 0.55 && Math.abs(randomShare(250) - 0.547) < 0.01 && randomShare(600) === 0 && randomShare(2100) === 0, "Sev 100: ~90% random legal moves; 250 as before; none from 600 up");
const play = readFileSync(new URL("../src/pages/Play.tsx", import.meta.url), "utf8");
ok(/min=\{100\}/.test(play) && /ELO_PRESETS = \[100,/.test(play), "the Sev slider and presets start at 100");

if (fails) {
  console.log(`v184: ${fails} failed`);
  process.exit(1);
}
console.log("v184 unit: all passed");
