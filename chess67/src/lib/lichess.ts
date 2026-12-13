// v1.9.0 Play on Lichess: a Lichess account connected to Chess 67 (official API, OAuth with PKCE, Board API).
// Play happens in our UI with our board, pieces and sounds; Lichess is the server and its clocks are the truth.
// The token stays on this device (OS keychain in the desktop app, encrypted storage on Android, localStorage on the
// web), never on our server. Rules read from the official API spec (github.com/lichess-org/api, 12 Dec 2026):
//  - Board API time controls: Rapid, Classical and Correspondence only; Blitz too for direct challenges.
//  - Rate limits: one request at a time; after a 429 wait a full minute.
//  - Engine assistance or any outside help is forbidden (our fair-play lock covers Lichess games too).
import { useSyncExternalStore } from "react";
import { Chess } from "./chess.ts";
import { isAndroidApp, isTauri, WEBSITE } from "./platform.ts";
import { tx } from "./i18n.ts";

export const LICHESS = "https://lichess.org";
const CLIENT_ID = "chess-67.pages.dev";
const SCOPES = "board:play challenge:write";

import { challengeAllowed, clockAt, lichessClockOk, ndjsonSplitter, normaliseUci, replayMoves, seekAllowed, speedOf, toXFen, SEEK_TCS, CHALLENGE_TCS, type Speed } from "./lichessRules.ts";
export { challengeAllowed, clockAt, lichessClockOk, ndjsonSplitter, normaliseUci, replayMoves, seekAllowed, speedOf, toXFen, SEEK_TCS, CHALLENGE_TCS, type Speed };
export const SPEED_LABEL: Record<Speed, string> = { ultraBullet: tx("UltraBullet"), bullet: tx("Bullet"), blitz: tx("Blitz"), rapid: tx("Rapid"), classical: tx("Classical") };

// ------------------------------------------------------------------ token storage (device only)
const TOKEN_KEY = "c67-lichess-token"; // web only (not a "c67:" key: never synced, never in Export my data)
type Invoke = (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
const tauriInvoke = (): Invoke | null => (window as unknown as { __TAURI__?: { core?: { invoke: Invoke } } }).__TAURI__?.core?.invoke ?? null;
type SecretPlugin = { get(o: { key: string }): Promise<{ value: string | null }>; set(o: { key: string; value: string }): Promise<void>; remove(o: { key: string }): Promise<void> };
const androidSecret = (): SecretPlugin | null =>
  ((window as unknown as { Capacitor?: { Plugins?: Record<string, unknown> } }).Capacitor?.Plugins?.SecureStore as SecretPlugin) ?? null;

async function readToken(): Promise<string | null> {
  try {
    if (isTauri && tauriInvoke()) return ((await tauriInvoke()!("secret_get", { key: "lichess" })) as string | null) ?? null;
    if (isAndroidApp && androidSecret()) return (await androidSecret()!.get({ key: "lichess" })).value;
  } catch {
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
}
async function writeToken(v: string | null) {
  if (isTauri && tauriInvoke()) {
    await tauriInvoke()!(v ? "secret_set" : "secret_delete", v ? { key: "lichess", value: v } : { key: "lichess" });
    return;
  }
  if (isAndroidApp && androidSecret()) {
    if (v) await androidSecret()!.set({ key: "lichess", value: v });
    else await androidSecret()!.remove({ key: "lichess" });
    return;
  }
  if (v) localStorage.setItem(TOKEN_KEY, v);
  else localStorage.removeItem(TOKEN_KEY);
}

// ------------------------------------------------------------------ state
export interface LichessAccount {
  id: string;
  username: string;
  perfs: Partial<Record<Speed | "correspondence", { rating: number; games: number; prov?: boolean }>>;
}
export interface LichessChallenge {
  id: string;
  direction: "in" | "out";
  user: string;
  rating?: number;
  speed: Speed;
  rated: boolean;
  timeControl: { limit?: number; increment?: number; type: string };
  color: string;
}
export interface LichessState {
  token: string | null;
  account: LichessAccount | null;
  checked: boolean;
  challenges: LichessChallenge[];
  /** the game being played now (fair-play lock while set) */
  playing: string | null;
  seeking: boolean;
  error: string | null;
}
let st: LichessState = { token: null, account: null, checked: false, challenges: [], playing: null, seeking: false, error: null };
const subs = new Set<() => void>();
function set(p: Partial<LichessState>) {
  st = { ...st, ...p };
  subs.forEach((f) => f());
}
export const lichessState = () => st;
export const subscribeLichess = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};
export function useLichess(): LichessState {
  return useSyncExternalStore(subscribeLichess, () => st);
}
/** a Lichess game in progress: engine, hints, Sev, analysis, review and explorer are locked (like our live games) */
export const lichessPlaying = () => st.playing;

// ------------------------------------------------------------------ requests (one at a time; a 429 waits a minute)
let chain: Promise<unknown> = Promise.resolve();
let blockedUntil = 0;
export async function api<T = unknown>(path: string, init: RequestInit = {}, token = st.token): Promise<T> {
  const run = async () => {
    const wait = blockedUntil - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    const r = await fetch(LICHESS + path, { ...init, headers: { ...(init.headers ?? {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
    if (r.status === 429) {
      blockedUntil = Date.now() + 60_000;
      throw new Error("rate_limited");
    }
    if (r.status === 401) {
      void disconnect(false);
      throw new Error("unauthorized");
    }
    if (!r.ok) {
      const j = await r.json().catch(() => null);
      throw new Error((j as { error?: string } | null)?.error ?? `http_${r.status}`);
    }
    const ct = r.headers.get("content-type") ?? "";
    return (ct.includes("application/json") ? r.json() : r.text()) as Promise<T>;
  };
  const p = chain.then(run, run);
  chain = p.catch(() => {});
  return p as Promise<T>;
}
const form = (o: Record<string, string | number | boolean | undefined>) => {
  const f = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined) f.set(k, String(v));
  return { method: "POST", body: f, headers: { "Content-Type": "application/x-www-form-urlencoded" } } as RequestInit;
};

/** v1.9.2: a player's recent games (NDJSON with PGN). Goes through the same one-at-a-time queue (429 = "rate_limited").
 * v1.9.3: Lichess answers 404 to anonymous exports, so it needs the connected account's token ("not_connected"). */
export async function userGames(username: string): Promise<Record<string, any>[]> {
  if (!st.token) throw new Error("not_connected");
  const text = await api<string>(`/api/games/user/${encodeURIComponent(username)}?max=30&pgnInJson=true&clocks=true&opening=true`, { headers: { Accept: "application/x-ndjson" } });
  const out: Record<string, any>[] = [];
  const feed = ndjsonSplitter((o) => out.push(o));
  feed(text + "\n");
  return out;
}

/** is there a Lichess player of this name? (unsure, e.g. offline: true) */
export const userExists = (username: string) =>
  api(`/api/user/${encodeURIComponent(username)}`).then(
    () => true,
    (e: Error) => !(e.message === "http_404" || e.message === "Not found"),
  );

/** an ndjson stream (outside the one-at-a-time queue: streams stay open) */
export async function stream(path: string, onObj: (o: Record<string, unknown>) => void, signal: AbortSignal, init: RequestInit = {}): Promise<void> {
  const r = await fetch(LICHESS + path, { ...init, signal, headers: { ...(init.headers ?? {}), Authorization: `Bearer ${st.token}` } });
  if (r.status === 429) {
    blockedUntil = Date.now() + 60_000;
    throw new Error("rate_limited");
  }
  if (!r.ok || !r.body) throw new Error(`http_${r.status}`);
  const reader = r.body.getReader();
  const dec = new TextDecoder();
  const feed = ndjsonSplitter(onObj);
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    feed(dec.decode(value, { stream: true }));
  }
}

// ------------------------------------------------------------------ OAuth with PKCE
const VERIFIER = "c67-lichess-verifier";
const STATE = "c67-lichess-state";
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const random = (n = 32) => b64url(crypto.getRandomValues(new Uint8Array(n)));
/** where Lichess sends the player back: the page itself (web, desktop webview), or an App Link (Android) */
export const redirectUri = () => (isAndroidApp ? `${WEBSITE}/auth/callback/lichess` : `${location.origin}/`);

export async function connect(back: "lichess" | "import" = "lichess") {
  const verifier = random(48);
  const state = random(16);
  localStorage.setItem(VERIFIER, verifier);
  localStorage.setItem(STATE, state);
  sessionStorage.setItem("c67-lichess-open", back); // back on the page that asked, after the round trip
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
  const q = new URLSearchParams({ response_type: "code", client_id: CLIENT_ID, redirect_uri: redirectUri(), code_challenge_method: "S256", code_challenge: challenge, scope: SCOPES, state });
  const url = `${LICHESS}/oauth?${q}`;
  if (isAndroidApp) window.open(url, "_system"); // the App Link brings the code back (appUrlOpen)
  else location.assign(url); // web + desktop: this window goes to Lichess and comes back with ?code=
}

/** handles ?code=&state= (or ?error=) from Lichess; true if the URL was a Lichess answer */
export async function handleLichessRedirect(href: string): Promise<boolean> {
  const u = new URL(href);
  const code = u.searchParams.get("code");
  const state = u.searchParams.get("state");
  const err = u.searchParams.get("error");
  const mine = state && state === localStorage.getItem(STATE);
  if (!mine && !(err && localStorage.getItem(STATE))) return false;
  if (!isAndroidApp) history.replaceState(null, "", "/");
  const verifier = localStorage.getItem(VERIFIER);
  localStorage.removeItem(STATE);
  localStorage.removeItem(VERIFIER);
  if (err || !code || !verifier) {
    set({ error: err === "access_denied" ? "denied" : "failed" });
    return true;
  }
  try {
    const r = await fetch(`${LICHESS}/api/token`, form({ grant_type: "authorization_code", code, code_verifier: verifier, redirect_uri: redirectUri(), client_id: CLIENT_ID }));
    const j = (await r.json()) as { access_token?: string };
    if (!j.access_token) throw new Error("no token");
    await writeToken(j.access_token);
    set({ token: j.access_token, error: null });
    await loadAccount();
  } catch {
    set({ error: "failed" });
  }
  return true;
}

/** Disconnect: revokes the token at Lichess (DELETE /api/token) and forgets it here */
export async function disconnect(revoke = true) {
  const tok = st.token;
  stopEvents();
  set({ token: null, account: null, challenges: [], playing: null });
  await writeToken(null);
  if (revoke && tok) await fetch(`${LICHESS}/api/token`, { method: "DELETE", headers: { Authorization: `Bearer ${tok}` } }).catch(() => {});
}

export async function loadAccount() {
  if (!st.token) return set({ checked: true });
  try {
    const a = await api<LichessAccount>("/api/account");
    set({ account: { id: a.id, username: a.username, perfs: a.perfs ?? {} }, checked: true });
    startEvents();
  } catch {
    set({ checked: true });
  }
}

let started = false;
export async function initLichess() {
  if (started) return;
  started = true;
  const tok = await readToken();
  set({ token: tok });
  if (await handleLichessRedirect(location.href).catch(() => false)) return;
  if (tok) await loadAccount();
  else set({ checked: true });
}

// ------------------------------------------------------------------ incoming events: challenges, game starts
let events: AbortController | null = null;
const gameStartSubs = new Set<(id: string) => void>();
export const onLichessGameStart = (f: (id: string) => void) => {
  gameStartSubs.add(f);
  return () => gameStartSubs.delete(f);
};
function toChallenge(c: Record<string, any>, dir: "in" | "out"): LichessChallenge {
  const other = dir === "in" ? c.challenger : c.destUser;
  return { id: c.id, direction: dir, user: other?.name ?? other?.id ?? "?", rating: other?.rating, speed: c.speed, rated: !!c.rated, timeControl: c.timeControl ?? { type: "unlimited" }, color: c.color };
}
export function startEvents() {
  if (events || !st.token) return;
  const ac = new AbortController();
  events = ac;
  const me = () => st.account?.id;
  void stream(
    "/api/stream/event",
    (e) => {
      const ty = e.type as string;
      const c = e.challenge as Record<string, any> | undefined;
      if (ty === "challenge" && c) {
        const dir = c.challenger?.id === me() ? "out" : "in";
        set({ challenges: [...st.challenges.filter((x) => x.id !== c.id), toChallenge(c, dir)] });
      } else if ((ty === "challengeCanceled" || ty === "challengeDeclined") && c) {
        set({ challenges: st.challenges.filter((x) => x.id !== c.id) });
      } else if (ty === "gameStart") {
        const g = e.game as { gameId?: string; id?: string; compat?: { board?: boolean } };
        const id = g.gameId ?? g.id;
        if (id && g.compat?.board !== false) {
          set({ seeking: false, challenges: st.challenges.filter((x) => x.id !== id) });
          gameStartSubs.forEach((f) => f(id));
        }
      } else if (ty === "gameFinish") {
        const g = e.game as { gameId?: string };
        if (g.gameId && st.playing === g.gameId) set({ playing: null });
      }
    },
    ac.signal,
  )
    .catch(() => {})
    .finally(() => {
      if (events === ac) {
        events = null;
        // reconnect after a drop (not after Disconnect)
        if (st.token && !ac.signal.aborted) setTimeout(startEvents, 5000);
      }
    });
}
function stopEvents() {
  events?.abort();
  events = null;
}

// ------------------------------------------------------------------ actions
let seekAbort: AbortController | null = null;
/** quick pairing: a real-time seek stays open while the request is open (Board API: Rapid / Classical only) */
export async function seek(minutes: number, inc: number, rated: boolean): Promise<string | null> {
  if (!seekAllowed(minutes * 60, inc)) return "time_control";
  cancelSeek();
  const ac = new AbortController();
  seekAbort = ac;
  set({ seeking: true, error: null });
  try {
    await stream("/api/board/seek", () => {}, ac.signal, form({ time: minutes, increment: inc, rated }));
  } catch (e) {
    if (!ac.signal.aborted) {
      set({ seeking: false });
      return (e as Error).message;
    }
  }
  if (seekAbort === ac) set({ seeking: false });
  return null;
}
export function cancelSeek() {
  seekAbort?.abort();
  seekAbort = null;
  set({ seeking: false });
}
export async function challengeUser(
  username: string,
  minutes: number,
  inc: number,
  rated: boolean,
  color: "random" | "white" | "black",
  variant: "standard" | "chess960" | "fromPosition" = "standard",
  fen: string | null = null,
): Promise<string | null> {
  // v1.9.1: any clock Lichess allows (custom times), Chess960 and custom positions (a set position is never rated there)
  const base = Math.round(minutes * 60);
  if (!lichessClockOk(base, inc)) return "time_control";
  if (!/^[A-Za-z0-9_-]{2,30}$/.test(username)) return "no_such_user";
  const params: Record<string, string | number | boolean> = { rated: fen ? false : rated, "clock.limit": base, "clock.increment": inc, color, variant };
  if (fen) params.fen = toXFen(fen);
  try {
    const r = await api<{ id?: string; challenge?: Record<string, any> }>(`/api/challenge/${encodeURIComponent(username)}`, form(params));
    const c = r.challenge ?? (r as Record<string, any>);
    if (c?.id) set({ challenges: [...st.challenges.filter((x) => x.id !== c.id), toChallenge(c, "out")] });
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}
export const acceptChallenge = (id: string) => api(`/api/challenge/${id}/accept`, { method: "POST" }).then(() => null, (e: Error) => e.message);
export const declineChallenge = (id: string, reason = "generic") =>
  api(`/api/challenge/${id}/decline`, form({ reason })).then(
    () => set({ challenges: st.challenges.filter((x) => x.id !== id) }),
    () => {},
  );
export const cancelChallenge = (id: string) =>
  api(`/api/challenge/${id}/cancel`, { method: "POST" }).then(
    () => set({ challenges: st.challenges.filter((x) => x.id !== id) }),
    () => {},
  );
export const setPlaying = (id: string | null) => set({ playing: id });

export const gameApi = {
  move: (id: string, uci: string) => api(`/api/board/game/${id}/move/${uci}`, { method: "POST" }),
  resign: (id: string) => api(`/api/board/game/${id}/resign`, { method: "POST" }),
  abort: (id: string) => api(`/api/board/game/${id}/abort`, { method: "POST" }),
  draw: (id: string, yes: boolean) => api(`/api/board/game/${id}/draw/${yes ? "yes" : "no"}`, { method: "POST" }),
  takeback: (id: string, yes: boolean) => api(`/api/board/game/${id}/takeback/${yes ? "yes" : "no"}`, { method: "POST" }),
  claimVictory: (id: string) => api(`/api/board/game/${id}/claim-victory`, { method: "POST" }),
  chat: (id: string, text: string) => api(`/api/board/game/${id}/chat`, form({ room: "player", text: text.slice(0, 140) })),
};

/** a finished Lichess game as PGN for My games (then Game Review) */
export function lichessPgn(g: { id: string; white: string; black: string; whiteRating?: number; blackRating?: number; initialFen: string; moves: string; result: string; createdAt: number; clock?: { initial: number; increment: number } }): string {
  const c = g.initialFen && g.initialFen !== "startpos" ? new Chess(g.initialFen) : new Chess();
  const { uci } = replayMoves(g.initialFen, g.moves);
  for (const u of uci) c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  const d = new Date(g.createdAt);
  c.setHeader("Event", "Lichess game");
  c.setHeader("Site", `${LICHESS}/${g.id}`);
  c.setHeader("Date", `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`);
  c.setHeader("White", g.white);
  c.setHeader("Black", g.black);
  c.setHeader("Result", g.result);
  if (g.whiteRating) c.setHeader("WhiteElo", String(g.whiteRating));
  if (g.blackRating) c.setHeader("BlackElo", String(g.blackRating));
  if (g.clock) c.setHeader("TimeControl", `${g.clock.initial / 1000}+${g.clock.increment / 1000}`);
  return c.pgn();
}
