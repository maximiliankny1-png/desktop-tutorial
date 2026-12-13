import { useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "../lib/chess.ts";
import { Icon } from "../components/icons.tsx";
import { Stockfish, whiteCp, winPercent } from "../engines/stockfish.ts";
import { CLS_INFO, type GameReview } from "../lib/review.ts";
import type { GameTree, TreeNode } from "../lib/tree.ts";
import { playSound, soundForMove } from "../lib/sound.ts";
import { t } from "../lib/i18n.ts";

type State = "try" | "checking" | "correct" | "wrong" | "shown";

export interface PracticeHooks {
  onMove: ((from: string, to: string, promotion?: string) => void) | null;
  movable: "white" | "black" | null;
  hint: string | null;
}

/** "Learn from your mistakes": replay each mistake and find a better move. */
export default function Practice(props: {
  tree: GameTree;
  review: GameReview;
  reviewIds: string[];
  userColor?: "w" | "b";
  cur: TreeNode;
  setCur: (n: TreeNode) => void;
  setOrientation: (o: "white" | "black") => void;
  bump: () => void;
  onExit: () => void;
  hooks: React.MutableRefObject<PracticeHooks>;
}) {
  const { tree, review, reviewIds, userColor, setCur, setOrientation, bump, hooks } = props;
  const items = useMemo(
    () =>
      review.moves
        .map((m, i) => ({ m, i }))
        .filter(({ m, i }) => {
          if (!["mistake", "blunder", "miss"].includes(m.cls)) return false;
          if (!userColor) return true;
          const node = tree.find(reviewIds[i]);
          return node ? node.fen.split(" ")[1] === userColor : false;
        }),
    [review, reviewIds, userColor, tree],
  );
  const [k, setK] = useState(0);
  const [state, setState] = useState<State>("try");
  const [msg, setMsg] = useState("");
  const [hintOn, setHintOn] = useState(false);
  const [solved, setSolved] = useState<Set<number>>(new Set());
  const sf = useRef<Stockfish | null>(null);
  const attempts = useRef<TreeNode[]>([]);

  const item = items[k];
  const base = item ? tree.find(reviewIds[item.i]) : null;
  const moverWhite = base ? base.fen.split(" ")[1] === "w" : true;

  const cleanup = () => {
    for (const n of attempts.current) tree.deleteNode(n);
    attempts.current = [];
    bump();
  };

  useEffect(() => {
    if (!base) return;
    cleanup();
    setCur(base);
    setOrientation(moverWhite ? "white" : "black");
    setState("try");
    setMsg("");
    setHintOn(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, items.length]);

  useEffect(
    () => () => {
      sf.current?.terminate();
      cleanup();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const onMove = async (from: string, to: string, promotion?: string) => {
    if (!base || !item || state !== "try") return;
    const node = tree.play(base, { from, to, promotion });
    if (!node) return;
    const isNew = !reviewIds.includes(node.id);
    if (isNew && !attempts.current.includes(node)) attempts.current.push(node);
    try {
      soundForMove(new Chess(base.fen).move({ from, to, promotion }));
    } catch {
      /* ignore */
    }
    setCur(node);
    bump();
    const uci = from + to + (promotion ?? "");
    if (uci === item.m.bestUci) {
      succeed("Correct! That's the best move.");
      return;
    }
    if (uci === item.m.uci) {
      fail("That's the move from the game. Look for something better.");
      return;
    }
    setState("checking");
    if (!sf.current) sf.current = new Stockfish("full");
    const res = await sf.current.analyze({ fen: node.fen, depth: 14 });
    const wtm = node.fen.split(" ")[1] === "w";
    let cp = res.lines[0] ? whiteCp(res.lines[0], wtm) : 0;
    const c = new Chess(node.fen);
    if (c.isCheckmate()) cp = moverWhite ? 10000 : -10000;
    const sign = moverWhite ? 1 : -1;
    const before = winPercent(sign * review.evals[item.i].cp);
    const after = winPercent(sign * cp);
    if (before - after < 4) succeed("Good move! That works too.");
    else fail("Not quite. Try again.");
  };

  const succeed = (text: string) => {
    playSound("correct");
    setState("correct");
    setMsg(text);
    setSolved((s) => new Set(s).add(k));
  };
  const fail = (text: string) => {
    playSound("wrong");
    setState("wrong");
    setMsg(text);
    setTimeout(() => {
      if (!base) return;
      setCur(base);
      setState((s) => (s === "wrong" ? "try" : s));
    }, 900);
  };

  const showAnswer = () => {
    if (!base || !item?.m.bestUci) return;
    const u = item.m.bestUci;
    const node = tree.play(base, { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    if (node) {
      if (!reviewIds.includes(node.id) && !attempts.current.includes(node)) attempts.current.push(node);
      setCur(node);
      bump();
    }
    setState("shown");
    setMsg(`The best move was ${item.m.bestSan}.`);
  };

  // let the parent board pick up movable/hint changes
  useEffect(() => {
    bump();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, hintOn, k]);

  hooks.current = {
    onMove: (f, t, p) => void onMove(f, t, p),
    movable: state === "try" ? (moverWhite ? "white" : "black") : null,
    hint: hintOn && item?.m.bestUci && state === "try" ? item.m.bestUci.slice(0, 2) : null,
  };

  if (!items.length) {
    return (
      <div className="card col" style={{ gap: 12, alignItems: "center", textAlign: "center", padding: 28 }}>
        <div className="state-icon good">
          <Icon.check />
        </div>
        <h2>{t("No mistakes to practice")}</h2>
        <div className="muted">{t("No mistakes or blunders")}{userColor ? t(" by you") : ""} {t("in this game. Nice!")}</div>
        <button className="btn primary" onClick={props.onExit}>
          {t("Back to review")}
        </button>
      </div>
    );
  }

  const info = CLS_INFO[item.m.cls];
  const moveNo = Math.floor(item.i / 2) + 1;
  return (
    <>
      <div className="card col" style={{ gap: 10, flex: "none" }}>
        <div className="row">
          <span className="label grow">
            {t("Practice · {k} of {length}", { k: k + 1, length: items.length })}
          </span>
          <button className="btn ghost" onClick={props.onExit}>
            {t("Exit")}
          </button>
        </div>
        <div className="row" style={{ gap: 6 }}>
          {items.map((_, i) => (
            <span
              key={i}
              style={{
                flex: 1,
                height: 5,
                borderRadius: 3,
                background: solved.has(i) ? "var(--accent)" : i === k ? "var(--muted)" : "var(--surface-3)",
              }}
            />
          ))}
        </div>
      </div>
      <div className={`puzzle-status ${state === "correct" ? "ok" : state === "wrong" ? "fail" : "turn"}`}>
        <div className={`turn-dot ${moverWhite ? "w" : "b"}`} />
        <div className="col" style={{ gap: 3 }}>
          <span className="big">
            {state === "correct"
              ? t("Well done!")
              : state === "checking"
                ? t("Checking…")
                : state === "shown"
                  ? t("Solution")
                  : t("Find a better move for {0}", { 0: moverWhite ? "White" : "Black" })}
          </span>
          <span className="small muted">
            {msg ||
              t("In the game, {move} was a {cls}.", { move: `${moveNo}${moverWhite ? "." : "..."} ${item.m.san}`, cls: t(info.label).toLowerCase() })}
          </span>
        </div>
      </div>
      <div style={{ flex: 1 }} />
      <div className="col" style={{ flex: "none" }}>
        {state === "correct" || state === "shown" ? (
          <button
            className="btn primary big wide"
            onClick={() => (k + 1 < items.length ? setK(k + 1) : props.onExit())}
          >
            {k + 1 < items.length ? t("Next mistake") : t("Finish")}
          </button>
        ) : (
          <div className="row">
            <button className="btn grow" onClick={() => setHintOn(true)} disabled={hintOn}>
              <Icon.bulb /> {t("Hint")}
            </button>
            <button className="btn grow" onClick={showAnswer}>
              <Icon.eye /> {t("Show answer")}
            </button>
            <button className="btn grow" onClick={() => (k + 1 < items.length ? setK(k + 1) : props.onExit())}>
              {t("Skip")}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
