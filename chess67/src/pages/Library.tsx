import { useState } from "react";
import { Icon } from "../components/icons.tsx";
import { resultPill } from "../components/common.tsx";
import { navigate } from "../lib/nav.ts";
import { deleteGame, gamesStore } from "../lib/store.ts";
import { downloadText } from "../lib/toast.ts";

const SOURCES = [
  { v: "all", l: "All" },
  { v: "bot", l: "vs Bots" },
  { v: "chess.com", l: "chess.com" },
  { v: "lichess", l: "lichess" },
  { v: "pgn", l: "PGN" },
];

export default function Library() {
  const { games } = gamesStore.use();
  const [q, setQ] = useState("");
  const [src, setSrc] = useState("all");
  const [confirm, setConfirm] = useState<string | null>(null);

  const shown = games.filter(
    (g) =>
      (src === "all" || g.source === src) &&
      (!q || `${g.white} ${g.black} ${g.opening ?? ""}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="page">
      <div className="row" style={{ alignItems: "flex-end", marginBottom: 18 }}>
        <div className="grow">
          <h1>My games</h1>
          <div className="muted">
            {games.length} saved game{games.length === 1 ? "" : "s"}. Bot games are saved automatically.
          </div>
        </div>
        <button
          className="btn"
          disabled={!shown.length}
          onClick={() => downloadText("chess67-games.pgn", shown.map((g) => g.pgn.trim()).join("\n\n\n"))}
        >
          <Icon.download /> Export PGN
        </button>
      </div>

      <div className="row wrap" style={{ marginBottom: 14 }}>
        <input type="search" placeholder="Search players or openings" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 300 }} />
        <div className="seg">
          {SOURCES.map((s) => (
            <button key={s.v} className={src === s.v ? "on" : ""} onClick={() => setSrc(s.v)}>
              {s.l}
            </button>
          ))}
        </div>
      </div>

      {!shown.length ? (
        <div className="card muted" style={{ textAlign: "center", padding: 40 }}>
          {games.length ? "No games match." : "No games yet. Play a bot or import your games from chess.com."}
          <div className="row" style={{ justifyContent: "center", marginTop: 14 }}>
            <button className="btn primary" onClick={() => navigate("play")}>
              Play a bot
            </button>
            <button className="btn" onClick={() => navigate("import")}>
              Import games
            </button>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: 8 }}>
          <div className="list">
            {shown.map((g) => (
              <div key={g.id} className="list-item game-row" onClick={() => navigate("analysis", { gameId: g.id })}>
                <span style={{ fontSize: 18 }}>{g.source === "bot" ? "🤖" : g.source === "chess.com" ? "♟" : g.source === "lichess" ? "🐴" : "📄"}</span>
                <div className="players">
                  <span>
                    <span className="dot w" />
                    <b>{g.white}</b> <span className="faint">{g.whiteElo}</span>
                    {g.accuracy && <span className="faint small"> · {g.accuracy.w.toFixed(1)}%</span>}
                  </span>
                  <span>
                    <span className="dot b" />
                    <b>{g.black}</b> <span className="faint">{g.blackElo}</span>
                    {g.accuracy && <span className="faint small"> · {g.accuracy.b.toFixed(1)}%</span>}
                  </span>
                  {g.opening && <span className="faint small">{g.opening}</span>}
                </div>
                <div className="col" style={{ alignItems: "flex-end", gap: 3 }}>
                  {resultPill(g.result, g.userColor)}
                  <span className="faint small">{new Date(g.date).toLocaleDateString()}</span>
                </div>
                <div className="row" style={{ gap: 4 }}>
                  <button
                    className="btn primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate("analysis", { gameId: g.id, review: true });
                    }}
                  >
                    {g.accuracy ? "Open review" : "Review"}
                  </button>
                  {confirm === g.id ? (
                    <button
                      className="btn danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteGame(g.id);
                        try {
                          localStorage.removeItem("c67:review:" + g.id);
                        } catch {
                          /* ignore */
                        }
                        setConfirm(null);
                      }}
                    >
                      Delete?
                    </button>
                  ) : (
                    <button
                      className="btn icon"
                      title="Delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirm(g.id);
                      }}
                    >
                      <Icon.trash />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
