// v1.10.2: is a game being played right now? The update popup waits for it to end.
import { lichessPlaying } from "./lichess.ts";
import { activeLiveGame } from "./online.ts";
import { load } from "./store.ts";

let sevPlaying = false;
/** Play page: a game vs Sev is on the board and not over */
export const setSevPlaying = (on: boolean) => void (sevPlaying = on);

export function gameInProgress(): boolean {
  if (sevPlaying || activeLiveGame() || lichessPlaying()) return true;
  // an unfinished Sev game you left (the same rule as the "Game in progress" bar, components/GameBar.tsx)
  const sev = load<{ moves: string[]; savedAt: number } | null>("current", null);
  return !!sev && sev.moves.length > 0 && Date.now() - sev.savedAt < 24 * 3600_000;
}
