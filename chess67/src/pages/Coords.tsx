import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/icons.tsx";
import { Seg } from "../components/common.tsx";
import { boardColors, useSettings } from "../lib/store.ts";
import { addXp, progressStore, XP } from "../lib/progress.ts";
import { playSound } from "../lib/sound.ts";
import { t } from "../lib/i18n.ts";

const FILES = "abcdefgh";
const DURATION = 30;

function randomSquare(prev?: string) {
  let s = prev;
  while (s === prev) s = FILES[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
  return s!;
}

/** Board vision: find the named square as fast as you can (30 s). */
export default function Coords() {
  const settings = useSettings();
  const best = progressStore.use().coordsBest;
  const [side, setSide] = useState<"white" | "black" | "random">("white");
  const [orient, setOrient] = useState<"white" | "black">("white");
  const [target, setTarget] = useState(randomSquare());
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(DURATION);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [flash, setFlash] = useState<{ sq: string; ok: boolean } | null>(null);
  const [showCoords, setShowCoords] = useState(false);
  const endAt = useRef(0);
  const scoreRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const l = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      setLeft(l);
      if (l <= 0) {
        setRunning(false);
        playSound("end");
        const sc = scoreRef.current;
        if (sc > 0) addXp("coords", sc * XP.coords, true);
        if (sc > progressStore.get().coordsBest) progressStore.set({ coordsBest: sc });
      }
    }, 100);
    return () => clearInterval(id);
  }, [running]);

  const start = () => {
    const o = side === "random" ? (Math.random() < 0.5 ? "white" : "black") : side;
    setOrient(o);
    setScore(0);
    scoreRef.current = 0;
    setMisses(0);
    setTarget(randomSquare());
    endAt.current = Date.now() + DURATION * 1000;
    setLeft(DURATION);
    setRunning(true);
  };

  const click = (sq: string) => {
    if (!running) return;
    const ok = sq === target;
    setFlash({ sq, ok });
    setTimeout(() => setFlash(null), 220);
    if (ok) {
      scoreRef.current++;
      setScore(scoreRef.current);
      setTarget((tt) => randomSquare(tt));
      playSound("move");
    } else {
      setMisses((m) => m + 1);
      playSound("wrong");
    }
  };

  const { light, dark } = boardColors(settings);
  const ranks = orient === "white" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = orient === "white" ? FILES.split("") : FILES.split("").reverse();

  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <div className="page-head">
        <span className="sec-icon" style={{ "--sec": "var(--c-import)" } as React.CSSProperties}>
          <Icon.grid />
        </span>
        <div>
          <h1>
            <span className="mark">{t("Board vision")}</span>
          </h1>
          <div className="muted">{t("Know every square without looking at the coordinates. Find as many as you can in 30 seconds.")}</div>
        </div>
      </div>
      <div className="coords-layout">
        <div className="coords-board" onContextMenu={(e) => e.preventDefault()}>
          {ranks.map((r, ri) =>
            files.map((f, fi) => {
              const sq = f + r;
              const isDark = (FILES.indexOf(f) + r) % 2 === 1;
              return (
                <button
                  key={sq}
                  className={`csq ${flash?.sq === sq ? (flash.ok ? "ok" : "bad") : ""}`}
                  style={{ background: isDark ? dark : light, color: isDark ? light : dark }}
                  onPointerDown={() => click(sq)}
                  aria-label={sq}
                >
                  {showCoords && sq}
                  {!showCoords && fi === 0 && <span className="csq-r">{r}</span>}
                  {!showCoords && ri === 7 && <span className="csq-f">{f}</span>}
                </button>
              );
            }),
          )}
          {running && <div className="coords-target">{target}</div>}
        </div>
        <div className="card col" style={{ gap: 14, alignSelf: "start" }}>
          <div className="row" style={{ justifyContent: "space-around" }}>
            <div className="stat" style={{ alignItems: "center" }}>
              <span className="v">{score}</span>
              <span className="k">{t("Score")}</span>
            </div>
            <div className="stat" style={{ alignItems: "center" }}>
              <span className="v" style={{ color: left <= 5 && running ? "var(--red)" : undefined }}>
                {left}s
              </span>
              <span className="k">{t("Time")}</span>
            </div>
            <div className="stat" style={{ alignItems: "center" }}>
              <span className="v">{best}</span>
              <span className="k">{t("Best")}</span>
            </div>
          </div>
          {!running && score > 0 && (
            <div className={`puzzle-status ${score >= best ? "ok" : "turn"}`}>
              <span className="big">
                {t("{score} found", { score })}{misses ? t(", {count, plural, one {# miss} other {# misses}}", { count: misses }) : ""}
                {score >= best && score > 0 ? t(" · New best!") : ""}
              </span>
            </div>
          )}
          <div className="col" style={{ gap: 6 }}>
            <span className="label">{t("Play as")}</span>
            <Seg
              value={side}
              options={[
                { value: "white", label: t("White") },
                { value: "black", label: t("Black") },
                { value: "random", label: t("Random") },
              ]}
              onChange={setSide}
            />
          </div>
          <label className="row small muted">
            <input type="checkbox" checked={showCoords} onChange={(e) => setShowCoords(e.target.checked)} /> {t("Show every square name (learning mode)")}
          </label>
          <button className="btn primary big" onClick={start} disabled={running}>
            {running ? t("Go go go!") : score ? t("Play again") : t("Start")}
          </button>
          <div className="faint small">{t("Tip: say the square out loud as you click it. Each correct square earns 1 XP.")}</div>
        </div>
      </div>
    </div>
  );
}
