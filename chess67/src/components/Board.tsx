import { useEffect, useMemo, useRef, useState } from "react";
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
      highlight: { lastMove: settings.highlightLastMove, check: true },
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
        brushes: Object.fromEntries(
          Object.entries(ARROW_COLORS).map(([k, c]) => [k, { key: k, color: c, opacity: 0.85, lineWidth: 10 }]),
        ) as any,
      },
    };
  };

  // mount
  useEffect(() => {
    if (!el.current) return;
    api.current = Chessground(el.current, config());
    const ro = new ResizeObserver(() => api.current?.redrawAll());
    ro.observe(el.current);
    return () => {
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

  // arrows
  useEffect(() => {
    if (!api.current) return;
    const shapes: DrawShape[] = (props.arrows ?? []).map((a) => ({
      orig: a.from as Key,
      dest: a.to as Key,
      brush: a.color ?? "green",
      modifiers: a.width ? { lineWidth: a.width } : undefined,
    }));
    api.current.setAutoShapes(shapes);
  }, [JSON.stringify(props.arrows)]);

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
      {props.highlights?.map((h) => (
        <div key={h.square + h.className} className={`sq-hl ${h.className}`} style={squarePos(h.square)} />
      ))}
      {props.badge && (
        <div className="sq-badge-anchor" style={squarePos(props.badge.square)}>
          <div className="sq-badge" style={{ background: props.badge.color }}>
            {props.badge.label}
          </div>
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
