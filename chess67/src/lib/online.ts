// v1.8 live games. The game lives on the server (public.games); moves and actions go through edge functions, and
// both players get every change through Realtime. The clocks shown here only count down from the server's values;
// when a clock reaches 0 the client asks the server (claim-timeout), which decides with its own clock.
import { useEffect, useReducer } from "react";
import { Chess } from "./chess.ts";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { callFn, measureServerTime, serverNow, supa } from "./supa.ts";
import { saveGame, gamesStore, type SavedGame } from "./store.ts";
import { accountState, onUserChange, refreshProfile } from "./account.ts";
import { setPlaying, tcLabel } from "./social.ts";
import { t } from "./i18n.ts";
import { acceptServer, applyLocalMove, type Pending } from "./liveMerge.ts";

export interface LiveGame {
  id: string;
  white_id: string | null;
  black_id: string | null;
  white_name: string | null;
  black_name: string | null;
  white_avatar: string | null;
  black_avatar: string | null;
  white_rating: number | null;
  black_rating: number | null;
  white_diff: number | null;
  black_diff: number | null;
  base_ms: number;
  inc_ms: number;
  tclass: "bullet" | "blitz" | "rapid" | "classical" | "chess960";
  rated: boolean;
  /** v1.9.1 */
  variant?: "standard" | "chess960" | "fromPosition";
  white_k?: number | null;
  black_k?: number | null;
  white_country?: string | null;
  black_country?: string | null;
  /** v1.8.1: rated game that ended before each side made 5 moves, so it wasn't rated (set by finish_game) */
  too_short?: boolean;
  start_fen: string;
  fen: string;
  moves: string[];
  ply: number;
  white_ms: number;
  black_ms: number;
  last_move_at: string;
  status: "active" | "finished" | "aborted";
  result: "1-0" | "0-1" | "1/2-1/2" | null;
  reason: string | null;
  draw_offer: "w" | "b" | null;
  takeback_offer: "w" | "b" | null;
  rematch_of: string | null;
  created_at: string;
}

/** the six preset chat messages (no free text: many players are kids) */
export const CHAT_PRESETS = [() => t("Good luck!"), () => t("Have fun!"), () => t("Good game!"), () => t("Well played"), () => t("Thanks"), () => t("Oops")];

export const FIRST_MOVE_MS = 30_000;
export const DISCONNECT_MS = 60_000;
/** no ping for this long = the opponent's connection is gone (they ping every 5 s) */
const LOST_MS = 15_000;

export interface LiveState {
  game: LiveGame | null;
  error: string | null;
  chat: { id: number; user_id: string | null; msg: number }[];
  seen: Record<string, number>; // user id -> last ping (server ms)
  busy: boolean;
}

/** who you are in this game */
export const myColor = (g: LiveGame | null): "w" | "b" | null => {
  const me = accountState().user?.id;
  return !g || !me ? null : g.white_id === me ? "w" : g.black_id === me ? "b" : null;
};

/** each side's time left right now, from the server values */
export function clocks(g: LiveGame, now = serverNow()): { w: number; b: number } {
  let w = g.white_ms;
  let b = g.black_ms;
  if (g.status === "active" && g.ply >= 2) {
    const used = Math.max(0, now - Date.parse(g.last_move_at));
    if (g.fen.split(" ")[1] === "w") w -= used;
    else b -= used;
  }
  return { w, b };
}

/** SAN moves + positions for the board and move list */
export function replayGame(g: LiveGame): { san: string[]; fens: string[]; chess: Chess } {
  const c = new Chess(g.start_fen);
  const san: string[] = [];
  const fens: string[] = [g.start_fen];
  for (const u of g.moves) {
    try {
      san.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san);
      fens.push(c.fen());
    } catch {
      break;
    }
  }
  return { san, fens, chess: c };
}

/** reason text for the end of a game */
export function reasonText(r: string | null): string {
  const map: Record<string, string> = {
    checkmate: t("checkmate"),
    stalemate: t("stalemate"),
    "insufficient material": t("insufficient material"),
    "threefold repetition": t("threefold repetition"),
    "50-move rule": t("the 50-move rule"),
    timeout: t("timeout"),
    "timeout vs insufficient material": t("timeout vs insufficient material"),
    resignation: t("resignation"),
    agreement: t("agreement"),
    aborted: t("game aborted"),
    "opponent left": t("opponent left"),
    "opponent left (short game)": t("opponent left (short game)"),
  };
  return (r && map[r]) || r || "";
}

const savedOnce = new Set<string>();
/** a finished live game goes into My games (source "online"), so Game Review works as for Sev games */
export function saveFinished(g: LiveGame) {
  if (g.status !== "finished" || !g.result || savedOnce.has(g.id)) return;
  savedOnce.add(g.id);
  void refreshProfile(); // the new rating and game count
  const id = "online-" + g.id;
  if (gamesStore.get().games.some((x) => x.id === id)) return;
  const { chess } = replayGame(g);
  const white = g.white_name ?? t("deleted player");
  const black = g.black_name ?? t("deleted player");
  const date = new Date(g.created_at);
  chess.setHeader("Event", "Chess 67 online");
  chess.setHeader("Site", "https://chess-67.pages.dev");
  chess.setHeader("Date", `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`);
  chess.setHeader("White", white);
  chess.setHeader("Black", black);
  chess.setHeader("Result", g.result);
  if (g.white_rating) chess.setHeader("WhiteElo", String(g.white_rating));
  if (g.black_rating) chess.setHeader("BlackElo", String(g.black_rating));
  chess.setHeader("TimeControl", `${g.base_ms / 1000}+${g.inc_ms / 1000}`);
  chess.setHeader("Termination", g.reason ?? "");
  const saved: SavedGame = {
    id,
    pgn: chess.pgn(),
    white,
    black,
    result: g.result,
    date: g.created_at,
    source: "online",
    whiteElo: g.white_rating ? String(g.white_rating) : undefined,
    blackElo: g.black_rating ? String(g.black_rating) : undefined,
    timeControl: tcLabel(g.base_ms / 1000, g.inc_ms / 1000),
    userColor: myColor(g) ?? undefined,
    reason: g.reason ?? undefined,
  };
  saveGame(saved);
}

/**
 * v1.9.1 Part B: the live game runs in a background SESSION, not in the game page. Leaving the page (Settings, Learn,
 * Friends, ...) used to unmount it: the pings stopped, so after 60 s the opponent could claim the game, and no moves
 * or clocks came in. Now the session (subscriptions, pings, clock ticks, time-out claims) keeps running until the game
 * is over; the page only shows it, and the "Game in progress" bar shows it on every other page.
 */
interface Session {
  id: string;
  s: LiveState;
  pending: Pending | null;
  bc: RealtimeChannel | null;
  subs: Set<() => void>;
  stop: () => void;
  act: LiveActions;
}
type LiveActions = {
  move(uci: string): Promise<void>;
  action(a: "resign" | "abort" | "draw-offer" | "draw-accept" | "draw-decline" | "takeback-offer" | "takeback-accept" | "takeback-decline" | "claim-disconnect"): Promise<{ error?: string; [k: string]: unknown }>;
  chat(msg: number): Promise<void>;
};
const sessions = new Map<string, Session>();
const sessionSubs = new Set<() => void>();
const notifySessions = () => sessionSubs.forEach((f) => f());

/** the session of a live game, started if needed (one per game; a finished game's session stops once nobody shows it) */
export function liveSession(id: string): Session {
  const have = sessions.get(id);
  if (have) return have;
  const s: LiveState = { game: null, error: null, chat: [], seen: {}, busy: false };
  const subs = new Set<() => void>();
  let alive = true;
  const force = () => {
    if (alive) subs.forEach((f) => f());
    notifySessions();
  };
  const sess: Session = { id, s, pending: null, bc: null, subs, stop: () => {}, act: null as unknown as LiveActions };
  let ch: RealtimeChannel | null = null;
  let bc: RealtimeChannel | null = null;
  let claimAt = 0;
  const update = (p: Partial<LiveState>) => {
    Object.assign(s, p);
    force();
  };
  /** a game state from the server: taken unless it's older than a move already on the board */
  const fromServer = (g: LiveGame): boolean => {
    if (!acceptServer(s.game, g, sess.pending, Date.now())) return false;
    if (sess.pending && g.ply >= sess.pending.ply) sess.pending = null;
    update({ game: g });
    return true;
  };
  const load = async () => {
    const db = await supa();
    const [g, c, pr] = await Promise.all([
      db.from("games").select("*").eq("id", id).maybeSingle(),
      db.from("game_chat").select("id, user_id, msg").eq("game_id", id).order("id"),
      db.from("game_presence").select("user_id, seen_at").eq("game_id", id),
    ]);
    if (!g.data) return update({ error: g.error ? t("You're offline.") : t("Game not found.") });
    const seen: Record<string, number> = {};
    for (const r of pr.data ?? []) seen[r.user_id] = Date.parse(r.seen_at);
    update({ chat: c.data ?? [], seen, error: null });
    fromServer(g.data as LiveGame);
    if ((g.data as LiveGame).status !== "active") saveFinished(g.data as LiveGame);
    else if (myColor(g.data as LiveGame)) setActiveLive(id);
  };
  void measureServerTime();
  void (async () => {
    const db = await supa();
    await load();
    if (!alive) return;
    ch = db
      .channel(`gamedb:${id}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "games", filter: `id=eq.${id}` }, (p) => {
        const g = p.new as LiveGame;
        // ignore an older update arriving after a newer one (or before our own move is stored)
        if (!fromServer(g)) return;
        if (g.status !== "active") {
          saveFinished(g);
          setPlaying(null);
          setActiveLive(null);
        } else setActiveLive(g.id);
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "game_chat", filter: `game_id=eq.${id}` }, (p) => {
        const m = p.new as { id: number; user_id: string | null; msg: number };
        if (!s.chat.some((x) => x.id === m.id)) update({ chat: [...s.chat, m] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "game_presence", filter: `game_id=eq.${id}` }, (p) => {
        const r = p.new as { user_id: string; seen_at: string };
        if (r?.user_id) update({ seen: { ...s.seen, [r.user_id]: Date.parse(r.seen_at) } });
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") void load(); // (re)connected: catch up on anything missed
      });
    // v1.9.0: the instant moves go over a PRIVATE channel `game:<id>` (Realtime Authorization: RLS on
    // realtime.messages lets only this game's two players join and send). The opponent's move straight from their
    // client (~60 ms), long before the edge function, the database and postgres_changes deliver it. Checked for
    // legality here; the server's copy confirms it. The clock uses OUR receive time, never the sender's claim.
    const { data: sess2 } = await db.auth.getSession();
    if (sess2.session) await db.realtime.setAuth(sess2.session.access_token);
    if (!alive) return;
    bc = db
      .channel(`game:${id}`, { config: { private: true, broadcast: { self: false } } })
      .on("broadcast", { event: "mv" }, ({ payload }) => {
        const m = payload as { ply: number; uci: string };
        const g = s.game;
        if (!g || g.status !== "active" || m.ply !== g.ply || typeof m.uci !== "string") return;
        const mine = myColor(g);
        if (!mine || g.fen.split(" ")[1] === mine) return; // only the opponent's move, on their turn
        const at = serverNow();
        const next = applyLocalMove(g, m.uci, at, clocks(g, at));
        if (!next) return;
        sess.pending = { ply: next.ply, at: Date.now() };
        update({ game: next });
      })
      .subscribe();
    sess.bc = bc;
  })();
  // the ping that proves you're connected (the server checks it before a disconnect win): keeps going on every page
  const ping = async () => {
    const db = await supa();
    await db.rpc("game_ping", { p_game: id });
  };
  void ping();
  setPlaying(id);
  const pingT = window.setInterval(() => void ping(), 5000);
  // v1.8.4: keep the move function warm (a cold start added a second or more to the first moves)
  const warm = () => void callFn("make-move", { warm: true }).catch(() => {});
  warm();
  const warmT = window.setInterval(warm, 120_000);
  const pollT = window.setInterval(() => void load(), 15_000); // a safety net if Realtime drops an event
  const tick = window.setInterval(() => {
    const g = s.game;
    if (!g || g.status !== "active") return;
    force();
    // a clock at 0, or a first move that doesn't come: ask the server (at most every 2 s)
    const now = serverNow();
    const c = clocks(g, now);
    const turn = g.fen.split(" ")[1] as "w" | "b";
    const firstMoveLate = g.ply < 2 && now - Date.parse(g.ply === 0 ? g.created_at : g.last_move_at) > FIRST_MOVE_MS;
    if ((c[turn] <= 0 || firstMoveLate) && now - claimAt > 2000) {
      claimAt = now;
      void callFn("claim-timeout", { game: id });
    }
  }, 100);
  sess.stop = () => {
    alive = false;
    clearInterval(pingT);
    clearInterval(warmT);
    clearInterval(pollT);
    clearInterval(tick);
    sess.bc = null;
    sessions.delete(id);
    setPlaying(null);
    void supa().then((db) => {
      if (ch) void db.removeChannel(ch);
      if (bc) void db.removeChannel(bc);
    });
    notifySessions();
  };

  sess.act = {
    /** optimistic: the move shows at once; the server's answer (via Realtime) replaces it */
    async move(uci: string) {
      const g = s.game;
      if (!g || g.status !== "active") return;
      const now = serverNow();
      const next = applyLocalMove(g, uci, now, clocks(g, now));
      if (!next) return;
      s.game = next;
      sess.pending = { ply: next.ply, at: Date.now() };
      force();
      void sess.bc?.send({ type: "broadcast", event: "mv", payload: { ply: g.ply, uci } });
      const r = await callFn("make-move", { game: id, move: uci, ply: g.ply });
      if (r.error) {
        // rejected (or no answer): the server's copy wins
        sess.pending = null;
        const db = await supa();
        const { data } = await db.from("games").select("*").eq("id", id).maybeSingle();
        if (data) s.game = data as LiveGame;
        force();
      }
    },
    async action(a) {
      s.busy = true;
      force();
      const r = await callFn("game-action", { game: id, action: a });
      s.busy = false;
      force();
      return r;
    },
    async chat(msg: number) {
      const me = accountState().user?.id;
      if (!me) return;
      const db = await supa();
      await db.from("game_chat").insert({ game_id: id, user_id: me, msg });
    },
  };
  sessions.set(id, sess);
  notifySessions();
  return sess;
}

/** the running session of your active live game (for the "Game in progress" bar), or null */
export function activeSession(): Session | null {
  const id = activeLive;
  return id ? (sessions.get(id) ?? null) : null;
}
export function subscribeSessions(f: () => void) {
  sessionSubs.add(f);
  return () => {
    sessionSubs.delete(f);
  };
}

/** the live game screen's data (the session keeps running when the page is left, while the game is on) */
export function useLiveGame(id: string) {
  const [, force] = useReducer((x: number) => x + 1, 0);
  const sess = liveSession(id);
  useEffect(() => {
    const ss = liveSession(id);
    ss.subs.add(force);
    setOnGamePage(id);
    force();
    return () => {
      ss.subs.delete(force);
      setOnGamePage(null);
      // a game that is over (or that isn't ours) needs no session once its page is closed
      const g = ss.s.game;
      if (!g || g.status !== "active" || !myColor(g)) ss.stop();
    };
  }, [id]);
  return { ...sess.s, act: sess.act };
}

/** your opponent's connection: null = fine, else ms left before you can claim */
export function opponentGone(st: LiveState, now = serverNow()): number | null {
  const g = st.game;
  if (!g || g.status !== "active") return null;
  const me = accountState().user?.id;
  const opp = g.white_id === me ? g.black_id : g.white_id;
  if (!opp) return 0;
  const seen = st.seen[opp] ?? Date.parse(g.created_at);
  if (now - seen < LOST_MS) return null;
  return Math.max(0, DISCONNECT_MS - (now - seen));
}

/** your recent online games (newest first) */
export async function recentOnlineGames(limit = 20): Promise<LiveGame[]> {
  const me = accountState().user?.id;
  if (!me) return [];
  const db = await supa();
  const { data } = await db
    .from("games")
    .select("*")
    .or(`white_id.eq.${me},black_id.eq.${me}`)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as LiveGame[]) ?? [];
}

/** the live game you're in right now, if any (for "back to your game" and the locks on engine pages) */
let activeLive: string | null = null;
const liveSubs = new Set<() => void>();
export function setActiveLive(id: string | null) {
  activeLive = id;
  liveSubs.forEach((f) => f());
  // v1.9.1: our active game always has a running session (also after a restart or when it started elsewhere)
  if (id && !sessions.has(id)) liveSession(id);
  // a session of a game that is no longer active and not on screen is stopped
  for (const [sid, ss] of sessions) if (sid !== id && sid !== onGamePage && ss.s.game && ss.s.game.status !== "active") ss.stop();
}
export const activeLiveGame = () => activeLive;
export function subscribeLive(f: () => void) {
  liveSubs.add(f);
  return () => {
    liveSubs.delete(f);
  };
}

// While you have a live game, the engine pages stay locked (also after a restart). Checked every 15 s; a game nobody
// is playing any more is ended by the server's own clock (claim-timeout) so the lock can't stick.
let watchT: number | undefined;
async function checkActive() {
  const me = accountState().user?.id;
  if (!me) return setActiveLive(null);
  try {
    const db = await supa();
    const { data } = await db.from("games").select("id").eq("status", "active").or(`white_id.eq.${me},black_id.eq.${me}`).limit(5);
    const ids = (data ?? []).map((r: { id: string }) => r.id);
    if (!ids.length) return setActiveLive(null);
    for (const g of ids.slice(1)) void callFn("claim-timeout", { game: g });
    if (activeLive !== ids[0]) setActiveLive(ids[0]);
    if (onGamePage !== ids[0]) void callFn("claim-timeout", { game: ids[0] });
  } catch {
    /* offline: keep the last answer */
  }
}
/** the game whose page is open (that page claims its own time-outs) */
let onGamePage: string | null = null;
export function setOnGamePage(id: string | null) {
  onGamePage = id;
}
export const recheckActive = () => void checkActive();
onUserChange((id) => {
  clearInterval(watchT);
  if (!id) return setActiveLive(null);
  void checkActive();
  watchT = window.setInterval(() => void checkActive(), 15_000);
});
