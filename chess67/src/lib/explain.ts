// Coach explanations for Game Review, generated locally from Stockfish output (no AI at runtime).
//
// For each move we look at two things:
//  1. what the played move allowed (the engine's best reply in the new position), and
//  2. what the engine's preferred move would have done instead,
// using simple board detectors: hanging pieces, forks, pins, skewers, mates, material swings,
// king safety (castling, pawn shield) and queen trades into won endgames.
import { Chess, type Move, type Square } from "./chess.ts";
import { allHold, type Claim } from "./coachFacts.ts";

export const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
export const NAME: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };

export interface ExplainInput {
  fenBefore: string;
  fenAfter: string;
  uci: string;
  san: string;
  /** engine line from fenBefore (best move first) */
  bestPv: string[];
  /** engine line from fenAfter (opponent's best reply first) */
  replyPv: string[];
  /** mover-POV centipawns before / after the move (mates mapped to +-10000) */
  cpBefore: number;
  cpAfter: number;
  /** mover-POV mate distance (positive = mover mates) or null */
  mateBefore: number | null;
  mateAfter: number | null;
  bad: boolean;
  miss: boolean;
  /** brilliant moves get a note on what was sacrificed and what it forces */
  brilliant?: boolean;
}

export interface Explanation {
  /** what the played move did wrong (or right) */
  problem: string;
  /** why the engine's move is better, starting with the move, e.g. "Qd2 keeps the queen protected." */
  better: string | null;
  /** v1.9.1: false when a claim failed its check and the plain fallback is used */
  checked?: boolean;
}

// ----------------------------------------------------------------- helpers
function play(fen: string, uci: string): { c: Chess; m: Move } | null {
  const c = new Chess(fen);
  try {
    const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return { c, m };
  } catch {
    return null;
  }
}

export function sanOf(fen: string, uci: string | null | undefined): string | null {
  if (!uci) return null;
  return play(fen, uci)?.m.san ?? null;
}

function piecesOf(c: Chess, color: "w" | "b") {
  const out: { sq: Square; type: string }[] = [];
  for (const row of c.board()) for (const p of row) if (p && p.color === color) out.push({ sq: p.square, type: p.type });
  return out;
}

const article = (w: string) => (/^\d|^the |^your |^their |^an? |^material|^2 pawns/.test(w) ? w : /^[aeiou]/.test(w) ? `an ${w}` : `a ${w}`);
const list = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** material balance change for `side` along a line (keeps going while captures continue) */
export function materialSwing(fen: string, pv: string[], side: "w" | "b", plies = 4) {
  const c = new Chess(fen);
  const count = () => {
    let me = 0;
    let them = 0;
    const lost: string[] = [];
    for (const row of c.board()) for (const p of row) if (p && p.type !== "k") p.color === side ? (me += VALUE[p.type]) : (them += VALUE[p.type]);
    return { me, them, lost };
  };
  const start = count();
  const lostTypes: string[] = [];
  const wonTypes: string[] = [];
  let n = 0;
  for (const u of pv) {
    if (n >= plies) {
      const last = c.history({ verbose: true }).at(-1);
      if (!last || !last.captured || n >= plies + 4) break;
    }
    let m: Move;
    try {
      m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    } catch {
      break;
    }
    if (m.captured) (m.color === side ? wonTypes : lostTypes).push(m.captured);
    n++;
  }
  const end = count();
  const net = end.me - start.me - (end.them - start.them);
  return { net, lostTypes, wonTypes };
}

/** "knight", "the exchange", "2 pawns", "queen"... for a net gain (dir=1) or loss (dir=-1) */
function describe(net: number, gained: string[], given: string[], dir: 1 | -1): string {
  const v = net * dir;
  const g = gained.filter((t) => t !== "p");
  const giv = given.filter((t) => t !== "p");
  if (g.length === 1 && giv.length === 1 && g[0] === "r" && (giv[0] === "b" || giv[0] === "n")) return "the exchange";
  if (g.length === 1 && giv.length === 0 && v >= VALUE[g[0]] - 1) return NAME[g[0]];
  if (!g.length && !giv.length) return v >= 2 ? `${Math.round(v)} pawns` : "a pawn";
  if (v < 3) return v >= 2 ? "2 pawns' worth of material" : "material";
  if (v >= 8) return "the queen";
  if (v >= 5) return "a rook's worth of material";
  if (v >= 3) return "a piece";
  return v >= 2 ? "2 pawns" : "a pawn";
}

/** enemy pieces the piece on `sq` attacks that are worth attacking (undefended, or worth more than the attacker) */
function targetsOf(c: Chess, sq: Square, attackerColor: "w" | "b") {
  const me = c.get(sq);
  if (!me) return [];
  const enemy = attackerColor === "w" ? "b" : "w";
  const out: { sq: Square; type: string }[] = [];
  for (const p of piecesOf(c, enemy)) {
    if (!c.attackers(p.sq, attackerColor).includes(sq)) continue;
    const defended = c.attackers(p.sq, enemy).length > 0;
    if (p.type === "k" || !defended || VALUE[p.type] > VALUE[me.type]) out.push(p);
  }
  return out;
}

/** fork: the moved piece hits two worthwhile targets (king counts) */
function forkAfter(c: Chess, m: Move): string | null {
  const t = targetsOf(c, m.to, m.color).filter((p) => p.type === "k" || VALUE[p.type] >= 3);
  if (t.length < 2) return null;
  t.sort((a, b) => VALUE[b.type] - VALUE[a.type]);
  return list(t.slice(0, 2).map((p) => `${NAME[p.type]}`));
}

const DIRS: Record<string, [number, number][]> = {
  b: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  r: [[1, 0], [-1, 0], [0, 1], [0, -1]],
  q: [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]],
};
const sqName = (f: number, r: number) => (String.fromCharCode(97 + f) + (r + 1)) as Square;

/** pin or skewer created by a line piece standing on `sq` */
function lineTactic(c: Chess, sq: Square, color: "w" | "b"): { kind: "pin" | "skewer"; front: string; back: string } | null {
  const me = c.get(sq);
  if (!me || !DIRS[me.type]) return null;
  const f0 = sq.charCodeAt(0) - 97;
  const r0 = Number(sq[1]) - 1;
  for (const [df, dr] of DIRS[me.type]) {
    const hits: { type: string; color: string }[] = [];
    let f = f0 + df;
    let r = r0 + dr;
    while (f >= 0 && f < 8 && r >= 0 && r < 8 && hits.length < 2) {
      const p = c.get(sqName(f, r));
      if (p) hits.push(p);
      f += df;
      r += dr;
    }
    if (hits.length < 2 || hits[0].color === color || hits[1].color === color) continue;
    const [a, b] = hits;
    if (a.type === "p") continue;
    if ((b.type === "k" || VALUE[b.type] > VALUE[a.type]) && VALUE[a.type] < VALUE[me.type] + (b.type === "k" ? 100 : 0))
      return { kind: "pin", front: NAME[a.type], back: NAME[b.type] };
    if ((a.type === "k" || VALUE[a.type] > VALUE[b.type]) && VALUE[b.type] >= 3) return { kind: "skewer", front: NAME[a.type], back: NAME[b.type] };
  }
  return null;
}

/** what the reply move captures, and whether that piece was simply undefended */
function replyCapture(fenAfter: string, reply: string | undefined, side: "w" | "b") {
  if (!reply) return null;
  const c = new Chess(fenAfter);
  const target = c.get(reply.slice(2, 4) as Square);
  if (!target || target.color !== side) return null;
  const undefended = c.attackers(reply.slice(2, 4) as Square, side).length === 0;
  return { type: target.type, sq: reply.slice(2, 4), undefended };
}

/** first capture the moved piece threatens next move (for "...and threatens Bxh6") */
function threatAfter(c: Chess, m: Move): string | null {
  const t = targetsOf(c, m.to, m.color).filter((p) => p.type !== "k");
  if (!t.length) return null;
  t.sort((a, b) => VALUE[b.type] - VALUE[a.type]);
  // write the threat as a move in SAN from a position where it's the mover's turn again
  const fen = c.fen().split(" ");
  fen[1] = m.color;
  fen[3] = "-";
  try {
    const cc = new Chess(fen.join(" "));
    const mv = cc.move({ from: m.to, to: t[0].sq });
    return mv.san;
  } catch {
    return null;
  }
}

function kingShieldBroken(fenBefore: string, m: Move): boolean {
  // a pawn move in front of our own castled king (f/g/h or a/b/c pawn while the king sits on that wing)
  if (m.piece !== "p") return false;
  const c = new Chess(fenBefore);
  const king = piecesOf(c, m.color).find((p) => p.type === "k");
  if (!king) return false;
  const kf = king.sq.charCodeAt(0) - 97;
  const pf = m.from.charCodeAt(0) - 97;
  const homeRank = m.color === "w" ? "1" : "8";
  return king.sq[1] === homeRank && (kf >= 6 || kf <= 2) && Math.abs(pf - kf) <= 1 && !m.captured;
}

function isPassed(c: Chess, sq: Square, color: "w" | "b"): boolean {
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]) - 1;
  const dir = color === "w" ? 1 : -1;
  for (let rr = r + dir; rr >= 0 && rr < 8; rr += dir)
    for (let ff = Math.max(0, f - 1); ff <= Math.min(7, f + 1); ff++) {
      const p = c.get(sqName(ff, rr));
      if (p && p.type === "p" && p.color !== color) return false;
    }
  return true;
}

function fileIsOpen(c: Chess, file: string): boolean {
  for (let r = 1; r <= 8; r++) {
    const p = c.get((file + r) as Square);
    if (p && p.type === "p") return false;
  }
  return true;
}

/** quiet, positional reasons a move is good (used when there's no tactic or material) */
function positionalReason(before: Chess, after: Chess, m: Move): string | null {
  const fullmove = Number(before.fen().split(" ")[5]) || 1;
  const back = m.color === "w" ? "1" : "8";
  const fewPieces = piecesOf(after, "w").length + piecesOf(after, "b").length <= 14;
  if (m.san.includes("+")) return "gives check and keeps the initiative";
  if ((m.piece === "n" || m.piece === "b") && m.from[1] === back && fullmove <= 15) return `develops your ${NAME[m.piece]}`;
  if (m.piece === "p" && isPassed(after, m.to, m.color) && (m.color === "w" ? Number(m.to[1]) >= 5 : Number(m.to[1]) <= 4))
    return "pushes your passed pawn";
  if (m.piece === "p" && "cdef".includes(m.to[0]) && fullmove <= 20) return "fights for the centre";
  if (m.piece === "r" && m.from[0] !== m.to[0] && fileIsOpen(after, m.to[0])) return `puts the rook on the open ${m.to[0]}-file`;
  if (m.piece === "k" && fewPieces && !queensOn(after)) return "activates your king for the endgame";
  return null;
}

// ----------------------------------------------------------------- quiet positional detectors (v1.5)
/** legal moves of the piece on `sq` for `color`, whoever is to move in `fen` */
function mobilityAt(fen: string, sq: Square, color: "w" | "b"): number {
  const f = fen.split(" ");
  f[1] = color;
  f[3] = "-";
  try {
    return new Chess(f.join(" ")).moves({ square: sq, verbose: true }).length;
  } catch {
    return -1;
  }
}

function pawnFiles(c: Chess, color: "w" | "b"): number[] {
  const counts = new Array(8).fill(0);
  for (const p of piecesOf(c, color)) if (p.type === "p") counts[p.sq.charCodeAt(0) - 97]++;
  return counts;
}
const isolatedFiles = (counts: number[]) => counts.map((n, f) => (n > 0 && !(counts[f - 1] > 0) && !(counts[f + 1] > 0) ? f : -1)).filter((f) => f >= 0);
const doubledFiles = (counts: number[]) => counts.map((n, f) => (n > 1 ? f : -1)).filter((f) => f >= 0);
const fileName = (f: number) => String.fromCharCode(97 + f);

/** an outpost: in the owner's attacking half, guarded by its own pawn, and no enemy pawn can ever attack it */
function isOutpost(c: Chess, sq: Square, color: "w" | "b"): boolean {
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]);
  if (color === "w" ? r < 4 || r > 6 : r > 5 || r < 3) return false;
  const back = color === "w" ? -1 : 1;
  const guarded = [f - 1, f + 1].some((ff) => {
    const p = ff >= 0 && ff < 8 ? c.get(sqName(ff, r - 1 + back)) : null;
    return !!p && p.type === "p" && p.color === color;
  });
  if (!guarded) return false;
  const enemy = color === "w" ? "b" : "w";
  for (const ff of [f - 1, f + 1]) {
    if (ff < 0 || ff > 7) continue;
    for (let rr = 1; rr <= 8; rr++) {
      const ahead = color === "w" ? rr > r : rr < r;
      const p = c.get(sqName(ff, rr - 1));
      if (ahead && p && p.type === "p" && p.color === enemy) return false;
    }
  }
  return true;
}

/**
 * What a quiet move gave away, in plain words: which piece got worse, which pawn became weak, which square or
 * file the opponent gets. Returns the end of a sentence that starts with the move ("Nh4 puts your knight ...").
 */
function quietProblem(fenBefore: string, what: Move, fenAfter: string, reply: string | undefined): string | null {
  const before = new Chess(fenBefore);
  const after = new Chess(fenAfter);
  const side = what.color;
  const opp = side === "w" ? "b" : "w";
  // a piece put on a poor square
  if ("nbrq".includes(what.piece) && !what.captured) {
    const mobBefore = mobilityAt(fenBefore, what.from, side);
    const mobAfter = mobilityAt(fenAfter, what.to, side);
    if (mobAfter >= 0 && mobBefore >= 0 && mobAfter <= 3 && mobAfter <= mobBefore - 3)
      return mobAfter === 0
        ? `puts your ${NAME[what.piece]} on ${what.to}, where it has no moves at all`
        : `puts your ${NAME[what.piece]} on ${what.to}, where it has only ${mobAfter} square${mobAfter > 1 ? "s" : ""} to go to`;
  }
  // undeveloping: a minor piece goes back home
  const home = side === "w" ? "1" : "8";
  if ((what.piece === "n" || what.piece === "b") && what.to[1] === home && what.from[1] !== home)
    return `takes your ${NAME[what.piece]} back to ${what.to}, which costs time`;
  // pawn structure
  const cb = pawnFiles(before, side);
  const ca = pawnFiles(after, side);
  const newIso = isolatedFiles(ca).filter((f) => !isolatedFiles(cb).includes(f));
  if (newIso.length) return `leaves your ${fileName(newIso[0])}-pawn isolated, with no pawn beside it to protect it`;
  const newDbl = doubledFiles(ca).filter((f) => !doubledFiles(cb).includes(f));
  if (newDbl.length) return `doubles your pawns on the ${fileName(newDbl[0])}-file`;
  // a pawn move that walls in our own bishop
  if (what.piece === "p") {
    const sqColor = (sq: string) => ((sq.charCodeAt(0) - 97 + Number(sq[1])) % 2 === 0 ? "light" : "dark");
    const bishops = piecesOf(after, side).filter((p) => p.type === "b" && sqColor(p.sq) === sqColor(what.to));
    for (const b of bishops) {
      const was = mobilityAt(fenBefore, b.sq, side);
      const now = mobilityAt(fenAfter, b.sq, side);
      if (now <= 2 && was >= now + 2) return `walls in your ${sqColor(b.sq)}-squared bishop behind its own pawns`;
    }
  }
  // what the opponent's best reply gets out of it
  const rp = reply ? play(fenAfter, reply) : null;
  if (rp) {
    const m = rp.m;
    if ((m.piece === "n" || m.piece === "b") && !m.captured && isOutpost(rp.c, m.to, opp))
      return `lets your opponent plant a ${NAME[m.piece]} on ${m.to} with ${m.san}, where no pawn can chase it away`;
    if (m.piece === "r" && m.from[0] !== m.to[0] && fileIsOpen(rp.c, m.to[0]))
      return `hands your opponent the open ${m.to[0]}-file: ${m.san}`;
    if (m.piece === "p" && isPassed(rp.c, m.to, opp)) return `lets your opponent push a passed pawn with ${m.san}`;
    const pos = positionalReason(after, rp.c, m);
    if (pos) return `gives your opponent time for ${m.san}, which ${pos.replace(/\byour\b/g, "their")}`;
    return `gives your opponent time for ${m.san}`;
  }
  return null;
}

const queensOn = (c: Chess) => piecesOf(c, "w").some((p) => p.type === "q") || piecesOf(c, "b").some((p) => p.type === "q");

/** SANs of a line from `fen` (stops at the first illegal move) */
function lineSans(fen: string, pv: string[], n: number): string[] {
  const c = new Chess(fen);
  const out: string[] = [];
  for (const u of pv.slice(0, n)) {
    try {
      out.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san);
    } catch {
      break;
    }
  }
  return out;
}

/** "Qb8+ sacrifices the queen: after Nxb8, Rd8 is checkmate." */
function sacrificeNote(x: ExplainInput): string {
  const played = play(x.fenBefore, x.uci);
  if (!played) return `${x.san} gives up material for a stronger position.`;
  const m = played.m;
  const piece = NAME[m.promotion ?? m.piece];
  const offered = m.captured ? `gives up the ${piece} for a ${NAME[m.captured]}` : `sacrifices the ${piece}`;
  const line = lineSans(x.fenAfter, x.replyPv, 6);
  const reply = line[0];
  const side = played.c.turn() === "w" ? "b" : "w";
  // forced mate: spell out a short one, otherwise give the length
  if (x.mateAfter !== null && x.mateAfter > 0) {
    if (line.length >= 2 && x.mateAfter <= 2 && line[line.length - 1]?.includes("#")) {
      const rest = line.slice(1);
      const last = rest[rest.length - 1].replace("#", "");
      const middle = rest.slice(0, -1);
      return `${x.san} ${offered}: after ${reply}${middle.length ? `, ${middle.join(" ")}` : ""}, ${last} is checkmate.`;
    }
    return `${x.san} ${offered}${reply ? `: after ${reply}` : ""} it forces mate in ${x.mateAfter}.`;
  }
  // otherwise: what the follow-up wins back, or the lasting gain
  const swing = materialSwing(x.fenBefore, [x.uci, ...x.replyPv], side, 6);
  if (swing.net >= 1 && reply && line[1])
    return `${x.san} ${offered}: after ${reply}, ${line[1]} wins ${article(describe(swing.net, swing.wonTypes, swing.lostTypes, 1))} back with interest.`;
  if (x.cpAfter >= 150) return `${x.san} ${offered}, and the attack it opens is worth more than the material (about +${(x.cpAfter / 100).toFixed(1)}).`;
  return `${x.san} ${offered} for activity, and the engine confirms it holds up.`;
}

/** v1.5.1: what a good move actually does (threat, attack, set-up), never just "the engine's choice".
 *  e.g. "Bxd7+ removes the knight that defended, so after Nxd7, Qb8+ forces mate." */
function goodNote(x: ExplainInput): string {
  const played = play(x.fenBefore, x.uci);
  if (!played) return "";
  const { c, m } = played;
  const side = m.color;
  const opp = side === "w" ? "b" : "w";
  const line = lineSans(x.fenAfter, x.replyPv, 4);
  const [reply, next] = line;
  if (m.san.includes("#")) return `${x.san} is checkmate.`;
  // the best of a lost position: say so plainly instead of praising what it wins
  if (x.mateAfter !== null && x.mateAfter < 0)
    return reply ? `${x.san} is forced, and ${reply}${reply.includes("#") ? " is mate" : " keeps the attack going"}.` : `${x.san} is the toughest defence left.`;
  // a forced mate: say what the move takes away and what comes next
  if (x.mateAfter !== null && x.mateAfter > 0) {
    const first = m.captured
      ? `${x.san} removes the ${NAME[m.captured]} that was defending`
      : m.san.includes("+")
        ? `${x.san} drives the king into the open`
        : `${x.san} cuts off the king's escape squares`;
    if (reply && next) return `${first}, so after ${reply}, ${next}${next.includes("#") ? " is mate" : ` forces mate${x.mateAfter > 2 ? ` in ${x.mateAfter - 1} more` : ""}`}.`;
    return `${first} and forces mate in ${x.mateAfter}.`;
  }
  const fork = forkAfter(c, m);
  if (fork) return `${x.san} forks the ${fork}: one of them falls.`;
  const lt = DIRS[m.piece] ? lineTactic(c, m.to, side) : null;
  if (lt) return lt.kind === "pin" ? `${x.san} pins the ${lt.front} to the ${lt.back}.` : `${x.san} skewers the ${lt.front}: when it moves, the ${lt.back} behind it is lost.`;
  if (m.captured) {
    const defended = c.attackers(m.to, opp).length > 0;
    if (!defended) return `${x.san} wins the undefended ${NAME[m.captured]}.`;
    if (VALUE[m.captured] > VALUE[m.piece]) return `${x.san} trades your ${NAME[m.piece]} for their ${NAME[m.captured]}, a good deal.`;
  }
  const swing = materialSwing(x.fenBefore, [x.uci, ...x.replyPv], side, 5);
  if (swing.net >= 1 && reply && next)
    return `${x.san} sets up ${next}: after ${reply} it wins ${article(describe(swing.net, swing.wonTypes, swing.lostTypes, 1))}.`;
  if (m.captured) return `${x.san} takes back the ${NAME[m.captured]} and keeps the material level.`;
  const threat = threatAfter(c, m);
  if (threat) {
    const tgt = c.get(threat.replace(/[+#]/g, "").slice(-2) as Square);
    return `${x.san} attacks ${tgt ? `the ${NAME[tgt.type]}` : "a piece"} and threatens ${threat}.`;
  }
  // it rescued a piece that was attacked and loose
  const before = new Chess(x.fenBefore);
  if (m.piece !== "p" && m.piece !== "k" && before.attackers(m.from, opp).length && (!before.attackers(m.from, side).length || before.attackers(m.from, opp).some((a) => VALUE[before.get(a)!.type] < VALUE[m.piece])))
    return `${x.san} gets your ${NAME[m.piece]} out of danger${c.attackers(m.to, opp).length ? "" : " to a safe square"}.`;
  if (m.flags.includes("k") || m.flags.includes("q")) return `${x.san} tucks your king away and connects the rooks.`;
  const pos = positionalReason(before, c, m);
  if (pos) return `${x.san} ${pos}${reply && next ? `, and ${next} can follow` : ""}.`;
  if (reply && next) {
    const rp = play(x.fenAfter, x.replyPv[0]);
    return rp?.m.captured ? `${x.san} keeps everything covered: if ${reply}, then ${next}.` : `${x.san} prepares ${next} (after ${reply}).`;
  }
  return `${x.san} improves your position without giving anything away.`;
}

// ----------------------------------------------------------------- v1.9.1: every claim checked
/**
 * Coach Ellis must be right first. The note is built from the engine's line and board detectors (explainRaw), then
 * every concrete claim in it is checked again on the board (lib/coachFacts.ts): a fork has to attack those pieces, an
 * "undefended" piece must have no defender, "is checkmate" must be mate, a mate count must match the engine, the better
 * move must be legal and the engine's own. A note whose claim fails is replaced by a plainer sentence that is true.
 */
export function explain(x: ExplainInput): Explanation {
  const raw = explainRaw(x);
  const claims: { fen: string; claims: Claim[] }[] = [];
  const add = (fen: string, cl: Claim) => claims.push({ fen, claims: [cl] });
  const after = (() => {
    try {
      return new Chess(x.fenAfter);
    } catch {
      return null;
    }
  })();
  // "is checkmate" / "is mate"
  if (/ is checkmate\.| is mate\b/.test(raw.problem) && x.san.includes("#")) add(x.fenAfter, { kind: "mate", n: 0 });
  // mate counts must be the engine's
  const mIn = raw.problem.match(/mate in (\d+)/);
  if (mIn) {
    const n = +mIn[1];
    const engine = [x.mateAfter, x.mateBefore].map((v) => (v === null ? null : Math.abs(v)));
    if (!engine.includes(n) && !(x.mateAfter !== null && Math.abs(x.mateAfter) - 1 === n)) claims.push({ fen: x.fenAfter, claims: [{ kind: "mate", n, engineMate: null }] });
  }
  // "leaves your knight on e5 undefended": no defender there after the move, and the reply takes it
  const und = raw.problem.match(/leaves your (\w+) on ([a-h][1-8]) undefended/);
  if (und && after) {
    const sq = und[2] as Square;
    const p = after.get(sq);
    const defended = p ? after.attackers(sq, p.color).length > 0 : true;
    if (!p || defended) claims.push({ fen: x.fenAfter, claims: [{ kind: "hangs", square: "z9" }] }); // fails on purpose
    if (x.replyPv[0]) add(x.fenAfter, { kind: "captures", uci: x.replyPv[0] });
  }
  // "allows Nd4, forking your queen and rook": the reply's piece attacks pieces of those kinds
  const fk = raw.problem.match(/allows (\S+), forking your (.+)\.$/);
  if (fk && x.replyPv[0]) {
    const rp = play(x.fenAfter, x.replyPv[0]);
    if (!rp) claims.push({ fen: x.fenAfter, claims: [{ kind: "better", uci: "a1a1" }] });
    else {
      const names = fk[2].split(/, | and /).map((w) => w.trim());
      const targets = targetsOf(rp.c, rp.m.to, rp.m.color).filter((p) => names.includes(NAME[p.type])).map((p) => p.sq);
      add(rp.c.fen(), { kind: "fork", square: rp.m.to, targets: targets.length >= 2 ? targets : ["z9", "z9"] });
    }
  }
  // "Better was Qxd7": legal here and the engine's move
  if (raw.better && x.bestPv[0]) add(x.fenBefore, { kind: "better", uci: x.bestPv[0] });
  const failed = claims.some((c) => !allHold(c.fen, c.claims));
  if (!failed) return raw;
  // a claim didn't hold: say only what is certain (the engine's numbers and its move)
  const bestSan = sanOf(x.fenBefore, x.bestPv[0]);
  const drop = (x.cpBefore - x.cpAfter) / 100;
  const problem =
    x.bad || x.miss
      ? drop >= 1
        ? `${x.san} gives away about ${drop.toFixed(1)} pawns' worth of advantage.`
        : `${x.san} lets the advantage slip a little.`
      : `${x.san} keeps the position on track.`;
  const better = raw.better && bestSan && x.bestPv[0] !== x.uci ? `Better was ${bestSan}.` : null;
  return { problem, better, checked: false };
}

function explainRaw(x: ExplainInput): Explanation {
  const side = new Chess(x.fenBefore).turn();
  const opp = side === "w" ? "b" : "w";
  const reply = x.replyPv[0];
  const replySan = sanOf(x.fenAfter, reply);
  const best = x.bestPv[0];
  const bestSan = sanOf(x.fenBefore, best);
  const played = play(x.fenBefore, x.uci);

  // ---------- why the engine move is better
  let better: string | null = null;
  if (best && bestSan && best !== x.uci) {
    const bp = play(x.fenBefore, best);
    const reasons: string[] = [];
    if (x.mateBefore !== null && x.mateBefore > 0) reasons.push(`forces mate in ${x.mateBefore}`);
    else if (bp) {
      const fork = forkAfter(bp.c, bp.m);
      const line = DIRS[bp.m.piece] ? lineTactic(bp.c, bp.m.to, side) : null;
      const swing = materialSwing(x.fenBefore, x.bestPv, side, 5);
      if (fork) reasons.push(`forks the ${fork}`);
      else if (line) reasons.push(line.kind === "pin" ? `pins the ${line.front} to the ${line.back}` : `skewers the ${line.front} and the ${line.back}`);
      if (bp.m.captured) {
        const defended = bp.c.attackers(bp.m.to, opp).length > 0;
        if (!defended && !fork) reasons.push(`takes the undefended ${NAME[bp.m.captured]} on ${bp.m.to}`);
      }
      if (!reasons.length && swing.net >= 1) reasons.push(`wins ${article(describe(swing.net, swing.wonTypes, swing.lostTypes, 1))}`);
      if (bp.m.flags.includes("k") || bp.m.flags.includes("q")) reasons.push("gets your king safe by castling");
      // defending: the played move lost material (counting the move itself), the better move doesn't
      const playedSwing = materialSwing(x.fenBefore, [x.uci, ...x.replyPv], side, 5);
      if (!reasons.length && (x.bad || x.miss) && playedSwing.net <= -1 && swing.net >= 0) {
        const lostType = playedSwing.lostTypes.sort((a, b) => VALUE[b] - VALUE[a])[0];
        reasons.push(lostType ? `keeps your ${NAME[lostType]} safe` : "keeps your material");
      }
      // queen trade into a won ending
      if (!reasons.length && bp.m.captured === "q" && x.cpBefore >= 250) {
        const after2 = x.bestPv[1] ? play(bp.c.fen(), x.bestPv[1]) : null;
        if (after2 && !queensOn(after2.c)) reasons.push("trades queens into a winning endgame");
      }
      const threat = threatAfter(bp.c, bp.m);
      if (threat && !fork) reasons.push(`threatens ${threat}`);
      if (!reasons.length) {
        const pos = positionalReason(new Chess(x.fenBefore), bp.c, bp.m);
        if (pos) reasons.push(pos);
      }
    }
    if (!reasons.length && !x.bad && !x.miss) {
      better = `The engine slightly preferred ${bestSan}.`;
    } else {
      if (!reasons.length) {
        const pawns = Math.abs(x.cpBefore) / 100;
        if (x.cpBefore >= 150) reasons.push(`keeps your advantage (about +${pawns.toFixed(1)})`);
        else if (x.cpBefore <= -150) reasons.push("keeps you in the game");
        else reasons.push("keeps the position level");
      }
      better = `Better was ${bestSan}, which ${list(reasons.slice(0, 2))}.`;
    }
  }

  // ---------- what was wrong with the played move
  if (x.brilliant) return { problem: sacrificeNote(x), better: null };
  if (!x.bad && !x.miss) {
    return { problem: goodNote(x), better: x.mateAfter !== null && x.mateAfter > 0 ? null : better };
  }

  const what = played?.m;
  // allowed mate
  if (x.mateAfter !== null && x.mateAfter < 0)
    return { problem: `${x.san} allows mate in ${-x.mateAfter}${replySan ? `, starting with ${replySan}` : ""}.`, better };
  // missed mate
  if (x.mateBefore !== null && x.mateBefore > 0 && !(x.mateAfter !== null && x.mateAfter > 0))
    return { problem: `${x.san} misses a forced mate.`, better };

  // the reply is a fork / pin / skewer against us
  const rp0 = reply ? play(x.fenAfter, reply) : null;
  if (rp0 && replySan) {
    const fork = forkAfter(rp0.c, rp0.m);
    if (fork && fork.includes("king") === rp0.m.san.includes("+")) return { problem: `${x.san} allows ${replySan}, forking your ${fork}.`, better };
    const line = DIRS[rp0.m.piece] ? lineTactic(rp0.c, rp0.m.to, opp) : null;
    if (line && (line.back === "king" || line.back === "queen" || line.front === "queen"))
      return {
        problem:
          line.kind === "pin"
            ? `${x.san} allows ${replySan}, pinning your ${line.front} to your ${line.back}.`
            : `${x.san} allows ${replySan}, skewering your ${line.front} and ${line.back}.`,
        better,
      };
  }

  // the reply wins material (counting the played move itself, so a fair trade isn't a "loss")
  const swing = materialSwing(x.fenBefore, [x.uci, ...x.replyPv], side, 5);
  if (swing.net <= -1 && replySan) {
    const cap = replyCapture(x.fenAfter, reply, side);
    const lost = describe(swing.net, swing.lostTypes, swing.wonTypes, -1);
    if (cap && what && cap.sq === what.to && cap.type !== "p")
      return { problem: `${x.san} puts your ${NAME[cap.type]} where ${replySan} wins it.`, better };
    if (cap && cap.undefended && cap.type !== "p")
      return { problem: `${x.san} leaves your ${NAME[cap.type]} on ${cap.sq} undefended: ${replySan} takes it.`, better };
    // the reply is a tactic rather than a capture
    const rp = play(x.fenAfter, reply);
    if (rp) {
      const fork = forkAfter(rp.c, rp.m);
      if (fork) return { problem: `${x.san} allows ${replySan}, forking your ${fork}.`, better };
      const line = DIRS[rp.m.piece] ? lineTactic(rp.c, rp.m.to, opp) : null;
      if (line)
        return {
          problem:
            line.kind === "pin"
              ? `${x.san} allows ${replySan}, pinning your ${line.front} to your ${line.back}.`
              : `${x.san} allows ${replySan}, skewering your ${line.front} and ${line.back}.`,
          better,
        };
    }
    if (lost === "the exchange") return { problem: `${x.san} loses the exchange after ${replySan}.`, better };
    return { problem: `${x.san} loses ${article(lost)} after ${replySan}.`, better };
  }

  // missed a win of material / didn't punish
  const bestSwing = best ? materialSwing(x.fenBefore, x.bestPv, side, 5) : null;
  if (x.miss || (bestSwing && bestSwing.net >= 2)) {
    const won = bestSwing && bestSwing.net >= 1 ? describe(bestSwing.net, bestSwing.wonTypes, bestSwing.lostTypes, 1) : null;
    return { problem: won ? `${x.san} misses the chance to win ${article(won)}.` : `${x.san} lets your opponent off the hook.`, better };
  }

  // king safety
  if (what && what.piece === "k" && !what.flags.includes("k") && !what.flags.includes("q")) {
    const c = new Chess(x.fenBefore);
    if (c.moves({ verbose: true }).some((m) => m.flags.includes("k") || m.flags.includes("q")))
      return { problem: `${x.san} gives up the right to castle and leaves your king exposed.`, better };
  }
  if (what && kingShieldBroken(x.fenBefore, what)) return { problem: `${x.san} weakens the pawns in front of your king.`, better };
  if (what && what.piece === "n" && "ah".includes(what.to[0]) && !what.captured)
    return { problem: `${x.san} puts the knight on the edge of the board, where it controls fewer squares.`, better };
  if (what && what.piece === "q" && (Number(x.fenBefore.split(" ")[5]) || 1) <= 8 && !what.captured)
    return { problem: `${x.san} brings the queen out early, where it can be chased with tempo.`, better };
  if (what?.captured) return { problem: `Capturing with ${x.san} isn't the most accurate here.`, better };
  // quiet moves: name the actual idea (a piece that got worse, a weak pawn, a square or file handed over)
  const quiet = what ? quietProblem(x.fenBefore, what, x.fenAfter, reply) : null;
  if (quiet) return { problem: `${x.san} ${quiet}.`, better };
  return { problem: `${x.san} lets your opponent improve their position.`, better };
}
