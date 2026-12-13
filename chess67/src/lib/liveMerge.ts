// v1.8.4: which game state the live board shows. Pure (unit-tested in scripts/test-v184-unit.ts).
// A move shows at once (yours optimistically, the opponent's from the Realtime broadcast) before the server has
// stored it. Until the server's copy catches up, an older copy (a 15 s safety poll, a reconnect reload, a late
// Realtime update) must not put the board back: that was the "move undoes itself / pieces jump" bug.
import { Chess } from "./chess.ts";

export interface LiveCore {
  fen: string;
  moves: string[];
  ply: number;
  status: string;
  white_ms: number;
  black_ms: number;
  last_move_at: string;
  inc_ms: number;
  draw_offer: "w" | "b" | null;
  takeback_offer: "w" | "b" | null;
}

/** an unconfirmed move on the board: its ply (after the move) and when it was shown (ms) */
export interface Pending {
  ply: number;
  at: number;
}

/** an unconfirmed move is trusted this long; after that the server's copy wins whatever it says */
export const PENDING_MS = 8000;

/** should the board take `next` (from the server) over `cur`? */
export function acceptServer(cur: LiveCore | null, next: LiveCore, pending: Pending | null, now: number): boolean {
  if (!cur) return true;
  if (next.status !== cur.status) return next.status !== "active" || cur.status === "active";
  if (pending && now - pending.at < PENDING_MS && next.ply < pending.ply) return false; // stale: our shown move isn't stored yet
  return true; // newer, the same, or a takeback (ply goes down with no move waiting)
}

/** the state after a move: what the board shows before the server answers. null = not legal here */
export function applyLocalMove<T extends LiveCore>(g: T, uci: string, now: number, clocks: { w: number; b: number }): T | null {
  if (g.status !== "active") return null;
  const c = new Chess(g.fen);
  try {
    c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  } catch {
    return null;
  }
  const mover = g.fen.split(" ")[1] as "w" | "b";
  const inc = g.ply >= 2 ? g.inc_ms : 0;
  return {
    ...g,
    fen: c.fen(),
    moves: [...g.moves, uci],
    ply: g.ply + 1,
    white_ms: mover === "w" && g.ply >= 2 ? clocks.w + inc : g.white_ms,
    black_ms: mover === "b" && g.ply >= 2 ? clocks.b + inc : g.black_ms,
    last_move_at: new Date(now).toISOString(),
    draw_offer: null,
    takeback_offer: null,
  };
}
