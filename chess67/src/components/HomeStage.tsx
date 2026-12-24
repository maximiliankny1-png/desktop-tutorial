// v1.11 Home's living board. One board whose pieces glide between today's three: the next lesson (its own line, or
// the level's piece on a walk), the daily puzzle (the move that sets it up, never the answer) and your last game vs
// Sev, replayed. Decoration only: aria-hidden, stops when hidden, off screen or with reduced motion.
import { useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "../lib/chess.ts";
import { boardColors, settingsStore } from "../lib/store.ts";
import type { Level } from "../lib/courses.ts";
import { motionOff } from "../lib/cursor.ts";

/** a picture of the board: pieces by square ("e4" -> "wN"), the squares to tint and the squares to dot */
interface Frame {
  pos: Record<string, string>;
  lit?: string[];
  dots?: string[];
}
export interface Scene {
  id: string;
  frames: Frame[];
  /** ms per frame */
  pace: number;
  /** seen from Black's side */
  flip?: boolean;
  /** start again after the last frame (else it stays there) */
  loop?: boolean;
}

function fenPos(fen: string): Record<string, string> {
  const pos: Record<string, string> = {};
  fen
    .split(" ")[0]
    .split("/")
    .forEach((row, r) => {
      let f = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) f += Number(ch);
        else pos["abcdefgh"[f++] + (8 - r)] = (ch === ch.toUpperCase() ? "w" : "b") + ch.toUpperCase();
      }
    });
  return pos;
}

/** the moves of a PGN or a "1. e4 e5 ..." line, as frames */
export function lineFrames(pgn: string, max = 60): Frame[] {
  try {
    const src = new Chess();
    src.loadPgn(pgn);
    const moves = src.history({ verbose: true }) as { from: string; to: string; before?: string; after?: string }[];
    if (!moves.length) return [];
    const out: Frame[] = [{ pos: fenPos(moves[0].before ?? new Chess().fen()) }];
    for (const m of moves.slice(0, max)) if (m.after) out.push({ pos: fenPos(m.after), lit: [m.from, m.to] });
    return out;
  } catch {
    return [];
  }
}

export function puzzleFrames(fen: string, first: string): Frame[] {
  const start: Frame = { pos: fenPos(fen) };
  try {
    const c = new Chess(fen);
    c.move({ from: first.slice(0, 2), to: first.slice(2, 4), promotion: first[4] });
    return [start, { pos: fenPos(c.fen()), lit: [first.slice(0, 2), first.slice(2, 4)] }];
  } catch {
    return [start];
  }
}

const sq = (f: number, r: number) => (f >= 0 && f < 8 && r >= 0 && r < 8 ? "abcdefgh"[f] + (r + 1) : null);
const JUMPS: Record<string, [number, number][]> = {
  N: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], // prettier-ignore
  K: [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], // prettier-ignore
};
const LINES: Record<string, [number, number][]> = {
  R: [[1, 0], [0, 1], [-1, 0], [0, -1]], // prettier-ignore
  Q: [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], // prettier-ignore
};
/** where a lone piece could go next */
function reach(p: string, at: string): string[] {
  const f = at.charCodeAt(0) - 97;
  const r = Number(at[1]) - 1;
  if (p === "P") return [sq(f, r + 1), r === 1 ? sq(f, r + 2) : null].filter(Boolean) as string[];
  if (JUMPS[p]) return JUMPS[p].map(([a, b]) => sq(f + a, r + b)).filter(Boolean) as string[];
  return (LINES[p] ?? []).flatMap(([a, b]) => Array.from({ length: 7 }, (_, i) => sq(f + a * (i + 1), r + b * (i + 1)))).filter(Boolean) as string[];
}
/** each level's own piece takes a walk: the pawn queens, the knight tours, the rook sweeps, the king strolls */
const WALKS: Record<Level, [string, string][]> = {
  Beginner: [["P", "d2"], ["P", "d4"], ["P", "d5"], ["P", "d6"], ["P", "d7"], ["Q", "d8"], ["Q", "h4"], ["Q", "e1"]], // prettier-ignore
  Intermediate: [["N", "b1"], ["N", "c3"], ["N", "e4"], ["N", "g5"], ["N", "f7"], ["N", "d6"], ["N", "b5"], ["N", "d4"], ["N", "f3"], ["N", "d2"]], // prettier-ignore
  Skilled: [["R", "a1"], ["R", "a5"], ["R", "f5"], ["R", "f7"], ["R", "c7"], ["R", "c3"], ["R", "g3"], ["R", "g1"]], // prettier-ignore
  Master: [["K", "e1"], ["K", "e2"], ["K", "d3"], ["K", "d4"], ["K", "e5"], ["K", "f4"], ["K", "f3"], ["K", "f2"]], // prettier-ignore
};
export function walkFrames(level: Level): Frame[] {
  return WALKS[level].map(([p, at], i, all) => ({
    pos: { [at]: `w${p}` },
    lit: i ? [all[i - 1][1], at] : [at],
    dots: reach(p, at),
  }));
}

interface Piece {
  id: number;
  p: string;
  at: string;
  gone?: boolean;
  /** the side it was seen from when it was placed */
  flip: boolean;
}
let ids = 0;
/** keep every piece that can stay the same piece, so it glides instead of blinking */
function settle(prev: Piece[], pos: Record<string, string>, flip: boolean): Piece[] {
  const left = new Map(Object.entries(pos));
  const alive = prev.filter((x) => !x.gone);
  // the board turns round between two scenes: change the pieces over, or all of them would cross in the middle
  if (alive.some((x) => x.flip !== flip)) return [...alive.map((x) => ({ ...x, gone: true })), ...settle([], pos, flip)];
  const next = new Map<number, Piece>();
  for (const x of alive)
    if (left.get(x.at) === x.p) {
      next.set(x.id, x);
      left.delete(x.at);
    }
  const dist = (a: string, b: string) => Math.hypot(a.charCodeAt(0) - b.charCodeAt(0), Number(a[1]) - Number(b[1]));
  for (const [at, p] of [...left]) {
    const from = alive.filter((x) => !next.has(x.id) && (x.p === p || (x.p[1] === "P" && x.p[0] === p[0] && p[1] === "Q" && /[18]$/.test(at) && dist(x.at, at) < 1.5))).sort((a, b) => dist(a.at, at) - dist(b.at, at))[0];
    if (from) next.set(from.id, { id: from.id, p, at, flip });
    else {
      const id = ++ids;
      next.set(id, { id, p, at, flip });
    }
  }
  // stable order, or React would move the nodes and drop the glide; taken pieces fade out where they stood
  return [...alive.map((x) => next.get(x.id) ?? { ...x, gone: true }), ...[...next.values()].filter((x) => !alive.some((a) => a.id === x.id))];
}

export function HomeStage(props: { scene: Scene | null; onEnd?: () => void }) {
  const s = settingsStore.use();
  const { light, dark } = boardColors(s);
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(true);
  const [step, setStep] = useState({ scene: "", i: 0 });
  const [pieces, setPieces] = useState<Piece[]>([]);
  const scene = props.scene;
  const still = motionOff();
  const i = !scene ? 0 : still ? scene.frames.length - 1 : step.scene === scene.id ? Math.min(step.i, scene.frames.length - 1) : 0;
  const frame = scene?.frames[i];

  useEffect(() => {
    if (frame) setPieces((p) => settle(p, frame.pos, !!scene?.flip));
  }, [frame]);

  // the clock: one timeout per frame, only while the board can be seen
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let on = true;
    const io = new IntersectionObserver(([e]) => ((on = e.isIntersecting), setSeen(on && !document.hidden)));
    const vis = () => setSeen(on && !document.hidden);
    io.observe(el);
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  const onEnd = useRef(props.onEnd);
  onEnd.current = props.onEnd;
  useEffect(() => {
    if (!scene || !seen || still) return;
    const last = i >= scene.frames.length - 1;
    const wait = i === 0 ? 1100 : last ? 2600 : scene.pace;
    const id = setTimeout(() => {
      if (!last) return setStep({ scene: scene.id, i: i + 1 });
      onEnd.current?.();
      if (scene.loop) setStep({ scene: scene.id, i: 0 });
    }, wait);
    return () => clearTimeout(id);
  }, [scene, i, seen, still]);

  const at = (q: string, flip = !!scene?.flip) => {
    const f = q.charCodeAt(0) - 97;
    const r = 8 - Number(q[1]);
    return flip ? { x: 7 - f, y: 7 - r } : { x: f, y: r };
  };
  const squares = useMemo(
    () => ({ background: `conic-gradient(${dark} 25%, ${light} 0 50%, ${dark} 0 75%, ${light} 0) 0 0 / 25% 25%` }),
    [light, dark],
  );
  const place = (q: string, flip?: boolean) => {
    const { x, y } = at(q, flip);
    return { transform: `translate(${x * 100}%, ${y * 100}%)` };
  };
  return (
    <div className="stage-tilt" ref={box} data-tilt aria-hidden>
      <div className="stage-board" style={squares}>
        {frame?.lit?.map((q, k) => <i key={`${i}-${q}-${k}`} className="lit" style={place(q)} />)}
        {frame?.dots?.map((q) => <i key={`${i}-${q}`} className="dot" style={place(q)} />)}
        {pieces.map((p) => (
          <span key={p.id} className={`pc${p.gone ? " gone" : ""}`} style={place(p.at, p.flip)}>
            <img src={`/pieces/${s.pieceSet}/${p.p}.svg`} alt="" draggable={false} />
          </span>
        ))}
      </div>
    </div>
  );
}
