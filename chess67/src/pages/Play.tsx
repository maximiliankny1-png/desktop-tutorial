import { MeAvatar, myName } from "../App.tsx";
import { autoSevLevel, recommendedElo, useMyRating } from "../lib/myRating.ts";
import { setMusicBlock } from "../lib/music.ts";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { Chess } from "../lib/chess.ts";
import Board, { type Arrow } from "../components/Board.tsx";
import BoardLayout from "../components/BoardLayout.tsx";
import { FocusButton, MoveBar } from "../components/FocusLayout.tsx";
import { SevFace, type SevMood } from "../components/Faces.tsx";
import { Modal, PlayerBar, Seg, Switch, formatClock } from "../components/common.tsx";
import { Icon } from "../components/icons.tsx";
import { ArtClock } from "../components/art/index.tsx";
import { botName, botStyle, chooseBotMove } from "../engines/bot.ts";
import {
  Commentator,
  coachOnUserMove,
  commentOnBotMove,
  commentOnUserMove,
  farewell,
  greeting,
  newCoachState,
  type ChatLine,
  type CoachState,
} from "../engines/commentary.ts";
import { markLesson } from "../lib/courses.ts";
import { addXp, XP } from "../lib/progress.ts";
import { maiaPreload, nearestMaiaLevel } from "../engines/maia/client.ts";
import { Stockfish, whiteCp } from "../engines/stockfish.ts";
import { navigate, type NavState } from "../lib/nav.ts";
import { playSound, soundForMove } from "../lib/sound.ts";
import { setSevPlaying } from "../lib/gameFlag.ts";
import { load, newId, playStore, save, saveGame, useSettings } from "../lib/store.ts";
import { toast } from "../lib/toast.ts";
import { START_FEN, today } from "../lib/tree.ts";
import { openingOf } from "../lib/openings.ts";
import { boardIntoView, useIsMobile } from "../lib/mobile.ts";
import { t } from "../lib/i18n.ts";
import { TimePick, VariantPick, startFenOf, validTc, type StartPos } from "../components/GameSetup.tsx";

type Phase = "setup" | "playing";

interface PlayedMove {
  uci: string;
  san: string;
  fen: string;
  from: string;
  to: string;
}

interface ClockState {
  w: number;
  b: number;
  inc: number;
  running: "w" | "b" | null;
  since: number;
  initial: number;
}

interface GameResult {
  result: "1-0" | "0-1" | "1/2-1/2";
  reason: string;
}

interface GameState {
  id: string;
  chess: Chess;
  startFen: string;
  userColor: "w" | "b";
  elo: number;
  moves: PlayedMove[];
  clock: ClockState | null;
  result: GameResult | null;
  timeLabel: string;
  resignCount: number;
  lastBotWin: number;
  hintsUsed: number;
  takebacks: number;
  coach?: string;
  lesson?: string;
  rated: boolean;
}

const TIME_OPTIONS = [
  { value: "none", label: "∞" },
  { value: "1+0", label: t("1 min") },
  { value: "3+0", label: t("3 min") },
  { value: "3+2", label: "3 | 2" },
  { value: "5+0", label: t("5 min") },
  { value: "5+3", label: "5 | 3" },
  { value: "10+0", label: t("10 min") },
  { value: "15+10", label: "15 | 10" },
  { value: "30+0", label: t("30 min") },
];

/** bullet = under 3 minutes for a 40-move game (base + 40 x increment), no piece animation there */
const isBullet = (label: string) => {
  if (!label || label === "-") return false;
  const [base, inc] = label.split("+").map(Number);
  return base + 40 * (inc || 0) < 180;
};

const ELO_PRESETS = [100, 250, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2500, 2800];

function describeBot(elo: number): string {
  if (elo < 1100)
    return `Plays like a ~${elo} human: the Maia-1100 network (trained on real games) with extra human-style slips mixed in.`;
  if (elo <= 1900)
    return `Maia-${nearestMaiaLevel(elo)}: a neural network trained on millions of human games at this rating. It makes the moves - and mistakes - real ${elo} players make.`;
  return `Maia-1900's human instincts guided by Stockfish (depth ${Math.round(Math.min(20, Math.max(5, 5 + (elo - 2000) / 75)))}). Human style, stronger play.`;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Snapshot of an unfinished game so it can be resumed later. */
interface SavedCurrent {
  id: string;
  startFen: string;
  moves: string[];
  userColor: "w" | "b";
  elo: number;
  clock: { w: number; b: number; inc: number; initial: number } | null;
  timeLabel: string;
  timePref: string;
  savedAt: number;
}

function clearCurrent() {
  try {
    localStorage.removeItem("c67:current");
  } catch {
    /* ignore */
  }
}

function remaining(c: ClockState, side: "w" | "b"): number {
  if (c.running === side) return c[side] - (performance.now() - c.since);
  return c[side];
}

export default function Play({ params }: { params?: NavState["params"] }) {
  const prefs = playStore.use();
  const [timeCustom, setTimeCustom] = useState(() => prefs.time !== "none" && !TIME_OPTIONS.some((o) => o.value === prefs.time));
  const [customFen, setCustomFen] = useState<string | null>(params?.fen ?? null);
  const [startPos, setStartPos] = useState<StartPos>({ variant: "standard", fen: null });
  const settings = useSettings();
  const my = useMyRating();
  const [phase, setPhase] = useState<Phase>("setup");
  const [, rerender] = useReducer((x: number) => x + 1, 0);
  const g = useRef<GameState | null>(null);
  const gen = useRef(0);
  const sf = useRef<Stockfish | null>(null);
  const [thinking, setThinking] = useState(false);
  // Sev looks smug for a moment after you blunder
  const [smugUntil, setSmugUntil] = useState(0);
  useEffect(() => {
    if (!smugUntil) return;
    const tt = setTimeout(() => setSmugUntil(0), Math.max(0, smugUntil - Date.now()));
    return () => clearTimeout(tt);
  }, [smugUntil]);
  const [viewIdx, setViewIdx] = useState<number | null>(null);
  const [hint, setHint] = useState<Arrow[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [confirmResign, setConfirmResign] = useState(false);
  const [, tick] = useReducer((x: number) => x + 1, 0);
  const moveListRef = useRef<HTMLDivElement>(null);
  const [chat, setChat] = useState<ChatLine[]>([]);
  const chatRef = useRef<HTMLDivElement>(null);
  const commentator = useRef<Commentator | null>(null);
  const coachState = useRef<CoachState>(newCoachState());
  const say = (line: ChatLine) => setChat((c) => [...c.slice(-40), line]);
  const coach = params?.coach;
  const lessonId = params?.lesson;

  // v1.8.2: with chess.com linked, Sev's level follows that rating until you pick a level yourself
  useEffect(() => {
    if (params?.elo) return;
    const want = autoSevLevel(my, prefs);
    if (want != null) playStore.set({ elo: want, eloAuto: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [my.value, my.source]);

  // lesson / drill parameters override the bot settings for this game
  useEffect(() => {
    if (params?.elo || params?.color)
      playStore.set({
        ...(params.elo ? { elo: params.elo } : {}),
        ...(params.color ? { color: params.color } : {}),
        ...(coach ? { time: "none" } : {}),
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat]);

  // preload the Maia net for the chosen level
  useEffect(() => {
    void maiaPreload(nearestMaiaLevel(Math.max(1100, Math.min(1900, prefs.elo)))).catch(() => {});
  }, [prefs.elo]);

  useEffect(
    () => () => {
      // v1.9.1 Part B: leaving the page keeps the game: save it (with the clocks) so coming back picks it up
      persistRef.current();
      gen.current++;
      sf.current?.terminate();
      sf.current = null;
      commentator.current?.terminate();
      commentator.current = null;
    },
    [],
  );

  const comments = () => {
    if (!commentator.current) commentator.current = new Commentator();
    return commentator.current;
  };

  const engine = () => {
    if (!sf.current) sf.current = new Stockfish("lite");
    return sf.current;
  };
  // separate engine for the bot's own moves (it runs with UCI_LimitStrength)
  const botSf = useRef<Stockfish | null>(null);
  const botEngine = () => {
    if (!botSf.current) botSf.current = new Stockfish("lite");
    return botSf.current;
  };
  useEffect(
    () => () => {
      botSf.current?.terminate();
      botSf.current = null;
    },
    [],
  );

  // ------------------------------------------------------------ game end
  const finish = useCallback((res: GameResult) => {
    const st = g.current;
    if (!st || st.result) return;
    st.result = res;
    clearCurrent();
    if (st.clock) {
      st.clock[st.clock.running ?? "w"] = remaining(st.clock, st.clock.running ?? "w");
      st.clock.running = null;
    }
    gen.current++;
    setThinking(false);
    playSound("end");
    // save
    const botLabel = `${botName(st.elo)} (bot)`;
    const white = st.userColor === "w" ? "You" : botLabel;
    const black = st.userColor === "b" ? "You" : botLabel;
    const c = new Chess(st.startFen);
    c.setHeader("Event", "Chess 67 vs bot");
    c.setHeader("Site", "Chess 67");
    c.setHeader("Date", today());
    c.setHeader("White", white);
    c.setHeader("Black", black);
    c.setHeader("Result", res.result);
    c.setHeader(st.userColor === "w" ? "BlackElo" : "WhiteElo", String(st.elo));
    c.setHeader("TimeControl", st.timeLabel);
    c.setHeader("Termination", res.reason);
    for (const m of st.moves) c.move({ from: m.from, to: m.to, promotion: m.uci[4] });
    const fens = [st.startFen, ...st.moves.map((m) => m.fen)];
    saveGame({
      id: st.id,
      pgn: c.pgn(),
      white,
      black,
      result: res.result,
      date: new Date().toISOString(),
      source: "bot",
      whiteElo: st.userColor === "b" ? String(st.elo) : undefined,
      blackElo: st.userColor === "w" ? String(st.elo) : undefined,
      timeControl: st.timeLabel,
      userColor: st.userColor,
      opening: openingOf(fens) ?? undefined,
      reason: res.reason,
    });
    // stats
    const key = String(st.elo);
    const userWon = (res.result === "1-0") === (st.userColor === "w") && res.result !== "1/2-1/2";
    playStore.set((s) => {
      const cur = s.stats[key] ?? { w: 0, d: 0, l: 0 };
      const next = { ...cur };
      if (res.result === "1/2-1/2") next.d++;
      else if (userWon) next.w++;
      else next.l++;
      return { stats: { ...s.stats, [key]: next } };
    });
    // personal rating (rated games: normal start position, not a lesson)
    const userMoves = st.moves.filter((_, i) => (i % 2 === 0) === (st.userColor === "w")).length;
    if (st.rated) {
      const score = res.result === "1/2-1/2" ? 0.5 : userWon ? 1 : 0;
      playStore.set((s) => {
        const games = s.ratingGames ?? 0;
        const k = games < 20 ? 40 : games < 60 ? 28 : 20;
        const mine = s.rating ?? 1000;
        const expected = 1 / (1 + Math.pow(10, (st.elo - mine) / 400));
        const rating = Math.round(mine + k * (score - expected));
        return {
          rating,
          ratingGames: games + 1,
          ratingHistory: [...(s.ratingHistory ?? []).slice(-299), { t: Date.now(), r: rating, opp: st.elo, s: score, m: userMoves }],
        };
      });
    }
    if (st.lesson) markLesson(st.lesson, { practiced: true });
    addXp("game", res.result === "1/2-1/2" ? XP.gameDraw : userWon ? XP.gameWin : XP.gameLoss, userWon);
    say({ from: "bot", text: farewell(res.result === "1/2-1/2" ? "draw" : userWon ? "win" : "loss") });
    setShowResult(true);
    rerender();
  }, []);

  const checkGameOver = useCallback(() => {
    const st = g.current!;
    const c = st.chess;
    if (c.isCheckmate()) {
      finish({ result: c.turn() === "w" ? "0-1" : "1-0", reason: "checkmate" });
    } else if (c.isStalemate()) finish({ result: "1/2-1/2", reason: "stalemate" });
    else if (c.isInsufficientMaterial()) finish({ result: "1/2-1/2", reason: "insufficient material" });
    else if (c.isThreefoldRepetition()) finish({ result: "1/2-1/2", reason: "threefold repetition" });
    else if (c.isDraw()) finish({ result: "1/2-1/2", reason: "50-move rule" });
  }, [finish]);

  const persist = () => {
    const st = g.current;
    if (!st || st.result) return;
    save<SavedCurrent>("current", {
      id: st.id,
      startFen: st.startFen,
      moves: st.moves.map((m) => m.uci),
      userColor: st.userColor,
      elo: st.elo,
      clock: st.clock ? { w: remaining(st.clock, "w"), b: remaining(st.clock, "b"), inc: st.clock.inc, initial: st.clock.initial } : null,
      timeLabel: st.timeLabel,
      timePref: prefs.time,
      savedAt: Date.now(),
    });
  };
  const persistRef = useRef(persist);
  persistRef.current = persist;
  const [unfinished, setUnfinished] = useState<SavedCurrent | null>(() => load<SavedCurrent | null>("current", null));

  // ------------------------------------------------------------ moves
  const applyMove = useCallback(
    (from: string, to: string, promotion?: string): boolean => {
      const st = g.current;
      if (!st || st.result) return false;
      let m;
      try {
        m = st.chess.move({ from, to, promotion });
      } catch {
        return false;
      }
      const mover = m.color;
      const fenBefore = st.moves.length ? st.moves[st.moves.length - 1].fen : st.startFen;
      const fenAfter = st.chess.fen();
      const ply = st.moves.length + 1;
      const userWhite = st.userColor === "w";
      if (mover === st.userColor) {
        if (st.coach && st.coach !== "generic") {
          const tip = coachOnUserMove(st.coach, m, st.chess, userWhite, Math.ceil(ply / 2), coachState.current);
          if (tip) say({ from: "coach", text: tip });
        }
        const cm = comments();
        const mv = m;
        void Promise.all([cm.evaluate(fenBefore), cm.evaluate(fenAfter)]).then(([b, a]) => {
          if (g.current !== st) return;
          const line = commentOnUserMove(mv, b, a, userWhite, ply);
          if ((userWhite ? a - b : b - a) <= -200) setSmugUntil(Date.now() + 6000);
          if (line && (Math.random() < 0.8 || Math.abs(a - b) > 150)) say({ from: "bot", text: line });
        });
      } else {
        const line = commentOnBotMove(m, st.lastBotWin, ply);
        if (line) say({ from: "bot", text: line });
        void comments().evaluate(fenAfter); // pre-compute for the next user move
      }
      if (st.clock) {
        const c = st.clock;
        const now = performance.now();
        if (c.running === mover) {
          c[mover] -= now - c.since;
          if (st.moves.length >= 2) c[mover] += c.inc;
        }
        c.running = mover === "w" ? "b" : "w";
        c.since = now;
      }
      st.moves.push({ uci: m.from + m.to + (m.promotion ?? ""), san: m.san, fen: st.chess.fen(), from: m.from, to: m.to });
      soundForMove(m);
      setHint([]);
      setViewIdx(null);
      checkGameOver();
      persistRef.current();
      rerender();
      return true;
    },
    [checkGameOver],
  );

  const botTurn = useCallback(async () => {
    const st = g.current;
    if (!st || st.result) return;
    const botColor = st.userColor === "w" ? "b" : "w";
    if (st.chess.turn() !== botColor) return;
    const myGen = gen.current;
    setThinking(true);
    const t0 = performance.now();
    try {
      const needsSf = st.elo >= 2000;
      const mv = await chooseBotMove({
        startFen: st.startFen,
        moves: st.moves.map((m) => m.uci),
        elo: st.elo,
        stockfish: needsSf ? botEngine() : null,
        speed: settings.botSpeed,
        clock: st.clock ? { remainingMs: remaining(st.clock, botColor), incrementMs: st.clock.inc } : undefined,
      });
      if (myGen !== gen.current) return;
      st.lastBotWin = mv.winChance;

      // resignation: confirm hopeless positions with a quick engine check
      if (prefs.botResigns && st.elo >= 900 && st.moves.length > 30 && mv.lossChance > 0.7) {
        const fen = st.chess.fen();
        const res = await engine().analyze({ fen, depth: 11 });
        if (myGen !== gen.current) return;
        const wcp = res.lines[0] ? whiteCp(res.lines[0], st.chess.turn() === "w") : 0;
        const botCp = botColor === "w" ? wcp : -wcp;
        const threshold = st.elo >= 1500 ? -650 : -900;
        st.resignCount = botCp < threshold ? st.resignCount + 1 : 0;
        if (st.resignCount >= 2) {
          finish({ result: botColor === "w" ? "0-1" : "1-0", reason: "resignation" });
          toast(t("{0} resigned", { 0: botName(st.elo) }));
          return;
        }
      }

      const elapsed = performance.now() - t0;
      // automated tests (scripts/test-web.mjs) can hold Sev's reply to queue premoves
      const testDelay = (window as unknown as { __c67botDelay?: number }).__c67botDelay ?? 0;
      await sleep(Math.max(0, mv.thinkMs - elapsed, testDelay - elapsed));
      if (myGen !== gen.current || st.result) return;
      applyMove(mv.uci.slice(0, 2), mv.uci.slice(2, 4), mv.uci[4]);
    } catch (e) {
      console.error(e);
      toast("Bot error: " + String(e));
    } finally {
      if (myGen === gen.current) setThinking(false);
    }
  }, [applyMove, finish, prefs.botResigns, settings.botSpeed]);

  const onUserMove = (from: string, to: string, promotion?: string) => {
    if (viewIdx !== null) return;
    if (applyMove(from, to, promotion)) void botTurn();
    else rerender();
  };

  // ------------------------------------------------------------ start / controls
  const start = () => {
    gen.current++;
    // v1.9.1: Chess960 vs Sev (a random start, or the number picked); custom positions come from the Board editor
    const startFen = customFen ?? (!coach && startPos.variant === "chess960" ? (startFenOf(startPos) ?? START_FEN) : START_FEN);
    const sideToMove = startFen.split(" ")[1] === "b" ? "b" : "w";
    const color =
      prefs.color === "random" ? (customFen ? sideToMove : Math.random() < 0.5 ? "w" : "b") : prefs.color;
    let clock: ClockState | null = null;
    if (prefs.time !== "none") {
      const [mins, inc] = prefs.time.split("+").map(Number);
      clock = { w: mins * 60000, b: mins * 60000, inc: inc * 1000, running: null, since: 0, initial: mins * 60000 };
    }
    g.current = {
      id: newId(),
      chess: new Chess(startFen),
      startFen,
      userColor: color,
      elo: prefs.elo,
      moves: [],
      clock,
      result: null,
      timeLabel: prefs.time === "none" ? "-" : `${Number(prefs.time.split("+")[0]) * 60}+${prefs.time.split("+")[1]}`,
      resignCount: 0,
      lastBotWin: 0.5,
      hintsUsed: 0,
      takebacks: 0,
      coach,
      lesson: lessonId,
      rated: startFen === START_FEN && !coach,
    };
    coachState.current = newCoachState();
    setChat([{ from: "bot", text: greeting(prefs.elo, coach) }]);
    sf.current?.newGame();
    setViewIdx(null);
    setHint([]);
    setShowResult(false);
    setUnfinished(null);
    setPhase("playing");
    boardIntoView();
    playSound("start");
    persist();
    if (sideToMove !== color) setTimeout(() => void botTurn(), 400);
  };

  const resume = (sv: SavedCurrent) => {
    gen.current++;
    const chess = new Chess(sv.startFen);
    const moves: PlayedMove[] = [];
    for (const u of sv.moves) {
      try {
        const m = chess.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
        moves.push({ uci: u, san: m.san, fen: chess.fen(), from: m.from, to: m.to });
      } catch {
        break;
      }
    }
    g.current = {
      id: sv.id,
      chess,
      startFen: sv.startFen,
      userColor: sv.userColor,
      elo: sv.elo,
      moves,
      clock: sv.clock
        ? { ...sv.clock, running: moves.length ? chess.turn() : null, since: performance.now() }
        : null,
      result: null,
      timeLabel: sv.timeLabel,
      resignCount: 0,
      lastBotWin: 0.5,
      hintsUsed: 0,
      takebacks: 0,
      rated: sv.startFen === START_FEN,
    };
    setChat([{ from: "bot", text: t("Welcome back! Let's continue where we left off.") }]);
    playStore.set({ time: sv.timePref });
    setViewIdx(null);
    setHint([]);
    setShowResult(false);
    setUnfinished(null);
    setPhase("playing");
    boardIntoView();
    if (chess.turn() !== sv.userColor) setTimeout(() => void botTurn(), 400);
  };

  // v1.9.1 Part B: coming back to Play (the "Game in progress" bar, or the Play tab within 30 minutes) carries on
  // with the unfinished game straight away instead of starting over
  useEffect(() => {
    if (unfinished && !params?.elo && !params?.fen && !lessonId && (params?.resume || Date.now() - unfinished.savedAt < 30 * 60_000)) resume(unfinished);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const takeback = () => {
    const st = g.current;
    if (!st || st.result || !st.moves.length) return;
    gen.current++;
    setThinking(false);
    const botColor = st.userColor === "w" ? "b" : "w";
    let n = st.chess.turn() === botColor ? 1 : 2;
    n = Math.min(n, st.moves.length);
    // never leave it on the bot's turn at the very start for black users
    for (let i = 0; i < n; i++) {
      st.chess.undo();
      st.moves.pop();
    }
    if (st.chess.turn() === botColor) {
      // (only happens when the user is black and we undid to move 0)
      setTimeout(() => void botTurn(), 300);
    }
    if (st.clock) {
      st.clock.running = st.moves.length ? st.chess.turn() : null;
      st.clock.since = performance.now();
    }
    st.takebacks++;
    persist();
    setHint([]);
    setViewIdx(null);
    rerender();
  };

  const getHint = async () => {
    const st = g.current;
    if (!st || st.result || st.chess.turn() !== st.userColor) return;
    st.hintsUsed++;
    const res = await engine().analyze({ fen: st.chess.fen(), depth: 14 });
    if (g.current !== st || st.chess.turn() !== st.userColor) return;
    if (res.bestmove) setHint([{ from: res.bestmove.slice(0, 2), to: res.bestmove.slice(2, 4), color: "blue" }]);
  };

  const offerDraw = () => {
    const st = g.current;
    if (!st || st.result) return;
    const plies = st.moves.length;
    const accept = plies >= 30 && (st.lastBotWin < 0.33 || (plies > 80 && st.lastBotWin < 0.55));
    if (accept) {
      toast(t("{0} accepted the draw", { 0: botName(st.elo) }));
      finish({ result: "1/2-1/2", reason: "agreement" });
    } else toast(t("{0} declined the draw", { 0: botName(st.elo) }));
  };

  const resign = () => {
    const st = g.current;
    if (!st || st.result) return;
    finish({ result: st.userColor === "w" ? "0-1" : "1-0", reason: "resignation" });
  };

  // ------------------------------------------------------------ clock ticking
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => {
      const st = g.current;
      if (!st || !st.clock || st.result || !st.clock.running) return;
      const side = st.clock.running;
      const left = remaining(st.clock, side);
      if (left <= 0) {
        st.clock[side] = 0;
        const other = side === "w" ? "b" : "w";
        // timeout vs insufficient material => draw
        const pieces = st.chess.board().flat().filter((p) => p && p.color === other && p.type !== "k");
        const canMate = pieces.some((p) => p!.type !== "b" && p!.type !== "n") || pieces.length >= 2;
        finish(
          canMate
            ? { result: side === "w" ? "0-1" : "1-0", reason: "timeout" }
            : { result: "1/2-1/2", reason: "timeout vs insufficient material" },
        );
      }
      tick();
    }, 100);
    return () => clearInterval(id);
  }, [phase, finish]);

  // keyboard navigation through the game while playing
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = g.current;
      if (!st || (e.target as HTMLElement)?.tagName === "INPUT") return;
      const n = st.moves.length;
      if (e.key === "ArrowLeft") setViewIdx((v) => Math.max(0, (v ?? n) - 1));
      else if (e.key === "ArrowRight") setViewIdx((v) => (v === null || v + 1 >= n ? null : v + 1));
      else if (e.key === "ArrowUp") setViewIdx(0);
      else if (e.key === "ArrowDown") setViewIdx(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const el = moveListRef.current;
    if (el && viewIdx === null) el.scrollTop = el.scrollHeight;
  });

  // ------------------------------------------------------------ render
  const st = g.current;
  // no lobby music while a game is on (it fades back in when the game ends or you leave)
  const gameLive = phase === "playing" && !!st && !st.result;
  useEffect(() => {
    setSevPlaying(gameLive);
    return () => setSevPlaying(false);
  }, [gameLive]);
  useEffect(() => {
    setMusicBlock("game", gameLive);
  }, [gameLive]);
  useEffect(() => () => setMusicBlock("game", false), []);
  const userColor =
    phase === "playing" && st
      ? st.userColor
      : prefs.color === "random" && customFen
        ? (customFen.split(" ")[1] as "w" | "b")
        : prefs.color === "b"
          ? "b"
          : "w";
  const orientation = userColor === "w" ? "white" : "black";
  const shownIdx = st ? (viewIdx ?? st.moves.length) : 0;
  const fen =
    phase === "setup" || !st
      ? (customFen ?? START_FEN)
      : shownIdx > 0
        ? st.moves[shownIdx - 1].fen
        : st.startFen;
  const last = st && shownIdx > 0 ? st.moves[shownIdx - 1] : null;
  const live = viewIdx === null;
  const botColor = userColor === "w" ? "b" : "w";
  const elo = phase === "playing" && st ? st.elo : prefs.elo;

  const barStart = phase === "playing" && st ? st.startFen : (customFen ?? undefined);

  const clockEl = (side: "w" | "b") => {
    if (!st?.clock || phase !== "playing") return undefined;
    const ms = remaining(st.clock, side);
    const active = st.clock.running === side && !st.result;
    return (
      <div className={`clock ${active ? "active" : ""} ${ms < 20000 ? "low" : ""}`} aria-label={t("{0} clock {1}", { 0: side === "w" ? "White" : "Black", 1: formatClock(ms) })}>
        {formatClock(ms)}
      </div>
    );
  };

  // Sev's face: thinking while he chooses, smug when clearly better (or you just blundered), worried when worse
  const sevWin = st && phase === "playing" ? st.lastBotWin : 0.5;
  const sevMood: SevMood = thinking ? "thinking" : smugUntil || sevWin >= 0.75 ? "smug" : sevWin <= 0.25 ? "worried" : "calm";
  const botBar = (
    <PlayerBar
      name={botName(elo)}
      rating={elo}
      color={botColor}
      fen={fen}
      startFen={barStart}
      avatar={<SevFace mood={sevMood} />}
      clock={clockEl(botColor)}
      extra={thinking ? <span className="spinner" style={{ marginInlineStart: 10, width: 14, height: 14 }} /> : null}
    />
  );
  const userBar = (
    <PlayerBar name={myName()} color={userColor} fen={fen} startFen={barStart} avatar={<MeAvatar size={36} />} clock={clockEl(userColor)} />
  );

  const board = (
    <Board
      fen={fen}
      orientation={orientation}
      movable={phase === "playing" && st && !st.result && live ? orientation : null}
      lastMove={last ? [last.from, last.to] : null}
      onMove={onUserMove}
      arrows={hint}
      premove={phase === "playing" && !!st && !st.result && live}
      noAnimation={!!st && isBullet(st.timeLabel)}
    />
  );

  let panel: JSX.Element;
  let gameButtons: JSX.Element | null = null;
  const mobile = useIsMobile();
  if (phase === "setup" || !st) {
    const stats = prefs.stats[String(prefs.elo)];
    panel = (
      <div className="card col" style={{ gap: 16, overflowY: "auto", height: "100%" }}>
        <div>
          <div className="row">
            <span className="play-head-art" aria-hidden>
              <span className="sev-avatar">
                <SevFace mood="calm" />
              </span>
              <ArtClock size={40} />
            </span>
            <h2 className="grow">
              <span className="mark">{t("Play Sev")}</span>
            </h2>
            {my.source === "chess.com" ? (
              <span className="pill" title={t("Your chess.com rating (Settings > Engine & bots picks rapid, blitz or bullet)")}>
                {t("My Elo {n}", { n: my.value })} {/* i18n-ignore */ "· chess.com"}
              </span>
            ) : (
              <span className="pill" title={t("Your rating from rated games against Sev")}>{t("My Elo {n}", { n: my.value })}</span>
            )}
          </div>
          <div className="muted small">
            {t("One bot, any strength: Sev plays like a real human at the Elo you choose (Maia neural networks) and chats during the game.")}
          </div>
        </div>
        {unfinished && (
          <div className="card col" style={{ background: "color-mix(in srgb, var(--accent) 10%, var(--panel))", borderColor: "color-mix(in srgb, var(--accent) 45%, var(--border))", gap: 8, padding: 12 }}>
            <div style={{ fontWeight: 700 }}>
              {t("Unfinished game vs {botName} ({elo})", { botName: botName(unfinished.elo), elo: unfinished.elo })}
            </div>
            <div className="small muted">
              {t("{n} moves played · you have", { n: Math.ceil(unfinished.moves.length / 2) })} {unfinished.userColor === "w" ? t("White") : t("Black")}
            </div>
            <div className="row">
              <button className="btn primary grow" onClick={() => resume(unfinished)}>
                {t("Resume")}
              </button>
              <button
                className="btn grow"
                onClick={() => {
                  clearCurrent();
                  setUnfinished(null);
                }}
              >
                {t("Discard")}
              </button>
            </div>
          </div>
        )}
        <div className="row" style={{ alignItems: "flex-end", gap: 14 }}>
          <div className="elo-display">{prefs.elo}</div>
          <div className="col" style={{ gap: 0, paddingBottom: 4 }}>
            <span style={{ fontWeight: 700, fontSize: 16 }}>{botStyle(prefs.elo)}</span>
            <span className="faint small">{t("Elo rating")}</span>
          </div>
        </div>
        <input
          type="range"
          min={100}
          max={3000}
          step={25}
          value={prefs.elo}
          onChange={(e) => playStore.set({ elo: Number(e.target.value), eloAuto: false })}
        />
        <div className="row wrap" style={{ gap: 6 }}>
          <button
            className={`chip rec ${prefs.elo === recommendedElo(my.value) ? "on" : ""}`}
            onClick={() => playStore.set({ elo: recommendedElo(my.value), eloAuto: my.source === "chess.com" ? true : false })}
            title={t("Your rating + 50: a close, winnable game")}
          >
            {t("Recommended ({n})", { n: recommendedElo(my.value) })}
          </button>
          {ELO_PRESETS.map((e) => (
            <button key={e} className={`chip ${prefs.elo === e ? "on" : ""}`} onClick={() => playStore.set({ elo: e, eloAuto: false })}>
              {e}
            </button>
          ))}
        </div>
        <div className="muted small" style={{ lineHeight: 1.5 }}>
          {describeBot(prefs.elo)}
        </div>
        <div className="small sev-rating-src" data-source={my.source}>
          {my.source === "chess.com"
            ? t("Sev matches your chess.com rating {rating}", { rating: my.value })
            : t("Recommended level from your rating vs Sev: {rating}", { rating: my.value })}
        </div>

        <div className="col">
          <span className="label">{t("Play as")}</span>
          <div className="color-pick">
            {(
              [
                ["w", t("White"), "wK"],
                ["random", t("Random"), null],
                ["b", t("Black"), "bK"],
              ] as const
            ).map(([v, label, img]) => (
              <button key={v} className={prefs.color === v ? "on" : ""} onClick={() => playStore.set({ color: v })}>
                {img ? (
                  <img src={`/pieces/${settings.pieceSet}/${img}.svg`} alt="" />
                ) : (
                  <div style={{ display: "flex", height: 44, alignItems: "center" }}>
                    <img src={`/pieces/${settings.pieceSet}/wK.svg`} alt="" style={{ width: 30, height: 30 }} />
                    <img src={`/pieces/${settings.pieceSet}/bK.svg`} alt="" style={{ width: 30, height: 30, marginLeft: -8 }} />
                  </div>
                )}
                {label}
              </button>
            ))}
          </div>
        </div>

        {customFen && (
          <div className="card row" style={{ background: "var(--bg2)", padding: 10 }}>
            <span className="grow small">
              <b>{t("Custom start position")}</b>
              <br />
              <span className="faint">{customFen.split(" ")[1] === "w" ? t("White") : t("Black")} {t("to move")}</span>
            </span>
            <button className="btn ghost" onClick={() => setCustomFen(null)}>
              {t("Use normal start")}
            </button>
          </div>
        )}

        <div className="col">
          <span className="label">{t("Time control")}</span>
          <Seg
            value={timeCustom ? "custom" : prefs.time}
            options={[...TIME_OPTIONS, { value: "custom", label: t("Custom") }]}
            onChange={(v) => {
              if (v === "custom") {
                setTimeCustom(true);
                if (prefs.time === "none") playStore.set({ time: "10+5" });
              } else {
                setTimeCustom(false);
                playStore.set({ time: v });
              }
            }}
          />
          {timeCustom && (
            <TimePick
              customOnly
              presets={[]}
              value={prefs.time === "none" ? { base: 600, inc: 5 } : { base: Math.round(Number(prefs.time.split("+")[0]) * 60), inc: Number(prefs.time.split("+")[1]) || 0 }}
              onChange={(tc) => validTc(tc) && playStore.set({ time: `${tc.base / 60}+${tc.inc}` })}
            />
          )}
        </div>

        {!customFen && !coach && (
          <div className="col">
            <span className="label">{t("Start position")}</span>
            <VariantPick value={startPos} onChange={setStartPos} allowPosition={false} />
          </div>
        )}

        <div className="col" style={{ gap: 0 }}>
          <Switch label={t("Allow takebacks")} checked={prefs.takebacks} onChange={(v) => playStore.set({ takebacks: v })} />
          <Switch label={t("Allow hints")} checked={prefs.hints} onChange={(v) => playStore.set({ hints: v })} />
          <Switch label={t("Bot can resign")} checked={prefs.botResigns} onChange={(v) => playStore.set({ botResigns: v })} />
        </div>

        <button className="btn primary big wide" onClick={start}>
          {t("Play")}
        </button>
        {stats && (
          <div className="faint small" style={{ textAlign: "center" }}>
            {t("Your record vs {elo}: {w}W · {d}D · {l}L", { elo: prefs.elo, w: stats.w, d: stats.d, l: stats.l })}
          </div>
        )}
      </div>
    );
  } else {
    const rows: JSX.Element[] = [];
    for (let i = 0; i < st.moves.length; i += 2) {
      const mv = (j: number) =>
        st.moves[j] ? (
          <span
            className={`move ${(viewIdx ?? st.moves.length) === j + 1 ? "cur" : ""}`}
            onClick={() => setViewIdx(j + 1 === st.moves.length ? null : j + 1)}
          >
            {st.moves[j].san}
          </span>
        ) : (
          <span />
        );
      rows.push(
        <div className="mrow" key={i}>
          <span className="mno">{i / 2 + 1}.</span>
          {mv(i)}
          {mv(i + 1)}
        </div>,
      );
    }
    const over = !!st.result;
    const gameInfo = (
        <div className="card row" style={{ padding: 12, flex: "none" }}>
          <div className="grow col" style={{ gap: 2 }}>
            <span style={{ fontWeight: 700 }}>
              vs {botName(st.elo)} ({st.elo})
            </span>
            <span className="faint small">
              {st.timeLabel === "-" ? t("Unlimited") : prefs.time.replace("+", " | ")} ·{" "}
              {openingOf([st.startFen, ...st.moves.map((m) => m.fen)]) ?? t("Starting position")}
            </span>
          </div>
        </div>
    );
    // v1.7.4: on phones the move buttons and Takeback / Draw / Resign sit right under the board (like focus mode),
    // then the move list, then the chat
    gameButtons = (
      <>
        <div className="controls">
          <button className="btn icon" title={t("First")} onClick={() => setViewIdx(0)}>
            <Icon.first />
          </button>
          <button className="btn icon" title={t("Back")} onClick={() => setViewIdx((v) => Math.max(0, (v ?? st.moves.length) - 1))}>
            <Icon.prev />
          </button>
          <button
            className="btn icon"
            title={t("Forward")}
            onClick={() => setViewIdx((v) => (v === null || v + 1 >= st.moves.length ? null : v + 1))}
          >
            <Icon.next />
          </button>
          <button className="btn icon" title={t("Live")} onClick={() => setViewIdx(null)}>
            <Icon.last />
          </button>
          <FocusButton />
        </div>
        {!over ? (
          <div className="row" style={{ flex: "none" }}>
            {prefs.takebacks && (
              <button className="btn grow" onClick={takeback} disabled={!st.moves.length}>
                <Icon.undo /> {t("Takeback")}
              </button>
            )}
            {prefs.hints && (
              <button className="btn grow" onClick={getHint} disabled={st.chess.turn() !== st.userColor}>
                <Icon.bulb /> {t("Hint")}
              </button>
            )}
            <button className="btn grow" onClick={offerDraw} title={t("Offer draw")}>
              {t("½ Draw")}
            </button>
            <button className="btn grow danger" onClick={() => setConfirmResign(true)}>
              <Icon.flag /> {t("Resign")}
            </button>
          </div>
        ) : (
          <div className="col result-card" style={{ flex: "none" }}>
            <button className="btn primary big wide" onClick={() => navigate("analysis", { gameId: st.id, review: true })}>
              <Icon.analysis /> {t("Game Review")}
            </button>
            <div className="row">
              <button className="btn grow" onClick={start}>
                <Icon.refresh /> {t("Rematch")}
              </button>
              <button className="btn grow" onClick={() => setPhase("setup")}>
                <Icon.plus /> {t("New game")}
              </button>
            </div>
          </div>
        )}
      </>
    );
    panel = (
      <>
        {!mobile && gameInfo}
        {prefs.showMoves !== false ? (
          <div className="moves-box">
            <button className="moves-hide" onClick={() => playStore.set({ showMoves: false })} title={t("Hide moves")} aria-label={t("Hide moves")}>
              <Icon.x />
            </button>
            <div className="moves" ref={moveListRef}>
              {rows.length ? rows : <div className="faint" style={{ padding: 14 }}>{st.userColor === "w" ? t("Your move.") : t("Bot is thinking...")}</div>}
              {over && (
                <div className="result-card" style={{ padding: "10px 14px", fontWeight: 700, textAlign: "center" }}>
                  {st.result!.result} · {st.result!.reason}
                </div>
              )}
            </div>
          </div>
        ) : (
          <button className="btn small moves-show" onClick={() => playStore.set({ showMoves: true })}>
            {t("Show moves")}
          </button>
        )}
        <div className="chat" ref={chatRef}>
          <div className="chat-head">
            <SevFace mood={sevMood} />
            <b>{botName(st.elo)}</b>
          </div>
          {chat.map((c, i) => (
            <div key={i} className={`chat-line ${c.from}`}>
              {c.from === "coach" && <span className="who">{t("Coach")}</span>}
              {c.text}
            </div>
          ))}
        </div>
        {!mobile && gameButtons}
        {mobile && gameInfo}
      </>
    );
  }

  const r = st?.result;
  const userWon = r && r.result !== "1/2-1/2" && (r.result === "1-0") === (st!.userColor === "w");
  return (
    <>
      <BoardLayout
        top={botBar}
        bottom={userBar}
        board={board}
        panel={panel}
        underBoard={mobile && gameButtons ? <div className="game-buttons col">{gameButtons}</div> : undefined}
        focusSide={
          st && !st.result ? (
            <>
              {prefs.takebacks && (
                <button className="btn" onClick={takeback} disabled={!st.moves.length}>
                  <Icon.undo /> {t("Takeback")}
                </button>
              )}
              <button className="btn" onClick={offerDraw} title={t("Offer draw")}>
                {t("½ Draw")}
              </button>
              <button className="btn danger" onClick={() => setConfirmResign(true)}>
                <Icon.flag /> {t("Resign")}
              </button>
            </>
          ) : undefined
        }
        moveBar={
          st ? (
            <MoveBar
              onPrev={() => setViewIdx((v) => Math.max(0, (v ?? st.moves.length) - 1))}
              onNext={() => setViewIdx((v) => (v === null || v + 1 >= st.moves.length ? null : v + 1))}
              onLast={() => setViewIdx(null)}
              label={
                st.result
                  ? `${st.result.result} · ${st.result.reason}`
                  : shownIdx > 0
                    ? `${Math.ceil(shownIdx / 2)}${shownIdx % 2 ? "." : "..."} ${st.moves[shownIdx - 1].san}${live ? "" : " (viewing)"}`
                    : t("Start")
              }
            />
          ) : undefined
        }
      />
      {showResult && r && (
        <Modal onClose={() => setShowResult(false)} width={360}>
          <div className="result-banner">
            <div className={`state-icon ${userWon ? "good" : ""}`}>{r.result === "1/2-1/2" ? <Icon.handshake /> : userWon ? <Icon.trophy /> : <Icon.flag />}</div>
            <div className="title">{r.result === "1/2-1/2" ? t("Draw") : userWon ? t("You won!") : t("{0} won", { 0: botName(st!.elo) })}</div>
            <div className="muted">{t("by {reason}", { reason: r.reason })}</div>
            <div className="col" style={{ width: "100%", marginTop: 14 }}>
              <button className="btn primary big wide" onClick={() => navigate("analysis", { gameId: st!.id, review: true })}>
                <Icon.analysis /> {t("Game Review")}
              </button>
              <div className="row">
                <button className="btn grow" onClick={start}>
                  {t("Rematch")}
                </button>
                <button
                  className="btn grow"
                  onClick={() => {
                    setShowResult(false);
                    setPhase("setup");
                  }}
                >
                  {t("New bot")}
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
      {confirmResign && (
        <Modal onClose={() => setConfirmResign(false)} width={320}>
          <div className="col" style={{ gap: 14, textAlign: "center" }}>
            <h2>{t("Resign this game?")}</h2>
            <div className="row">
              <button className="btn grow" onClick={() => setConfirmResign(false)}>
                {t("Cancel")}
              </button>
              <button
                className="btn grow primary"
                onClick={() => {
                  setConfirmResign(false);
                  resign();
                }}
              >
                {t("Resign")}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
