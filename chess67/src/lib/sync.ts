// v1.8 sync: lessons, puzzle rating + history, openings trainer, achievements/XP, Sev games and settings follow the
// account. Offline first: the app keeps working on this device's copy; changes are pushed a few seconds after they
// happen, when the connection comes back, and every few minutes. Every sync merges (lib/merge.ts), so nothing is lost.
import { useSyncExternalStore } from "react";
import { onUserChange } from "./account.ts";
import { KEEP_ON_RESET, forAccount, hasGuestProgress, mergeKey, SYNC_KEYS, type SyncKey } from "./merge.ts";
import { load, onSave, storeFor } from "./store.ts";
import { hasStoredSession, supa } from "./supa.ts";
import { toast } from "./toast.ts";
import { t } from "./i18n.ts";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Obj = Record<string, any>;

/** whose data this device holds: null = guest data (never synced) */
const OWNER = "c67-sync-owner";
const owner = () => localStorage.getItem(OWNER);

export interface SyncState {
  status: "off" | "syncing" | "synced" | "offline" | "error";
  last: number;
}
let st: SyncState = { status: "off", last: 0 };
const subs = new Set<() => void>();
const setSt = (p: Partial<SyncState>) => {
  st = { ...st, ...p };
  subs.forEach((f) => f());
};
export function useSync(): SyncState {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => st,
  );
}

let user: string | null = null;
let timer: number | undefined;
let interval: number | undefined;
let running: Promise<void> | null = null;
let again = false;
const dirty = new Set<SyncKey>();
let applying = false;
/** v1.8.4: bumped on every account change. A sync still running for the previous player (one started during a
 *  sign-out could hang forever and block every later sync) is dropped and can't write anything. */
let gen = 0;
class Stale extends Error {}
const live = (g: number) => {
  if (g !== gen) throw new Stale();
};

const localValue = (k: SyncKey): Obj => (storeFor(k)?.get() as Obj) ?? load<Obj>(k, {});

/** writes a merged value into this device's store, keeping what never travels (imported games, reviews, device settings) */
function applyLocal(k: SyncKey, merged: Obj) {
  const cur = localValue(k);
  let next: Obj = merged;
  if (k === "settings") {
    next = { ...cur, ...merged };
    // device-only settings keep their own change times (the account copy never has them)
    if (cur._ts || merged._ts) next._ts = { ...(cur._ts ?? {}), ...(merged._ts ?? {}) };
    // the interface language switches on the next start (changing it reloads the app)
    next.language = cur.language ?? merged.language;
  } else if (k === "games") {
    const reviews = new Map<string, unknown>((cur.games ?? []).filter((g: Obj) => g.review).map((g: Obj) => [g.id, g.review]));
    const others = (cur.games ?? []).filter((g: Obj) => g.source !== "bot" && !(merged.deleted ?? []).includes(g.id));
    const games = [...merged.games.map((g: Obj) => (reviews.has(g.id) ? { ...g, review: reviews.get(g.id) } : g)), ...others]
      .sort((a: Obj, b: Obj) => String(b.date).localeCompare(String(a.date)))
      .slice(0, 500);
    next = { games, deleted: merged.deleted };
  }
  if (JSON.stringify(next) === JSON.stringify(cur)) return;
  applying = true;
  try {
    storeFor(k)?.replace(next);
  } finally {
    applying = false;
  }
}

async function syncOnce(keys: SyncKey[], g = gen) {
  const s = await supa();
  const uid = user!;
  const { data, error } = await s.from("user_data").select("key, value, version").eq("user_id", uid).in("key", keys);
  live(g);
  if (error) throw error;
  const remote = new Map<string, { value: Obj; version: number }>((data ?? []).map((r: Obj) => [r.key, { value: r.value, version: r.version }]));
  let conflict = false;
  for (const k of keys) {
    live(g);
    const r = remote.get(k);
    const merged = mergeKey(k, localValue(k), r?.value);
    applyLocal(k, merged);
    const up = forAccount(k, merged);
    if (r && JSON.stringify(up) === JSON.stringify(r.value)) continue;
    if (r) {
      const { data: u, error: e } = await s.from("user_data").update({ value: up, version: r.version + 1, updated_at: new Date().toISOString() }).eq("user_id", uid).eq("key", k).eq("version", r.version).select("key");
      if (e) throw e;
      if (!u?.length) conflict = true; // someone else (another device) wrote first: merge again
    } else {
      const { error: e } = await s.from("user_data").insert({ user_id: uid, key: k, value: up });
      if (e && e.code !== "23505") throw e;
      if (e) conflict = true;
    }
  }
  if (conflict) again = true;
}

/** sync now (all keys, or only the changed ones) */
export function syncNow(all = false): Promise<void> {
  if (!user) return Promise.resolve();
  if (running) {
    again = true;
    if (all) SYNC_KEYS.forEach((k) => dirty.add(k));
    return running;
  }
  const g = gen;
  // eslint-disable-next-line prefer-const
  let run: Promise<void> | undefined;
  run = (async () => {
    await Promise.resolve(); // `running` is set before this body can finish
    if (!navigator.onLine) {
      setSt({ status: "offline" });
      return;
    }
    setSt({ status: "syncing" });
    try {
      let first = false;
      const o = owner();
      if (o !== user) {
        // first sign-in on this device: guest progress is added to the account; another account's data is replaced
        const guest = o === null && hasGuestProgress(Object.fromEntries(SYNC_KEYS.map((k) => [k, localValue(k)])));
        if (o !== null) {
          await replaceWithAccount(g);
        } else {
          await syncOnce([...SYNC_KEYS], g);
          if (guest) toast(t("Your progress from this device was added to your account"));
        }
        live(g);
        localStorage.setItem(OWNER, user!);
        first = true;
      }
      if (!first) {
        const keys = all ? [...SYNC_KEYS] : [...dirty];
        dirty.clear();
        if (keys.length) await syncOnce(keys, g);
      }
      for (let i = 0; again && i < 3; i++) {
        again = false;
        await syncOnce([...SYNC_KEYS], g);
      }
      live(g);
      setSt({ status: "synced", last: Date.now() });
    } catch (e) {
      if (!(e instanceof Stale) && g === gen) setSt({ status: navigator.onLine ? "error" : "offline" });
    } finally {
      if (running === run) running = null;
    }
  })();
  running = run;
  return run!;
}

async function replaceWithAccount(g: number) {
  const s = await supa();
  const { data, error } = await s.from("user_data").select("key, value").eq("user_id", user!);
  live(g);
  if (error) throw error;
  const remote = new Map<string, Obj>((data ?? []).map((r: Obj) => [r.key, r.value]));
  // v1.8.4: everything comes from the new account; where it has nothing, the defaults (never the last player's data).
  // 1.8.0-1.8.3 kept the previous player's settings when the account had none, and the next sync uploaded them.
  resetToDefaults();
  for (const k of SYNC_KEYS) {
    const r = remote.get(k);
    if (!r) continue;
    applying = true;
    try {
      const v = mergeKey(k, {}, r);
      storeFor(k)?.replace(k === "settings" ? { ...deviceSettings(), ...v } : v);
    } finally {
      applying = false;
    }
  }
}

/** v1.8.4: the settings that belong to this device, not to a player (window mode, size, language, appearance, ...) */
function deviceSettings(): Obj {
  const cur = localValue("settings");
  const out: Obj = {};
  const ts: Obj = {};
  for (const k of KEEP_ON_RESET) {
    if (k in cur) out[k] = cur[k];
    if (cur._ts?.[k]) ts[k] = cur._ts[k];
  }
  if (Object.keys(ts).length) out._ts = ts;
  return out;
}

/** per-player data outside the synced stores: chess.com card + rating, the unfinished Sev game, reviews, Home's daily
 *  marks, the human-moves level, and what waits for the first sign-in (country, invite, unconfirmed email) */
export const PLAYER_LOCAL = [/^c67:(chesscom|ccrating|current|homeSteps|homeCoin|homeEnterDay|humanMoves)$/, /^c67:review:/, /^c67-(pending-country|pending-invite|unconfirmed-email|account)$/];

/** v1.8.4: this device back to a new player's state: every synced store and every personal setting to the defaults,
 *  per-player keys removed. Device-only settings stay. Used on sign-out and before another account's data comes in. */
export function resetToDefaults() {
  applying = true;
  try {
    const keep = deviceSettings();
    for (const k of SYNC_KEYS) {
      if (storeFor(k)) storeFor(k)!.replace(k === "settings" ? keep : {});
      else if (k === "settings") localStorage.setItem("c67:settings", JSON.stringify(keep));
      else localStorage.removeItem("c67:" + k);
    }
    for (const k of ["chesscom", "ccrating"]) storeFor(k)?.replace({});
    const drop: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && PLAYER_LOCAL.some((re) => re.test(key))) drop.push(key);
    }
    drop.forEach((key) => localStorage.removeItem(key));
  } finally {
    applying = false;
  }
}

/** signing out: the account keeps the player's data (synced first); this device goes back to a new player's state */
export async function signedOut() {
  if (owner() === null) return;
  resetToDefaults();
  localStorage.removeItem(OWNER);
}

function schedule(ms = 4000) {
  clearTimeout(timer);
  timer = window.setTimeout(() => void syncNow(), ms);
}

const onOnline = () => void syncNow(true);
const onVisible = () => {
  if (document.visibilityState === "visible") void syncNow(true);
  else if (dirty.size) void syncNow();
};

// start / stop with the account
onUserChange((id) => {
  user = id;
  gen++;
  running = null;
  again = false;
  dirty.clear();
  clearTimeout(timer);
  clearInterval(interval);
  window.removeEventListener("online", onOnline);
  document.removeEventListener("visibilitychange", onVisible);
  if (!id) {
    setSt({ status: "off" });
    // signed out (button, another tab, an ended session): nothing of the last player stays on the device
    window.setTimeout(() => {
      if (!hasStoredSession() && owner() !== null) void signedOut();
    }, 0);
    return;
  }
  window.addEventListener("online", onOnline);
  document.addEventListener("visibilitychange", onVisible);
  interval = window.setInterval(() => void syncNow(true), 3 * 60_000);
  void syncNow(true);
});

onSave((key) => {
  if (!user || applying || !(SYNC_KEYS as readonly string[]).includes(key)) return;
  dirty.add(key as SyncKey);
  schedule();
});

/** tests: where sync stands */
export const syncDebug = () => ({ ...st, user, running: !!running, owner: owner(), dirty: [...dirty] });

/** the account is gone (deleted): same as signing out */
export function forgetOwner() {
  void signedOut();
}
