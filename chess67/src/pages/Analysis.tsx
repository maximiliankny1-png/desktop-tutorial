import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Chess } from "chess.js";
import Board, { EvalBar, type Arrow } from "../components/Board.tsx";
import BoardLayout from "../components/BoardLayout.tsx";
import MoveTree from "../components/MoveTree.tsx";
import EvalGraph from "../components/EvalGraph.tsx";
import { Icon } from "../components/icons.tsx";
import { PlayerBar } from "../components/common.tsx";
import { Stockfish, formatScore, whiteCp, type EngineLine } from "../engines/stockfish.ts";
import { GameTree, splitPgn, type TreeNode } from "../lib/tree.ts";
import { CLS_INFO, CLS_ORDER, clsSentence, reviewGame, reviewNodes, type GameReview, type MoveReview } from "../lib/review.ts";
import { gamesStore, load, newId, save, saveGame, updateGame, useSettings, settingsStore } from "../lib/store.ts";
import { soundForMove } from "../lib/sound.ts";
import { copyText, downloadText, readClipboard, toast } from "../lib/toast.ts";
import { navigate, type NavState } from "../lib/nav.ts";
import { loadOpenings, openingOf } from "../lib/openings.ts";
import Practice, { type PracticeHooks } from "./Practice.tsx";
import { addXp, XP } from "../lib/progress.ts";
import HumanMoves from "../components/HumanMoves.tsx";
import ClsIcon from "../components/ClsIcon.tsx";
import SwipeBar from "../components/SwipeBar.tsx";
import { FocusButton, MoveBar } from "../components/FocusLayout.tsx";
import { useIsMobile } from "../lib/mobile.ts";
import { summarizeGame, moverOf, moveLabel } from "../lib/reviewSummary.ts";

type Tab = "moves" | "review" | "human" | "load";

interface StoredReview {
  review: GameReview;
  ucis: string[];
}

function pvToSan(fen: string, pv: string[], max = 12): string[] {
  const c = new Chess(fen);
  const out: string[] = [];
  for (const u of pv.slice(0, max)) {
    try {
      out.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san);
    } catch {
      break;
    }
  }
  return out;
}

function numberedLine(fen: string, sans: string[]): string {
  const parts = fen.split(" ");
  let moveNo = Number(parts[5] || 1);
  let white = parts[1] === "w";
  const out: string[] = [];
  sans.forEach((s, i) => {
    if (white) out.push(`${moveNo}.${s}`);
    else out.push(i === 0 ? `${moveNo}...${s}` : s);
    if (!white) moveNo++;
    white = !white;
  });
  return out.join(" ");
}

export default function Analysis({ params }: { params?: NavState["params"] }) {
  const settings = useSettings();
  const mobile = useIsMobile();
  const treeRef = useRef<GameTree>(new GameTree());
  const tree = treeRef.current;
  const [cur, setCur] = useState<TreeNode>(tree.root);
  const [version, bump] = useReducer((x: number) => x + 1, 0);
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [gameId, setGameId] = useState<string | null>(null);
  const [engineOn, setEngineOn] = useState(true);
  const [lines, setLines] = useState<{ fen: string; lines: EngineLine[]; depth: number }>({ fen: "", lines: [], depth: 0 });
  const [review, setReview] = useState<GameReview | null>(null);
  const [reviewIds, setReviewIds] = useState<string[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [tab, setTab] = useState<Tab>((params?.tab as Tab) ?? "moves");
  const [loadText, setLoadText] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [practice, setPractice] = useState(false);
  const sf = useRef<Stockfish | null>(null);
  const reviewSignal = useRef({ cancelled: false });
  const [userColor, setUserColor] = useState<"w" | "b" | undefined>(undefined);
  const practiceHooks = useRef<PracticeHooks>({ onMove: null, movable: null, hint: null });

  // ------------------------------------------------------------ loading
  const resetTo = useCallback((t: GameTree, opts: { id?: string | null; orient?: "white" | "black"; user?: "w" | "b" } = {}) => {
    reviewSignal.current.cancelled = true;
    treeRef.current = t;
    setCur(t.root);
    setReview(null);
    setReviewIds([]);
    setProgress(null);
    setGameId(opts.id ?? null);
    setUserColor(opts.user);
    setOrientation(opts.orient ?? "white");
    setPractice(false);
    bump();
  }, []);

  const startReview = useCallback(async () => {
    const t = treeRef.current;
    const main = t.mainline();
    if (main.length < 2) {
      toast("Nothing to review yet");
      return;
    }
    reviewSignal.current.cancelled = true;
    const signal = { cancelled: false };
    reviewSignal.current = signal;
    await loadOpenings();
    setProgress({ done: 0, total: main.length });
    setTab("moves");
    const fens = main.map((n) => n.fen);
    const ucis = main.slice(1).map((n) => n.uci!);
    const sans = main.slice(1).map((n) => n.san!);
    const r = await reviewGame(fens, ucis, sans, settingsStore.get().reviewDepth, (done, total) => setProgress({ done, total }), signal);
    if (!r || signal.cancelled) return;
    setProgress(null);
    setReview(r);
    setTab("review");
    // dev builds only: let the browser tests read the review
    (window as unknown as { __c67review?: GameReview }).__c67review = r; // used by the automated tests
    addXp("review", XP.review, true);
    setReviewIds(main.map((n) => n.id));
    if (gameIdRef.current) {
      save<StoredReview>("review:" + gameIdRef.current, { review: r, ucis });
      updateGame(gameIdRef.current, { accuracy: r.accuracy, opening: r.opening ?? undefined });
    }
  }, []);
  const gameIdRef = useRef<string | null>(null);
  gameIdRef.current = gameId;

  useEffect(() => {
    void loadOpenings().then(() => bump());
    if (!params) return;
    try {
      if (params.gameId) {
        const g = gamesStore.get().games.find((x) => x.id === params.gameId);
        if (!g) {
          toast("Game not found");
          return;
        }
        const t = GameTree.fromPgn(g.pgn);
        resetTo(t, { id: g.id, orient: g.userColor === "b" ? "black" : "white", user: g.userColor });
        const cached = load<StoredReview | null>("review:" + g.id, null);
        const ucis = t.mainline().slice(1).map((n) => n.uci!);
        if (cached && cached.ucis.join(" ") === ucis.join(" ")) {
          setReview(cached.review);
          setReviewIds(t.mainline().map((n) => n.id));
        } else if (params.review) {
          setTimeout(() => void startReview(), 50);
        }
      } else if (params.pgn) {
        const t = GameTree.fromPgn(params.pgn);
        resetTo(t);
        if (params.review) setTimeout(() => void startReview(), 50);
        else {
          // opening lines etc.: show the final position
          const main = t.mainline();
          setCur(main[main.length - 1]);
        }
      } else if (params.fen) {
        const t = GameTree.fromFen(params.fen);
        let n = t.root;
        for (const m of params.moves ?? []) {
          const nx = t.play(n, { from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
          if (!nx) break;
          n = nx;
        }
        // puzzles: user plays the side to move after the first move
        const userSide = params.moves?.length ? (t.root.fen.split(" ")[1] === "w" ? "black" : "white") : "white";
        resetTo(t, { orient: userSide });
        const first = t.root.children[0];
        if (first) setCur(first);
      }
    } catch (e) {
      toast("Could not load game: " + String(e));
    }
    return () => {
      reviewSignal.current.cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      reviewSignal.current.cancelled = true;
      sf.current?.terminate();
      sf.current = null;
    },
    [],
  );

  // ------------------------------------------------------------ live engine
  const reviewing = progress !== null;
  const gameOverHere = useMemo(() => {
    const c = new Chess(cur.fen);
    if (c.isCheckmate()) return "Checkmate";
    if (c.isStalemate()) return "Stalemate";
    if (c.isInsufficientMaterial()) return "Draw";
    return null;
  }, [cur]);

  useEffect(() => {
    if (!engineOn || reviewing || practice || gameOverHere) {
      sf.current?.stop();
      return;
    }
    if (!sf.current) sf.current = new Stockfish();
    const fen = cur.fen;
    let lastUpdate = 0;
    let timer: number | undefined;
    let latest: { lines: EngineLine[]; depth: number } | null = null;
    const flush = () => {
      if (latest) setLines({ fen, lines: latest.lines, depth: latest.depth });
      lastUpdate = performance.now();
      timer = undefined;
    };
    void sf.current.analyze({ fen, depth: 24, multipv: settings.analysisLines }, (ls, depth) => {
      latest = { lines: ls, depth };
      const now = performance.now();
      if (now - lastUpdate > 120) flush();
      else if (!timer) timer = window.setTimeout(flush, 120);
    });
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [cur, engineOn, reviewing, practice, settings.analysisLines, gameOverHere]);

  // ------------------------------------------------------------ navigation
  const go = useCallback((n: TreeNode | null | undefined) => {
    if (n) setCur(n);
  }, []);

  const onMove = (from: string, to: string, promotion?: string) => {
    const next = treeRef.current.play(cur, { from, to, promotion });
    if (!next) return;
    const c = new Chess(cur.fen);
    try {
      soundForMove(c.move({ from, to, promotion }));
    } catch {
      /* ignore */
    }
    setCur(next);
    bump();
  };

  useEffect(() => {
    if (practice) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") go(cur.parent);
      else if (e.key === "ArrowRight") go(cur.children[0]);
      else if (e.key === "ArrowUp" || e.key === "Home") go(treeRef.current.root);
      else if (e.key === "ArrowDown" || e.key === "End") {
        let n = cur;
        while (n.children[0]) n = n.children[0];
        go(n);
      } else if (e.key === "f") setOrientation((o) => (o === "white" ? "black" : "white"));
      else if (e.key === " ") {
        e.preventDefault();
        setEngineOn((v) => !v);
      } else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cur, go, practice]);

  // ------------------------------------------------------------ derived
  const main = tree.mainline();
  const reviewByNode = useMemo(() => {
    const m = new Map<string, MoveReview>();
    if (review && reviewIds.length) review.moves.forEach((mv, i) => m.set(reviewIds[i + 1], mv));
    return m;
  }, [review, reviewIds]);
  const mainIdx = reviewIds.indexOf(cur.id);
  const curReview = reviewByNode.get(cur.id) ?? null;
  // when stepping through a better line (a side variation), remember where it branched off the game
  const lineBase = useMemo(() => {
    if (!review || mainIdx >= 0) return null;
    let n: TreeNode | null = cur.parent;
    let steps = 1;
    while (n && !reviewIds.includes(n.id)) {
      n = n.parent;
      steps++;
    }
    return n ? { node: n, steps } : null;
  }, [cur, review, reviewIds, mainIdx]);
  const startFen = tree.root.fen;
  const jumpToMove = (k: number) => go(treeRef.current.find(reviewIds[k + 1]));
  const [cycle, setCycle] = useState<{ key: string; pos: number }>({ key: "", pos: -1 });
  const summary = useMemo(() => {
    if (!review) return null;
    const hh = tree.headers;
    const nm = (v: string | undefined, d: string) => (v && v !== "?" && v !== "-" ? v : d);
    return summarizeGame(review, startFen, { w: nm(hh.White, "White"), b: nm(hh.Black, "Black") }, { result: hh.Result, focus: userColor ?? null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [review, startFen, userColor, version]);
  /** play the engine's better line as a variation and step into it */
  const showBetterLine = (rv: MoveReview, from: TreeNode) => {
    let n: TreeNode | null = from;
    const pv = rv.bestPv.length ? rv.bestPv : rv.bestUci ? [rv.bestUci] : [];
    let firstNode: TreeNode | null = null;
    for (const u of pv.slice(0, 10)) {
      n = treeRef.current.play(n!, { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      if (!n) break;
      if (!firstNode) firstNode = n;
    }
    if (firstNode) {
      setCur(firstNode);
      bump();
      setTab("moves");
    }
  };

  const whiteToMove = cur.fen.split(" ")[1] === "w";
  const liveLines = lines.fen === cur.fen ? lines.lines : [];
  let evalCp = 0;
  let evalMate: number | null = null;
  if (gameOverHere === "Checkmate") {
    evalCp = whiteToMove ? -10000 : 10000;
    evalMate = 0;
  } else if (liveLines[0] && engineOn) {
    evalCp = whiteCp(liveLines[0], whiteToMove);
    evalMate = liveLines[0].mate !== undefined ? (whiteToMove ? liveLines[0].mate : -liveLines[0].mate) : null;
  } else if (review && mainIdx >= 0) {
    evalCp = review.evals[mainIdx].cp;
    evalMate = review.evals[mainIdx].mate;
  }

  const arrows: Arrow[] = [];
  if (curReview && cur.parent && curReview.bestUci && !["best", "book", "brilliant", "great"].includes(curReview.cls)) {
    arrows.push({ from: curReview.bestUci.slice(0, 2), to: curReview.bestUci.slice(2, 4), color: "green" });
  }
  if (engineOn && liveLines[0]?.pv[0] && !practice) {
    const u = liveLines[0].pv[0];
    arrows.push({ from: u.slice(0, 2), to: u.slice(2, 4), color: "blue" });
  }

  const badge =
    curReview && cur.uci
      ? {
          square: cur.uci.slice(2, 4),
          label: CLS_INFO[curReview.cls].sym,
          color: CLS_INFO[curReview.cls].color,
          icon: <ClsIcon cls={curReview.cls} size={30} ring />,
        }
      : null;

  const h = tree.headers;
  const opening = review?.opening ?? openingOf(tree.path(cur).map((n) => n.fen));
  const topColor = orientation === "white" ? "b" : "w";
  const botColor = orientation === "white" ? "w" : "b";
  const tag = (v?: string) => (v && v !== "?" && v !== "-" ? v : undefined);
  const nameOf = (c: "w" | "b") => (c === "w" ? tag(h.White) ?? "White" : tag(h.Black) ?? "Black");
  const eloOf = (c: "w" | "b") => tag(c === "w" ? h.WhiteElo : h.BlackElo);
  const accOf = (c: "w" | "b") =>
    review ? <span className="pill" style={{ marginLeft: 8 }}>{review.accuracy[c].toFixed(1)}%</span> : null;

  const board = (
    <Board
      fen={cur.fen}
      orientation={orientation}
      movable={practice ? practiceHooks.current.movable : "both"}
      lastMove={cur.uci ? [cur.uci.slice(0, 2), cur.uci.slice(2, 4)] : null}
      onMove={(f, t, p) => (practice ? practiceHooks.current.onMove?.(f, t, p) : onMove(f, t, p))}
      arrows={practice ? [] : arrows}
      badge={practice ? null : badge}
      highlights={practice && practiceHooks.current.hint ? [{ square: practiceHooks.current.hint, className: "hint" }] : undefined}
    />
  );

  // ------------------------------------------------------------ actions
  const loadFromText = () => {
    setLoadError(null);
    const text = loadText.trim();
    if (!text) return;
    try {
      const looksFen = /^([rnbqkpRNBQKP1-8]+\/){7}[rnbqkpRNBQKP1-8]+\s+[wb]/.test(text);
      let t: GameTree;
      if (looksFen) t = GameTree.fromFen(text);
      else {
        const games = splitPgn(text);
        t = GameTree.fromPgn(games[0]);
        if (t.mainline().length < 2 && !t.headers.FEN) throw new Error("No moves found in PGN");
        if (games.length > 1) toast(`Loaded the first of ${games.length} games`);
      }
      resetTo(t);
      setLoadText("");
      setTab("moves");
    } catch (e) {
      setLoadError("Couldn't read that PGN/FEN. " + (e instanceof Error ? e.message : ""));
    }
  };

  const saveToLibrary = () => {
    const id = gameId ?? newId();
    const t = treeRef.current;
    saveGame({
      id,
      pgn: t.toPgn(),
      white: t.headers.White || "White",
      black: t.headers.Black || "Black",
      result: t.headers.Result || "*",
      date: new Date().toISOString(),
      source: "pgn",
      whiteElo: t.headers.WhiteElo,
      blackElo: t.headers.BlackElo,
      accuracy: review?.accuracy,
      opening: opening ?? undefined,
    });
    setGameId(id);
    if (review) save<StoredReview>("review:" + id, { review, ucis: main.slice(1).map((n) => n.uci!) });
    toast("Saved to My games");
  };

  /** PGN with review annotations (when a review exists). */
  const exportPgn = () =>
    tree.toPgn(
      review
        ? (n) => {
            const rv = reviewByNode.get(n.id);
            if (!rv) return null;
            const sym = { brilliant: "!!", great: "!", inaccuracy: "?!", mistake: "?", miss: "?", blunder: "??" }[rv.cls as string];
            const bad = ["inaccuracy", "mistake", "miss", "blunder"].includes(rv.cls);
            return {
              sym,
              comment: bad && rv.bestSan ? `${CLS_INFO[rv.cls].label}. Best was ${rv.bestSan}.` : undefined,
            };
          }
        : undefined,
    );

  // ------------------------------------------------------------ panel
  const engineBox = (
    <div className="engine-box">
      <div className="engine-head">
        <label className="switch" style={{ padding: 0 }}>
          <input type="checkbox" checked={engineOn} onChange={(e) => setEngineOn(e.target.checked)} />
          <span className="knob" />
        </label>
        <span className="score">
          {gameOverHere ?? (engineOn && liveLines[0] ? formatScore(liveLines[0], whiteToMove) : "–")}
        </span>
        <span className="grow faint">
          {engineOn ? (
            <>
              Stockfish 18 · depth {lines.fen === cur.fen ? lines.depth : 0}
              {reviewing ? " · paused" : ""}
            </>
          ) : (
            "Engine off"
          )}
        </span>
        <select
          value={settings.analysisLines}
          onChange={(e) => settingsStore.set({ analysisLines: Number(e.target.value) })}
          style={{ padding: "3px 6px" }}
          title="Number of engine lines"
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n} line{n > 1 ? "s" : ""}
            </option>
          ))}
        </select>
      </div>
      {engineOn &&
        !gameOverHere &&
        Array.from({ length: settings.analysisLines }).map((_, i) => {
          const ln = liveLines[i];
          if (!ln)
            return (
              <div className="engine-line" key={i}>
                <span className="faint">…</span>
              </div>
            );
          const sans = pvToSan(cur.fen, ln.pv);
          const wcp = whiteCp(ln, whiteToMove);
          return (
            <div
              className="engine-line"
              key={i}
              onClick={() => {
                const nx = treeRef.current.play(cur, { from: ln.pv[0].slice(0, 2), to: ln.pv[0].slice(2, 4), promotion: ln.pv[0][4] });
                if (nx) {
                  setCur(nx);
                  bump();
                }
              }}
              title="Click to play the first move"
            >
              <span className={`sc ${wcp >= 0 ? "w" : "b"}`}>{formatScore(ln, whiteToMove)}</span>
              <span className="pv">
                <b>{numberedLine(cur.fen, sans.slice(0, 1))}</b> {numberedLine(cur.fen, sans).split(" ").slice(1).join(" ")}
              </span>
            </div>
          );
        })}
    </div>
  );

  const fmtEval = (k: number) => {
    const e = review?.evals[k];
    return e ? formatScore({ cp: e.cp, mate: e.mate ?? undefined }, true) : "";
  };

  const feedback = curReview ? (
    <div className={`feedback rv-feedback cls-${curReview.cls}`}>
      <div className="rv-head">
        <ClsIcon cls={curReview.cls} size={34} title="" />
        <div className="col grow" style={{ gap: 0, minWidth: 0 }}>
          <div className="rv-title">
            {moveLabel(mainIdx - 1, startFen, curReview.san)} <span style={{ color: CLS_INFO[curReview.cls].color }}>{CLS_INFO[curReview.cls].text}</span>
          </div>
          {mainIdx > 0 && review && (
            <div className="rv-swing tnum" title="Evaluation before and after this move (White's view)">
              {fmtEval(mainIdx - 1)} <span aria-hidden>→</span> {fmtEval(mainIdx)}
              {curReview.cpLoss !== undefined && curReview.cpLoss >= 20 && <span className="faint"> · −{(curReview.cpLoss / 100).toFixed(1)}</span>}
            </div>
          )}
        </div>
      </div>
      <div className="rv-text">
        {curReview.problem !== undefined ? (
          <>
            {/* the better move is shown once, as its own line below */}
            <p>{curReview.problem || clsSentence(curReview.cls, curReview.san, undefined, null)}</p>
            {curReview.better && (
              <p className="rv-better">
                <span className="rv-better-dot" aria-hidden />
                {curReview.better}
              </p>
            )}
          </>
        ) : (
          curReview.explain && <p>{curReview.explain}</p>
        )}
      </div>
      {curReview.bestUci && !["best", "book", "brilliant", "great"].includes(curReview.cls) && cur.parent && (
        <div className="row" style={{ gap: 8 }}>
          <button className="btn small-btn" onClick={() => showBetterLine(curReview, cur.parent!)}>
            <Icon.play /> Show line
          </button>
          <span className="faint small grow" style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {numberedLine(cur.parent.fen, pvToSan(cur.parent.fen, curReview.bestPv, 6))}
          </span>
        </div>
      )}
    </div>
  ) : lineBase ? (
    <div className="feedback rv-feedback rv-line">
      <div className="rv-head">
        <span className="rv-line-mark" aria-hidden>
          <Icon.analysis />
        </span>
        <div className="col grow" style={{ gap: 0 }}>
          <div className="rv-title">Better line · move {lineBase.steps}</div>
          <div className="faint small">Step through it with the arrows below or ← →.</div>
        </div>
        <button className="btn small-btn" onClick={() => go(treeRef.current.find(reviewIds[reviewIds.indexOf(lineBase.node.id) + 1]) ?? lineBase.node)}>
          Back to game
        </button>
      </div>
    </div>
  ) : null;

  const countButton = (c: "w" | "b", cls: (typeof CLS_ORDER)[number]) => {
    const n = review!.counts[c][cls];
    const key = c + cls;
    return (
      <button
        className="rv-count tnum"
        disabled={!n}
        style={n ? { color: CLS_INFO[cls].color } : undefined}
        title={n ? `Jump to ${c === "w" ? "White" : "Black"}'s ${CLS_INFO[cls].label.toLowerCase()} moves` : undefined}
        onClick={() => {
          const idxs = review!.moves.map((m, k) => (m.cls === cls && moverOf(k, startFen) === c ? k : -1)).filter((k) => k >= 0);
          if (!idxs.length) return;
          const pos = cycle.key === key ? (cycle.pos + 1) % idxs.length : 0;
          setCycle({ key, pos });
          jumpToMove(idxs[pos]);
          setTab("moves");
        }}
      >
        {n}
      </button>
    );
  };

  const reviewSummary = review && summary && (
    <div className="rv-overview">
      <div className="rv-players">
        {(["w", "b"] as const).map((c) => (
          <div key={c} className="rv-player">
            <div className="rv-name">
              <span className={`dot ${c}`} />
              <span className="ellipsis">{nameOf(c)}</span>
            </div>
            <div className="rv-acc tnum">{review.accuracy[c].toFixed(1)}</div>
            <div className="label">Accuracy</div>
            <div className="rv-elo tnum" title="Estimated from this game's accuracy and average centipawn loss">
              {review.estimatedElo[c]}
            </div>
            <div className="label">Game rating</div>
          </div>
        ))}
      </div>

      <div className="rv-graph-wrap">
        <EvalGraph
          review={review}
          currentIdx={Math.max(0, mainIdx)}
          onSelect={(i) => {
            go(treeRef.current.find(reviewIds[i]));
            setTab("moves");
          }}
        />
      </div>

      <div className="rv-counts">
        {CLS_ORDER.map((cls) => (
          <div key={cls} className="rv-count-row">
            {countButton("w", cls)}
            <span className="rv-count-label">
              <ClsIcon cls={cls} size={20} title="" />
              {CLS_INFO[cls].label}
            </span>
            {countButton("b", cls)}
          </div>
        ))}
      </div>

      <div className="rv-summary">
        <h3>Summary</h3>
        {summary.lines.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
        <div className="rv-moments">
          {(["w", "b"] as const).map((c) =>
            [summary.best[c], summary.worst[c]].map(
              (m, j) =>
                m && (
                  <button key={c + j} className="rv-moment" onClick={() => {
                    jumpToMove(m.idx);
                    setTab("moves");
                  }}>
                    <ClsIcon cls={m.cls} size={18} title="" />
                    <span className="grow" style={{ minWidth: 0 }}>
                      <b>{m.label}</b> <span className="faint">· {nameOf(c) === "You" ? "your" : `${nameOf(c)}'s`} {j === 0 ? "best" : "worst"} moment</span>
                    </span>
                    <Icon.next />
                  </button>
                ),
            ),
          )}
        </div>
        {summary.workOn && (
          <div className="rv-workon">
            <div className="label">Work on · {nameOf(summary.workOn.side)}</div>
            <b>{summary.workOn.title}</b>
            <p>{summary.workOn.tip}</p>
          </div>
        )}
      </div>
      <div className="faint small" style={{ textAlign: "center" }}>
        Stockfish 18 · {Math.round(reviewNodes(review.depth) / 1000)}k nodes per position
        {review.acpl ? ` · avg. centipawn loss ${Math.round(review.acpl.w)} / ${Math.round(review.acpl.b)}` : ""}
      </div>
    </div>
  );

  // ------------------------------------------------------------ move navigation (phones: right under the board)
  const goEnd = () => {
    let n = cur;
    while (n.children[0]) n = n.children[0];
    go(n);
  };
  const mainPos = main.findIndex((n) => n.id === cur.id);
  const NOTABLE = ["brilliant", "great", "miss", "inaccuracy", "mistake", "blunder"];
  const tickColors = main.slice(1).map((n) => {
    const rv = reviewByNode.get(n.id);
    return rv && NOTABLE.includes(rv.cls) ? CLS_INFO[rv.cls].color : undefined;
  });
  const curLabel = cur.parent ? `${Math.floor((cur.ply - 1) / 2) + 1}${cur.ply % 2 === 1 ? "." : "..."} ${cur.san}` : "Start position";
  const navLabel = (
    <span className="nav-now">
      <span className="nav-move tnum">{curLabel}</span>
      {curReview && (
        <span className="nav-cls" style={{ color: CLS_INFO[curReview.cls].color }}>
          <ClsIcon cls={curReview.cls} size={18} title="" />
          {CLS_INFO[curReview.cls].label}
        </span>
      )}
    </span>
  );
  const reviewNav = !practice && main.length > 1 && (
    <div className="review-nav">
      <div className="review-nav-row">
        <button className="btn icon" aria-label="Start" onClick={() => go(tree.root)}>
          <Icon.first />
        </button>
        <button className="btn icon" aria-label="Previous move" onClick={() => go(cur.parent)}>
          <Icon.prev />
        </button>
        {navLabel}
        <button className="btn icon" aria-label="Next move" onClick={() => go(cur.children[0])}>
          <Icon.next />
        </button>
        <button className="btn icon" aria-label="Last move" onClick={goEnd}>
          <Icon.last />
        </button>
      </div>
      <SwipeBar count={main.length - 1} index={mainPos} colors={tickColors} onIndex={(i) => go(main[i])} />
    </div>
  );

  const panel = practice && review ? (
    <Practice
      tree={tree}
      review={review}
      reviewIds={reviewIds}
      userColor={userColor}
      onExit={() => setPractice(false)}
      setCur={setCur}
      cur={cur}
      setOrientation={setOrientation}
      bump={bump}
      hooks={practiceHooks}
    />
  ) : (
    <>
      {engineBox}
      <div className="tabs" style={{ flex: "none" }}>
        <button className={tab === "moves" ? "on" : ""} onClick={() => setTab("moves")}>
          Moves
        </button>
        <button className={tab === "review" ? "on" : ""} onClick={() => setTab("review")}>
          Review
        </button>
        <button className={tab === "human" ? "on" : ""} onClick={() => setTab("human")}>
          Human moves
        </button>
        <button className={tab === "load" ? "on" : ""} onClick={() => setTab("load")}>
          Load
        </button>
      </div>

      {progress && (
        <div className="card col" style={{ gap: 8, flex: "none", padding: 12 }}>
          <div className="row">
            <div className="spinner" />
            <span className="grow" style={{ fontWeight: 600 }}>
              Reviewing game… {Math.round((progress.done / Math.max(1, progress.total)) * 100)}%
            </span>
            <button
              className="btn ghost"
              onClick={() => {
                reviewSignal.current.cancelled = true;
                setProgress(null);
              }}
            >
              Cancel
            </button>
          </div>
          <div style={{ height: 6, background: "var(--surface-3)", borderRadius: 3, overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: `${(progress.done / Math.max(1, progress.total)) * 100}%`,
                background: "var(--accent)",
                transition: "width .2s",
              }}
            />
          </div>
        </div>
      )}

      {tab === "moves" && (
        <>
          {review && (
            <EvalGraph review={review} currentIdx={Math.max(0, mainIdx)} onSelect={(i) => go(treeRef.current.find(reviewIds[i]))} />
          )}
          {feedback}
          <MoveTree tree={tree} current={cur} onSelect={go} reviewByNode={reviewByNode} version={version} />
          {!review && !progress && main.length > 1 && (
            <button className="btn primary wide" style={{ flex: "none" }} onClick={() => void startReview()}>
              <Icon.analysis /> Review game with Stockfish
            </button>
          )}
        </>
      )}

      {tab === "review" && (
        <div className="col" style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
          {review ? (
            <>
              {reviewSummary}
              <button className="btn primary wide" onClick={() => setPractice(true)}>
                <Icon.target /> Practice your mistakes
              </button>
              <button className="btn wide" onClick={() => void startReview()}>
                <Icon.refresh /> Re-run review
              </button>
            </>
          ) : (
            <div className="card col" style={{ gap: 12 }}>
              <h3>Game Review</h3>
              <div className="muted" style={{ lineHeight: 1.5 }}>
                Stockfish checks every move, labels it (best, inaccuracy, mistake, blunder, brilliant…), works out each
                side's accuracy and shows you what you should have played. Free, offline, unlimited.
              </div>
              <button className="btn primary" disabled={main.length < 2 || !!progress} onClick={() => void startReview()}>
                Start review
              </button>
            </div>
          )}
        </div>
      )}

      {tab === "human" && (
        <HumanMoves
          startFen={tree.root.fen}
          moves={tree.movesTo(cur)}
          fen={cur.fen}
          onPlay={(u) => onMove(u.slice(0, 2), u.slice(2, 4), u[4])}
        />
      )}

      {tab === "load" && (
        <div className="col" style={{ flex: 1, minHeight: 0 }}>
          <span className="label">Paste a PGN or FEN</span>
          <textarea
            value={loadText}
            onChange={(e) => setLoadText(e.target.value)}
            placeholder={'[Event "Live Chess"]\n...\n1. e4 e5 2. Nf3 ...\n\nor a FEN like\nrnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'}
            style={{ flex: 1, minHeight: 160 }}
          />
          {loadError && <div className="error">{loadError}</div>}
          <div className="row">
            <button className="btn primary grow" onClick={loadFromText}>
              Load
            </button>
            <button
              className="btn grow"
              onClick={async () => {
                const t = await readClipboard();
                if (t != null) setLoadText(t);
                else toast(matchMedia("(pointer: coarse)").matches ? "Long-press the box and tap Paste" : "Press Ctrl+V in the box to paste");
              }}
            >
              <Icon.copy /> Paste
            </button>
          </div>
          <button className="btn wide" onClick={() => navigate("import")}>
            <Icon.import /> Import from chess.com / lichess
          </button>
          <div className="row">
            <button className="btn grow" onClick={() => resetTo(new GameTree())}>
              <Icon.plus /> New board
            </button>
            <button className="btn grow" onClick={() => navigate("editor", { fen: cur.fen })}>
              <Icon.engine /> Set up position
            </button>
          </div>
        </div>
      )}

      <div className="controls" style={{ flex: "none" }}>
        {!(mobile && reviewNav) && (
          <>
            <button className="btn icon" title="Start (↑)" onClick={() => go(tree.root)}>
              <Icon.first />
            </button>
            <button className="btn icon" title="Back (←)" onClick={() => go(cur.parent)}>
              <Icon.prev />
            </button>
            <button className="btn icon" title="Forward (→)" onClick={() => go(cur.children[0])}>
              <Icon.next />
            </button>
            <button className="btn icon" title="End (↓)" onClick={goEnd}>
              <Icon.last />
            </button>
          </>
        )}
        <button className="btn icon" title="Flip board (F)" onClick={() => setOrientation((o) => (o === "white" ? "black" : "white"))}>
          <Icon.flip />
        </button>
        <button
          className="btn icon"
          title="Play this position against a bot"
          disabled={!!gameOverHere}
          onClick={() => navigate("play", { fen: cur.fen })}
        >
          <Icon.play />
        </button>
        <FocusButton />
      </div>
      <div className="row" style={{ flex: "none" }}>
        <button className="btn grow" title="Copy PGN" onClick={() => copyText(exportPgn(), "PGN copied")}>
          <Icon.copy /> PGN
        </button>
        <button className="btn grow" title="Copy FEN" onClick={() => copyText(cur.fen, "FEN copied")}>
          <Icon.copy /> FEN
        </button>
        <button
          className="btn icon"
          title="Download PGN"
          onClick={() => downloadText(`chess67-${(h.White || "white").replace(/\W+/g, "")}-vs-${(h.Black || "black").replace(/\W+/g, "")}.pgn`, exportPgn())}
        >
          <Icon.download />
        </button>
        {!tree.isMainline(cur) && (
          <button
            className="btn icon"
            title="Delete this variation"
            onClick={() => {
              const p = cur.parent;
              treeRef.current.deleteNode(cur);
              setCur(p ?? tree.root);
              bump();
            }}
          >
            <Icon.trash />
          </button>
        )}
        {!gameId && main.length > 1 && (
          <button className="btn grow" onClick={saveToLibrary}>
            Save
          </button>
        )}
      </div>
    </>
  );

  return (
    <BoardLayout
      top={
        <PlayerBar
          name={nameOf(topColor)}
          rating={eloOf(topColor)}
          color={topColor}
          fen={cur.fen}
          startFen={tree.root.fen}
          extra={accOf(topColor)}
          avatar={<img src={`/pieces/${settingsStore.get().pieceSet}/${topColor === "w" ? "w" : "b"}K.svg`} alt="" />}
        />
      }
      bottom={
        <PlayerBar
          name={nameOf(botColor)}
          rating={eloOf(botColor)}
          color={botColor}
          fen={cur.fen}
          startFen={tree.root.fen}
          extra={
            <>
              {accOf(botColor)}
              {opening && <span className="faint small" style={{ marginLeft: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 260 }}>{opening}</span>}
            </>
          }
          avatar={<img src={`/pieces/${settingsStore.get().pieceSet}/${botColor === "w" ? "w" : "b"}K.svg`} alt="" />}
        />
      }
      evalBar={<EvalBar cp={evalCp} mate={evalMate} orientation={orientation} />}
      board={board}
      panel={panel}
      underBoard={mobile ? reviewNav || undefined : undefined}
      moveBar={<MoveBar onFirst={() => go(tree.root)} onPrev={() => go(cur.parent)} onNext={() => go(cur.children[0])} onLast={goEnd} label={navLabel} />}
    />
  );
}
