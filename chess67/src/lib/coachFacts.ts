// v1.9.1 Part D: Coach Ellis must be right first. Every concrete claim a note makes (a piece hangs, a fork, a pin,
// mate in N, a better move) is written down as a Claim next to the text and checked against the position (and the
// engine's numbers) here. A note whose claim doesn't hold is thrown out and a plainer, true sentence is used instead.
// Pure (chess rules only), so the Node tests import it.
import { Chess, type Square } from "./chess.ts";

export const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

export type Claim =
  /** the position on the board is mate (n = 0), or the engine says mate in n for the side to move (n > 0) / against it (n < 0) */
  | { kind: "mate"; n: number; engineMate?: number | null }
  /** the piece on `square` can be taken for free (undefended, or attacked by something worth less), side to move takes */
  | { kind: "hangs"; square: string }
  /** the piece on `square` attacks every one of `targets` (each an enemy piece) */
  | { kind: "fork"; square: string; targets: string[] }
  /** the piece on `square` pins/skewers along a line through `front` to `back` */
  | { kind: "line"; square: string; front: string; back: string }
  /** a legal move in this position (UCI), e.g. the better move */
  | { kind: "better"; uci: string }
  /** the move captures something on `square` (that a piece stands there, of the other colour than the mover) */
  | { kind: "captures"; uci: string };

const load = (fen: string): Chess | null => {
  try {
    return new Chess(fen);
  } catch {
    return null;
  }
};

/** is the piece on `sq` loose for the side to move? (attacked and undefended, or attacked by a cheaper piece;
 * a king can only take a piece nobody defends) */
export function hangs(c: Chess, sq: Square): boolean {
  const p = c.get(sq);
  if (!p || p.type === "k") return false;
  const them = p.color === "w" ? "b" : "w";
  const attackers = c.attackers(sq, them);
  if (!attackers.length) return false;
  const defended = c.attackers(sq, p.color).length > 0;
  const usable = attackers.filter((a) => c.get(a)?.type !== "k" || !defended);
  if (!usable.length) return false;
  if (!defended) return true;
  return usable.some((a) => VAL[c.get(a)!.type] < VAL[p.type]);
}

function holds(c: Chess, fen: string, cl: Claim): boolean {
  switch (cl.kind) {
    case "mate":
      if (cl.n === 0) return c.isCheckmate();
      return cl.engineMate != null && cl.engineMate === cl.n;
    case "hangs":
      return hangs(c, cl.square as Square);
    case "fork": {
      const me = c.get(cl.square as Square);
      if (!me || cl.targets.length < 2) return false;
      return cl.targets.every((t) => {
        const p = c.get(t as Square);
        return !!p && p.color !== me.color && c.attackers(t as Square, me.color).includes(cl.square as Square);
      });
    }
    case "line": {
      const me = c.get(cl.square as Square);
      const a = c.get(cl.front as Square);
      const b = c.get(cl.back as Square);
      if (!me || !a || !b || a.color === me.color || b.color === me.color) return false;
      // front is attacked by the line piece, and back sits behind it on the same line
      if (!c.attackers(cl.front as Square, me.color).includes(cl.square as Square)) return false;
      const f = (s: string) => s.charCodeAt(0) - 97;
      const r = (s: string) => +s[1];
      const df = Math.sign(f(cl.front) - f(cl.square));
      const dr = Math.sign(r(cl.front) - r(cl.square));
      let x = f(cl.front) + df;
      let y = r(cl.front) + dr;
      while (x >= 0 && x < 8 && y >= 1 && y <= 8) {
        const s = (String.fromCharCode(97 + x) + y) as Square;
        if (s === cl.back) return true;
        if (c.get(s)) return false;
        x += df;
        y += dr;
      }
      return false;
    }
    case "better":
    case "captures": {
      const u = cl.uci;
      const cc = load(fen);
      if (!cc) return false;
      try {
        const m = cc.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
        return cl.kind === "better" || !!m.captured;
      } catch {
        return false;
      }
    }
  }
}

/** the claims that hold in `fen` (a claim about the board after a move uses the FEN after it) */
export function checkClaims(fen: string, claims: Claim[]): Claim[] {
  const c = load(fen);
  if (!c) return [];
  return claims.filter((cl) => {
    try {
      return holds(c, fen, cl);
    } catch {
      return false;
    }
  });
}

/** all hold? */
export const allHold = (fen: string, claims: Claim[]) => checkClaims(fen, claims).length === claims.length;
