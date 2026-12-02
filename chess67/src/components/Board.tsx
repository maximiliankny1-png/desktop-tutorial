import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactElement } from "react";
import { Chessground } from "chessground";
import type { Api } from "chessground/api";
import type { Config } from "chessground/config";
import type { Key } from "chessground/types";
import type { DrawShape } from "chessground/draw";
import { Chess, SQUARES } from "chess.js";
import { useSettings, boardColors } from "../lib/store.ts";

export type Color = "white" | "black";

export interface Arrow {
  from: string;
  to: string;
  color?: "green" | "blue" | "red" | "yellow" | "grey" | "orange";
  width?: number;
}

export interface SquareBadge {
  square: string;
  label: string;
  color: string;
  /** optional icon (e.g. the move-classification badge) shown instead of the text label */
  icon?: React.ReactNode;
}

export interface BoardProps {
  fen: string;
  orientation: Color;
  /** which side the user may move; null = no moves */
  movable: Color | "both" | null;
  lastMove?: [string, string] | null;
  onMove?: (from: string, to: string, promotion?: string) => void;
  arrows?: Arrow[];
  badge?: SquareBadge | null;
  highlights?: { square: string; className: string }[];
  premove?: boolean;
  /** hide coordinates regardless of settings */
  noCoords?: boolean;
  /** change to force the board back to `fen` (e.g. after a rejected move) */
  resetKey?: number;
}

function computeDests(fen: string, color: Color | "both"): Map<Key, Key[]> {
  const dests = new Map<Key, Key[]>();
  let chess: Chess;
  try {
    chess = new Chess(fen);
  } catch {
    return dests;
  }
  const turn = chess.turn() === "w" ? "white" : "black";
  if (color !== "both" && color !== turn) return dests;
  for (const s of SQUARES) {
    const ms = chess.moves({ square: s, verbose: true });
    if (ms.length) dests.set(s as Key, ms.map((m) => m.to as Key));
  }
  return dests;
}

/** right-click drawings by the user: chess.com-style yellow arrows and red square marks */
const USER_ARROW = "#ffaa00";
const ARROW_OPACITY = 0.8;

const ARROW_COLORS: Record<string, string> = {
  green: "#15781B",
  blue: "#003088",
  red: "#882020",
  yellow: "#e68f00",
  grey: "#4a4a4a",
  orange: "#d9700f",
};

export default function Board(props: BoardProps) {
  const el = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const settings = useSettings();
  const [promo, setPromo] = useState<{ from: string; to: string; color: Color } | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  // user drawings (right-click): chessground handles the input, we draw them ourselves
  const [userShapes, setUserShapes] = useState<DrawShape[]>([]);
  const [drawing, setDrawing] = useState<{ orig: string; dest?: string } | null>(null);
  const marksRef = useRef<Map<Key, string>>(new Map());

  const turnColor: Color = props.fen.split(" ")[1] === "b" ? "black" : "white";
  const inCheck = useMemo(() => {
    try {
      return new Chess(props.fen).inCheck();
    } catch {
      return false;
    }
  }, [props.fen]);

  const handleMove = (orig: Key, dest: Key) => {
    const p = propsRef.current;
    let chess: Chess;
    try {
      chess = new Chess(p.fen);
    } catch {
      return;
    }
    const piece = chess.get(orig as any);
    const isPromo = piece && piece.type === "p" && (dest[1] === "8" || dest[1] === "1");
    if (isPromo) {
      if (settingsRef.current.autoQueen) {
        p.onMove?.(orig, dest, "q");
      } else {
        setPromo({ from: orig, to: dest, color: piece.color === "w" ? "white" : "black" });
      }
      return;
    }
    p.onMove?.(orig, dest);
  };

  const config = (): Config => {
    const p = propsRef.current;
    const movableColor = p.movable ?? undefined;
    const isMyTurn = p.movable === "both" || p.movable === turnColor;
    return {
      fen: p.fen,
      orientation: p.orientation,
      turnColor,
      check: inCheck ? turnColor : false,
      lastMove: p.lastMove ? (p.lastMove as Key[]) : undefined,
      coordinates: !p.noCoords && settings.coordinates,
      animation: { enabled: settings.animation, duration: 180 },
      highlight: { lastMove: settings.highlightLastMove, check: true, custom: marksRef.current },
      movable: {
        free: false,
        color: movableColor,
        dests: p.movable && isMyTurn ? computeDests(p.fen, p.movable) : new Map(),
        showDests: settings.showDests,
        events: { after: (o, d) => handleMove(o, d) },
      },
      premovable: {
        enabled: !!p.premove,
        showDests: true,
        events: {},
      },
      draggable: { enabled: true, showGhost: true },
      selectable: { enabled: true },
      drawable: {
        enabled: true,
        visible: true,
        defaultSnapToValidMove: true,
        eraseOnClick: true,
        onChange: (shapes) => setUserShapes([...shapes]),
      },
    };
  };

  // mount
  useEffect(() => {
    if (!el.current) return;
    api.current = Chessground(el.current, config());
    const ro = new ResizeObserver(() => api.current?.redrawAll());
    ro.observe(el.current);
    // live preview of the arrow being drawn (chessground tracks it in state.drawable.current)
    let raf = 0;
    let grace = 0; // frames to wait for chessground to start the drawing
    const watch = () => {
      const cur = api.current?.state.drawable.current;
      if (cur) {
        grace = 0;
        setDrawing((d) => (d && d.orig === cur.orig && d.dest === cur.dest ? d : { orig: cur.orig, dest: cur.dest }));
        raf = requestAnimationFrame(watch);
      } else if (grace-- > 0) {
        raf = requestAnimationFrame(watch);
      } else {
        setDrawing(null);
        raf = 0;
      }
    };
    const onDown = () => {
      grace = 4;
      if (!raf) raf = requestAnimationFrame(watch);
    };
    const wrap = el.current;
    // capture phase: chessground stops propagation of the board's mousedown
    wrap.addEventListener("mousedown", onDown, true);
    return () => {
      wrap.removeEventListener("mousedown", onDown, true);
      cancelAnimationFrame(raf);
      ro.disconnect();
      api.current?.destroy();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // update
  useEffect(() => {
    if (!api.current) return;
    api.current.set(config());
    if (!props.premove) api.current.cancelPremove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    props.fen,
    props.orientation,
    props.movable,
    props.lastMove?.[0],
    props.lastMove?.[1],
    props.premove,
    props.resetKey,
    settings.coordinates,
    settings.animation,
    settings.showDests,
    settings.highlightLastMove,
  ]);

  // premove: play queued premove once it's our turn
  useEffect(() => {
    if (!api.current || !props.premove) return;
    const isMyTurn = props.movable === turnColor;
    if (isMyTurn) {
      const t = setTimeout(() => api.current?.playPremove(), 30);
      return () => clearTimeout(t);
    }
  }, [props.fen, props.premove, props.movable, turnColor]);

  // right-clicked squares (no drag) become red square marks, rendered under the pieces
  useEffect(() => {
    const m = new Map<Key, string>();
    for (const sh of userShapes) if (!sh.dest) m.set(sh.orig, "user-mark");
    marksRef.current = m;
    api.current?.set({ highlight: { custom: m } });
  }, [userShapes]);

  const colors = boardColors(settings);
  const style = {
    "--light": colors.light,
    "--dark": colors.dark,
    "--board-bg": boardSvg(colors.light, colors.dark),
  } as React.CSSProperties;

  const squarePos = (sq: string) => {
    const file = sq.charCodeAt(0) - 97;
    const rank = Number(sq[1]) - 1;
    const x = props.orientation === "white" ? file : 7 - file;
    const y = props.orientation === "white" ? 7 - rank : rank;
    return { left: `${x * 12.5}%`, top: `${y * 12.5}%` };
  };

  return (
    <div className="board-outer" style={style}>
      <div ref={el} className={`cg-wrap board-cg pieces-${settings.pieceSet}`} />
      <ArrowLayer
        orientation={props.orientation}
        arrows={[
          ...(props.arrows ?? []).map((a) => ({
            from: a.from,
            to: a.to,
            color: ARROW_COLORS[a.color ?? "green"] ?? ARROW_COLORS.green,
            width: (a.width ?? 14) / 64,
          })),
          ...userShapes.filter((sh) => sh.dest).map((sh) => ({ from: sh.orig, to: sh.dest!, color: USER_ARROW, width: 0.22 })),
          ...(drawing?.dest ? [{ from: drawing.orig, to: drawing.dest, color: USER_ARROW, width: 0.22 }] : []),
        ]}
      />
      {props.highlights?.map((h) => (
        <div key={h.square + h.className} className={`sq-hl ${h.className}`} style={squarePos(h.square)} />
      ))}
      {props.badge && (
        <div className="sq-badge-anchor" style={squarePos(props.badge.square)}>
          {props.badge.icon ? (
            <div className="sq-badge icon">{props.badge.icon}</div>
          ) : (
            <div className="sq-badge" style={{ background: props.badge.color }}>
              {props.badge.label}
            </div>
          )}
        </div>
      )}
      {promo && (
        <div className="promo-overlay" onClick={() => setPromo(null)}>
          <div
            className="promo-picker"
            style={{
              left: squarePos(promo.to).left,
              top: promo.to[1] === (props.orientation === "white" ? "8" : "1") ? "0%" : "50%",
              flexDirection: promo.to[1] === (props.orientation === "white" ? "8" : "1") ? "column" : "column-reverse",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {["q", "n", "r", "b"].map((r) => (
              <button
                key={r}
                className="promo-btn"
                onClick={() => {
                  const pm = promo;
                  setPromo(null);
                  props.onMove?.(pm.from, pm.to, r);
                }}
              >
                <img src={`/pieces/${settings.pieceSet}/${promo.color === "white" ? "w" : "b"}${r.toUpperCase()}.svg`} alt={r} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface ArrowSpec {
  from: string;
  to: string;
  color: string;
  /** shaft width in squares */
  width: number;
}

/** centre of a square in board units (0..8), honouring the orientation */
function centre(sq: string, orientation: Color): [number, number] {
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]) - 1;
  return orientation === "white" ? [f + 0.5, 7 - r + 0.5] : [7 - f + 0.5, r + 0.5];
}

/**
 * One arrow as a shaft polyline + head polygon in board units (one square = 1).
 * Knight moves are drawn as an L like chess.com: two squares straight, then one sideways.
 */
export function arrowGeometry(from: string, to: string, orientation: Color, width: number) {
  const [x1, y1] = centre(from, orientation);
  const [x2, y2] = centre(to, orientation);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const knight = (Math.abs(dx) === 1 && Math.abs(dy) === 2) || (Math.abs(dx) === 2 && Math.abs(dy) === 1);
  const headLen = Math.max(0.38, width * 1.9);
  const headW = Math.max(0.5, width * 2.5);
  const tipPast = 0.16; // the tip reaches a little past the target square's centre
  const start = 0.18; // start just off the moving piece's centre
  // corner of the L: travel the 2-square leg first
  const pts: [number, number][] = knight
    ? [[x1, y1], Math.abs(dy) === 2 ? [x1, y2] : [x2, y1], [x2, y2]]
    : [[x1, y1], [x2, y2]];
  const unit = (a: [number, number], b: [number, number]): [number, number] => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const u0 = unit(pts[0], pts[1]);
  const un = unit(pts[pts.length - 2], pts[pts.length - 1]);
  const tip: [number, number] = [x2 + un[0] * tipPast, y2 + un[1] * tipPast];
  const neck: [number, number] = [tip[0] - un[0] * headLen, tip[1] - un[1] * headLen];
  const first: [number, number] = [x1 + u0[0] * start, y1 + u0[1] * start];
  const shaft = [first, ...pts.slice(1, -1), neck];
  const n: [number, number] = [-un[1], un[0]];
  const head = [
    [neck[0] + (n[0] * headW) / 2, neck[1] + (n[1] * headW) / 2],
    tip,
    [neck[0] - (n[0] * headW) / 2, neck[1] - (n[1] * headW) / 2],
  ];
  const f = (p: number[]) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`;
  return { shaft: shaft.map(f).join(" "), head: head.map(f).join(" "), knight, corner: knight ? pts[1] : null };
}

/** SVG layer above the pieces for engine arrows and the user's right-click arrows. */
function ArrowLayer({ arrows, orientation }: { arrows: ArrowSpec[]; orientation: Color }) {
  if (!arrows.length) return null;
  const seen = new Set<string>();
  const items: ReactElement[] = [];
  for (const a of arrows) {
    const k = `${a.from}${a.to}${a.color}`;
    if (a.from === a.to || seen.has(k)) continue;
    seen.add(k);
    const g = arrowGeometry(a.from, a.to, orientation, a.width);
    // group opacity: shaft and head blend as one shape (no darker overlap where they meet)
    items.push(
      <g key={k} opacity={ARROW_OPACITY} data-arrow={`${a.from}${a.to}`} data-knight={g.knight ? "1" : undefined}>
        <polyline points={g.shaft} fill="none" stroke={a.color} strokeWidth={a.width} strokeLinejoin="miter" strokeLinecap="butt" />
        <polygon points={g.head} fill={a.color} />
      </g>,
    );
  }
  return (
    <svg className="arrow-layer" viewBox="0 0 8 8" preserveAspectRatio="none" aria-hidden>
      {items}
    </svg>
  );
}

/** Exact 8x8 checkerboard as an SVG data URI (a1 is dark; same for both orientations). */
export function boardSvg(light: string, dark: string): string {
  let rects = "";
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2 === 1) rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="${light}"/><g fill="${dark}">${rects}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function EvalBar({ cp, mate, orientation }: { cp: number; mate?: number | null; orientation: Color }) {
  // cp from White's POV
  const clamp = Math.max(-1000, Math.min(1000, cp));
  const whitePct = mate != null ? (mate > 0 ? 100 : mate < 0 ? 0 : 50) : 50 + 50 * (2 / (1 + Math.exp(-0.004 * clamp)) - 1);
  const label =
    mate != null && mate !== 0 ? `M${Math.abs(mate)}` : (Math.abs(cp) / 100).toFixed(Math.abs(cp) >= 1000 ? 0 : 1);
  const whiteAhead = mate != null ? mate > 0 : cp >= 0;
  const flipped = orientation === "black";
  return (
    <div className={`evalbar ${flipped ? "flipped" : ""}`}>
      <div className="evalbar-white" style={{ height: `${whitePct}%` }} />
      <div className={`evalbar-label ${whiteAhead ? "w" : "b"}`}>{label}</div>
    </div>
  );
}
