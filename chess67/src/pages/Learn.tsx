import OpeningLearn from "../components/OpeningLearn.tsx";
import { useEffect, useMemo, useState } from "react";
import { Chess } from "../lib/chess.ts";
import Board from "../components/Board.tsx";
import { Icon } from "../components/icons.tsx";
import { navigate } from "../lib/nav.ts";
import { playStore } from "../lib/store.ts";
import OpeningTrainer from "../components/OpeningTrainer.tsx";
import { t } from "../lib/i18n.ts";

type Line = [eco: string, name: string, pgn: string];

let cache: Line[] | null = null;
async function loadLines(): Promise<Line[]> {
  if (!cache) cache = await fetch("/openings-lines.json").then((r) => r.json());
  return cache!;
}

const POPULAR = [
  "Italian Game",
  "Ruy Lopez",
  "Sicilian Defense",
  "French Defense",
  "Caro-Kann Defense",
  "Scandinavian Defense",
  "Queen's Gambit",
  "London System",
  "King's Indian Defense",
  "English Opening",
  "Scotch Game",
  "Vienna Game",
  "Pirc Defense",
  "Nimzo-Indian Defense",
  "Dutch Defense",
  "King's Gambit",
];

interface Drill {
  title: string;
  fen: string;
  goal: string;
  tip: string;
  level: "Easy" | "Medium" | "Hard";
}

const DRILLS: Drill[] = [
  {
    title: t("Checkmate with a queen"),
    fen: "8/8/8/4k3/8/8/8/4KQ2 w - - 0 1",
    goal: t("Win: deliver checkmate"),
    tip: t("Use the queen to shrink the king's box (a knight's move away), then bring your king to help. Watch out for stalemate!"),
    level: "Easy",
  },
  {
    title: t("Checkmate with a rook"),
    fen: "8/8/8/4k3/8/8/8/4K2R w - - 0 1",
    goal: t("Win: deliver checkmate"),
    tip: t("Cut the king off with the rook, use your king to take the opposition, and push the enemy king to the edge one rank at a time."),
    level: "Easy",
  },
  {
    title: t("King + pawn: the key squares"),
    fen: "4k3/8/4K3/4P3/8/8/8/8 w - - 0 1",
    goal: t("Win: promote the pawn"),
    tip: t("Your king on the 6th rank in front of the pawn wins no matter who moves. Use the opposition; don't push the pawn too early."),
    level: "Easy",
  },
  {
    title: t("Hold the draw: king vs king + pawn"),
    fen: "8/8/8/8/4k3/8/4P3/4K3 b - - 0 1",
    goal: t("Draw as Black"),
    tip: t("Stay in front of the pawn and take the opposition when the white king approaches. Retreat straight back, not to the side."),
    level: "Medium",
  },
  {
    title: t("Checkmate with two bishops"),
    fen: "8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1",
    goal: t("Win: deliver checkmate"),
    tip: t("Bishops side by side form a wall. Push the king to a corner; mate comes with the bishops on adjacent diagonals."),
    level: "Medium",
  },
  {
    title: t("Lucena position: build a bridge"),
    fen: "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1",
    goal: t("Win: promote the pawn"),
    tip: t("Check the king away (Rd1+), then bring the rook to the 4th rank so it can block checks: the famous 'bridge'."),
    level: "Hard",
  },
  {
    title: t("Hold the rook endgame"),
    fen: "3k4/R7/8/3KP3/8/8/8/5r2 b - - 0 1",
    goal: t("Draw as Black"),
    tip: t("Keep your rook active and check from a distance. Don't let the white king and pawn advance together."),
    level: "Hard",
  },
  {
    title: t("Checkmate with bishop + knight"),
    fen: "8/8/8/4k3/8/8/8/1N2KB2 w - - 0 1",
    goal: t("Win: deliver checkmate (50 moves!)"),
    tip: t("Drive the king to a corner of your bishop's colour. Learn the 'W' manoeuvre with the knight. The hardest basic mate."),
    level: "Hard",
  },
];

export default function Learn() {
  const [tab, setTab] = useState<"trainer" | "openings" | "endgames">("trainer");
  const [lines, setLines] = useState<Line[]>([]);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Line | null>(null);
  const [drill, setDrill] = useState<Drill>(DRILLS[0]);

  useEffect(() => {
    void loadLines().then(setLines);
  }, []);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return lines.filter((l) => !l[1].includes(":")).slice(0, 150);
    const tokens = query.split(/\s+/).filter(Boolean);
    return lines
      .filter((l) => {
        const hay = (l[0] + " " + l[1]).toLowerCase();
        return tokens.every((tt) => hay.includes(tt));
      })
      .sort((a, b) => a[1].length - b[1].length || a[2].length - b[2].length)
      .slice(0, 300);
  }, [lines, q]);

  const preview = useMemo(() => {
    if (tab === "endgames") return { fen: drill.fen, last: null as [string, string] | null, orient: drill.fen.split(" ")[1] === "w" ? "white" : "black" };
    if (!sel) return { fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", last: null, orient: "white" };
    const c = new Chess();
    c.loadPgn(sel[2]);
    const h = c.history({ verbose: true });
    const lm = h[h.length - 1];
    return { fen: c.fen(), last: lm ? ([lm.from, lm.to] as [string, string]) : null, orient: "white" };
  }, [tab, sel, drill]);

  const startDrill = (d: Drill) => {
    const side = d.fen.split(" ")[1] as "w" | "b";
    playStore.set({ elo: 3000, color: side, time: "none" });
    navigate("play", { fen: d.fen });
  };

  return (
    <div className="page" style={{ maxWidth: 1300 }}>
      <h1>
            <span className="mark">{t("Openings")}</span>
          </h1>
      <div className="muted" style={{ marginBottom: 16 }}>
        {t("Memorise every book opening with spaced repetition, explore lines, and practise must-know endgames.")}
      </div>
      <div className="tabs" style={{ marginBottom: 16 }}>
        <button className={tab === "trainer" ? "on" : ""} onClick={() => setTab("trainer")}>
          {t("Trainer (spaced repetition)")}
        </button>
        <button className={tab === "openings" ? "on" : ""} onClick={() => setTab("openings")}>
          {t("Explorer")}
        </button>
        <button className={tab === "endgames" ? "on" : ""} onClick={() => setTab("endgames")}>
          {t("Endgame drills")}
        </button>
      </div>
      {tab === "trainer" ? (
        <div className="card">{lines.length ? <OpeningTrainer lines={lines} /> : <span className="spinner" />}</div>
      ) : (
      <div className="explorer-grid" style={{ display: "grid", gap: 20, alignItems: "start" }}>
        <div className="card col" style={{ gap: 12, minHeight: 560 }}>

          {tab === "openings" ? (
            <>
              <input type="search" placeholder={t("Search 3,800+ openings (e.g. Najdorf, Caro-Kann, C50)")} value={q} onChange={(e) => setQ(e.target.value)} />
              <div className="row wrap" style={{ gap: 6 }}>
                {POPULAR.map((p) => (
                  <button key={p} className={`chip ${q === p ? "on" : ""}`} onClick={() => setQ(q === p ? "" : p)}>
                    {p}
                  </button>
                ))}
              </div>
              <div className="list" style={{ maxHeight: 520, overflowY: "auto" }}>
                {results.map((l, i) => (
                  <div
                    key={l[0] + l[1] + i}
                    className="list-item"
                    style={sel === l ? { background: "var(--selected)" } : undefined}
                    onClick={() => setSel(l)}
                    onDoubleClick={() => navigate("analysis", { pgn: l[2] })}
                  >
                    <span className="pill" style={{ minWidth: 44, justifyContent: "center" }}>
                      {l[0]}
                    </span>
                    <div className="col grow" style={{ gap: 1, minWidth: 0 }}>
                      <span style={{ fontWeight: 600 }}>{l[1]}</span>
                      <span className="faint small" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {l[2]}
                      </span>
                    </div>
                  </div>
                ))}
                {!results.length && <div className="muted" style={{ padding: 12 }}>{t("No openings found.")}</div>}
              </div>
            </>
          ) : (
            <div className="list">
              {DRILLS.map((d) => (
                <div
                  key={d.title}
                  className="list-item"
                  style={drill === d ? { background: "var(--selected)" } : undefined}
                  onClick={() => setDrill(d)}
                  onDoubleClick={() => startDrill(d)}
                >
                  <span className="src-tag">{d.goal.startsWith("Draw") ? t("Draw") : t("Win")}</span>
                  <div className="col grow" style={{ gap: 1 }}>
                    <span style={{ fontWeight: 600 }}>{d.title}</span>
                    <span className="faint small">{d.goal}</span>
                  </div>
                  <span className={`pill ${d.level === "Easy" ? "win" : d.level === "Hard" ? "loss" : ""}`}>{d.level === "Easy" ? t("Easy") : d.level === "Medium" ? t("Medium") : t("Hard")}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card col has-board" style={{ gap: 12, position: "sticky", top: 0 }}>
          <div className="card-board" style={{ width: "100%", aspectRatio: "1" }}>
            <Board fen={preview.fen} orientation={preview.orient as "white" | "black"} movable={null} lastMove={preview.last} />
          </div>
          {tab === "openings" ? (
            sel ? (
              <>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>
                    {sel[0]} · {sel[1]}
                  </div>
                  <div className="muted small" style={{ marginTop: 4, lineHeight: 1.5 }}>
                    {sel[2]}
                  </div>
                </div>
                <OpeningLearn name={sel[1]} pgn={sel[2]} compact />
                <div className="row">
                  <button className="btn primary grow" onClick={() => navigate("analysis", { pgn: sel[2] })}>
                    <Icon.analysis /> {t("Study")}
                  </button>
                  <button className="btn grow" onClick={() => navigate("analysis", { pgn: sel[2], tab: "human" })}>
                    {t("What do humans play?")}
                  </button>
                </div>
                <button className="btn wide" onClick={() => navigate("play", { fen: preview.fen })}>
                  <Icon.play /> {t("Play from here vs a bot")}
                </button>
              </>
            ) : (
              <div className="muted">{t("Pick an opening to preview it. Double-click to open it on the analysis board.")}</div>
            )
          ) : (
            <>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{drill.title}</div>
                <div style={{ color: "var(--accent)", fontWeight: 600, marginTop: 2 }}>{drill.goal}</div>
                <div className="muted small" style={{ marginTop: 8, lineHeight: 1.55 }}>
                  {drill.tip}
                </div>
              </div>
              <button className="btn primary big wide" onClick={() => startDrill(drill)}>
                <Icon.play /> {t("Start drill vs Stockfish")}
              </button>
              <div className="faint small">{t("The opponent defends at full strength (3000). Takebacks are allowed.")}</div>
            </>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
