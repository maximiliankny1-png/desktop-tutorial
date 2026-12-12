// v1.9.0 Plus rules with no dependencies (tested in Node: scripts/test-v190-unit.ts).
export const FREE_PUZZLES = 25;
export const FREE_REVIEWS = 2;

/** local calendar day, e.g. 2026-12-12 (the free allowances reset at local midnight) */
export function localDay(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export interface Usage {
  day: string;
  puzzles: number;
  reviews: string[]; // game ids reviewed in full today (opening the same review again is free)
}
/** today's usage from what was stored (another day = a fresh start) */
export function usageFor(stored: Partial<Usage> | null, now = new Date()): Usage {
  const day = localDay(now);
  return stored && stored.day === day ? { day, puzzles: stored.puzzles ?? 0, reviews: stored.reviews ?? [] } : { day, puzzles: 0, reviews: [] };
}
/** Plus features open: everyone while PLUS_LIVE is off, else Plus holders */
export const isUnlocked = (live: boolean, plus: boolean) => !live || plus;
/** may another puzzle start today? (checked before it loads, never in the middle of one) */
export function puzzleAllowed(u: Usage, open: boolean): boolean {
  return open || u.puzzles < FREE_PUZZLES;
}
export function reviewAllowed(u: Usage, open: boolean, gameId: string): boolean {
  return open || u.reviews.includes(gameId) || u.reviews.length < FREE_REVIEWS;
}
/** ad spaces show only to free players, and only once PLUS_LIVE is on (nothing changes while it's off) */
export function adsShown(s: { live: boolean; plus: boolean }): boolean {
  return s.live && !s.plus;
}
/** pages where our one Plus pop-up may appear: never a game, puzzle, lesson, exam or review in progress */
export const CALM_PAGES = ["home", "more", "library", "achievements", "settings", "friends"];
/** the pop-up: at most once per launch, never on the first launch, never mid-game, not while snoozed (7 days) */
export function popupAllowed(o: { launches: number; shown: boolean; until: number; now: number; page: string; live: boolean; plus: boolean; inGame: boolean }): boolean {
  return o.live && !o.plus && o.launches > 1 && !o.shown && o.now >= o.until && CALM_PAGES.includes(o.page) && !o.inGame;
}
