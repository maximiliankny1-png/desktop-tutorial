import { useEffect, useReducer, useRef, useState } from "react";
import { Chess } from "../lib/chess.ts";
import Board, { type Arrow } from "../components/Board.tsx";
import BoardLayout from "../components/BoardLayout.tsx";
import { FocusButton, MoveBar } from "../components/FocusLayout.tsx";
import { Icon } from "../components/icons.tsx";
import { Burst, ArtMagnifier } from "../components/art/index.tsx";
import { navigate } from "../lib/nav.ts";
import {
  allThemes,
  dailyPuzzle,
  loadPuzzles,
  pickPuzzle,
  themeKeys,
  themeLabel,
  updatedRating,
  type Puzzle,
} from "../lib/puzzles.ts";
import { playSound, soundForMove } from "../lib/sound.ts";
import { puzzleStore, useSettings } from "../lib/store.ts";
import {
  addXp,
  dailySolvedToday,
  dailyStreak,
  markDailySolved,
  progressStore,
  today,
  XP,
} from "../lib/progress.ts";
import { mistakePuzzles, type MistakePuzzle } from "../lib/mistakes.ts";
import { canStartPuzzle, countPuzzle, unlocked, usePlus } from "../lib/plus.ts";
import { PlusCard, PlusLock } from "../components/Plus.tsx";
import { formatClock, Modal } from "../components/common.tsx";
import { boardIntoView, useIsMobile } from "../lib/mobile.ts";
import { t } from "../lib/i18n.ts";

type Mode = "rated" | "themes" | "daily" | "mine" | "rush" | "streak";
type Status = "loading" | "opponent" | "turn" | "wrong" | "solved" | "failed";

interface Run {
  p: Puzzle;
  chess: Chess;
  idx: number;
  failed: boolean;
  recorded: boolean;
  last: [string, string] | null;
  userColor: "w" | "b";
  /** v1.8.2: a hint was used: "solved with hint", no rating gain in Rated */
  hinted?: boolean;
}

const RUSH_MS = 3 * 60 * 1000;

export default function Puzzles({ mode: initialMode }: { mode?: string }) {
  const ps = puzzleStore.use();
  const settings = useSettings();
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<Mode>((initialMode as Mode) ?? "rated");
  const mineRef = useRef<{ list: MistakePuzzle[]; i: number } | null>(null);
  const [mineInfo, setMineInfo] = useState<{
    label: string;
    played: string;
    n: number;
    of: number;
    gameId?: string;
  } | null>(null);
  const daily = progressStore.use().daily;
  const [theme, setTheme] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [hint, setHint] = useState(0);
  const [delta, setDelta] = useState<number | null>(null);
  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const mobile = useIsMobile();
  const [, rerender] = useReducer((x: number) => x + 1, 0);
  const run = useRef<Run | null>(null);
  const timers = useRef<number[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  /** v1.8.2: Rated skip asks once ("Skip? Counts as a loss") */
  const [askSkip, setAskSkip] = useState(false);
  /** v1.8.2: one tap = one new puzzle (fast repeated taps don't load twice) */
  const lastNext = useRef(0);
  /** v1.9.0: the free daily puzzles are used up (PLUS_LIVE on, no Plus): the calm Plus card instead of a new puzzle */
  const [limited, setLimited] = useState(false);
  usePlus();

  // rush / streak
  const [challenge, setChallenge] = useState<{
    active: boolean;
    score: number;
    strikes: number;
    level: number;
    endsAt: number;
    over: boolean;
  } | null>(null);
  const challengeRef = useRef(challenge);
  challengeRef.current = challenge;
  const [, tick] = useReducer((x: number) => x + 1, 0);

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  };
  const clearTimers = () => {
    timers.current.forEach((tt) => clearTimeout(tt));
    timers.current = [];
  };

  useEffect(() => {
    loadPuzzles().then(() => setLoaded(true));
    return clearTimers;
  }, []);

  const startPuzzle = (p: Puzzle) => {
    clearTimers();
    const chess = new Chess(p.fen);
    const userColor = chess.turn() === "w" ? "b" : "w";
    run.current = {
      p,
      chess,
      idx: 0,
      failed: false,
      recorded: false,
      last: null,
      userColor,
    };
    (window as unknown as { __c67puzzle?: Puzzle }).__c67puzzle = p; // used by automated UI tests
    setHint(0);
    setDelta(null);
    setWrongFlash(null);
    setStatus("opponent");
    rerender();
    later(() => {
      const r = run.current;
      if (!r || r.p !== p) return;
      const m = r.chess.move({
        from: p.moves[0].slice(0, 2),
        to: p.moves[0].slice(2, 4),
        promotion: p.moves[0][4],
      });
      r.idx = 1;
      r.last = [m.from, m.to];
      soundForMove(m);
      setStatus("turn");
      rerender();
    }, 650);
  };

  const exclude = () => new Set(ps.seen);

  const nextPuzzle = (overrideLevel?: number) => {
    boardIntoView();
    if (mode === "daily") {
      const p = dailyPuzzle(today());
      if (p) startPuzzle(p);
      return;
    }
    // v1.9.0: checked only before a new puzzle (a Rush / Streak run that has started always finishes)
    const inRun = (mode === "rush" || mode === "streak") && !!challengeRef.current?.active && overrideLevel !== undefined && challengeRef.current.score + challengeRef.current.strikes > 0;
    if (!inRun && !canStartPuzzle()) {
      clearTimers();
      run.current = null;
      setLimited(true);
      setStatus("loading");
      rerender();
      return;
    }
    setLimited(false);
    if (mode === "mine") {
      if (!mineRef.current) mineRef.current = { list: mistakePuzzles(), i: -1 };
      const m = mineRef.current;
      if (!m.list.length) {
        run.current = null;
        setMineInfo(null);
        setStatus("loading");
        rerender();
        return;
      }
      m.i = (m.i + 1) % m.list.length;
      const p = m.list[m.i];
      countPuzzle();
      setMineInfo({
        label: p.label,
        played: p.played,
        n: m.i + 1,
        of: m.list.length,
        gameId: p.gameId,
      });
      startPuzzle(p);
      return;
    }
    const ch = challengeRef.current;
    let target = ps.rating + (ps.difficulty ?? 0);
    let th = mode === "themes" ? theme : null;
    if ((mode === "rush" || mode === "streak") && ch) {
      target = overrideLevel ?? ch.level;
      th = null;
    }
    const p = pickPuzzle(target, {
      theme: th,
      exclude: exclude(),
      spread: mode === "rush" ? 60 : 100,
    });
    if (p) {
      puzzleStore.set((s) => ({ seen: [...s.seen.slice(-3000), p.id] }));
      countPuzzle();
      startPuzzle(p);
    }
  };

  // first puzzle once loaded / when mode or theme changes
  useEffect(() => {
    if (!loaded) return;
    if (mode === "rush" || mode === "streak") {
      clearTimers();
      run.current = null;
      setChallenge(null);
      setStatus("loading");
      return;
    }
    nextPuzzle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, mode, theme]);

  const record = (solved: boolean) => {
    const r = run.current;
    if (!r || r.recorded) return;
    r.recorded = true;
    if (mode === "daily") {
      if (solved) markDailySolved();
      return;
    }
    if (mode === "mine") {
      if (solved) addXp("puzzle", XP.puzzle, true);
      return;
    }
    addXp("puzzle", solved ? XP.puzzle : XP.puzzleFail, solved);
    if (mode !== "rated" && mode !== "themes") return;
    if (solved && r.hinted) {
      // v1.8.2: solved with a hint: counted, but no rating gain
      setDelta(0);
      setLastDelta(0);
      puzzleStore.set((s) => ({
        games: s.games + 1,
        history: [...s.history.slice(-499), { id: r.p.id, rating: r.p.rating, solved: true, date: Date.now(), ratingAfter: s.rating }],
      }));
      return;
    }
    puzzleStore.set((s) => {
      const after = updatedRating(s.rating, r.p.rating, solved, s.games);
      setDelta(after - s.rating);
      setLastDelta(after - s.rating);
      return {
        rating: after,
        games: s.games + 1,
        history: [
          ...s.history.slice(-499),
          {
            id: r.p.id,
            rating: r.p.rating,
            solved,
            date: Date.now(),
            ratingAfter: after,
          },
        ],
      };
    });
  };

  const challengeProgress = (solved: boolean) => {
    const ch = challengeRef.current;
    if (!ch || !ch.active) return;
    if (mode === "rush") {
      const strikes = ch.strikes + (solved ? 0 : 1);
      const score = ch.score + (solved ? 1 : 0);
      const level = solved ? ch.level + 55 : ch.level;
      const over = strikes >= 3;
      setChallenge({ ...ch, strikes, score, level, over, active: !over });
      if (over) endChallenge(score);
      else later(() => nextPuzzle(level), solved ? 250 : 700);
    } else {
      if (solved) {
        const level = ch.level + 45;
        setChallenge({ ...ch, score: ch.score + 1, level });
        later(() => nextPuzzle(level), 600);
      } else {
        setChallenge({ ...ch, over: true, active: false });
        endChallenge(ch.score);
      }
    }
  };

  const endChallenge = (score: number) => {
    playSound("end");
    if (mode === "rush")
      puzzleStore.set((s) => ({ bestRush: Math.max(s.bestRush, score) }));
    else
      puzzleStore.set((s) => ({ bestStreak: Math.max(s.bestStreak, score) }));
  };

  const onMove = (from: string, to: string, promotion?: string) => {
    const r = run.current;
    if (!r || status !== "turn") return;
    const expected = r.p.moves[r.idx];
    const uci = from + to + (promotion ?? "");
    let ok = uci === expected;
    if (!ok) {
      // any checkmate is accepted
      const c = new Chess(r.chess.fen());
      try {
        c.move({ from, to, promotion });
        if (c.isCheckmate()) ok = true;
      } catch {
        /* illegal */
      }
    }
    if (ok) {
      const m = r.chess.move({ from, to, promotion });
      r.last = [m.from, m.to];
      r.idx++;
      soundForMove(m);
      setHint(0);
      if (r.idx >= r.p.moves.length || r.chess.isCheckmate()) {
        setStatus("solved");
        playSound("correct");
        record(!r.failed);
        if (mode === "rush" || mode === "streak") challengeProgress(true);
        rerender();
        return;
      }
      setStatus("opponent");
      rerender();
      later(() => {
        const rr = run.current;
        if (rr !== r) return;
        const reply = r.p.moves[r.idx];
        const m2 = r.chess.move({
          from: reply.slice(0, 2),
          to: reply.slice(2, 4),
          promotion: reply[4],
        });
        r.last = [m2.from, m2.to];
        r.idx++;
        soundForMove(m2);
        setStatus("turn");
        rerender();
      }, 420);
    } else {
      playSound("wrong");
      r.failed = true;
      record(false);
      setWrongFlash(to);
      setStatus("wrong");
      rerender();
      if (mode === "rush" || mode === "streak") {
        challengeProgress(false);
        return;
      }
      later(() => {
        if (run.current !== r) return;
        setWrongFlash(null);
        setStatus("turn");
      }, 900);
    }
  };

  const showSolution = () => {
    const r = run.current;
    if (!r) return;
    r.failed = true;
    record(false);
    clearTimers();
    setStatus("failed");
    const step = () => {
      if (run.current !== r || r.idx >= r.p.moves.length) {
        rerender();
        return;
      }
      const mv = r.p.moves[r.idx];
      const m = r.chess.move({
        from: mv.slice(0, 2),
        to: mv.slice(2, 4),
        promotion: mv[4],
      });
      r.last = [m.from, m.to];
      r.idx++;
      soundForMove(m);
      rerender();
      later(step, 700);
    };
    later(step, 200);
  };

  const retry = () => {
    const r = run.current;
    if (!r) return;
    const p = r.p;
    startPuzzle(p);
    if (run.current) {
      run.current.failed = true;
      run.current.recorded = true;
    }
  };

  const analyze = () => {
    const r = run.current;
    if (!r) return;
    navigate("analysis", { fen: r.p.fen, moves: r.p.moves });
  };

  // rush timer
  useEffect(() => {
    if (!challenge?.active || mode !== "rush") return;
    const id = setInterval(() => {
      const ch = challengeRef.current;
      if (!ch || !ch.active) return;
      if (Date.now() >= ch.endsAt) {
        setChallenge({ ...ch, active: false, over: true });
        clearTimers();
        setStatus("failed");
        endChallenge(ch.score);
      }
      tick();
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challenge?.active, mode]);

  const startChallenge = () => {
    if (!canStartPuzzle()) {
      setLimited(true);
      return;
    }
    const level = mode === "rush" ? 600 : 800;
    setChallenge({
      active: true,
      score: 0,
      strikes: 0,
      level,
      endsAt: Date.now() + RUSH_MS,
      over: false,
    });
    challengeRef.current = {
      active: true,
      score: 0,
      strikes: 0,
      level,
      endsAt: Date.now() + RUSH_MS,
      over: false,
    };
    nextPuzzle(level);
  };

  // keyboard: space/enter for next
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        (e.key === "Enter" || e.key === " ") &&
        (status === "solved" || status === "failed") &&
        (mode === "rated" || mode === "themes")
      ) {
        e.preventDefault();
        if (Date.now() - lastNext.current < 350) return;
        lastNext.current = Date.now();
        nextPuzzle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // ------------------------------------------------------------- render
  const r = run.current;
  const fen = r ? r.chess.fen() : "8/8/8/8/8/8/8/8 w - - 0 1";
  const orientation = r?.userColor === "b" ? "black" : "white";
  const arrows: Arrow[] = [];
  const highlights: { square: string; className: string }[] = [];
  (window as unknown as { __c67puzzleStatus?: Status }).__c67puzzleStatus =
    status; // used by automated UI tests
  // v1.8.2: 1st press = the piece to move, 2nd = its target square too (every step of a longer puzzle)
  if (r && status === "turn" && hint > 0 && r.idx < r.p.moves.length) {
    const mv = r.p.moves[r.idx];
    highlights.push({ square: mv.slice(0, 2), className: "hint" });
    if (hint >= 2) {
      highlights.push({ square: mv.slice(2, 4), className: "hint hint-to" });
      arrows.push({ from: mv.slice(0, 2), to: mv.slice(2, 4), color: "blue" });
    }
  }
  (window as unknown as { __c67hint?: number }).__c67hint = hint; // used by automated UI tests
  if (wrongFlash) highlights.push({ square: wrongFlash, className: "bad" });
  if (r && status === "solved" && r.last)
    highlights.push({ square: r.last[1], className: "good" });

  // premoves in puzzles only when switched on in Settings > Board
  const premoves =
    settings.puzzlePremoves && (status === "turn" || status === "opponent");
  const board = (
    <Board
      fen={fen}
      orientation={orientation}
      movable={status === "turn" || premoves ? orientation : null}
      premove={premoves}
      lastMove={r?.last ?? null}
      onMove={onMove}
      arrows={arrows}
      highlights={highlights}
    />
  );

  const recent = ps.history.slice(-24);
  const solvedPct = ps.history.length
    ? Math.round(
        (ps.history.filter((h) => h.solved).length / ps.history.length) * 100,
      )
    : 0;
  const toMove = r ? (r.userColor === "w" ? "White" : "Black") : "";
  const themes = loaded ? allThemes() : [];
  const ch = challenge;
  const isChallenge = mode === "rush" || mode === "streak";

  // v1.7.4: Rated mode shows the rating and the last change next to "Black to move" (on phones right under the board)
  const ratingChip =
    mode === "rated" ? (
      <span className="puz-rating tnum">
        {t("Rating {rating}", { rating: ps.rating })}
        {lastDelta !== null && (
          <b
            className={lastDelta >= 0 ? "up" : "down"}
          >{`${lastDelta >= 0 ? "+" : ""}${lastDelta}`}</b>
        )}
      </span>
    ) : null;
  const statusBox = () => {
    if (!r) return null;
    if (status === "solved")
      return (
        <div className="puzzle-status ok">
          <span className="state-art">
            <Burst />
          </span>
          <div className="col" style={{ gap: 2 }}>
            <span className="big">
              {r.failed || r.hinted ? t("Solved (with help)") : t("Correct! Puzzle solved")}
            </span>
            {delta !== null && (
              <span className="small">
                {t("Rating {rating} ({delta})", {
                  rating: ps.rating,
                  delta: `${delta >= 0 ? "+" : ""}${delta}`,
                })}
              </span>
            )}
          </div>
          {ratingChip}
        </div>
      );
    if (status === "failed")
      return (
        <div className="puzzle-status fail">
          <span className="state-icon">
            <Icon.book />
          </span>
          <div className="col" style={{ gap: 2 }}>
            <span className="big">{t("Solution shown")}</span>
            {delta !== null && (
              <span className="small">
                {t("Rating {rating} ({delta})", { rating: ps.rating, delta })}
              </span>
            )}
          </div>
          {ratingChip}
        </div>
      );
    if (status === "wrong")
      return (
        <div className="puzzle-status fail">
          <span className="state-icon bad">
            <Icon.x />
          </span>
          <div className="col" style={{ gap: 2 }}>
            <span className="big">{t("That's not the move")}</span>
            <span className="small">
              {isChallenge ? "" : t("Try again, or view the solution.")}
            </span>
          </div>
          {ratingChip}
        </div>
      );
    return (
      <div className="puzzle-status turn">
        <div className={`turn-dot ${r.userColor}`} />
        <div className="col" style={{ gap: 2 }}>
          <span className="big">
            {status === "opponent" ? "..." : t("{0} to move", { 0: toMove })}
          </span>
          <span className="small muted">
            {r.idx <= 1
              ? t("Find the best move for {0}.", { 0: toMove.toLowerCase() })
              : t("Keep going, find the next move.")}
          </span>
        </div>
        {ratingChip}
      </div>
    );
  };

  // v1.8.1: Hint / Solution / Next puzzle, right under the board on phones (no scrolling during a puzzle) and in focus
  // mode. v1.8.2: under the board on desktop too, centred on it; every button works on the first tap and Next is never
  // greyed out: before the end it skips (Themes / My mistakes / Daily) or asks once in Rated (counts as a loss).
  const done = status === "solved" || status === "failed";
  const loadNext = () => {
    const now = Date.now();
    if (now - lastNext.current < 350) return; // a fast second tap: the first one already loads the next puzzle
    lastNext.current = now;
    setAskSkip(false);
    if (mode === "daily") setMode("rated");
    else nextPuzzle();
  };
  const goNext = () => {
    if (!done && mode === "rated" && r) return setAskSkip(true);
    loadNext();
  };
  const skipRated = () => {
    const rr = run.current;
    if (rr && !rr.recorded) {
      rr.failed = true;
      record(false);
    }
    loadNext();
  };
  const useHint = () => {
    const rr = run.current;
    if (!rr || done) return;
    rr.hinted = true;
    setHint((h) => Math.min(2, h + 1));
  };
  // v1.8.3: on desktop the focus button is the last button of this row (it sat alone under the status card)
  const actions = (compact: boolean, focus = false) =>
    !isChallenge && r ? (
      <div
        className={`puz-actions${compact ? " compact" : ""}${done ? " done" : ""}`}
        data-testid="puz-actions"
      >
        <button
          type="button"
          className={`btn${done ? "" : " act-main"}`}
          data-act="hint"
          onClick={useHint}
          disabled={done || hint >= 2}
        >
          <Icon.bulb /> <span>{hint === 0 ? t("Hint") : t("More hint")}</span>
        </button>
        <button
          type="button"
          className={`btn${done ? "" : " act-main"}`}
          data-act="solution"
          onClick={showSolution}
          disabled={done}
        >
          <Icon.eye /> <span>{t("Solution")}</span>
        </button>
        <button
          type="button"
          className={`btn${done ? " next" : " later"}`}
          data-act="next"
          onClick={goNext}
        >
          <Icon.next />{" "}
          <span>
            {mode === "daily" && done ? t("Rated puzzles") : t("Next puzzle")}
          </span>
          {done && mode !== "daily" && !mobile && !compact && (
            <span className="kbd">{t("Enter")}</span>
          )}
        </button>
        {focus && <FocusButton className="btn icon puz-focus" />}
      </div>
    ) : null;

  const modeGrid = (
      <div className="seg mode-grid" style={{ flex: "none" }}>
        {(
          [
            ["rated", t("Rated"), Icon.target],
            ["daily", t("Daily"), Icon.calendar],
            ["mine", t("My mistakes"), Icon.refresh],
            ["themes", t("Themes"), Icon.puzzle],
            ["rush", t("Rush"), Icon.bolt],
            ["streak", t("Streak"), Icon.fire],
          ] as const
        ).map(([m, label, Ico]) => (
          <button
            key={m}
            className={mode === m ? "on" : ""}
            style={{
              flex: 1,
              display: "flex",
              gap: 6,
              alignItems: "center",
              justifyContent: "center",
            }}
            onClick={() => setMode(m)}
          >
            <span style={{ width: 16, height: 16, display: "inline-flex" }}>
              <Ico />
            </span>
            {label}
          </button>
        ))}
      </div>
  );
  const panel = (
    <>
      <h2 className="panel-title">
        <span className="mark">{t("Puzzles")}</span>
      </h2>
      {modeGrid}

      {!loaded && (
        <div className="card row">
          <div className="spinner" /> {t("Loading puzzles...")}
        </div>
      )}

      {mode === "themes" && loaded && (
        <div className="card col" style={{ flex: "none", padding: 12 }}>
          <span className="label">{t("Theme")}</span>
          <div className="theme-chips">
            <button
              className={`chip ${theme === null ? "on" : ""}`}
              onClick={() => setTheme(null)}
            >
              {t("All")}
            </button>
            {themes.map((tt) => (
              <button
                key={tt.id}
                className={`chip ${theme === tt.id ? "on" : ""}`}
                onClick={() => setTheme(tt.id)}
              >
                {tt.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === "rated" && loaded && (
        <div className="col" style={{ flex: "none", gap: 6 }}>
          <span className="label">{t("Difficulty")}</span>
          <div className="seg" style={{ display: "flex", flexWrap: "nowrap" }}>
            {(
              [
                [-600, t("Easiest")],
                [-300, t("Easier")],
                [0, t("Normal")],
                [300, t("Harder")],
                [600, t("Hardest")],
              ] as const
            ).map(([v, l]) => (
              <button
                key={v}
                className={(ps.difficulty ?? 0) === v ? "on" : ""}
                style={{ flex: 1, padding: "6px 0", fontSize: 13 }}
                onClick={() => puzzleStore.set({ difficulty: v })}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      )}

      {isChallenge && loaded && (!ch || ch.over) && (
        <div
          className="card col"
          style={{
            gap: 12,
            alignItems: "center",
            textAlign: "center",
            padding: 24,
          }}
        >
          <div className="state-icon">
            {mode === "rush" ? <Icon.bolt /> : <Icon.fire />}
          </div>
          <h2>{mode === "rush" ? t("Puzzle Rush") : t("Puzzle Streak")}</h2>
          <div className="muted" style={{ lineHeight: 1.5 }}>
            {mode === "rush"
              ? t(
                  "Solve as many puzzles as you can in 3 minutes. They get harder as you go. Three mistakes and you're out.",
                )
              : t(
                  "Puzzles get harder with every solve. One mistake ends the streak.",
                )}
          </div>
          {ch?.over && (
            <div className="col" style={{ gap: 0 }}>
              <span className="faint small">{t("Your score")}</span>
              <span style={{ fontSize: 40, fontWeight: 800 }}>{ch.score}</span>
            </div>
          )}
          <div className="muted small">
            {t("Best: {n}", {
              n: mode === "rush" ? ps.bestRush : ps.bestStreak,
            })}
          </div>
          <button className="btn primary big" onClick={startChallenge}>
            {ch?.over ? t("Play again") : t("Start")}
          </button>
        </div>
      )}

      {isChallenge && ch?.active && (
        <div
          className="card row"
          style={{ justifyContent: "space-around", flex: "none" }}
        >
          {mode === "rush" && (
            <div className="stat" style={{ alignItems: "center" }}>
              <span
                className="v"
                style={{
                  color:
                    ch.endsAt - Date.now() < 20000 ? "var(--red)" : undefined,
                }}
              >
                {formatClock(ch.endsAt - Date.now()).replace(/\.\d$/, "")}
              </span>
              <span className="k">{t("Time")}</span>
            </div>
          )}
          <div className="stat" style={{ alignItems: "center" }}>
            <span className="v">{ch.score}</span>
            <span className="k">{t("Solved")}</span>
          </div>
          {mode === "rush" && (
            <div className="stat" style={{ alignItems: "center" }}>
              <span className="v">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="strike"
                    style={{ opacity: i < ch.strikes ? 1 : 0.18 }}
                  >
                    <Icon.x />
                  </span>
                ))}
              </span>
              <span className="k">{t("Strikes")}</span>
            </div>
          )}
        </div>
      )}

      {mode === "daily" && loaded && (
        <div
          className="card row"
          style={{ flex: "none", padding: 12, gap: 12 }}
        >
          <span className="state-icon">
            <Icon.fire />
          </span>
          <div className="col grow" style={{ gap: 1 }}>
            <b>
              {t("{count, plural, one {# day streak} other {# day streak}}", {
                count: dailyStreak(),
              })}
              {dailySolvedToday() ? t(" · solved today") : ""}
            </b>
            <span className="faint small">
              {t(
                "Best {best} · a new puzzle every day. Solve it without help to keep the streak.",
                { best: daily.best },
              )}
            </span>
          </div>
        </div>
      )}
      {mode === "mine" && loaded && !r && (
        <div className="card empty">
          <div className="art">
            <ArtMagnifier size={56} />
          </div>
          <div className="title">{t("No mistakes to train yet")}</div>
          <div>
            {t(
              "Review your games (your bot games or imported chess.com games). Every mistake you make becomes a puzzle here.",
            )}
          </div>
          <button className="btn primary" onClick={() => navigate("library")}>
            {t("Go to My games")}
          </button>
        </div>
      )}
      {mode === "mine" && mineInfo && r && (
        <div className="card small muted" style={{ flex: "none", padding: 10 }}>
          {t("Mistake {n} of {of}: {label}. In the game you played", {
            n: mineInfo.n,
            of: mineInfo.of,
            label: mineInfo.label,
          })}{" "}
          <b>{mineInfo.played}</b>
          {t(". Find the better move.")}
          {mineInfo.gameId && (
            <button className="link-btn" onClick={() => navigate("analysis", { gameId: mineInfo.gameId, review: true })}>
              {" "}
              {t("Open the game review")}
            </button>
          )}
        </div>
      )}
      {(!isChallenge || ch?.active) && !mobile && statusBox()}

      {!isChallenge && r && done && (
        <div className="row puz-more" style={{ flex: "none" }}>
          {done && (
            <>
              <button className="btn grow" onClick={retry}>
                <Icon.refresh /> {t("Retry")}
              </button>
              <button className="btn grow" onClick={analyze}>
                <Icon.analysis /> {t("Analyze")}
              </button>
            </>
          )}
        </div>
      )}

      {r && (status === "solved" || status === "failed") && !isChallenge && (
        <div className="card col" style={{ gap: 6, flex: "none", padding: 12 }}>
          <div className="row">
            <span className="grow" style={{ fontWeight: 700 }}>
              {t("Puzzle {id}", { id: r.p.id })}
            </span>
            <span className="pill">
              {t("Rating {rating}", { rating: r.p.rating })}
            </span>
          </div>
          <div className="row wrap" style={{ gap: 4 }}>
            {themeKeys(r.p)
              .filter(
                (k) => !["short", "long", "veryLong", "oneMove"].includes(k),
              )
              .map((k) => (
                <span key={k} className="pill">
                  {themeLabel(k)}
                </span>
              ))}
          </div>
        </div>
      )}

      {/* v1.8.4: no spacer here: the rating card follows the status card (the spacer left a big empty gap on desktop) */}
      {!isChallenge && (
        <div className="card col" style={{ gap: 12, flex: "none" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="stat">
              <span className="v">{ps.rating}</span>
              <span className="k">{t("Puzzle rating")}</span>
            </div>
            <div className="stat" style={{ alignItems: "flex-end" }}>
              <span className="v">{ps.games}</span>
              <span className="k">
                {t("Played · {solvedPct}% solved", { solvedPct })}
              </span>
            </div>
          </div>
          {recent.length > 0 && (
            <div className="row wrap" style={{ gap: 4 }}>
              {recent.map((h, i) => (
                <span
                  key={i}
                  title={`${h.rating}`}
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 3,
                    background: h.solved ? "var(--felt-text)" : "none",
                    boxShadow: h.solved ? "none" : "inset 0 0 0 1.5px var(--bad)",
                  }}
                />
              ))}
            </div>
          )}
          {unlocked() ? <RatingChart history={ps.history} /> : <PlusLock line={t("Stats and progress charts are part of Plus.")} />}
        </div>
      )}
    </>
  );

  const focusLabel = !r
    ? ""
    : status === "solved"
      ? t("Solved")
      : status === "failed"
        ? t("Solution shown")
        : status === "wrong"
          ? t("Not the move")
          : status === "opponent"
            ? "..."
            : `${toMove} to move`;
  // v1.9.0: free puzzles used up: one calm card (Daily stays free)
  if (limited && mode !== "daily")
    return (
      <div className="page puz-limit">
        <div className="col" style={{ gap: 16, maxWidth: 620 }}>
          {modeGrid}
          <PlusCard reason="puzzles" />
        </div>
      </div>
    );
  return (
    <BoardLayout
      board={board}
      panel={panel}
      underBoard={
        mobile && (!isChallenge || ch?.active) ? (
          <div className="puz-under">
            {actions(false)}
            <div className="puz-status-row">
              {statusBox()}
              {r && !isChallenge && <FocusButton />}
            </div>
          </div>
        ) : undefined
      }
      desktopUnder={!mobile ? actions(false, true) : undefined}
      moveBar={
        <div className="puz-focus-bar">
          <MoveBar label={focusLabel} />
          {actions(true)}
        </div>
      }
      overlay={
        askSkip ? (
          <Modal onClose={() => setAskSkip(false)} width={340}>
            <div className="col skip-ask" style={{ gap: 12, textAlign: "center" }}>
              <h2>{t("Skip? Counts as a loss")}</h2>
              <span className="muted">{t("Your puzzle rating goes down as if you missed it.")}</span>
              <div className="row" style={{ gap: 8 }}>
                <button type="button" className="btn grow" onClick={() => setAskSkip(false)}>
                  {t("Keep solving")}
                </button>
                <button type="button" className="btn primary grow" data-act="skip-confirm" onClick={skipRated}>
                  {t("Skip")}
                </button>
              </div>
            </div>
          </Modal>
        ) : undefined
      }
    />
  );
}

function RatingChart({ history }: { history: { ratingAfter: number }[] }) {
  const pts = history.slice(-60).map((h) => h.ratingAfter);
  if (pts.length < 2) return null;
  const min = Math.min(...pts) - 20;
  const max = Math.max(...pts) + 20;
  const w = 360;
  const h = 60;
  const d = pts
    .map(
      (v, i) =>
        `${i === 0 ? "M" : "L"}${((i / (pts.length - 1)) * w).toFixed(1)},${(h - ((v - min) / (max - min)) * h).toFixed(1)}`,
    )
    .join(" ");
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      style={{ width: "100%", height: 60 }}
      preserveAspectRatio="none"
    >
      <path d={d + ` L${w},${h} L0,${h} Z`} fill="rgba(129,182,76,0.15)" />
      <path
        d={d}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
