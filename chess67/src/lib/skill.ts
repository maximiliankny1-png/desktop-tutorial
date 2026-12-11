// v1.8.4 "How well do you play chess?" on the first start (website: a small card on Home; apps: a step of the quick
// setup, and the same card if the setup was skipped). The pick sets Sev's starting level and the starting Sev rating.
// Names only on screen, never the numbers. A linked chess.com rating still wins (lib/myRating.ts autoSevLevel).
import { tx } from "./i18n.ts";
import { playStore } from "./store.ts";

export const SKILLS = [
  { elo: 100, name: tx("Complete beginner") },
  { elo: 400, name: tx("Decent chesser") },
  { elo: 800, name: tx("Knows the game") },
  { elo: 1200, name: tx("Intermediate") },
  { elo: 1800, name: tx("Advanced") },
  { elo: 2100, name: tx("Expert") },
] as const;

/** Sev's lowest level (v1.8.4: was 250) */
export const SEV_MIN = 100;

/** what a pick changes: Sev's level (unless the player set one), the rating (only before the first rated game) */
export function skillPatch(p: { ratingGames: number; eloAuto?: boolean }, elo: number): { skill: number; elo?: number; rating?: number } {
  return { skill: elo, ...(p.eloAuto === false ? {} : { elo }), ...(p.ratingGames > 0 ? {} : { rating: elo }) };
}

export function setSkill(elo: number) {
  playStore.set(skillPatch(playStore.get(), elo));
}

/** the Home card shows until the player picks a level or (guests) dismisses it */
export const skillAsked = (p: { skill?: number; skillDismissed?: boolean }) => p.skill != null || !!p.skillDismissed;
