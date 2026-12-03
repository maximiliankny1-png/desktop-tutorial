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

export function save<T>(key: string, value: T) {
  try {
    localStorage.setItem("c67:" + key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable */
  }
}

export function createStore<T>(key: string, initial: T) {
  let state: T = { ...initial, ...load<Partial<T>>(key, {}) } as T;
  const subs = new Set<() => void>();
  return {
    get: () => state,
    set(patch: Partial<T> | ((s: T) => Partial<T>)) {
      const p = typeof patch === "function" ? (patch as (s: T) => Partial<T>)(state) : patch;
      state = { ...state, ...p };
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
  { id: "vinyl", name: tx("Vinyl"), light: "#e6e8d6", dark: "#5a8467" },
  { id: "green", name: tx("Green"), light: "#eeeed2", dark: "#769656" },
  { id: "brown", name: tx("Brown"), light: "#f0d9b5", dark: "#b58863" },
  { id: "blue", name: tx("Blue"), light: "#dee3e6", dark: "#8ca2ad" },
  { id: "grey", name: tx("Grey"), light: "#e8e8e8", dark: "#9a9a9a" },
  { id: "mono", name: tx("Black & White"), light: "#f0f0f0", dark: "#4a4a4a" },
  { id: "purple", name: tx("Purple"), light: "#efeaf6", dark: "#8877b7" },
  { id: "ice", name: tx("Ice"), light: "#eef5fb", dark: "#7aa6c9" },
  { id: "coral", name: tx("Coral"), light: "#f6e5d5", dark: "#d58c6e" },
];

/** Piece sets (credits and licences: public/pieces/LICENSE.md). The first one is the default. */
export const PIECE_SETS = [
  { id: "staunty", name: "Staunty", credit: "sadsnake1, CC BY-NC-SA 4.0" },
  { id: "cburnett", name: "Classic", credit: "Colin M.L. Burnett, GPLv2+" },
  { id: "maestro", name: "Maestro", credit: "sadsnake1, CC BY-NC-SA 4.0" },
  { id: "merida", name: "Merida", credit: "Armando Hernandez Marroquin, GPLv2+" },
  { id: "california", name: "California", credit: "Jerry S., CC BY-NC-SA 4.0" },
  { id: "cardinal", name: "Cardinal", credit: "sadsnake1, CC BY-NC-SA 4.0" },
  { id: "fresca", name: "Fresca", credit: "sadsnake1, CC BY-NC-SA 4.0" },
  { id: "tatiana", name: "Tatiana", credit: "sadsnake1, CC BY-NC-SA 4.0" },
  { id: "pirouetti", name: "Pirouetti", credit: "pirouetti, AGPLv3+" },
  { id: "chess67", name: "Chess 67", credit: "original Chess 67 design" },
];

/** v1.5 UI themes (everything around the board; the board itself never changes). The first is the default. */
export const UI_THEMES = [
  { id: "oxford", name: tx("Oxford Blue"), dark: false, nav: "#fcfcfd", bg: "#fcfcfd", surface: "#ffffff", text: "#14171c", accent: "#002147" },
  { id: "reading", name: tx("Reading Room"), dark: false, nav: "#2f5d46", bg: "#f4f6f3", surface: "#ffffff", text: "#1d211f", accent: "#2f5d46" },
  { id: "chapel", name: tx("Chapel"), dark: true, nav: "#1a2130", bg: "#1a2130", surface: "#222b3c", text: "#e8e6df", accent: "#e3b456" },
  { id: "exam", name: tx("Exam Schools"), dark: false, nav: "#fdfdfb", bg: "#fdfdfb", surface: "#fdfdfb", text: "#191b20", accent: "#1f3354" },
  { id: "club", name: tx("Club Room"), dark: false, nav: "#1f3d2e", bg: "#fafaf8", surface: "#ffffff", text: "#1c1f1d", accent: "#1f3d2e" },
] as const;
export type UiTheme = (typeof UI_THEMES)[number]["id"];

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
  lichessUser: string;
  botSpeed: "instant" | "fast" | "normal" | "realistic";
  /** pre-v1.5 light/dark switch, no longer used (kept so old backups import cleanly) */
  appTheme: "dark" | "light";
  /** v1.5 theme; with themeMatchDevice on, Oxford Blue in light mode and Chapel in dark mode */
  uiTheme: UiTheme;
  themeMatchDevice: boolean;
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
}

export const settingsStore = createStore<Settings>("settings", {
  boardTheme: "vinyl",
  customLight: "#eeeed2",
  customDark: "#769656",
  pieceSet: "staunty",
  coordinates: true,
  showDests: true,
  animation: true,
  sound: true,
  moveSound: "2_crisp_tock",
  volume: 0.6,
  autoQueen: false,
  reviewDepth: 14,
  analysisLines: 3,
  highlightLastMove: true,
  chessComUser: "",
  lichessUser: "",
  botSpeed: "normal",
  appTheme: "light",
  uiTheme: "oxford",
  themeMatchDevice: true,
  phoneEngine: "ask",
  language: "auto",
  music: true,
  musicVolume: 0.25,
  puzzlePremoves: false,
});

// v1.5: everyone gets Oxford Blue (following the device's dark mode) once; their own pick sticks after that
if (!settingsStore.get().uiMigrated15) settingsStore.set({ uiTheme: "oxford", themeMatchDevice: true, uiMigrated15: true });
// v1.4: the vinyl board is the new default; boards left on the old default move over once
if (!settingsStore.get().boardMigrated14)
  settingsStore.set((st) => ({ boardTheme: st.boardTheme === "green" ? "vinyl" : st.boardTheme, boardMigrated14: true }));
// v1.2: Staunty replaces the old Chess 67 set as the default (the old set stays selectable).
// Existing users move to the new default once; after that their own choice sticks.
if (!settingsStore.get().pieceSetMigrated) settingsStore.set({ pieceSet: "staunty", pieceSetMigrated: true });
if (!PIECE_SETS.some((p) => p.id === settingsStore.get().pieceSet)) settingsStore.set({ pieceSet: "staunty" });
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
  source: "bot" | "chess.com" | "lichess" | "pgn";
  whiteElo?: string;
  blackElo?: string;
  timeControl?: string;
  /** which side the user played, if known */
  userColor?: "w" | "b";
  accuracy?: { w: number; b: number };
  opening?: string;
  /** cached review, keyed by ply */
  review?: unknown;
}

const GAMES_KEY = "games";

export const gamesStore = createStore<{ games: SavedGame[] }>(GAMES_KEY, { games: [] });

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
  gamesStore.set((s) => ({ games: s.games.filter((g) => g.id !== id) }));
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
}

export const puzzleStore = createStore<PuzzleState>("puzzles", {
  rating: 1200,
  games: 0,
  history: [],
  bestRush: 0,
  bestStreak: 0,
  seen: [],
  difficulty: 0,
});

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
  ratingHistory: { t: number; r: number; opp: number; s: number }[];
}

export const playStore = createStore<PlayPrefs>("play", {
  elo: 1200,
  color: "random",
  time: "none",
  takebacks: true,
  hints: false,
  botResigns: true,
  stats: {},
  rating: 1000,
  ratingGames: 0,
  ratingHistory: [],
});

/** short label for where a saved game came from */
export const SOURCE_TAG: Record<SavedGame["source"], string> = { bot: "Sev", "chess.com": "chess.com", lichess: "lichess", pgn: "PGN" };
