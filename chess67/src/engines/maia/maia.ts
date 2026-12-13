import { Chess } from "../../lib/chess.ts";
import { MaiaNet, loadWeights } from "./net.ts";
import { encodePosition, policyIndex } from "./encode.ts";

export const MAIA_LEVELS = [1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900];

export interface MoveProb {
  uci: string;
  prob: number;
}

export interface MaiaResult {
  moves: MoveProb[]; // sorted by probability, descending
  wdl: [number, number, number]; // for the side to move
}

export async function gunzip(data: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream("gzip");
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function createNet(data: Uint8Array): Promise<MaiaNet> {
  // gzip magic 1f 8b: decompress unless a server already did it for us
  const raw = data[0] === 0x1f && data[1] === 0x8b ? await gunzip(data) : data;
  return new MaiaNet(loadWeights(raw));
}

const STANDARD_START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** lc0 encodes castling as "king takes rook". */
function lc0CastleTarget(to: string, flags: string): string {
  if (flags.includes("k")) return (to[0] === "g" ? "h" : to[0]) + to[1];
  if (flags.includes("q")) return (to[0] === "c" ? "a" : to[0]) + to[1];
  return to;
}

/**
 * Evaluate a position.
 * @param startFen starting position of the game
 * @param movesUci moves played from startFen (uci strings)
 */
export function evaluate(net: MaiaNet, startFen: string, movesUci: string[]): MaiaResult {
  const chess = new Chess(startFen);
  const history = [chess.fen()];
  for (const m of movesUci) {
    chess.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
    history.push(chess.fen());
  }
  const standard = startFen.split(" ")[0] === STANDARD_START.split(" ")[0];
  const planes = encodePosition(history, standard);
  const out = net.forward(planes);
  const black = chess.turn() === "b";
  const legal = chess.moves({ verbose: true });
  const logits: number[] = [];
  const ucis: string[] = [];
  for (const mv of legal) {
    const to = lc0CastleTarget(mv.to, mv.flags);
    const idx = policyIndex(mv.from, to, mv.promotion, black);
    logits.push(idx >= 0 ? out.policy[idx] : -1e9);
    ucis.push(mv.from + mv.to + (mv.promotion ?? ""));
  }
  const max = Math.max(...logits);
  const exps = logits.map((l) => Math.exp(l - max));
  const z = exps.reduce((a, b) => a + b, 0);
  const moves = ucis.map((uci, i) => ({ uci, prob: exps[i] / z })).sort((a, b) => b.prob - a.prob);
  return { moves, wdl: out.wdl };
}
