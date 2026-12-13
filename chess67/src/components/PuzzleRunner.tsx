import { useEffect, useRef, useState } from "react";
import { Chess } from "../lib/chess.ts";
import Board from "./Board.tsx";
import { loadPuzzles, pickPuzzle, themeIdByKey, type Puzzle } from "../lib/puzzles.ts";
import { playSound, soundForMove } from "../lib/sound.ts";
import { FocusButton, FocusLayout, MoveBar, useFocusLeaveOnUnmount, useFocusMode } from "./FocusLayout.tsx";
import { t } from "../lib/i18n.ts";

/** A small self-contained puzzle set (used for lesson practice). */
export default function PuzzleRunner(props: { themes: string[]; count: number; maxRating: number; target: number; onDone: (solved: number) => void }) {
  const focus = useFocusMode();
  useFocusLeaveOnUnmount();
  const [list, setList] = useState<Puzzle[] | null>(null);
  const [i, setI] = useState(0);
  const [fen, setFen] = useState("8/8/8/8/8/8/8/8 w - - 0 1");
  const [last, setLast] = useState<[string, string] | null>(null);
  const [status, setStatus] = useState<"wait" | "turn" | "ok" | "fail">("wait");
  const [solved, setSolved] = useState(0);
  const st = useRef<{ chess: Chess; idx: number; failed: boolean } | null>(null);

  useEffect(() => {
    void loadPuzzles().then(() => {
      const ids = props.themes.map(themeIdByKey).filter((x) => x >= 0);
      const seen = new Set<string>();
      const out: Puzzle[] = [];
      for (let k = 0; k < props.count * 4 && out.length < props.count; k++) {
        const theme = ids[k % ids.length];
        const target = Math.min(props.maxRating, Math.max(600, props.target - 200 + k * 40));
        const p = pickPuzzle(target, { theme, exclude: seen, spread: 150 });
        if (p && p.rating <= props.maxRating + 150) {
          seen.add(p.id);
          out.push(p);
        }
      }
      setList(out);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const p = list?.[i];
  useEffect(() => {
    if (!p) return;
    const chess = new Chess(p.fen);
    st.current = { chess, idx: 0, failed: false };
    setFen(p.fen);
    setLast(null);
    setStatus("wait");
    const tt = setTimeout(() => {
      const m = chess.move({ from: p.moves[0].slice(0, 2), to: p.moves[0].slice(2, 4), promotion: p.moves[0][4] });
      soundForMove(m);
      st.current!.idx = 1;
      setFen(chess.fen());
      setLast([m.from, m.to]);
      setStatus("turn");
    }, 600);
    return () => clearTimeout(tt);
  }, [p]);

  if (!list) return <div className="row muted"><span className="spinner" /> {t("Loading puzzles…")}</div>;
  if (!list.length) return <div className="muted">{t("No matching puzzles found.")}</div>;

  const userColor = p ? (p.fen.split(" ")[1] === "w" ? "black" : "white") : "white";

  const onMove = (from: string, to: string, promotion?: string, force = false) => {
    const s = st.current;
    if (!s || !p || (status !== "turn" && !force)) return;
    const uci = from + to + (promotion ?? "");
    let ok = uci === p.moves[s.idx];
    if (!ok) {
      const c = new Chess(s.chess.fen());
      try {
        c.move({ from, to, promotion });
        ok = c.isCheckmate();
      } catch {
        /* illegal */
      }
    }
    if (!ok) {
      playSound("wrong");
      s.failed = true;
      setStatus("fail");
      return;
    }
    const m = s.chess.move({ from, to, promotion });
    soundForMove(m);
    s.idx++;
    setFen(s.chess.fen());
    setLast([m.from, m.to]);
    if (s.idx >= p.moves.length || s.chess.isCheckmate()) {
      playSound("correct");
      setStatus("ok");
      if (!s.failed) setSolved((n) => n + 1);
      return;
    }
    setStatus("wait");
    setTimeout(() => {
      const r = p.moves[s.idx];
      const m2 = s.chess.move({ from: r.slice(0, 2), to: r.slice(2, 4), promotion: r[4] });
      soundForMove(m2);
      s.idx++;
      setFen(s.chess.fen());
      setLast([m2.from, m2.to]);
      setStatus("turn");
    }, 450);
  };

  const next = () => {
    if (i + 1 >= list.length) props.onDone(solved);
    else setI(i + 1);
  };

  return (
    <div className="lesson-board-wrap">
      {focus ? (
        <FocusLayout
          board={<Board fen={fen} orientation={userColor} movable={status === "turn" ? userColor : null} lastMove={last} onMove={onMove} />}
          moveBar={
            <MoveBar
              label={status === "ok" ? t("Solved") : status === "fail" ? t("Not the move") : t("Puzzle {0} of {1} · {2} to move", { 0: i + 1, 1: list.length, 2: userColor === "white" ? "White" : "Black" })}
              extra={
                status === "ok" ? (
                  <button className="btn primary" onClick={next}>
                    {i + 1 >= list.length ? t("Finish") : t("Next")}
                  </button>
                ) : status === "fail" ? (
                  <button className="btn" onClick={() => setStatus("turn")}>
                    {t("Try again")}
                  </button>
                ) : undefined
              }
            />
          }
        />
      ) : (
        <div className="lesson-board">
          <Board fen={fen} orientation={userColor} movable={status === "turn" ? userColor : null} lastMove={last} onMove={onMove} />
        </div>
      )}
      <div className="col" style={{ gap: 10, minWidth: 220, flex: 1 }}>
        <span className="label">
          {t("Puzzle {i} of {length} · rating {rating}", { i: i + 1, length: list.length, rating: p?.rating ?? "" })}
        </span>
        <div className={`puzzle-status ${status === "ok" ? "ok" : status === "fail" ? "fail" : "turn"}`}>
          <div className={`turn-dot ${userColor === "white" ? "w" : "b"}`} />
          <span className="big">
            {status === "ok" ? t("Solved!") : status === "fail" ? t("Not the move. Try again") : status === "wait" ? "…" : t("{0} to move", { 0: userColor === "white" ? "White" : "Black" })}
          </span>
        </div>
        {status === "fail" && (
          <div className="row">
            <button className="btn grow" onClick={() => setStatus("turn")}>
              {t("Try again")}
            </button>
            <button
              className="btn grow"
              onClick={() => {
                const s = st.current!;
                const u = p!.moves[s.idx];
                onMove(u.slice(0, 2), u.slice(2, 4), u[4], true);
              }}
            >
              {t("Show move")}
            </button>
          </div>
        )}
        {status === "ok" && (
          <button className="btn primary" onClick={next}>
            {i + 1 >= list.length ? t("Finish practice") : t("Next puzzle")}
          </button>
        )}
        <div className="row">
          <span className="faint small grow">{t("Solved first try: {solved}", { solved })}</span>
          <FocusButton />
        </div>
      </div>
    </div>
  );
}
