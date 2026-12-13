// v1.9.1: chess.js with Chess960 castling. Shared by the edge functions (Deno), the app (src/lib/chess.ts) and the
// Node tests. A position is a 960 position when its FEN names castling rooks by file (Shredder-FEN, e.g. "HAha"),
// or uses KQkq (X-FEN) while the king or that rook isn't on its standard square. Everything else is plain chess.js,
// so standard games behave exactly as before.
//
// In 960 mode chess.js holds the position with no castling rights; this class keeps the rights (rook files), the
// move history and the repetition counts itself, and adds the castling moves: the king "takes" its own rook
// (UCI e.g. b1h1, as Stockfish with UCI_Chess960 and lichess use), SAN O-O / O-O-O, king to g/c, rook to f/d.
import { Chess as ChessJS, type Move, type Square, type Color, type PieceSymbol } from "chess.js";

export type { Move, Square, Color, PieceSymbol };
export const SQUARES = [..."87654321"].flatMap((r) => [..."abcdefgh"].map((f) => (f + r) as Square));
export const DEFAULT_POSITION = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const FILES = "abcdefgh";

type Rights = { w: number[]; b: number[] }; // rook files (0..7) that may still castle

interface Snap {
  fen: string; // chess.js FEN (castling "-") before the move
  rights: Rights;
  move: Move;
}

/** board as an 8x8 array, row 0 = rank 8 */
function grid(placement: string): (string | null)[][] {
  return placement.split("/").map((row) => {
    const out: (string | null)[] = [];
    for (const ch of row) {
      if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) out.push(null);
      else out.push(ch);
    }
    return out;
  });
}
function placementOf(g: (string | null)[][]): string {
  return g
    .map((row) => {
      let s = "";
      let e = 0;
      for (const p of row) {
        if (!p) e++;
        else {
          if (e) s += e;
          e = 0;
          s += p;
        }
      }
      return s + (e ? e : "");
    })
    .join("/");
}

/**
 * Reads the castling field of a FEN. Returns null when plain chess.js handles it (standard castling or none),
 * else the rook files per side.
 */
export function parse960(fen: string): Rights | null {
  const t = fen.trim().split(/\s+/);
  const cast = t[2] ?? "-";
  if (cast === "-") return null;
  const g = grid(t[0]);
  if (g.length !== 8) return null;
  const rows = { w: g[7], b: g[0] };
  const rights: Rights = { w: [], b: [] };
  let needs960 = false;
  for (const ch of cast) {
    const color: "w" | "b" = ch === ch.toUpperCase() ? "w" : "b";
    const row = rows[color];
    if (!row) return null;
    const king = color === "w" ? "K" : "k";
    const rook = color === "w" ? "R" : "r";
    const kf = row.indexOf(king);
    const lower = ch.toLowerCase();
    let file: number;
    if (lower === "k" || lower === "q") {
      if (kf < 0) continue;
      // X-FEN: the outermost rook on that side
      file = -1;
      if (lower === "k") {
        for (let f = 7; f > kf; f--) if (row[f] === rook) { file = f; break; }
      } else {
        for (let f = 0; f < kf; f++) if (row[f] === rook) { file = f; break; }
      }
      if (file < 0) continue;
      if (kf !== 4 || file !== (lower === "k" ? 7 : 0)) needs960 = true;
    } else if (/[a-h]/.test(lower)) {
      file = FILES.indexOf(lower);
      needs960 = true;
    } else continue;
    if (row[file] === rook && kf >= 0 && !rights[color].includes(file)) rights[color].push(file);
  }
  return needs960 ? rights : null;
}

/** the castling field for 960 rights (Shredder-FEN; kingside rook first) */
export function rightsField(r: Rights): string {
  const w = [...r.w].sort((a, b) => b - a).map((f) => FILES[f].toUpperCase()).join("");
  const b = [...r.b].sort((a, b) => b - a).map((f) => FILES[f]).join("");
  return w + b || "-";
}

const withCastling = (fen: string, field: string) => {
  const t = fen.split(" ");
  t[2] = field;
  return t.join(" ");
};

interface CastleInfo {
  side: "k" | "q";
  king: Square;
  rook: Square;
  kingTo: Square;
  rookTo: Square;
}

export class Chess extends ChessJS {
  // set in load() (the base constructor calls load before field initialisers would run, so no initialisers here)
  declare private r960: Rights | null;
  declare private h960: Snap[];
  declare private rep960: Map<string, number>;
  declare private start960: string;

  constructor(fen: string = DEFAULT_POSITION, opts: { skipValidation?: boolean } = {}) {
    super(fen, opts);
  }

  /** true while castling follows Chess960 rules */
  is960(): boolean {
    return !!this.r960;
  }

  override load(fen: string, opts: { skipValidation?: boolean; preserveHeaders?: boolean } = {}): void {
    const r = parse960(fen);
    this.h960 = [];
    this.rep960 = new Map();
    if (!r) {
      this.r960 = null;
      super.load(fen, opts);
      return;
    }
    super.load(withCastling(fen, "-"), opts);
    this.r960 = r;
    this.start960 = this.fen();
    this.bump(1);
  }

  override fen(opts?: { forceEnpassantSquare?: boolean }): string {
    const f = super.fen(opts);
    return this.r960 ? withCastling(f, rightsField(this.r960)) : f;
  }

  private key(): string {
    return this.fen().split(" ").slice(0, 4).join(" ");
  }
  private bump(d: number) {
    const k = this.key();
    const n = (this.rep960.get(k) ?? 0) + d;
    if (n <= 0) this.rep960.delete(k);
    else this.rep960.set(k, n);
  }

  /** chess.js load() rewrites the SetUp/FEN headers: a castle or an undo must not change the game's headers */
  private reloadKeepHeaders(fen: string) {
    const h = { ...this.getHeaders() };
    super.load(fen, { skipValidation: true, preserveHeaders: true });
    for (const [k, v] of Object.entries(h)) if (v != null) this.setHeader(k, v);
  }

  /** the castling moves available now (960 mode only) */
  private castles(): CastleInfo[] {
    const r = this.r960;
    if (!r) return [];
    const us = this.turn();
    const them = us === "w" ? "b" : "w";
    const rank = us === "w" ? "1" : "8";
    const rights = r[us];
    if (!rights.length || this.inCheck()) return [];
    const board = super.board();
    const row = board[us === "w" ? 7 : 0];
    const kf = row.findIndex((p) => p?.type === "k" && p.color === us);
    if (kf < 0) return [];
    const out: CastleInfo[] = [];
    for (const rf of rights) {
      const rp = row[rf];
      if (!rp || rp.type !== "r" || rp.color !== us) continue;
      const side: "k" | "q" = rf > kf ? "k" : "q";
      const kt = side === "k" ? 6 : 2;
      const rt = side === "k" ? 5 : 3;
      const lo = Math.min(kf, kt, rf, rt);
      const hi = Math.max(kf, kt, rf, rt);
      let clear = true;
      for (let f = lo; f <= hi; f++) if (f !== kf && f !== rf && row[f]) clear = false;
      if (!clear) continue;
      // squares the king crosses (and lands on) must not be attacked: test with king and rook lifted off
      const g = grid(super.fen().split(" ")[0]);
      const ri = us === "w" ? 7 : 0;
      g[ri][kf] = null;
      g[ri][rf] = null;
      const probe = new ChessJS(`${placementOf(g)} ${us} - - 0 1`, { skipValidation: true });
      let safe = true;
      for (let f = Math.min(kf, kt); f <= Math.max(kf, kt); f++) if (probe.isAttacked((FILES[f] + rank) as Square, them)) safe = false;
      if (!safe) continue;
      out.push({ side, king: (FILES[kf] + rank) as Square, rook: (FILES[rf] + rank) as Square, kingTo: (FILES[kt] + rank) as Square, rookTo: (FILES[rt] + rank) as Square });
    }
    return out;
  }

  /** the position after a castle, as a chess.js FEN (castling "-") */
  private afterCastle(c: CastleInfo): string {
    const us = this.turn();
    const t = super.fen().split(" ");
    const g = grid(t[0]);
    const ri = us === "w" ? 7 : 0;
    const K = us === "w" ? "K" : "k";
    const R = us === "w" ? "R" : "r";
    g[ri][FILES.indexOf(c.king[0])] = null;
    g[ri][FILES.indexOf(c.rook[0])] = null;
    g[ri][FILES.indexOf(c.kingTo[0])] = K;
    g[ri][FILES.indexOf(c.rookTo[0])] = R;
    const half = +t[4] + 1;
    const full = +t[5] + (us === "b" ? 1 : 0);
    return `${placementOf(g)} ${us === "w" ? "b" : "w"} - - ${half} ${full}`;
  }

  private castleMove(c: CastleInfo): Move {
    const before = this.fen();
    const us = this.turn();
    const rights = this.r960!;
    const probe = new Chess(withCastling(this.afterCastle(c), rightsField({ ...rights, [us]: [] } as Rights)));
    const after = probe.fen();
    const suffix = probe.isCheckmate() ? "#" : probe.inCheck() ? "+" : "";
    const san = (c.side === "k" ? "O-O" : "O-O-O") + suffix;
    const m = {
      color: us,
      from: c.king,
      to: c.rook,
      piece: "k" as PieceSymbol,
      flags: c.side,
      san,
      lan: c.king + c.rook,
      before,
      after,
      isCapture: () => false,
      isPromotion: () => false,
      isEnPassant: () => false,
      isKingsideCastle: () => c.side === "k",
      isQueensideCastle: () => c.side === "q",
      isBigPawn: () => false,
    };
    return m as unknown as Move;
  }

  override moves(): string[];
  override moves(opts: { square: Square; verbose?: false; piece?: PieceSymbol }): string[];
  override moves(opts: { verbose: true; square?: Square; piece?: PieceSymbol }): Move[];
  override moves(opts: { verbose?: false; square?: Square; piece?: PieceSymbol }): string[];
  override moves(opts: { verbose?: boolean; square?: Square; piece?: PieceSymbol }): string[] | Move[];
  override moves(opts: { verbose?: boolean; square?: Square; piece?: PieceSymbol } = {}): string[] | Move[] {
    const base = super.moves(opts as { verbose: true });
    if (!this.r960) return base as string[] | Move[];
    if (opts.piece && opts.piece !== "k") return base;
    let cs = this.castles();
    if (opts.square) cs = cs.filter((c) => c.king === opts.square);
    const extra = cs.map((c) => this.castleMove(c));
    if (opts.verbose) return [...(base as Move[]), ...extra];
    return [...(base as unknown as string[]), ...extra.map((m) => m.san)];
  }

  /** is this move request a castle? (SAN O-O / O-O-O, the king onto its own rook, or the king to g/c when that is
   * not also an ordinary king move) */
  private findCastle(m: string | { from: string; to: string; promotion?: string } | null): CastleInfo | null {
    if (!this.r960 || m === null) return null;
    const cs = this.castles();
    if (typeof m === "string") {
      const s = m.replace(/[+#!?]/g, "").replace(/0/g, "O");
      if (s === "O-O") return cs.find((c) => c.side === "k") ?? null;
      if (s === "O-O-O") return cs.find((c) => c.side === "q") ?? null;
      return null;
    }
    const byRook = cs.find((c) => c.king === m.from && c.rook === m.to);
    if (byRook) return byRook;
    const byTarget = cs.find((c) => c.king === m.from && c.kingTo === m.to);
    if (byTarget && !super.moves({ square: m.from as Square, verbose: true }).some((x) => x.to === m.to)) return byTarget;
    return null;
  }

  override move(m: string | { from: string; to: string; promotion?: string } | null, opts?: { strict?: boolean }): Move {
    if (!this.r960) return super.move(m, opts);
    const castle = this.findCastle(m);
    const snap: Snap = { fen: super.fen(), rights: { w: [...this.r960.w], b: [...this.r960.b] }, move: null as unknown as Move };
    let mv: Move;
    if (castle) {
      mv = this.castleMove(castle);
      const us = this.turn();
      this.reloadKeepHeaders(this.afterCastle(castle));
      this.r960[us] = [];
    } else {
      const us = this.turn();
      const them = us === "w" ? "b" : "w";
      mv = super.move(m, opts);
      const home = us === "w" ? "1" : "8";
      const theirHome = us === "w" ? "8" : "1";
      if (mv.piece === "k") this.r960[us] = [];
      if (mv.piece === "r" && mv.from[1] === home) this.r960[us] = this.r960[us].filter((f) => FILES[f] !== mv.from[0]);
      if (mv.captured === "r" && mv.to[1] === theirHome) this.r960[them] = this.r960[them].filter((f) => FILES[f] !== mv.to[0]);
      // the FEN fields chess.js wrote for "before"/"after" lack the 960 rights: give the real ones
      (mv as { before: string }).before = withCastling(mv.before, rightsField(snap.rights));
      (mv as { after: string }).after = this.fen();
    }
    snap.move = mv;
    this.h960.push(snap);
    this.bump(1);
    return mv;
  }

  override undo(): Move | null {
    if (!this.r960) return super.undo();
    const s = this.h960.pop();
    if (!s) return null;
    this.bump(-1);
    this.reloadKeepHeaders(s.fen);
    this.r960 = s.rights;
    return s.move;
  }

  override history(): string[];
  override history(opts: { verbose: true }): Move[];
  override history(opts: { verbose: false }): string[];
  override history(opts: { verbose?: boolean }): string[] | Move[];
  override history(opts: { verbose?: boolean } = {}): string[] | Move[] {
    if (!this.r960) return super.history(opts as { verbose: true });
    const ms = this.h960.map((s) => s.move);
    return opts.verbose ? ms : ms.map((m) => m.san);
  }

  override isStalemate(): boolean {
    if (!this.r960) return super.isStalemate();
    return !this.inCheck() && this.moves().length === 0;
  }
  override isThreefoldRepetition(): boolean {
    if (!this.r960) return super.isThreefoldRepetition();
    return (this.rep960.get(this.key()) ?? 0) >= 3;
  }
  override isGameOver(): boolean {
    if (!this.r960) return super.isGameOver();
    return this.isCheckmate() || this.isDraw();
  }
  override isDraw(): boolean {
    if (!this.r960) return super.isDraw();
    return this.isDrawByFiftyMoves() || this.isStalemate() || this.isInsufficientMaterial() || this.isThreefoldRepetition();
  }

  /** a PGN with a Chess960 start (FEN header with 960 castling): headers + main line, read here (chess.js can't parse
   * 960 castling); any other PGN goes to chess.js */
  override loadPgn(pgn: string, opts?: { strict?: boolean; newlineChar?: string }): void {
    const fen = /\[FEN\s+"([^"]+)"\]/.exec(pgn)?.[1];
    if (!fen || !parse960(fen)) {
      super.loadPgn(pgn, opts);
      return;
    }
    const headers = [...pgn.matchAll(/\[(\w+)\s+"([^"]*)"\]/g)].map((m) => [m[1], m[2]] as const);
    let text = pgn.replace(/\[[^\]]*\]/g, " ");
    text = text.replace(/\{[^}]*\}/g, " ").replace(/;[^\n]*/g, " ");
    while (/\([^()]*\)/.test(text)) text = text.replace(/\([^()]*\)/g, " ");
    const tokens = text
      .replace(/\$\d+/g, " ")
      .split(/\s+/)
      .map((t) => t.replace(/^\d+\.+/, "").replace(/[!?]+$/, ""))
      .filter((t) => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t));
    this.load(fen);
    for (const t of tokens) this.move(t);
    for (const [k, v] of headers) this.setHeader(k, v);
  }

  override pgn(opts?: { newline?: string; maxWidth?: number }): string {
    if (!this.r960) return super.pgn(opts);
    const nl = opts?.newline ?? "\n";
    const head = { ...this.getHeaders(), Variant: "Chess960", SetUp: "1", FEN: this.start960 };
    const lines = Object.entries(head)
      .filter(([, v]) => v != null && v !== "")
      .map(([k, v]) => `[${k} "${v}"]`);
    const startTurn = this.start960.split(" ")[1];
    let n = +this.start960.split(" ")[5] || 1;
    const parts: string[] = [];
    this.h960.forEach((s, i) => {
      const white = (startTurn === "w") === (i % 2 === 0);
      if (white) parts.push(`${n}. ${s.move.san}`);
      else {
        parts.push(i === 0 ? `${n}... ${s.move.san}` : s.move.san);
        n++;
      }
    });
    const res = this.getHeaders().Result;
    return lines.join(nl) + nl + nl + parts.join(" ") + (res && res !== "*" ? " " + res : "");
  }
}

// ------------------------------------------------------------------------------------------- Chess960 starts
/** the start position for a Chess960 number 0..959 (Scharnagl numbering; 518 = the standard position) */
export function chess960Fen(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 959) throw new Error("bad 960 number");
  const row: (string | null)[] = Array(8).fill(null);
  let x = n;
  const b1 = x % 4; // light-squared bishop: b, d, f, h
  x = Math.floor(x / 4);
  row[b1 * 2 + 1] = "b";
  const b2 = x % 4; // dark-squared bishop: a, c, e, g
  x = Math.floor(x / 4);
  row[b2 * 2] = "b";
  const q = x % 6;
  x = Math.floor(x / 6);
  const free = () => row.map((p, i) => (p ? -1 : i)).filter((i) => i >= 0);
  row[free()[q]] = "q";
  const knights = [
    [0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4],
  ][x];
  const f1 = free();
  row[f1[knights[0]]] = "n";
  row[f1[knights[1]]] = "n";
  const f2 = free();
  row[f2[0]] = "r";
  row[f2[1]] = "k";
  row[f2[2]] = "r";
  const black = row.join("");
  const white = black.toUpperCase();
  const rooks = [...black].map((p, i) => (p === "r" ? i : -1)).filter((i) => i >= 0);
  const castle = rooks.map((f) => FILES[f]).sort().reverse();
  return `${black}/pppppppp/8/8/8/8/PPPPPPPP/${white} w ${castle.map((c) => c.toUpperCase()).join("")}${castle.join("")} - 0 1`;
}

export const random960 = (): number => Math.floor(Math.random() * 960);

/** the 960 number of a start FEN, or null */
export function chess960Number(fen: string): number | null {
  const first = fen.split(" ")[0].split("/")[0];
  for (let n = 0; n < 960; n++) if (chess960Fen(n).startsWith(first + "/")) return n;
  return null;
}

// ------------------------------------------------------------------------------------------- custom positions
export type FenProblem = "format" | "kings" | "pawns" | "check" | "turn" | "pieces";

/** is this FEN a legal starting position for a game? null = fine, else what's wrong */
export function fenProblem(fen: string): FenProblem | null {
  const t = fen.trim().split(/\s+/);
  if (t.length < 2 || !/^[pnbrqkPNBRQK1-8/]+$/.test(t[0])) return "format";
  const rows = t[0].split("/");
  if (rows.length !== 8) return "format";
  for (const r of rows) {
    let n = 0;
    for (const ch of r) n += /\d/.test(ch) ? +ch : 1;
    if (n !== 8) return "format";
  }
  if (!/^[wb]$/.test(t[1])) return "turn";
  const all = t[0];
  if ((all.match(/K/g) ?? []).length !== 1 || (all.match(/k/g) ?? []).length !== 1) return "kings";
  if (/[pP]/.test(rows[0]) || /[pP]/.test(rows[7])) return "pawns";
  const count = (re: RegExp) => (all.match(re) ?? []).length;
  if (count(/[PNBRQ]/g) > 15 || count(/[pnbrq]/g) > 15 || count(/P/g) > 8 || count(/p/g) > 8) return "pieces";
  let c: Chess;
  try {
    const p = [...t];
    while (p.length < 6) p.push(["w", "-", "-", "0", "1"][p.length - 1]);
    c = new Chess(p.join(" "), { skipValidation: true });
  } catch {
    return "format";
  }
  // the side NOT to move must not be in check (it would mean the last move left a king en prise)
  const other = t[1] === "w" ? "b" : "w";
  const king = SQUARES.find((s) => {
    const p = c.get(s);
    return p && p.type === "k" && p.color === other;
  });
  if (king && c.isAttacked(king, t[1] as Color)) return "check";
  return null;
}

/** a FEN with the castling rights that the board allows (drops rights whose king/rook aren't home) */
export function cleanCastling(fen: string): string {
  const t = fen.trim().split(/\s+/);
  while (t.length < 6) t.push(["w", "-", "-", "0", "1"][t.length - 1]);
  const g = grid(t[0]);
  const keep = [...(t[2] === "-" ? "" : t[2])].filter((ch) => {
    const white = ch === ch.toUpperCase();
    const row = g[white ? 7 : 0];
    const K = white ? "K" : "k";
    const R = white ? "R" : "r";
    const l = ch.toLowerCase();
    if (l === "k") return row[4] === K && row[7] === R;
    if (l === "q") return row[4] === K && row[0] === R;
    return false;
  });
  t[2] = keep.join("") || "-";
  return t.join(" ");
}
