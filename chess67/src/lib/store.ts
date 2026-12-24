import { useSyncExternalStore } from "react";
import { tx } from "./i18n.ts";

// Tiny persistent store on top of localStorage (WebView2 keeps it in the app's data folder).

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem("c67:" + key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** v1.8 sync: told about every save (lib/sync.ts pushes the synced stores to the account) */
const saveListeners = new Set<(key: string) => void>();
export function onSave(f: (key: string) => void) {
  saveListeners.add(f);
  return () => {
    saveListeners.delete(f);
  };
}

export function save<T>(key: string, value: T) {
  try {
    localStorage.setItem("c67:" + key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable */
  }
  saveListeners.forEach((f) => f(key));
}

/** every store by its key, so sync can replace a store's whole state (and its screens update) */
const registry = new Map<string, { get(): unknown; replace(v: unknown): void }>();
export function storeFor(key: string) {
  return registry.get(key);
}

/** v1.8.2: when each field of a stamped store last changed on this device (ms), so a sync keeps the newest value
 *  of every setting instead of letting an older account copy win (lib/merge.ts `newest`) */
export type Stamps = Record<string, number>;
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

export function createStore<T>(key: string, initial: T, opts: { stamp?: boolean } = {}) {
  let state: T = { ...initial, ...load<Partial<T>>(key, {}) } as T;
  const subs = new Set<() => void>();
  registry.set(key, {
    get: () => state,
    replace(v: unknown) {
      state = { ...initial, ...(v as Partial<T>) } as T;
      try {
        localStorage.setItem("c67:" + key, JSON.stringify(state));
      } catch {
        /* storage full */
      }
      subs.forEach((f) => f());
    },
  });
  return {
    get: () => state,
    set(patch: Partial<T> | ((s: T) => Partial<T>)) {
      const p = typeof patch === "function" ? (patch as (s: T) => Partial<T>)(state) : patch;
      if (opts.stamp) {
        // only real changes get a time: migrations that write the value already there must not beat the account's
        const now = Date.now();
        const old = state as Record<string, unknown>;
        const ts: Stamps = { ...((old._ts as Stamps) ?? {}) };
        let changed = false;
        for (const [k, v] of Object.entries(p as object)) {
          if (k === "_ts" || same(old[k], v)) continue;
          ts[k] = Math.max(now, (ts[k] ?? 0) + 1);
          changed = true;
        }
        state = { ...state, ...p, ...(changed ? { _ts: ts } : {}) };
      } else state = { ...state, ...p };
      save(key, state);
      subs.forEach((f) => f());
    },
    subscribe(f: () => void) {
      subs.add(f);
      return () => {
        subs.delete(f);
      };
    },
    use(): T {
      return useSyncExternalStore(this.subscribe, this.get);
    },
  };
}

// ------------------------------------------------------------------ settings

export interface BoardTheme {
  id: string;
  name: string;
  light: string;
  dark: string;
}

export const BOARD_THEMES: BoardTheme[] = [
  // v1.8.4: Green (classic green and cream) is the default again; the first one is the fallback
  { id: "green", name: tx("Green"), light: "#eeeed2", dark: "#769656" },
  { id: "vinyl", name: tx("Vinyl"), light: "#e6e8d6", dark: "#5a8467" },
  { id: "brown", name: tx("Brown"), light: "#f0d9b5", dark: "#b58863" },
  { id: "blue", name: tx("Blue"), light: "#dee3e6", dark: "#8ca2ad" },
  { id: "grey", name: tx("Grey"), light: "#e8e8e8", dark: "#9a9a9a" },
  { id: "mono", name: tx("Black & White"), light: "#f0f0f0", dark: "#4a4a4a" },
  { id: "purple", name: tx("Purple"), light: "#efeaf6", dark: "#8877b7" },
  { id: "ice", name: tx("Ice"), light: "#eef5fb", dark: "#7aa6c9" },
  { id: "coral", name: tx("Coral"), light: "#f6e5d5", dark: "#d58c6e" },
];

/** Piece sets (credits and licences: public/pieces/LICENSE.md). The first one is the default (v1.8.4: Classic). */
export const PIECE_SETS = [
  { id: "cburnett", name: "Classic", credit: "Colin M.L. Burnett, GPLv2+" },
  { id: "merida", name: "Merida", credit: "Armando Hernandez Marroquin, GPLv2+" },
  { id: "meridian", name: "Meridian", credit: "Martin Sedlak, github.com/kmar, CC0, recoloured" },
  { id: "pirouetti", name: "Pirouetti", credit: "pirouetti, AGPLv3+" },
  // v1.7: more free sets from lichess (licences checked against lila's COPYING.md, see public/pieces/LICENSE.md)
  // v1.9.0: every set under a non-commercial licence (CC BY-NC / BY-NC-SA) was removed: Chess 67 sells Plus now
  { id: "chessnut", name: "Chessnut", credit: "Alexis Luengas, Apache 2.0" },
  { id: "fantasy", name: "Fantasy", credit: "Maurizio Monge, MIT" },
  { id: "celtic", name: "Celtic", credit: "Maurizio Monge, MIT" },
  { id: "spatial", name: "Spatial", credit: "Maurizio Monge, MIT" },
  { id: "mpchess", name: "MPChess", credit: "Maxime Chupin, GPLv3+" },
  { id: "papercut", name: "Papercut", credit: "Nikolay Anzarov, CC BY 4.0" },
  { id: "totoy", name: "Totoy", credit: "Kosal Sen, CC BY 4.0" },
  { id: "rhosgfx", name: "RhosGFX", credit: "RhosGFX, CC0 1.0" },
  { id: "pixel", name: "Pixel", credit: "therealqtpi, AGPLv3+" },
  { id: "shapes", name: "Shapes", credit: "flugsio, CC BY-SA 4.0" },
  // v1.9.3: more free lichess sets + three of our own (design/pieces/make_v193.mjs)
  { id: "firi", name: "Firi", credit: "James Faure, CC BY 4.0" },
  { id: "kiwen-suwi", name: "Kiwen-suwi", credit: "neverRare, CC BY 4.0" },
  { id: "letter", name: "Letter", credit: "usolando, AGPLv3+" },
  { id: "mono", name: "Mono", credit: "Thibault Duplessis and Colin M.L. Burnett, GPLv2+, recoloured" },
  { id: "shahi-ivory-brown", name: "Shahi", credit: "Tamer Karatekin, DeepSeaChess, Sahi Font License" },
  { id: "walnut", name: "Walnut", credit: "original Chess 67 design" },
  { id: "slate", name: "Slate", credit: "original Chess 67 design" },
  { id: "punch", name: "Punch", credit: "original Chess 67 design" },
  { id: "chess67", name: "Chess 67", credit: "original Chess 67 design" },
];

/** v1.6: one design in light and dark; "auto" follows the device (the default) */
export type Appearance = "light" | "dark" | "auto";
export const APPEARANCES: { id: Appearance; name: string }[] = [
  { id: "light", name: tx("Light") },
  { id: "dark", name: tx("Dark") },
  { id: "auto", name: tx("Match device") },
];
/** page ground per mode (theme-color meta, Android bars) */
export const APPEARANCE_BG = { light: "#f2f4f3", dark: "#111413" } as const;

export interface Settings {
  boardTheme: string;
  customLight: string;
  customDark: string;
  pieceSet: string;
  /** set once the v1.2 default-piece migration has run */
  pieceSetMigrated?: boolean;
  coordinates: boolean;
  showDests: boolean;
  animation: boolean;
  sound: boolean;
  /** move-sound set (public/sounds/<id>/) */
  moveSound: string;
  volume: number;
  autoQueen: boolean;
  reviewDepth: number;
  analysisLines: number;
  highlightLastMove: boolean;
  chessComUser: string;
  /** v1.7.2 profile: your name and picture (a small JPEG data URL, made on this device) */
  displayName: string;
  avatarImage: string;
  /** v1.7: which chess.com rating counts as your rating vs Sev when the account is linked */
  chessComRating: "rapid" | "blitz" | "bullet";
  lichessUser: string;
  botSpeed: "instant" | "fast" | "normal" | "realistic";
  /** pre-v1.5 light/dark switch, no longer used (kept so old backups import cleanly) */
  appTheme: "dark" | "light";
  /** v1.6: Light / Dark / Match device */
  appearance: Appearance;
  /** v1.5 themes, gone in v1.6 (kept so old backups import and migrate cleanly) */
  uiTheme?: string;
  themeMatchDevice?: boolean;
  /** set once the v1.6 migration has run (v1.5 theme -> appearance) */
  uiMigrated16?: boolean;
  /** website on phones: "ask" before the first review, "full" = download Stockfish 19 (99 MB), "lite" = the small built-in net */
  phoneEngine: "ask" | "full" | "lite";
  /** interface language: "auto" (match the device) or a locale code (src/locales/) */
  language: string;
  /** set once the v1.5 migration has run (everyone starts on Oxford Blue + match device) */
  uiMigrated15?: boolean;
  /** v1.4: calm background music on the Home page only */
  music: boolean;
  musicVolume: number;
  /** v1.4: queue several premoves (vs Sev); in puzzles only when this is on */
  puzzlePremoves: boolean;
  /** set once the v1.4 board migration has run (green -> vinyl, once) */
  boardMigrated14?: boolean;
  /** true once the user picked a theme themselves */
  themeChosen?: boolean;
  /** v1.8.1 desktop app: Windowed / Windowed fullscreen (borderless) / Fullscreen (lib/windowMode.ts), device-only */
  windowMode?: "windowed" | "borderless" | "fullscreen";
  /** v1.8.1 desktop app: interface size (webview zoom), device-only */
  uiScale?: number;
  /** v1.8.1: no interface motion (page/card/burst animations); piece animation keeps its own switch */
  reduceMotion?: boolean;
  /** v1.8.4: set once the 1.8.4 defaults were applied to the settings this player never changed (device-only) */
  defaults184?: boolean;
  /** v1.8.2: when each setting last changed (newest wins in a sync) */
  _ts?: Stamps;
}

/** v1.8.4 defaults (the user's choices): new players, and settings an existing player never changed */
export const NEW_DEFAULTS = { boardTheme: "green", pieceSet: "cburnett", moveSound: "4_soft_felt", volume: 0.4 } as const;

export const settingsStore = createStore<Settings>("settings", {
  boardTheme: NEW_DEFAULTS.boardTheme,
  customLight: "#eeeed2",
  customDark: "#769656",
  pieceSet: NEW_DEFAULTS.pieceSet,
  coordinates: true,
  showDests: true,
  animation: true,
  sound: true,
  moveSound: NEW_DEFAULTS.moveSound,
  volume: NEW_DEFAULTS.volume,
  autoQueen: false,
  reviewDepth: 14,
  analysisLines: 3,
  highlightLastMove: true,
  chessComUser: "",
  displayName: "",
  avatarImage: "",
  chessComRating: "rapid",
  lichessUser: "",
  botSpeed: "normal",
  appTheme: "light",
  appearance: "auto",
  phoneEngine: "ask",
  language: "auto",
  music: true,
  musicVolume: 0.25,
  puzzlePremoves: false,
}, { stamp: true });

// v1.6: the five v1.5 themes are gone. Match device stays Match device; a picked dark theme (Chapel) becomes Dark,
// any other picked theme Light. Runs once; the user's own pick sticks after that.
if (!settingsStore.get().uiMigrated16)
  settingsStore.set((st) => ({
    appearance: st.themeMatchDevice !== false ? "auto" : st.uiTheme === "chapel" ? "dark" : "light",
    uiMigrated16: true,
  }));
if (!["light", "dark", "auto"].includes(settingsStore.get().appearance)) settingsStore.set({ appearance: "auto" });
// v1.8.4: the new defaults replace the old one-time migrations (v1.2 Staunty, v1.4 vinyl), which forced their own
// defaults once and would fight these. Only settings the player never changed (no `_ts` stamp) move, once, without a
// stamp, so an account copy the player chose on another device still wins in a sync.
{
  const st = settingsStore.get();
  if (!st.defaults184) {
    const ts = st._ts ?? {};
    const next: Partial<Settings> = { defaults184: true };
    for (const [k, v] of Object.entries(NEW_DEFAULTS)) if (!ts[k]) (next as Record<string, unknown>)[k] = v;
    storeFor("settings")!.replace({ ...st, ...next });
  }
}
// v1.9.0: a removed set (the non-commercial ones), also when it comes back from an account copy, becomes Classic
const fixPieces = () => {
  if (!PIECE_SETS.some((p) => p.id === settingsStore.get().pieceSet)) settingsStore.set({ pieceSet: NEW_DEFAULTS.pieceSet });
};
fixPieces();
settingsStore.subscribe(fixPieces);
// v1.10.0: three sets were replaced by softer ones; whoever had one gets Soft felt (account copies too)
const fixSound = () => {
  if (["7_marble", "12_hand_drum", "13_droplet"].includes(settingsStore.get().moveSound)) settingsStore.set({ moveSound: NEW_DEFAULTS.moveSound });
};
fixSound();
settingsStore.subscribe(fixSound);
// v1.1: bright theme is the default unless the user chose dark themselves
if (!settingsStore.get().themeChosen && settingsStore.get().appTheme !== "light") settingsStore.set({ appTheme: "light" });

export function useSettings() {
  return settingsStore.use();
}

export function boardColors(s: Settings): { light: string; dark: string } {
  if (s.boardTheme === "custom") return { light: s.customLight, dark: s.customDark };
  const t = BOARD_THEMES.find((b) => b.id === s.boardTheme) ?? BOARD_THEMES[0];
  return { light: t.light, dark: t.dark };
}

// ------------------------------------------------------------------ games library

export interface SavedGame {
  id: string;
  pgn: string;
  white: string;
  black: string;
  result: string;
  date: string; // ISO
  source: "bot" | "chess.com" | "lichess" | "pgn" | "online";
  whiteElo?: string;
  blackElo?: string;
  timeControl?: string;
  /** which side the user played, if known */
  userColor?: "w" | "b";
  /** v1.7.4: how a game vs Sev ended ("checkmate", "resignation", "timeout", "agreement", ...) */
  reason?: string;
  accuracy?: { w: number; b: number };
  opening?: string;
  /** cached review, keyed by ply */
  review?: unknown;
}

const GAMES_KEY = "games";

export const gamesStore = createStore<{ games: SavedGame[]; deleted?: string[] }>(GAMES_KEY, { games: [] });

export function saveGame(g: SavedGame) {
  gamesStore.set((s) => {
    const others = s.games.filter((x) => x.id !== g.id);
    return { games: [g, ...others].slice(0, 500) };
  });
}

export function updateGame(id: string, patch: Partial<SavedGame>) {
  gamesStore.set((s) => ({ games: s.games.map((g) => (g.id === id ? { ...g, ...patch } : g)) }));
}

export function deleteGame(id: string) {
  // v1.8: remembered, so the deletion reaches the account and the other devices (lib/merge.ts)
  gamesStore.set((s) => ({ games: s.games.filter((g) => g.id !== id), deleted: [...(s.deleted ?? []), id].slice(-1000) }));
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// ------------------------------------------------------------------ puzzle progress

export interface PuzzleAttempt {
  id: string;
  rating: number;
  solved: boolean;
  date: number;
  ratingAfter: number;
}

export interface PuzzleState {
  rating: number;
  games: number;
  history: PuzzleAttempt[];
  bestRush: number;
  bestStreak: number;
  seen: string[];
  /** rating offset for rated puzzles: -600 (easiest) .. +600 (hardest) */
  difficulty: number;
  _ts?: Stamps;
}

export const puzzleStore = createStore<PuzzleState>("puzzles", {
  rating: 1200,
  games: 0,
  history: [],
  bestRush: 0,
  bestStreak: 0,
  seen: [],
  difficulty: 0,
}, { stamp: true });

// ------------------------------------------------------------------ play preferences

export interface PlayPrefs {
  elo: number;
  color: "w" | "b" | "random";
  time: string; // "none" or "min+inc"
  takebacks: boolean;
  hints: boolean;
  botResigns: boolean;
  stats: { [elo: string]: { w: number; d: number; l: number } };
  /** your own rating from games vs Sev */
  rating: number;
  ratingGames: number;
  /** m: the player's own moves in that game (v1.7.4; older entries have none) */
  ratingHistory: { t: number; r: number; opp: number; s: number; m?: number }[];
  /** v1.7: the move list in games (hidden with its X, back with the small "Moves" button) */
  showMoves: boolean;
  /** v1.8.4: the answer to "How well do you play chess?" (100..2100; shown by name only) */
  skill?: number;
  /** v1.8.4: the Home card was closed without an answer */
  skillDismissed?: boolean;
  /** v1.8.2: Sev's level follows your chess.com rating until you pick one (false once you do) */
  eloAuto?: boolean;
  _ts?: Stamps;
}

export const playStore = createStore<PlayPrefs>("play", {
  elo: 1000, // v1.10.2: the same as the starting rating below (the skill question sets both)
  color: "random",
  time: "none",
  takebacks: true,
  hints: false,
  botResigns: true,
  stats: {},
  rating: 1000,
  ratingGames: 0,
  ratingHistory: [],
  showMoves: true,
}, { stamp: true });

/** short label for where a saved game came from */
export const SOURCE_TAG: Record<SavedGame["source"], string> = { bot: "Sev", "chess.com": "chess.com", lichess: "lichess", pgn: "PGN", online: "Online" };
