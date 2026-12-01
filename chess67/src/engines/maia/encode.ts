// lc0 "classical 112 plane" input encoding + convolutional policy mapping.
//
// Planes (each 64 floats, square index = rank*8 + file, from the side to
// move's point of view, i.e. ranks are mirrored when black is to move):
//   8 history positions x 13 planes:
//      0-5  our P N B R Q K, 6-11 their P N B R Q K, 12 repetition
//   104 we can castle queenside, 105 we can castle kingside,
//   106 they can castle queenside, 107 they can castle kingside,
//   108 black to move, 109 rule-50 ply count, 110 zeros, 111 ones.

const PIECE_ORDER = "pnbrqk";

interface ParsedFen {
  board: string[]; // 64 entries, "" or piece letter (uppercase = white), index rank*8+file
  turn: "w" | "b";
  castling: string;
  rule50: number;
  key: string; // repetition key (placement + turn + castling + ep)
}

function parseFen(fen: string): ParsedFen {
  const parts = fen.trim().split(/\s+/);
  const board = new Array<string>(64).fill("");
  const rows = parts[0].split("/");
  for (let r = 0; r < 8; r++) {
    const rank = 7 - r;
    let file = 0;
    for (const ch of rows[r]) {
      if (ch >= "1" && ch <= "8") file += Number(ch);
      else {
        board[rank * 8 + file] = ch;
        file++;
      }
    }
  }
  return {
    board,
    turn: (parts[1] as "w" | "b") || "w",
    castling: parts[2] || "-",
    rule50: Number(parts[4] || 0),
    key: parts.slice(0, 4).join(" "),
  };
}

/**
 * Encode a position with history.
 * @param history FENs from oldest to newest; the last one is the position to evaluate.
 * @param startedFromStandard true when the game began from the standard start position
 *        (then missing history is left empty, otherwise it is filled with the oldest position).
 */
export function encodePosition(history: string[], startedFromStandard = true): Float32Array {
  const planes = new Float32Array(112 * 64);
  const parsed = history.slice(-8).map(parseFen);
  const allKeys = history.map((f) => parseFen(f).key);
  const cur = parsed[parsed.length - 1];
  const black = cur.turn === "b";
  const flip = (sq: number) => (black ? (7 - (sq >> 3)) * 8 + (sq & 7) : sq);

  for (let i = 0; i < 8; i++) {
    let idx = parsed.length - 1 - i;
    let pos: ParsedFen;
    let histIndex = history.length - 1 - i;
    if (idx < 0) {
      if (startedFromStandard) break;
      idx = 0;
      histIndex = history.length - parsed.length;
      pos = parsed[0];
    } else {
      pos = parsed[idx];
    }
    const base = i * 13 * 64;
    for (let sq = 0; sq < 64; sq++) {
      const p = pos.board[sq];
      if (!p) continue;
      const isWhite = p === p.toUpperCase();
      const ours = isWhite === !black;
      const t = PIECE_ORDER.indexOf(p.toLowerCase());
      const plane = (ours ? 0 : 6) + t;
      planes[base + plane * 64 + flip(sq)] = 1;
    }
    // repetition plane: has this position occurred earlier in the game?
    const key = pos.key;
    let rep = false;
    for (let j = histIndex - 1; j >= 0; j--) {
      if (allKeys[j] === key) {
        rep = true;
        break;
      }
    }
    if (rep) planes.fill(1, base + 12 * 64, base + 13 * 64);
  }

  const aux = 104 * 64;
  const c = cur.castling;
  const weQ = black ? c.includes("q") : c.includes("Q");
  const weK = black ? c.includes("k") : c.includes("K");
  const theyQ = black ? c.includes("Q") : c.includes("q");
  const theyK = black ? c.includes("K") : c.includes("k");
  if (weQ) planes.fill(1, aux, aux + 64);
  if (weK) planes.fill(1, aux + 64, aux + 128);
  if (theyQ) planes.fill(1, aux + 128, aux + 192);
  if (theyK) planes.fill(1, aux + 192, aux + 256);
  if (black) planes.fill(1, aux + 256, aux + 320);
  planes.fill(cur.rule50, aux + 320, aux + 384);
  planes.fill(1, aux + 448, aux + 512);
  return planes;
}

const QUEEN_DIRS: [number, number][] = [
  [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1],
];
const KNIGHT_DIRS: [number, number][] = [
  [1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2],
];

function sqIndex(s: string): number {
  return (s.charCodeAt(1) - 49) * 8 + (s.charCodeAt(0) - 97);
}

/**
 * Index into the 80x64 policy output for a move given in absolute coordinates
 * ("e2", "e4", promotion letter). Returns -1 if the move has no slot.
 */
export function policyIndex(from: string, to: string, promotion: string | undefined, blackToMove: boolean): number {
  let f = sqIndex(from);
  let t = sqIndex(to);
  if (blackToMove) {
    f = (7 - (f >> 3)) * 8 + (f & 7);
    t = (7 - (t >> 3)) * 8 + (t & 7);
  }
  const dx = (t & 7) - (f & 7);
  const dy = (t >> 3) - (f >> 3);
  let plane = -1;
  if (promotion && promotion !== "n") {
    // under/queen promotions (knight promotion is encoded as a normal move)
    const dir = dx + 1; // NW=0, N=1, NE=2
    const pi = "rbq".indexOf(promotion!);
    plane = 64 + dir * 3 + pi;
  } else {
    for (let d = 0; d < 8 && plane < 0; d++) {
      const [kx, ky] = KNIGHT_DIRS[d];
      if (dx === kx && dy === ky) plane = 56 + d;
    }
    if (plane < 0) {
      const steps = Math.max(Math.abs(dx), Math.abs(dy));
      const ux = Math.sign(dx);
      const uy = Math.sign(dy);
      if (steps > 0 && (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy))) {
        for (let d = 0; d < 8; d++) {
          if (QUEEN_DIRS[d][0] === ux && QUEEN_DIRS[d][1] === uy) {
            plane = d * 7 + (steps - 1);
            break;
          }
        }
      }
    }
  }
  if (plane < 0) return -1;
  return plane * 64 + f;
}
