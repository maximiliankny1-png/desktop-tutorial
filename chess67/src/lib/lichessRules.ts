// v1.9.0 Play on Lichess: the pure rules (time controls, move + clock mapping, ndjson), tested in Node.
// Board API time controls (official spec, github.com/lichess-org/api, 12 Dec 2026): seeks Rapid / Classical only;
// direct challenges also Blitz.
import { Chess } from "./chess.ts";

export type Speed = "ultraBullet" | "bullet" | "blitz" | "rapid" | "classical";
/** Lichess's speed for a clock: estimated duration = base + 40 x increment (seconds) */
export function speedOf(baseSec: number, incSec: number): Speed {
  const d = baseSec + 40 * incSec;
  return d < 30 ? "ultraBullet" : d < 180 ? "bullet" : d < 480 ? "blitz" : d < 1500 ? "rapid" : "classical";
}
/** a public seek (quick pairing) through the Board API: Rapid or Classical */
export const seekAllowed = (baseSec: number, incSec: number) => ["rapid", "classical"].includes(speedOf(baseSec, incSec));
/** a direct challenge through the Board API: Blitz, Rapid or Classical */
export const challengeAllowed = (baseSec: number, incSec: number) => ["blitz", "rapid", "classical"].includes(speedOf(baseSec, incSec));
/** v1.9.1: Lichess's own clock limits for a challenge: 0, 15, 30, 45, 60, 90 s, then whole minutes up to 180 min;
 * increment 0-180 s (and through the Board API at least Blitz) */
export function lichessClockOk(baseSec: number, incSec: number): boolean {
  const okBase = [15, 30, 45, 60, 90].includes(baseSec) || (baseSec % 60 === 0 && baseSec >= 60 && baseSec <= 10800);
  return okBase && Number.isInteger(incSec) && incSec >= 0 && incSec <= 180 && challengeAllowed(baseSec, incSec);
}
/** Lichess wants X-FEN (KQkq) for 960 starts: our FENs name the castling rooks by file (Shredder-FEN) */
export function toXFen(fen: string): string {
  const t = fen.split(" ");
  if (!/^[A-Ha-h]+$/.test(t[2] ?? "")) return fen;
  const row = (r: string) => {
    const out: string[] = [];
    for (const ch of r) if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) out.push("");
    else out.push(ch);
    return out;
  };
  const ranks = t[0].split("/");
  const files = "abcdefgh";
  const conv = [...t[2]].map((ch) => {
    const white = ch === ch.toUpperCase();
    const r = row(ranks[white ? 7 : 0]);
    const kf = r.indexOf(white ? "K" : "k");
    const f = files.indexOf(ch.toLowerCase());
    const side = f > kf ? "k" : "q";
    return white ? side.toUpperCase() : side;
  });
  t[2] = ["K", "Q", "k", "q"].filter((c) => conv.includes(c)).join("") || "-";
  return t.join(" ");
}
/** what we offer (minutes + seconds) */
export const SEEK_TCS: [number, number][] = [
  [10, 0],
  [10, 5],
  [15, 10],
  [30, 0],
  [30, 20],
];
export const CHALLENGE_TCS: [number, number][] = [[3, 2], [5, 0], [5, 3], ...SEEK_TCS];

/** Lichess sends castling either as king-to-destination (e1g1) or king-to-rook (e1h1): normalise to chess.js */
export function normaliseUci(c: Chess, uci: string): string {
  const from = uci.slice(0, 2);
  const to = uci.slice(2, 4);
  const p = c.get(from as never) as { type: string; color: string } | undefined;
  const q = c.get(to as never) as { type: string; color: string } | undefined;
  if (!(c as { is960?: () => boolean }).is960?.() && p?.type === "k" && q?.type === "r" && q.color === p.color) {
    const rank = from[1];
    return from + (to[0] > from[0] ? "g" : "c") + rank;
  }
  return uci;
}

/** the position after Lichess's move list ("e2e4 e7e5 ..."), with SAN for our move list */
export function replayMoves(initialFen: string, moves: string): { fens: string[]; lasts: [string, string][]; fen: string; san: string[]; uci: string[]; last: [string, string] | null; turn: "w" | "b" } {
  const c = initialFen && initialFen !== "startpos" ? new Chess(initialFen) : new Chess();
  const san: string[] = [];
  const uci: string[] = [];
  let last: [string, string] | null = null;
  const fens = [c.fen()]; // position after each ply (fens[0] = start), for stepping back through the game
  const lasts: [string, string][] = [];
  for (const raw of moves.trim() ? moves.trim().split(/\s+/) : []) {
    const u = normaliseUci(c, raw);
    try {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      san.push(m.san);
      uci.push(u);
      last = [m.from, m.to];
      fens.push(c.fen());
      lasts.push(last);
    } catch {
      break;
    }
  }
  return { fens, lasts, fen: c.fen(), san, uci, last, turn: c.turn() };
}

/**
 * Clocks as shown: Lichess's wtime/btime are the truth at the moment the state arrived (receivedAt, OUR time); the
 * side to move's clock runs down from there. Before both sides have moved, no clock runs.
 */
export function clockAt(s: { wtime: number; btime: number; status: string }, plies: number, turn: "w" | "b", receivedAt: number, now: number): { w: number; b: number } {
  const run = s.status === "started" && plies >= 2 ? Math.max(0, now - receivedAt) : 0;
  return { w: Math.max(0, s.wtime - (turn === "w" ? run : 0)), b: Math.max(0, s.btime - (turn === "b" ? run : 0)) };
}

/** one ndjson chunk stream -> objects (partial lines carried over) */
export function ndjsonSplitter(onObj: (o: Record<string, unknown>) => void) {
  let buf = "";
  return (chunk: string) => {
    buf += chunk;
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const l of lines) {
      const s = l.trim();
      if (!s) continue; // keep-alive newlines
      try {
        onObj(JSON.parse(s));
      } catch {
        /* ignore a broken line */
      }
    }
  };
}

