import { useEffect, useRef, useState } from "react";
import { Chessground } from "chessground";
import type { Api } from "chessground/api";
import type { Piece, Role } from "chessground/types";
import { Chess, fenProblem } from "../lib/chess.ts";
import { problemText } from "../components/GameSetup.tsx";
import { ONLINE } from "../lib/supa.ts";
import { accountState } from "../lib/account.ts";
import { boardColors, useSettings } from "../lib/store.ts";
import { boardSvg } from "../components/Board.tsx";
import { Icon } from "../components/icons.tsx";
import { navigate } from "../lib/nav.ts";
import { Seg } from "../components/common.tsx";
import { t } from "../lib/i18n.ts";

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
          const tt = toolRef.current;
          if (!tt) return;
          const api = cg.current!;
          if (tt === "trash") api.setPieces(new Map([[key, undefined]]));
          else api.setPieces(new Map([[key, { color: tt.color, role: tt.role }]]));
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

  // v1.9.1: the same legality check as custom-position games (one king each, no pawns on the first or last rank,
  // the side not to move isn't in check)
  const problem = fenProblem(fen);
  const valid: string | null = problem ? problemText(problem) : null;

  const loadFen = () => {
    const tt = fenInput.trim();
    try {
      new Chess(tt);
      const parts = tt.split(/\s+/);
      setBoard(parts[0]);
      setTurn(parts[1] === "b" ? "b" : "w");
      const c = parts[2] ?? "-";
      setCastle({ K: c.includes("K"), Q: c.includes("Q"), k: c.includes("k"), q: c.includes("q") });
      setError(null);
      setFenInput("");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Invalid FEN"));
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
            title={t("{0} {1}: click to select, or drag onto the board", { 0: color, 1: role })}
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
        title={t("Eraser: click squares to remove pieces")}
        onClick={() => setTool(tool === "trash" ? null : "trash")}
      >
        <Icon.trash />
      </button>
    </div>
  );

  return (
    <div className="page" style={{ maxWidth: 1250 }}>
      <h1>
            <span className="mark">{t("Board editor")}</span>
          </h1>
      <div className="muted" style={{ marginBottom: 16 }}>
        {t("Drag pieces from the trays, or tap a tray piece then tap squares to place it. Drag pieces off the board to remove them.")}
      </div>
      <div className="editor-grid">
        <div className="col" style={{ gap: 8 }}>
          {palette(orientation === "white" ? "black" : "white")}
          <div className="board-outer" style={{ ...style, aspectRatio: "1", height: "auto" }}>
            <div ref={el} className={`cg-wrap board-cg pieces-${settings.pieceSet}`} />
          </div>
          {palette(orientation)}
        </div>
        <div className="card col" style={{ gap: 14 }}>
          <div className="col" style={{ gap: 6 }}>
            <span className="label">{t("Side to move")}</span>
            <Seg
              value={turn}
              options={[
                { value: "w", label: t("White to move") },
                { value: "b", label: t("Black to move") },
              ]}
              onChange={setTurn}
            />
          </div>
          <div className="col" style={{ gap: 6 }}>
            <span className="label">{t("Castling")}</span>
            <div className="row wrap" style={{ gap: 14 }}>
              {(
                [
                  ["K", t("White O-O")],
                  ["Q", t("White O-O-O")],
                  ["k", t("Black O-O")],
                  ["q", t("Black O-O-O")],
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
              {t("Starting position")}
            </button>
            <button className="btn" onClick={() => setBoard("8/8/8/8/8/8/8/8")}>
              {t("Clear board")}
            </button>
            <button className="btn" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}>
              <Icon.flip /> {t("Flip")}
            </button>
          </div>
          <div className="col" style={{ gap: 6 }}>
            <span className="label">FEN</span>
            <input type="text" readOnly value={fen} onFocus={(e) => e.target.select()} />
            <div className="row">
              <input
                type="text"
                className="grow"
                placeholder={t("Paste a FEN to load it")}
                value={fenInput}
                onChange={(e) => setFenInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && loadFen()}
              />
              <button className="btn" onClick={loadFen} disabled={!fenInput.trim()}>
                {t("Load")}
              </button>
            </div>
            {error && <div className="error">{error}</div>}
          </div>
          {valid && <div className="error">⚠ {valid}</div>}
          <div className="row">
            <button className="btn primary grow" disabled={!!valid} onClick={() => navigate("analysis", { fen })}>
              <Icon.analysis /> {t("Analyze")}
            </button>
            <button className="btn grow" disabled={!!valid} onClick={() => navigate("play", { fen })}>
              <Icon.play /> {t("Play vs bot")}
            </button>
          </div>
          <div className="row">
            {ONLINE && accountState().user && (
              <button className="btn grow" disabled={!!valid} onClick={() => navigate("friends", { fen })}>
                {t("Challenge a friend")}
              </button>
            )}
            <button className="btn grow" disabled={!!valid} onClick={() => navigate("lichess", { fen })}>
              {t("Play on Lichess")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
