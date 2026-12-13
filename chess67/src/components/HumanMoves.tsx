import { useEffect, useState } from "react";
import { Chess } from "../lib/chess.ts";
import { maiaEvaluate } from "../engines/maia/client.ts";
import { MAIA_LEVELS, type MaiaResult } from "../engines/maia/maia.ts";
import { createStore } from "../lib/store.ts";
import { t } from "../lib/i18n.ts";

const prefs = createStore("humanMoves", { level: 1500 });

/** What would a human at rating X play here? (Maia move probabilities) */
export default function HumanMoves(props: {
  startFen: string;
  moves: string[];
  fen: string;
  onPlay: (uci: string) => void;
}) {
  const { level } = prefs.use();
  const [res, setRes] = useState<{ key: string; r: MaiaResult } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const key = `${level}|${props.fen}|${props.moves.length}`;

  useEffect(() => {
    let alive = true;
    const c = new Chess(props.fen);
    if (c.isGameOver()) {
      setRes(null);
      return;
    }
    maiaEvaluate(level, props.startFen, props.moves)
      .then((r) => {
        if (alive) {
          setRes({ key, r });
          setError(null);
        }
      })
      .catch((e) => alive && setError(String(e)));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const toSan = (uci: string) => {
    try {
      return new Chess(props.fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
    } catch {
      return uci;
    }
  };

  const r = res?.key === key ? res.r : null;
  const whiteToMove = props.fen.split(" ")[1] === "w";
  const shown = r ? r.moves.filter((m, i) => i < 3 || m.prob >= 0.02).slice(0, 10) : [];
  const [w, d, l] = r ? r.wdl : [0, 0, 0];
  const whiteScore = whiteToMove ? w + d / 2 : l + d / 2;

  return (
    <div className="col" style={{ flex: 1, minHeight: 0, gap: 10 }}>
      <div className="col" style={{ gap: 6 }}>
        <span className="label">{t("Players rated")}</span>
        <div className="seg" style={{ display: "flex" }}>
          {MAIA_LEVELS.map((lv) => (
            <button key={lv} className={level === lv ? "on" : ""} style={{ flex: 1, padding: "6px 0" }} onClick={() => prefs.set({ level: lv })}>
              {lv}
            </button>
          ))}
        </div>
      </div>
      <div className="muted small" style={{ lineHeight: 1.5 }}>
        {t("How often {level}-rated humans play each move here, predicted by the Maia network. Great for preparing against real opponents at your level.", { level })}
      </div>
      {error && <div className="error">{error}</div>}
      <div className="moves" style={{ padding: 6 }}>
        {!r && !error && (
          <div className="row faint" style={{ padding: 10 }}>
            <span className="spinner" /> {t("Thinking like a {level} player…", { level })}
          </div>
        )}
        {shown.map((m) => (
          <div key={m.uci} className="human-move" onClick={() => props.onPlay(m.uci)} title={t("Play this move")}>
            <span className="san">{toSan(m.uci)}</span>
            <div className="bar">
              <div style={{ width: `${Math.max(2, m.prob * 100)}%` }} />
            </div>
            <span className="pct">{(m.prob * 100).toFixed(m.prob < 0.1 ? 1 : 0)}%</span>
          </div>
        ))}
      </div>
      {r && (
        <div className="card col" style={{ gap: 6, padding: 12, flex: "none" }}>
          <span className="label">{t("Expected result at {level}", { level })}</span>
          <div className="wdl">
            <div className="w" style={{ width: `${(whiteToMove ? w : l) * 100}%` }} />
            <div className="d" style={{ width: `${d * 100}%` }} />
            <div className="b" style={{ width: `${(whiteToMove ? l : w) * 100}%` }} />
          </div>
          <div className="row small muted" style={{ justifyContent: "space-between" }}>
            <span>{t("White {n}%", { n: ((whiteToMove ? w : l) * 100).toFixed(0) })}</span>
            <span>{t("Draw {n}%", { n: (d * 100).toFixed(0) })}</span>
            <span>{t("Black {n}%", { n: ((whiteToMove ? l : w) * 100).toFixed(0) })}</span>
          </div>
          <div className="faint small">{t("White's expected score: {n}%", { n: (whiteScore * 100).toFixed(0) })}</div>
        </div>
      )}
    </div>
  );
}
