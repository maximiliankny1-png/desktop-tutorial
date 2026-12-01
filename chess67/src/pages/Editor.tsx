import { useEffect, useRef, useState } from "react";
import { Chessground } from "chessground";
import type { Api } from "chessground/api";
import type { Piece, Role } from "chessground/types";
import { Chess } from "chess.js";
import { boardColors, useSettings } from "../lib/store.ts";
import { boardSvg } from "../components/Board.tsx";
import { Icon } from "../components/icons.tsx";
import { navigate } from "../lib/nav.ts";
import { Seg } from "../components/common.tsx";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
const ROLES: Role[] = ["king", "queen", "rook", "bishop", "knight", "pawn"];
const LETTER: Record<Role, string> = { king: "K", queen: "Q", rook: "R", bishop: "B", knight: "N", pawn: "P" };

type Tool = { color: "white" | "black"; role: Role } | "trash" | null;

export default function Editor({ initialFen }: { initialFen?: string }) {
  const settings = useSettings();
  const el = useRef<HTMLDivElement>(null);
  const cg = useRef<Api | null>(null);
  const [placement, setPlacement] = useState(initialFen?.split(" ")[0] ?? START);
  const [turn, setTurn] = useState<"w" | "b">((initialFen?.split(" ")[1] as "w" | "b") ?? "w");
  const [castle, setCastle] = useState({ K: true, Q: true, k: true, q: true });
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [tool, setTool] = useState<Tool>(null);
  const toolRef = useRef<Tool>(null);
  toolRef.current = tool;
  const [fenInput, setFenInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!el.current) return;
    cg.current = Chessground(el.current, {
      fen: placement,
      orientation,
      coordinates: settings.coordinates,
      movable: { free: true, color: "both", showDests: false },
      premovable: { enabled: false },
      draggable: { enabled: true, deleteOnDropOff: true, showGhost: false },
      animation: { enabled: false },
      highlight: { lastMove: false, check: false },
      drawable: { enabled: false },
      events: {
        change: () => setPlacement(cg.current!.getFen()),
        select: (key) => {
          const t = toolRef.current;
          if (!t) return;
          const api = cg.current!;
          if (t === "trash") api.setPieces(new Map([[key, undefined]]));
          else api.setPieces(new Map([[key, { color: t.color, role: t.role }]]));
          api.selectSquare(null);
          setPlacement(api.getFen());
        },
      },
    });
    const ro = new ResizeObserver(() => cg.current?.redrawAll());
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      cg.current?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    cg.current?.set({ orientation });
  }, [orientation]);

  const setBoard = (p: string) => {
    cg.current?.set({ fen: p });
    setPlacement(p);
  };

  // castling rights only where king and rook stand on their home squares
  const board = new Map<string, string>();
  {
    const rows = placement.split("/");
    rows.forEach((row, r) => {
      let f = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) f += Number(ch);
        else {
          board.set("abcdefgh"[f] + (8 - r), ch);
          f++;
        }
      }
    });
  }
  const can = {
    K: board.get("e1") === "K" && board.get("h1") === "R",
    Q: board.get("e1") === "K" && board.get("a1") === "R",
    k: board.get("e8") === "k" && board.get("h8") === "r",
    q: board.get("e8") === "k" && board.get("a8") === "r",
  };
  const castling = (["K", "Q", "k", "q"] as const).filter((c) => can[c] && castle[c]).join("") || "-";
  const fen = `${placement} ${turn} ${castling} - 0 1`;

  let valid: string | null = null;
  try {
    const c = new Chess(fen);
    // the side not to move must not be in check
    const flipped = new Chess(fen.replace(/ [wb] /, turn === "w" ? " b " : " w "), { skipValidation: true });
    if (flipped.inCheck()) valid = `${turn === "w" ? "Black" : "White"} is in check but it's not their move`;
    void c;
  } catch (e) {
    valid = e instanceof Error ? e.message.replace(/^Invalid FEN: /, "") : "Invalid position";
  }

  const loadFen = () => {
    const t = fenInput.trim();
    try {
      new Chess(t);
      const parts = t.split(/\s+/);
      setBoard(parts[0]);
      setTurn(parts[1] === "b" ? "b" : "w");
      const c = parts[2] ?? "-";
      setCastle({ K: c.includes("K"), Q: c.includes("Q"), k: c.includes("k"), q: c.includes("q") });
      setError(null);
      setFenInput("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid FEN");
    }
  };

  const colors = boardColors(settings);
  const style = { "--light": colors.light, "--dark": colors.dark, "--board-bg": boardSvg(colors.light, colors.dark) } as React.CSSProperties;

  const palette = (color: "white" | "black") => (
    <div className="palette">
      {ROLES.map((role) => {
        const on = tool && tool !== "trash" && tool.color === color && tool.role === role;
        return (
          <button
            key={role}
            className={`palette-piece ${on ? "on" : ""}`}
            title={`${color} ${role}: click to select, or drag onto the board`}
            onMouseDown={(e) => {
              if (e.button !== 0) return;
              setTool({ color, role });
              cg.current?.dragNewPiece({ color, role } as Piece, e.nativeEvent as unknown as MouseEvent, true);
            }}
          >
            <img src={`/pieces/${settings.pieceSet}/${color === "white" ? "w" : "b"}${LETTER[role]}.svg`} alt={role} draggable={false} />
          </button>
        );
      })}
      <button
        className={`palette-piece ${tool === "trash" ? "on" : ""}`}
        title="Eraser: click squares to remove pieces"
        onClick={() => setTool(tool === "trash" ? null : "trash")}
      >
        <Icon.trash />
      </button>
    </div>
  );

  return (
    <div className="page" style={{ maxWidth: 1250 }}>
      <h1>Board editor</h1>
      <div className="muted" style={{ marginBottom: 16 }}>
        Drag pieces from the trays, click a tray piece then click squares to place it, drag pieces off the board to remove them.
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, min(620px, calc(100vh - 330px))) minmax(300px, 1fr)", gap: 20, alignItems: "start" }}>
        <div className="col" style={{ gap: 8 }}>
          {palette(orientation === "white" ? "black" : "white")}
          <div className="board-outer" style={{ ...style, aspectRatio: "1", height: "auto" }}>
            <div ref={el} className={`cg-wrap board-cg pieces-${settings.pieceSet}`} />
          </div>
          {palette(orientation)}
        </div>
        <div className="card col" style={{ gap: 14 }}>
          <div className="col" style={{ gap: 6 }}>
            <span className="label">Side to move</span>
            <Seg
              value={turn}
              options={[
                { value: "w", label: "White to move" },
                { value: "b", label: "Black to move" },
              ]}
              onChange={setTurn}
            />
          </div>
          <div className="col" style={{ gap: 6 }}>
            <span className="label">Castling</span>
            <div className="row wrap" style={{ gap: 14 }}>
              {(
                [
                  ["K", "White O-O"],
                  ["Q", "White O-O-O"],
                  ["k", "Black O-O"],
                  ["q", "Black O-O-O"],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="row" style={{ gap: 6, opacity: can[k] ? 1 : 0.4 }}>
                  <input
                    type="checkbox"
                    disabled={!can[k]}
                    checked={can[k] && castle[k]}
                    onChange={(e) => setCastle({ ...castle, [k]: e.target.checked })}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
          <div className="row wrap">
            <button className="btn" onClick={() => setBoard(START)}>
              Starting position
            </button>
            <button className="btn" onClick={() => setBoard("8/8/8/8/8/8/8/8")}>
              Clear board
            </button>
            <button className="btn" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}>
              <Icon.flip /> Flip
            </button>
          </div>
          <div className="col" style={{ gap: 6 }}>
            <span className="label">FEN</span>
            <input type="text" readOnly value={fen} onFocus={(e) => e.target.select()} />
            <div className="row">
              <input
                type="text"
                className="grow"
                placeholder="Paste a FEN to load it"
                value={fenInput}
                onChange={(e) => setFenInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && loadFen()}
              />
              <button className="btn" onClick={loadFen} disabled={!fenInput.trim()}>
                Load
              </button>
            </div>
            {error && <div className="error">{error}</div>}
          </div>
          {valid && <div className="error">⚠ {valid}</div>}
          <div className="row">
            <button className="btn primary grow" disabled={!!valid} onClick={() => navigate("analysis", { fen })}>
              <Icon.analysis /> Analyze
            </button>
            <button className="btn grow" disabled={!!valid} onClick={() => navigate("play", { fen })}>
              <Icon.play /> Play vs bot
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
