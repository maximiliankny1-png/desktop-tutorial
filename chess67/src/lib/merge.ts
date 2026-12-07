// v1.8 sync: merging two copies of the same store (this device's and the account's). Keeps the best of each and
// never loses data: flags are OR-ed, bests take the max, lists are joined without duplicates. Every sync runs the
// same merge, so it doesn't matter which device was offline or which one syncs first. Pure (unit-tested).

/* eslint-disable @typescript-eslint/no-explicit-any */
type Obj = Record<string, any>;

/** the localStorage stores (c67:<key>) that follow the account */
export const SYNC_KEYS = ["courses", "puzzles", "progress", "openingTrainer", "games", "play", "settings"] as const;
export type SyncKey = (typeof SYNC_KEYS)[number];

/** settings that belong to the device, not the account */
const DEVICE_SETTINGS = ["phoneEngine", "avatarImage", "pieceSetMigrated", "uiMigrated15", "uiMigrated16", "boardMigrated14", "themeChosen", "appTheme", "uiTheme", "themeMatchDevice", "windowMode", "uiScale"];

const isObj = (x: unknown): x is Obj => !!x && typeof x === "object" && !Array.isArray(x);
const num = (x: unknown) => (typeof x === "number" && isFinite(x) ? x : 0);
function unionBy<T>(a: T[] = [], b: T[] = [], key: (x: T) => string): T[] {
  const seen = new Map<string, T>();
  for (const x of [...a, ...b]) if (!seen.has(key(x))) seen.set(key(x), x);
  return [...seen.values()];
}
const union = (a: string[] = [], b: string[] = []) => [...new Set([...a, ...b])];

function courses(l: Obj, r: Obj): Obj {
  const progress: Obj = {};
  for (const id of union(Object.keys(l.progress ?? {}), Object.keys(r.progress ?? {}))) {
    const a = l.progress?.[id] ?? {};
    const b = r.progress?.[id] ?? {};
    const p: Obj = {};
    for (const f of ["watched", "read", "practiced", "passed"]) if (a[f] || b[f]) p[f] = true;
    if (a.best != null || b.best != null) p.best = Math.max(num(a.best), num(b.best));
    const at = [a.passedAt, b.passedAt].filter((x) => typeof x === "number");
    if (at.length) p.passedAt = Math.min(...at);
    progress[id] = p;
  }
  return { ...r, ...l, progress, lastLesson: l.lastLesson ?? r.lastLesson ?? null, filter: r.filter ?? l.filter ?? "All" };
}

function puzzles(l: Obj, r: Obj): Obj {
  const busier = num(l.games) >= num(r.games) ? l : r;
  const history = unionBy<Obj>(l.history, r.history, (h) => `${h.id}|${h.date}`).sort((a, b) => num(a.date) - num(b.date)).slice(-2000);
  return {
    ...r,
    ...l,
    rating: busier.rating ?? 1200,
    games: Math.max(num(l.games), num(r.games)),
    history,
    bestRush: Math.max(num(l.bestRush), num(r.bestRush)),
    bestStreak: Math.max(num(l.bestStreak), num(r.bestStreak)),
    seen: union(l.seen, r.seen),
    difficulty: r.difficulty ?? l.difficulty ?? 0,
  };
}

function progress(l: Obj, r: Obj): Obj {
  const key = (e: Obj) => `${e.t}|${e.kind}|${e.xp}`;
  const lKeys = new Set((l.log ?? []).map(key));
  const rKeys = new Set((r.log ?? []).map(key));
  const sum = (xs: Obj[]) => xs.reduce((s, e) => s + num(e.xp), 0);
  // XP: each side plus what only the other side earned (its log entries this side doesn't have). Idempotent, and
  // safe when old entries fell off the 2000-entry log.
  const lOnly = sum((l.log ?? []).filter((e: Obj) => !rKeys.has(key(e))));
  const rOnly = sum((r.log ?? []).filter((e: Obj) => !lKeys.has(key(e))));
  const xp = Math.max(num(l.xp) + rOnly, num(r.xp) + lOnly);
  const log = unionBy<Obj>(l.log, r.log, key).sort((a, b) => num(a.t) - num(b.t)).slice(-2000);
  const unlocked: Obj = { ...(r.unlocked ?? {}) };
  for (const [k, v] of Object.entries(l.unlocked ?? {})) unlocked[k] = k in unlocked ? Math.min(num(unlocked[k]), num(v)) : v;
  const ld = l.daily ?? {};
  const rd = r.daily ?? {};
  const newer = (ld.lastSolved ?? "") >= (rd.lastSolved ?? "") ? ld : rd;
  return {
    ...r,
    ...l,
    xp,
    log,
    unlocked,
    daily: {
      streak: num(newer.streak),
      best: Math.max(num(ld.best), num(rd.best)),
      lastSolved: newer.lastSolved ?? null,
      solvedOn: union(ld.solvedOn, rd.solvedOn).sort().slice(-400),
    },
    coordsBest: Math.max(num(l.coordsBest), num(r.coordsBest)),
    openingsLearned: Math.max(num(l.openingsLearned), num(r.openingsLearned)),
  };
}

function openingTrainer(l: Obj, r: Obj): Obj {
  const cards: Obj = { ...(r.cards ?? {}) };
  for (const [k, c] of Object.entries<Obj>(l.cards ?? {})) {
    const o = cards[k];
    // the card that has been reviewed more (then the later-due one) is the one further along
    cards[k] = !o || num(c.reps) > num(o.reps) || (num(c.reps) === num(o.reps) && num(c.due) > num(o.due)) ? c : o;
  }
  const fam = l.families || r.families ? union(r.families ?? [], l.families ?? []) : null;
  return { ...l, ...r, cards, families: fam, allLines: !!(l.allLines || r.allLines) };
}

/** Sev games only (imported games can be imported again); cached reviews stay on the device. Deleted games are
 *  remembered (`deleted`), so a game removed on one device doesn't come back from another. */
function games(l: Obj, r: Obj, deletedExtra: string[] = []): Obj {
  const strip = (g: Obj) => {
    const { review: _r, ...rest } = g;
    return rest;
  };
  const deleted = union(union(l.deleted, r.deleted), deletedExtra).slice(-1000);
  const all = unionBy<Obj>((l.games ?? []).filter((g: Obj) => g.source === "bot"), (r.games ?? []).filter((g: Obj) => g.source === "bot"), (g) => g.id)
    .filter((g) => !deleted.includes(g.id))
    .map(strip)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 500);
  return { games: all, deleted };
}

function play(l: Obj, r: Obj): Obj {
  const hist = unionBy<Obj>(l.ratingHistory, r.ratingHistory, (h) => String(h.t)).sort((a, b) => num(a.t) - num(b.t)).slice(-1000);
  const last = (x: Obj) => num(x.ratingHistory?.[x.ratingHistory.length - 1]?.t);
  const latest = last(l) >= last(r) ? l : r;
  const stats: Obj = {};
  for (const elo of union(Object.keys(l.stats ?? {}), Object.keys(r.stats ?? {}))) {
    const a = l.stats?.[elo] ?? {};
    const b = r.stats?.[elo] ?? {};
    stats[elo] = { w: Math.max(num(a.w), num(b.w)), d: Math.max(num(a.d), num(b.d)), l: Math.max(num(a.l), num(b.l)) };
  }
  return { ...l, ...r, rating: latest.rating ?? 1000, ratingGames: Math.max(num(l.ratingGames), num(r.ratingGames)), ratingHistory: hist, stats };
}

/** account settings win; this device's fill the gaps; device-only settings never travel */
function settings(l: Obj, r: Obj): Obj {
  const out: Obj = { ...l, ...r };
  for (const k of DEVICE_SETTINGS) delete out[k];
  return out;
}

const MERGERS: Record<SyncKey, (l: Obj, r: Obj) => Obj> = { courses, puzzles, progress, openingTrainer, games, play, settings };

/** one store: local = this device, remote = the account (either may be missing) */
export function mergeKey(key: SyncKey, local: unknown, remote: unknown, deletedGames: string[] = []): Obj {
  const l = isObj(local) ? local : {};
  const r = isObj(remote) ? remote : {};
  if (key === "games") return games(l, r, deletedGames);
  return MERGERS[key](l, r);
}

/** what the account stores for a key: the merged value without device-only parts */
export function forAccount(key: SyncKey, value: Obj): Obj {
  if (key === "settings") return settings({}, value);
  if (key === "games") return games(value, {});
  return value;
}

export function mergeAll(local: Partial<Record<SyncKey, unknown>>, remote: Partial<Record<SyncKey, unknown>>): Record<SyncKey, Obj> {
  const out = {} as Record<SyncKey, Obj>;
  for (const k of SYNC_KEYS) out[k] = mergeKey(k, local[k], remote[k]);
  return out;
}

/** does this device hold progress worth adding to an account? */
export function hasGuestProgress(local: Partial<Record<SyncKey, unknown>>): boolean {
  const p = local.progress as Obj | undefined;
  const pz = local.puzzles as Obj | undefined;
  const g = local.games as Obj | undefined;
  const c = local.courses as Obj | undefined;
  return num(p?.xp) > 0 || num(pz?.games) > 0 || (g?.games ?? []).some((x: Obj) => x.source === "bot") || Object.keys(c?.progress ?? {}).length > 0;
}
