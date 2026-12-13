// v1.9.0 Chess 67 Plus. The server is the source of truth: `subscriptions` (written only by the paddle-webhook /
// play-verify edge functions and redeem_promo) and `app_config.plus_live`. The client only reads them.
// While PLUS_LIVE is off (the default) nothing is limited and no price is shown: everything stays free.
import { useSyncExternalStore } from "react";
import { ONLINE, supa } from "./supa.ts";
import { accountState, onAccount, onUserChange } from "./account.ts";
import { t, tx } from "./i18n.ts";

export const PRICES = { monthly: { eur: 2.99 }, yearly: { eur: 19.99 } } as const;
export type Plan = keyof typeof PRICES;
/** free daily allowances (local midnight) */
import { FREE_PUZZLES, FREE_REVIEWS, isUnlocked, localDay, puzzleAllowed, reviewAllowed, usageFor, type Usage } from "./plusRules.ts";
export { FREE_PUZZLES, FREE_REVIEWS, localDay, puzzleAllowed, reviewAllowed, type Usage };

/** what Plus adds (the limit card, the Plus page) */
export const PLUS_FEATURES = [
  tx("Unlimited puzzles"),
  tx("Unlimited Game Reviews with Coach Ellis's full explanations"),
  tx("Puzzles from your own mistakes"),
  tx("Lesson key points and exams"),
  tx("Openings trainer drills on every line"),
  tx("Stats and progress charts"),
  tx("No ads"),
];

export type Feature = "puzzles" | "review" | "coach" | "mistakes" | "keypoints" | "exam" | "openings" | "stats";

export interface PlusSub {
  source: "paddle" | "play" | "promo" | "dev";
  plan: "monthly" | "yearly" | "promo" | "forever";
  status: "active" | "canceled" | "past_due" | "ended";
  current_period_end: string | null;
  customer_id: string | null;
  product_id: string | null;
}
export interface PlusState {
  /** server flags (app_config) */
  live: boolean;
  adsLive: boolean;
  /** this account has Plus right now (server) */
  plus: boolean;
  dev: boolean;
  sub: PlusSub | null;
  loaded: boolean;
}

const CONFIG_KEY = "c67-config"; // last known flags, for offline starts
const PLUS_KEY = "c67-plus"; // last known Plus state of the signed-in player (removed with the player)
/** test builds only (VITE_PLUS_TEST=1): localStorage c67-test-plus-live=1 forces the flag on for screenshots/tests */
const TEST = import.meta.env?.VITE_PLUS_TEST === "1";

function readJson<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? { ...d, ...JSON.parse(v) } : d;
  } catch {
    return d;
  }
}
let st: PlusState = {
  ...readJson(CONFIG_KEY, { live: false, adsLive: false }),
  ...readJson(PLUS_KEY, { plus: false, dev: false, sub: null as PlusSub | null }),
  loaded: false,
};
const subs = new Set<() => void>();
function set(p: Partial<PlusState>) {
  st = { ...st, ...p };
  subs.forEach((f) => f());
}
export const plusState = () => st;
export function usePlus(): PlusState {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => st,
  );
}
export function onPlus(f: () => void) {
  subs.add(f);
  return () => subs.delete(f);
}

/** the flag as the app uses it (a test build may force it on) */
export function plusLive(s: Pick<PlusState, "live"> = st): boolean {
  if (TEST && typeof localStorage !== "undefined" && localStorage.getItem("c67-test-plus-live") === "1") return true;
  return s.live;
}
/** Plus features open for this player: everyone while PLUS_LIVE is off, else Plus holders */
export function unlocked(s: PlusState = st): boolean {
  return isUnlocked(plusLive(s), s.plus);
}
export function useUnlocked(): boolean {
  return unlocked(usePlus());
}

/** server flags: on start and every 30 min */
export async function loadConfig() {
  if (!ONLINE) return;
  try {
    const db = await supa();
    const { data, error } = await db.from("app_config").select("key, value");
    if (error || !data) return;
    const v = Object.fromEntries(data.map((r: { key: string; value: unknown }) => [r.key, r.value]));
    const cfg = { live: v.plus_live === true, adsLive: v.ads_live === true };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    set(cfg);
  } catch {
    /* offline: keep the last known flags */
  }
}

/** the signed-in player's Plus state (my_plus); guests have none */
export async function refreshPlus() {
  if (!ONLINE || !accountState().user) {
    localStorage.removeItem(PLUS_KEY);
    return set({ plus: false, dev: false, sub: null, loaded: true });
  }
  try {
    const db = await supa();
    const { data, error } = await db.rpc("my_plus");
    if (error || !data) return set({ loaded: true });
    const p = { plus: !!data.plus, dev: !!data.dev, sub: (data.sub as PlusSub) ?? null };
    localStorage.setItem(PLUS_KEY, JSON.stringify(p));
    set({ ...p, loaded: true });
  } catch {
    set({ loaded: true });
  }
}

let started = false;
export function initPlus() {
  if (started) return;
  started = true;
  void loadConfig();
  void refreshPlus();
  onUserChange(() => void refreshPlus());
  let last = accountState().profile?.id;
  onAccount(() => {
    const id = accountState().profile?.id;
    if (id !== last) {
      last = id;
      void refreshPlus();
    }
  });
  setInterval(() => void loadConfig(), 30 * 60_000);
  // after a checkout in another window: re-check when the player comes back
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && accountState().user) void refreshPlus();
  });
}

// ------------------------------------------------------------------ daily limits (local midnight)
const USAGE_KEY = "c67:usage";
export function readUsage(now = new Date()): Usage {
  return usageFor(readJson<Usage>(USAGE_KEY, { day: "", puzzles: 0, reviews: [] }), now);
}
function writeUsage(u: Usage) {
  try {
    localStorage.setItem(USAGE_KEY, JSON.stringify(u));
  } catch {
    /* ignore */
  }
  set({}); // re-render readers
}

/** a puzzle may start (checked BEFORE it loads, never in the middle of one) */
export const canStartPuzzle = (now = new Date()) => puzzleAllowed(readUsage(now), unlocked());
/** counts a started puzzle (Rated, Themes, My mistakes, Rush, Streak; not the daily puzzle) */
export function countPuzzle(now = new Date()) {
  if (!plusLive()) return;
  const u = readUsage(now);
  writeUsage({ ...u, puzzles: u.puzzles + 1 });
}
export const puzzlesLeft = (now = new Date()) => Math.max(0, FREE_PUZZLES - readUsage(now).puzzles);
export const canReview = (gameId: string, now = new Date()) => reviewAllowed(readUsage(now), unlocked(), gameId);
export function countReview(gameId: string, now = new Date()) {
  if (!plusLive()) return;
  const u = readUsage(now);
  if (!u.reviews.includes(gameId)) writeUsage({ ...u, reviews: [...u.reviews, gameId] });
}

// ------------------------------------------------------------------ prices
/** the price shown: Paddle's localised preview when available, else euros */
export function priceLabel(plan: Plan, local?: string | null): string {
  if (local) return local;
  return `€${PRICES[plan].eur.toFixed(2)}`;
}
export const planLabel = (plan: Plan) => (plan === "monthly" ? t("per month") : t("per year"));

/** the end of the current period, for "Plus until ..." */
export function plusUntil(s: PlusState = st): string | null {
  return s.sub?.current_period_end ?? null;
}
