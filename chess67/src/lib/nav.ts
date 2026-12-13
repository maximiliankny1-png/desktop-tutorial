import { useSyncExternalStore } from "react";

export type Page = "home" | "courses" | "play" | "puzzles" | "learn" | "analysis" | "editor" | "coords" | "achievements" | "import" | "library" | "settings" | "more" | "online" | "friends" | "account" | "plus" | "lichess";

export interface NavState {
  page: Page;
  /** analysis: open a saved game / pgn / fen */
  params?: { gameId?: string; pgn?: string; fen?: string; moves?: string[]; review?: boolean; tab?: string; section?: string; coach?: string; lesson?: string; elo?: number; color?: "w" | "b"; key?: number; user?: string; mode?: string; resume?: boolean };
}

let state: NavState = { page: "home" };
const subs = new Set<() => void>();

export function navigate(page: Page, params?: NavState["params"]) {
  state = { page, params: params ? { ...params, key: Date.now() } : undefined };
  subs.forEach((f) => f());
}

export function useNav(): NavState {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state,
  );
}
