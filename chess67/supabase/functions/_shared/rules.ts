// Live-game rules, shared by the edge functions (Deno, chess.js via the import map) and the Node unit tests.
// Pure: no database, no clock of its own. `now` is always the SERVER's time in ms.
import { Chess } from "./chess960.ts";

export type Color = "w" | "b";
export type Result = "1-0" | "0-1" | "1/2-1/2";

/** the columns of public.games the rules need */
export interface GameRow {
  start_fen: string;
  fen: string;
  moves: string[];
  ply: number;
  white_ms: number;
  black_ms: number;
  inc_ms: number;
  last_move_at: string | number; // ISO from the database, or ms
  created_at?: string | number;
  status: "active" | "finished" | "aborted";
  draw_offer?: Color | null;
  takeback_offer?: Color | null;
  rated?: boolean;
}

export interface Ending {
  result: Result | null; // null = aborted
  reason: string; // checkmate, stalemate, insufficient material, threefold repetition, 50-move rule, timeout, resignation, agreement, aborted, abandoned
}

export type MoveOutcome =
  | { ok: true; fen: string; moves: string[]; ply: number; white_ms: number; black_ms: number; san: string; end: Ending | null }
  | { ok: false; error: "not_active" | "not_your_turn" | "illegal" | "bad_move" }
  | { ok: false; error: "timeout"; end: Ending };

const ms = (t: string | number) => (typeof t === "number" ? t : Date.parse(t));
export const other = (c: Color): Color => (c === "w" ? "b" : "w");
const winFor = (c: Color): Result => (c === "w" ? "1-0" : "0-1");

/** clocks start once each side has made one move (like lichess); before that the game can be aborted */
export const clocksRunning = (ply: number) => ply >= 2;

/** the position with its full history (needed for threefold repetition) */
export function replay(startFen: string, moves: string[]): Chess {
  const c = new Chess(startFen);
  for (const u of moves) c.move(uciToMove(u));
  return c;
}

export function uciToMove(u: string): { from: string; to: string; promotion?: string } {
  return { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.length > 4 ? u[4] : undefined };
}

/** can this side still mate at all? (a lone king, or king + one minor piece, can't) */
export function canMate(fen: string, side: Color): boolean {
  const board = fen.split(" ")[0];
  const mine = [...board].filter((ch) => (side === "w" ? /[PNBRQ]/.test(ch) : /[pnbrq]/.test(ch)));
  if (mine.some((ch) => /[pPrRqQ]/.test(ch))) return true;
  return mine.length >= 2; // two minor pieces (even two knights can in theory)
}

/** a flag fall: the side to move lost on time, unless the other side can't mate (then it's a draw) */
export function timeoutEnding(fen: string, loser: Color): Ending {
  return canMate(fen, other(loser)) ? { result: winFor(other(loser)), reason: "timeout" } : { result: "1/2-1/2", reason: "timeout vs insufficient material" };
}

/** time left for each side right now (the side to move's clock running since the last move) */
export function clocksNow(g: GameRow, now: number): { w: number; b: number } {
  const turn = g.fen.split(" ")[1] as Color;
  let w = g.white_ms;
  let b = g.black_ms;
  if (g.status === "active" && clocksRunning(g.ply)) {
    const used = Math.max(0, now - ms(g.last_move_at));
    if (turn === "w") w -= used;
    else b -= used;
  }
  return { w, b };
}

/** the end after a legal move (game rules only) */
export function positionEnding(c: Chess, mover: Color): Ending | null {
  if (c.isCheckmate()) return { result: winFor(mover), reason: "checkmate" };
  if (c.isStalemate()) return { result: "1/2-1/2", reason: "stalemate" };
  if (c.isInsufficientMaterial()) return { result: "1/2-1/2", reason: "insufficient material" };
  if (c.isThreefoldRepetition()) return { result: "1/2-1/2", reason: "threefold repetition" };
  if (c.isDrawByFiftyMoves()) return { result: "1/2-1/2", reason: "50-move rule" };
  return null;
}

/**
 * One move by `by` at server time `now`: turn, legality, clock (time used measured by the server, then the
 * increment), and every way the game can end.
 */
export function applyMove(g: GameRow, uci: string, by: Color, now: number): MoveOutcome {
  if (g.status !== "active") return { ok: false, error: "not_active" };
  if (typeof uci !== "string" || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return { ok: false, error: "bad_move" };
  const c = replay(g.start_fen, g.moves);
  if (c.turn() !== by) return { ok: false, error: "not_your_turn" };

  let w = g.white_ms;
  let b = g.black_ms;
  if (clocksRunning(g.ply)) {
    const used = Math.max(0, now - ms(g.last_move_at));
    const left = (by === "w" ? w : b) - used;
    if (left <= 0) return { ok: false, error: "timeout", end: timeoutEnding(c.fen(), by) };
    if (by === "w") w = left + g.inc_ms;
    else b = left + g.inc_ms;
  }

  let san: string;
  try {
    san = c.move(uciToMove(uci)).san;
  } catch {
    return { ok: false, error: "illegal" };
  }
  return { ok: true, fen: c.fen(), moves: [...g.moves, uci], ply: g.ply + 1, white_ms: Math.round(w), black_ms: Math.round(b), san, end: positionEnding(c, by) };
}

/** first moves: a side that doesn't make its first move within this time gets the game aborted */
export const FIRST_MOVE_MS = 30_000;

/** checked by claim-timeout: has the side to move run out of time (or not made a first move)? */
export function checkTimeout(g: GameRow, now: number): Ending | null {
  if (g.status !== "active") return null;
  const turn = g.fen.split(" ")[1] as Color;
  if (!clocksRunning(g.ply)) {
    const since = ms(g.ply === 0 ? (g.created_at ?? g.last_move_at) : g.last_move_at);
    return now - since > FIRST_MOVE_MS ? { result: null, reason: "aborted" } : null;
  }
  const left = clocksNow(g, now)[turn];
  return left <= 0 ? timeoutEnding(g.fen, turn) : null;
}

/** abort: allowed until each side has moved once */
export const canAbort = (g: GameRow) => g.status === "active" && g.ply < 2;

/** after 60 s without a connection the other player may claim: a win, or a draw if the game was too short */
export const DISCONNECT_MS = 60_000;
export const SHORT_GAME_PLY = 10;
export function disconnectEnding(g: GameRow, claimer: Color): Ending {
  if (g.ply < SHORT_GAME_PLY) return { result: "1/2-1/2", reason: "opponent left (short game)" };
  return { result: winFor(claimer), reason: "opponent left" };
}

/** v1.8.1: a rated game only counts once each side has made 5 moves (10 plies), however it ends (resignation,
 * timeout, a disconnect claim, even a quick mate), so two friends can't farm rating with instant resigns.
 * finish_game (SQL) applies the same rule, so it holds even if a caller forgets this check. */
export const RATED_MIN_PLY = 10;
export const tooShortToRate = (ply: number) => ply < RATED_MIN_PLY;

/** takeback (casual games only): the asker's last move goes back; if it's the asker's turn, the opponent's last move too */
export function takeback(g: GameRow, asker: Color): { fen: string; moves: string[]; ply: number } | null {
  if (g.rated || g.status !== "active" || g.ply === 0) return null;
  const c = replay(g.start_fen, g.moves);
  const n = c.turn() === asker ? 2 : 1;
  if (g.ply < n) return null;
  const moves = g.moves.slice(0, g.ply - n);
  return { fen: replay(g.start_fen, moves).fen(), moves, ply: moves.length };
}

/** v1.9.1: the rating pool for a time control, by estimated game length (minutes + 40 x increment, as on lichess);
 * Chess960 has one pool of its own. Same rule as SQL public.tclass_of. */
export type Pool = "bullet" | "blitz" | "rapid" | "classical" | "chess960";
export function poolOf(baseS: number, incS: number, variant = "standard"): Pool {
  if (variant === "chess960") return "chess960";
  const est = baseS + 40 * incS;
  return est < 180 ? "bullet" : est < 480 ? "blitz" : est < 1500 ? "rapid" : "classical";
}
/** custom clocks: 30 s to 5 h per side, increment 0-60 s (same rule as SQL private.valid_tc) */
export const validTimeControl = (baseS: number, incS: number) =>
  Number.isInteger(baseS) && Number.isInteger(incS) && baseS >= 30 && baseS <= 18000 && incS >= 0 && incS <= 60;
