// v1.8 sync: lessons, puzzle rating + history, openings trainer, achievements/XP, Sev games and settings follow the
// account. Offline first: the app keeps working on this device's copy; changes are pushed a few seconds after they
// happen, when the connection comes back, and every few minutes. Every sync merges (lib/merge.ts), so nothing is lost.
import { useSyncExternalStore } from "react";
import { onUserChange } from "./account.ts";
import { forAccount, hasGuestProgress, mergeKey, SYNC_KEYS, type SyncKey } from "./merge.ts";
import { load, onSave, storeFor } from "./store.ts";
import { supa } from "./supa.ts";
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

async function syncOnce(keys: SyncKey[]) {
  const s = await supa();
  const uid = user!;
  const { data, error } = await s.from("user_data").select("key, value, version").eq("user_id", uid).in("key", keys);
  if (error) throw error;
  const remote = new Map<string, { value: Obj; version: number }>((data ?? []).map((r: Obj) => [r.key, { value: r.value, version: r.version }]));
  let conflict = false;
  for (const k of keys) {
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
  running = (async () => {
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
          await replaceWithAccount();
        } else {
          await syncOnce([...SYNC_KEYS]);
          if (guest) toast(t("Your progress from this device was added to your account"));
        }
        localStorage.setItem(OWNER, user!);
        first = true;
      }
      if (!first) {
        const keys = all ? [...SYNC_KEYS] : [...dirty];
        dirty.clear();
        if (keys.length) await syncOnce(keys);
      }
      for (let i = 0; again && i < 3; i++) {
        again = false;
        await syncOnce([...SYNC_KEYS]);
      }
      setSt({ status: "synced", last: Date.now() });
    } catch {
      setSt({ status: navigator.onLine ? "error" : "offline" });
    } finally {
      running = null;
    }
  })();
  return running;
}

async function replaceWithAccount() {
  const s = await supa();
  const { data, error } = await s.from("user_data").select("key, value").eq("user_id", user!);
  if (error) throw error;
  const remote = new Map<string, Obj>((data ?? []).map((r: Obj) => [r.key, r.value]));
  for (const k of SYNC_KEYS) {
    const r = remote.get(k);
    if (k === "settings") {
      if (r) applyLocal(k, mergeKey(k, {}, r));
    } else {
      applying = true;
      try {
        storeFor(k)?.replace(r ? mergeKey(k, {}, r) : {});
      } finally {
        applying = false;
      }
    }
  }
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
  clearInterval(interval);
  window.removeEventListener("online", onOnline);
  document.removeEventListener("visibilitychange", onVisible);
  if (!id) {
    setSt({ status: "off" });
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

/** signing out: this device keeps the data (it stays this account's until another account signs in) */
export function forgetOwner() {
  localStorage.removeItem(OWNER);
}
