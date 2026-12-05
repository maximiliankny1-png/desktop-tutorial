import { useState } from "react";
import { Icon } from "../components/icons.tsx";
import { ArtMagnifier, ArtBoardCorner } from "../components/art/index.tsx";
import { resultPill } from "../components/common.tsx";
import { navigate } from "../lib/nav.ts";
import { deleteGame, gamesStore, SOURCE_TAG } from "../lib/store.ts";
import { downloadText } from "../lib/toast.ts";
import { t } from "../lib/i18n.ts";

const SOURCES = [
  { v: "all", l: t("All") },
  { v: "bot", l: t("vs Bots") },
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
          <h1>
            <span className="mark">{t("My games")}</span>
          </h1>
          <div className="muted">
            {t("{count, plural, one {# saved game} other {# saved games}}. Bot games are saved automatically.", { count: games.length })}
          </div>
        </div>
        <button
          className="btn"
          disabled={!shown.length}
          onClick={() => downloadText("chess67-games.pgn", shown.map((g) => g.pgn.trim()).join("\n\n\n"))}
        >
          <Icon.download /> {t("Export PGN")}
        </button>
      </div>

      <div className="row wrap" style={{ marginBottom: 14 }}>
        <input type="search" placeholder={t("Search players or openings")} value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 300 }} />
        <div className="seg">
          {SOURCES.map((s) => (
            <button key={s.v} className={src === s.v ? "on" : ""} onClick={() => setSrc(s.v)}>
              {s.l}
            </button>
          ))}
        </div>
      </div>

      {!shown.length ? (
        <div className="card empty">
          <div className="art">{games.length ? <ArtMagnifier size={56} /> : <ArtBoardCorner size={56} />}</div>
          <div className="title">{games.length ? t("No games match") : t("No games yet")}</div>
          <div>
            {games.length
              ? t("Try a different name or opening, or clear the filter.")
              : t("Games against Sev are saved here automatically. You can also import your chess.com or lichess games for a free review.")}
          </div>
          {!games.length && (
            <div className="row" style={{ justifyContent: "center", marginTop: 4 }}>
              <button className="btn primary" onClick={() => navigate("play")}>
                {t("Play Sev")}
              </button>
              <button className="btn" onClick={() => navigate("import")}>
                {t("Import games")}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="card" style={{ padding: 8 }}>
          <div className="list">
            {shown.map((g) => (
              <div key={g.id} className="list-item game-row" onClick={() => navigate("analysis", { gameId: g.id })}>
                <span className="src-tag">{SOURCE_TAG[g.source]}</span>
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
                    {g.accuracy ? t("Open review") : t("Review")}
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
                      {t("Delete?")}
                    </button>
                  ) : (
                    <button
                      className="btn icon"
                      title={t("Delete")}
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
