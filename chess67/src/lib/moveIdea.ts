// v1.7: what an opening move does, in one line (Openings > Train). Plain heuristics on the position before and
// after the move: castling, captures and recaptures, checks, pins, attacks on pieces, development, centre pawns,
// fianchettos. English only, like the rest of the opening content.
import { Chess, type Move, type Square } from "./chess.ts";

const NAME: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

function attackedBy(c: Chess, sq: Square) {
  // what the piece on `sq` attacks after the move (pieces of the other colour)
  const piece = c.get(sq);
  if (!piece) return [];
  const fen = c.fen().split(" ");
  fen[1] = piece.color; // pretend it's this side's turn again
  fen[3] = "-";
  let t: Chess;
  try {
    t = new Chess(fen.join(" "));
  } catch {
    return [];
  }
  return t
    .moves({ square: sq, verbose: true })
    .filter((m) => m.captured)
    .map((m) => ({ sq: m.to, type: m.captured! }));
}

function pinLine(c: Chess, mv: Move): string | null {
  if (!"brq".includes(mv.piece)) return null;
  const dirs = mv.piece === "b" ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : mv.piece === "r" ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
  const f0 = mv.to.charCodeAt(0) - 97, r0 = +mv.to[1] - 1;
  for (const [df, dr] of dirs) {
    let first: { sq: string; type: string } | null = null;
    for (let f = f0 + df, r = r0 + dr; f >= 0 && f < 8 && r >= 0 && r < 8; f += df, r += dr) {
      const sq = (String.fromCharCode(97 + f) + (r + 1)) as Square;
      const p = c.get(sq);
      if (!p) continue;
      if (p.color === mv.color) break;
      if (!first) {
        first = { sq, type: p.type };
        continue;
      }
      if ((p.type === "k" || p.type === "q") && VAL[p.type] > VAL[first.type]) return `pins the ${NAME[first.type]} on ${first.sq} to the ${NAME[p.type]}`;
      break;
    }
  }
  return null;
}

/** One line on what `san` does when played from `fen`. */
export function moveIdea(fen: string, san: string, prev?: Move | null): string {
  const c = new Chess(fen);
  let mv: Move;
  try {
    mv = c.move(san);
  } catch {
    return "";
  }
  const who = NAME[mv.piece];
  if (mv.san.startsWith("O-O-O")) return "Castles queenside: the king goes to safety and the rook comes to the centre.";
  if (mv.san.startsWith("O-O")) return "Castles: the king is safe and the rook joins the game.";
  const check = mv.san.includes("#") ? " It's checkmate." : mv.san.includes("+") ? " It comes with check." : "";
  if (mv.captured) {
    if (prev?.captured && prev.to === mv.to) return `Recaptures on ${mv.to}, so the material stays level.${check}`;
    const gambitTake = mv.piece === "p" && mv.captured === "p" && "cde".includes(mv.to[0]);
    const pin = pinLine(c, mv);
    return `Takes the ${NAME[mv.captured]} on ${mv.to}${gambitTake ? ", fighting for the centre" : ""}${pin ? ` and ${pin}` : ""}.${check}`;
  }
  if (check) return `The ${who} gives check from ${mv.to}, so the king must react.`;
  const pin = pinLine(c, mv);
  if (pin) return `Develops the ${who} and ${pin}.`;
  const hits = attackedBy(c, mv.to).filter((h) => h.type !== "p" || mv.piece === "p");
  const big = hits.sort((a, b) => VAL[b.type] - VAL[a.type])[0];
  if (mv.piece === "p") {
    if (big && big.type !== "p") return `Pawn to ${mv.to}, kicking the ${NAME[big.type]} on ${big.sq}.`;
    if ((mv.to === "g3" || mv.to === "g6" || mv.to === "b3" || mv.to === "b6") && mv.from[1] !== mv.to[1]) return `Makes room to fianchetto the bishop on ${mv.to[0] === "g" ? (mv.color === "w" ? "g2" : "g7") : mv.color === "w" ? "b2" : "b7"}.`;
    if ("de".includes(mv.to[0]) && "45".includes(mv.to[1])) return `Puts a pawn in the centre on ${mv.to} and opens lines for the pieces.`;
    if ("de".includes(mv.to[0])) return `Supports the centre from ${mv.to} and opens a diagonal for a bishop.`;
    if (mv.to[0] === "c") return `The c-pawn fights for the centre (d4/d5) from the side.`;
    if (mv.to[0] === "f") return `The f-pawn grabs space and supports the fight for e4/e5 (it loosens the king a little).`;
    if (mv.to[0] === "a" || mv.to[0] === "h") return `A useful edge-pawn move: it takes squares away from the opponent's pieces.`;
    return `Pawn to ${mv.to}: gains space and prepares the next pieces.`;
  }
  const backRank = mv.color === "w" ? "1" : "8";
  const fPawn = mv.color === "w" ? "f7" : "f2";
  const kingHome = c.get((mv.color === "w" ? "e1" : "e8") as Square)?.type === "k";
  const castleSoon = kingHome && (mv.from === (mv.color === "w" ? "f1" : "f8") || mv.from === (mv.color === "w" ? "g1" : "g8")) ? ", clearing the way to castle" : "";
  const hitsF = attackedBy(c, mv.to).some((h) => h.sq === fPawn) ? `, attacking ${fPawn}` : "";
  const target = big && VAL[big.type] >= 3 ? `, hitting the ${NAME[big.type]} on ${big.sq}` : (mv.color === "w" ? mv.to === "c4" || mv.to === "b3" : mv.to === "c5" || mv.to === "b6") && mv.piece === "b" ? `, aiming at ${mv.color === "w" ? "f7" : "f2"}` : "";
  if (mv.piece === "q") return `Brings the queen to ${mv.to}${target}. Active, but an early queen can be chased.`;
  if (mv.from[1] === backRank && (mv.piece === "n" || mv.piece === "b")) return `Develops the ${who} to ${mv.to}${target || hitsF || castleSoon || (mv.piece === "n" ? ", eyeing the centre" : "")}.`;
  if (mv.piece === "r") return `The rook goes to ${mv.to}${target || ", to an open or useful file"}.`;
  if (mv.piece === "k") return `The king steps to ${mv.to}.`;
  if (mv.piece === "b" && target) return `The bishop goes to ${mv.to}, keeping up the pressure${target.replace(", hitting", " on")}.`;
  return `Moves the ${who} to ${mv.to}${target || hitsF || ", improving its square"}.`;
}
