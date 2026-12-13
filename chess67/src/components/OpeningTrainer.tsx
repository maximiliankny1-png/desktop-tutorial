import { useUnlocked } from "../lib/plus.ts";
import { navigate } from "../lib/nav.ts";
import { GoldKing } from "./Plus.tsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "../lib/chess.ts";
import Board, { type Arrow } from "./Board.tsx";
import { createStore } from "../lib/store.ts";
import { playSound, soundForMove } from "../lib/sound.ts";
import { addXp, progressStore, XP } from "../lib/progress.ts";
import { FocusButton, FocusLayout, MoveBar, useFocusLeaveOnUnmount, useFocusMode } from "./FocusLayout.tsx";
import { t } from "../lib/i18n.ts";
import { moveIdea } from "../lib/moveIdea.ts";
import OpeningLearn from "./OpeningLearn.tsx";
import { guideFor } from "../lib/openingGuide.ts";
import { FAMILIES, REP_GROUPS, familyById, familyOf, suggestedFamilies } from "../lib/repertoire.ts";
import { useMyRating } from "../lib/myRating.ts";
import type { Move } from "../lib/chess.ts";

type Line = [eco: string, name: string, pgn: string];

interface Card {
  due: number; // ms timestamp
  ivl: number; // days
  ease: number;
  reps: number;
  lapses: number;
}

const DAY = 86400000;

/** Most common openings at club level, learned first. */
const POPULAR_FAMILIES = [
  "Italian Game",
  "Ruy Lopez",
  "Sicilian Defense",
  "French Defense",
  "Caro-Kann Defense",
  "Queen's Gambit Declined",
  "Queen's Gambit Accepted",
  "Slav Defense",
  "London System",
  "Scotch Game",
  "Scandinavian Defense",
  "King's Indian Defense",
  "English Opening",
  "Vienna Game",
  "Petrov's Defense",
  "Nimzo-Indian Defense",
  "Pirc Defense",
  "Two Knights Defense",
  "Four Knights Game",
  "Dutch Defense",
];
export const trainerStore = createStore<{
  cards: Record<string, Card>;
  newPerDay: number;
  filter: string;
  newToday: { day: string; n: number };
  /** v1.7.4: the chosen opening families (repertoire.ts); null = not picked yet */
  families: string[] | null;
  /** v1.7.4: drill every line instead of the chosen families */
  allLines: boolean;
  _ts?: Record<string, number>;
}>("openingTrainer", { cards: {}, newPerDay: 10, filter: "", newToday: { day: "", n: 0 }, families: null, allLines: false }, { stamp: true });

/** v1.7.4 first step: pick one opening for White, one against 1.e4 and one against 1.d4 (more can be added later) */
function RepertoirePicker(props: { initial: string[]; first: boolean; onDone: (ids: string[]) => void; onAll: () => void; onCancel?: () => void }) {
  const rating = useMyRating().value;
  const suggested = suggestedFamilies(rating);
  const [sel, setSel] = useState<string[]>(props.initial.length ? props.initial : suggested);
  const toggle = (id: string) => setSel((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));
  return (
    <div className="card col rep-picker" style={{ gap: 14 }}>
      <div className="col" style={{ gap: 4 }}>
        <h2 style={{ margin: 0 }}>{props.first ? t("Pick your openings") : t("Add more openings")}</h2>
        <span className="muted">
          {props.first
            ? t("Start with one opening for White, one against 1.e4 and one against 1.d4. The suggestions fit a {rating} rating; you can add more later.", { rating })
            : t("Tap to add or remove. The trainer drills only the openings you pick.")}
        </span>
      </div>
      {REP_GROUPS.map((g) => (
        <div key={g.id} className="col" style={{ gap: 6 }}>
          <span className="label">{t(g.label)}</span>
          <div className="rep-grid">
            {FAMILIES.filter((f) => f.group === g.id).map((f) => {
              const on = sel.includes(f.id);
              return (
                <button key={f.id} className={`rep-opt${on ? " on" : ""}`} aria-pressed={on} onClick={() => toggle(f.id)}>
                  <b>
                    {f.name}
                    {suggested.includes(f.id) && <span className="rep-tag">{t("Suggested")}</span>}
                  </b>
                  <span>{f.blurb}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="row wrap" style={{ gap: 10 }}>
        <button className="btn primary big" disabled={!sel.length} onClick={() => props.onDone(FAMILIES.filter((f) => sel.includes(f.id)).map((f) => f.id))}>
          {props.first ? t("Start training") : t("Save")}
        </button>
        {props.onCancel && (
          <button className="btn" onClick={props.onCancel}>
            {t("Cancel")}
          </button>
        )}
        <button className="btn ghost" onClick={props.onAll}>
          {t("Train all lines instead")}
        </button>
      </div>
    </div>
  );
}

const today = () => new Date().toISOString().slice(0, 10);

/** "in 10 minutes" / "tomorrow" / "in 3 days" (Intl, so it follows the interface language) */
function dueLabel(due: number): string {
  const rtf = new Intl.RelativeTimeFormat(document.documentElement.lang || undefined, { numeric: "auto" });
  const mins = Math.max(1, Math.round((due - Date.now()) / 60000));
  if (mins < 60) return rtf.format(mins, "minute");
  if (mins < 60 * 24) return rtf.format(Math.round(mins / 60), "hour");
  return rtf.format(Math.round(mins / 1440), "day");
}

function lineMoves(pgn: string): string[] {
  const c = new Chess();
  c.loadPgn(pgn);
  return c.history({ verbose: true }).map((m) => m.from + m.to + (m.promotion ?? ""));
}

/** Schedule a card after a review (SM-2 style). grade: 0 again, 1 hard, 2 good. */
function schedule(card: Card | undefined, grade: 0 | 1 | 2): Card {
  const c: Card = card ? { ...card } : { due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0 };
  const now = Date.now();
  if (grade === 0) {
    c.lapses++;
    c.ease = Math.max(1.3, c.ease - 0.2);
    c.ivl = 0;
    c.due = now + 10 * 60000; // see it again in 10 minutes
    return c;
  }
  c.reps++;
  if (grade === 1) {
    c.ease = Math.max(1.3, c.ease - 0.15);
    c.ivl = Math.max(1, c.ivl * 1.2);
  } else {
    c.ivl = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.round(c.ivl * c.ease);
  }
  c.due = now + c.ivl * DAY;
  return c;
}

export default function OpeningTrainer({ lines }: { lines: Line[] }) {
  const focus = useFocusMode();
  useFocusLeaveOnUnmount();
  const st = trainerStore.use();
  const [current, setCurrent] = useState<{ line: Line; isNew: boolean } | null>(null);
  const [fen, setFen] = useState(new Chess().fen());
  const [last, setLast] = useState<[string, string] | null>(null);
  const [mode, setMode] = useState<"learn" | "test" | "done">("test");
  const [mistakes, setMistakes] = useState(0);
  const [arrow, setArrow] = useState<Arrow[]>([]);
  const [flash, setFlash] = useState<string | null>(null);
  const run = useRef<{ chess: Chess; moves: string[]; idx: number; user: "w" | "b" } | null>(null);
  const curRef = useRef<{ line: Line; isNew: boolean } | null>(null);
  const mistakesRef = useRef(0);
  const stepRef = useRef(false); // "step through again": a replay with hints that doesn't change the schedule
  const [nonce, setNonce] = useState(0);
  // v1.7: one line on what the last move does
  const [, setNote] = useState<{ san: string; text: string; no: string } | null>(null);
  const [notes, setNotes] = useState<{ san: string; text: string; no: string; mine: boolean }[]>([]);
  const [hinted, setHinted] = useState(false);
  const prevMove = useRef<Move | null>(null);
  const noteFor = (fenBefore: string, mv: Move) => {
    const ply = run.current ? run.current.idx : 0;
    const no = mv.color === "w" ? `${Math.floor(ply / 2) + 1}.` : `${Math.floor(ply / 2) + 1}...`;
    const n = { san: mv.san, text: moveIdea(fenBefore, mv.san, prevMove.current), no };
    setNote(n);
    setNotes((xs) => [...xs, { ...n, mine: mv.color === run.current?.user }]);
    setHinted(false);
    prevMove.current = mv;
  };

  // v1.7.4: users who trained before the picker existed keep all lines until they pick
  const legacy = st.families === null && Object.keys(st.cards).length > 0;
  // v1.9.0 Plus: drills on every line; free players drill their chosen repertoire (everyone while PLUS_LIVE is off)
  const plusOpen = useUnlocked();
  const allMode = plusOpen ? st.allLines || legacy : false;
  const chosen = st.families ?? [];
  const [picking, setPicking] = useState(false);
  const needPick = !allMode && !chosen.length;
  const filtered = useMemo(() => {
    const f = st.filter.trim().toLowerCase();
    const mine = allMode ? lines : lines.filter((l) => familyOf(l, chosen));
    const base = f ? mine.filter((l) => (l[0] + " " + l[1]).toLowerCase().includes(f)) : mine;
    // popular families first, then shorter (more basic) lines
    const rank = (l: Line) => {
      const i = POPULAR_FAMILIES.findIndex((f) => l[1].startsWith(f));
      return i < 0 ? POPULAR_FAMILIES.length : i;
    };
    // chosen families in the order picked (White, then 1.e4, then 1.d4), shorter lines first
    const famRank = (l: Line) => {
      const fam = familyOf(l, chosen);
      return fam ? chosen.indexOf(fam.id) : 0;
    };
    return base.slice().sort((a, b) => (allMode ? 0 : famRank(a) - famRank(b)) || rank(a) - rank(b) || a[2].length - b[2].length);
  }, [lines, st.filter, allMode, chosen.join(",")]);

  const now = Date.now();
  const due = filtered.filter((l) => st.cards[l[2]] && st.cards[l[2]].due <= now);
  const learned = filtered.filter((l) => st.cards[l[2]]?.reps > 0).length;
  const newLeft = Math.max(0, st.newPerDay - (st.newToday.day === today() ? st.newToday.n : 0));
  const fresh = filtered.filter((l) => !st.cards[l[2]]);

  const pickNext = () => {
    if (due.length) return { line: due.sort((a, b) => st.cards[a[2]].due - st.cards[b[2]].due)[0], isNew: false };
    if (newLeft > 0 && fresh.length) return { line: fresh[0], isNew: true };
    return null;
  };

  const begin = (item: { line: Line; isNew: boolean } | null, stepThrough = false) => {
    setCurrent(item);
    curRef.current = item;
    mistakesRef.current = 0;
    setMistakes(0);
    setArrow([]);
    setFlash(null);
    setNote(null);
    setNotes([]);
    setHinted(false);
    prevMove.current = null;
    if (!item) return;
    const moves = lineMoves(item.line[2]);
    // a chosen family is drilled from its side (Caro-Kann as Black); all lines: the side that makes the last move
    const fam = allMode ? null : familyOf(item.line, trainerStore.get().families ?? []);
    const user = fam ? fam.side : moves.length % 2 === 1 ? "w" : "b";
    const chess = new Chess();
    run.current = { chess, moves, idx: 0, user };
    setFen(chess.fen());
    setLast(null);
    const m0 = item.isNew || stepThrough ? "learn" : "test";
    stepRef.current = stepThrough;
    setMode(m0);
    setTimeout(() => advance(m0), 300);
  };

  // auto-play the opponent's moves; show arrows in learn mode
  const advance = (m: "learn" | "test") => {
    const r = run.current;
    if (!r) return;
    if (r.idx >= r.moves.length) {
      finishCard(m);
      return;
    }
    const sideToMove = r.chess.turn();
    const u = r.moves[r.idx];
    if (sideToMove !== r.user) {
      setTimeout(() => {
        const before = r.chess.fen();
        const mv = r.chess.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
        soundForMove(mv);
        noteFor(before, mv);
        r.idx++;
        setFen(r.chess.fen());
        setLast([mv.from, mv.to]);
        advance(m);
      }, 380);
    } else if (m === "learn") {
      setArrow([{ from: u.slice(0, 2), to: u.slice(2, 4), color: "green" }]);
    }
  };

  const finishCard = (m: "learn" | "test") => {
    const r = run.current;
    const current = curRef.current;
    if (!r || !current) return;
    const mistakes = mistakesRef.current;
    if (stepRef.current) {
      setMode("done");
      return;
    }
    if (m === "learn") {
      // learned for the first time: test it again in a few minutes
      trainerStore.set((s) => ({
        cards: { ...s.cards, [current.line[2]]: { due: Date.now() + 5 * 60000, ivl: 0, ease: 2.5, reps: 0, lapses: 0 } },
        newToday: { day: today(), n: (s.newToday.day === today() ? s.newToday.n : 0) + 1 },
      }));
    } else {
      const grade: 0 | 1 | 2 = mistakes === 0 ? 2 : mistakes === 1 ? 1 : 0;
      const firstTime = (trainerStore.get().cards[current.line[2]]?.reps ?? 0) === 0;
      trainerStore.set((s) => ({ cards: { ...s.cards, [current.line[2]]: schedule(s.cards[current.line[2]], grade) } }));
      if (grade > 0) {
        if (firstTime) progressStore.set((s) => ({ openingsLearned: s.openingsLearned + 1 }));
        addXp("opening", XP.opening, true);
      }
      playSound(grade === 2 ? "correct" : "wrong");
    }
    setMode("done");
  };

  const onMove = (from: string, to: string, promotion?: string) => {
    const r = run.current;
    if (!r || mode === "done" || r.chess.turn() !== r.user) return;
    const want = r.moves[r.idx];
    const uci = from + to + (promotion ?? "");
    if (uci !== want && !(want.length === 5 && uci === want.slice(0, 4))) {
      playSound("wrong");
      setFlash(to);
      setTimeout(() => setFlash(null), 500);
      const n = mistakesRef.current + 1;
      mistakesRef.current = n;
      setMistakes(n);
      if (n >= 2 || mode === "learn") setArrow([{ from: want.slice(0, 2), to: want.slice(2, 4), color: "green" }]);
      setNonce((x) => x + 1);
      return;
    }
    const before = r.chess.fen();
    const mv = r.chess.move({ from: want.slice(0, 2), to: want.slice(2, 4), promotion: want[4] });
    soundForMove(mv);
    noteFor(before, mv);
    r.idx++;
    setArrow([]);
    setFen(r.chess.fen());
    setLast([mv.from, mv.to]);
    advance(mode === "learn" ? "learn" : "test");
  };

  useEffect(() => {
    if (!current) begin(pickNext());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines.length]);
  // a new repertoire (or All lines): start over with its first line
  const repKey = `${allMode}|${chosen.join(",")}`;
  const repRef = useRef(repKey);
  useEffect(() => {
    if (repRef.current === repKey) return;
    repRef.current = repKey;
    begin(needPick ? null : pickNext());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repKey]);

  const r = run.current;
  // v1.7.2: the move the line wants next (shown with its idea in learn mode or after a hint)
  const next = (() => {
    if (!r || mode === "done" || r.idx >= r.moves.length || r.chess.turn() !== r.user) return null;
    const u = r.moves[r.idx];
    const c = new Chess(r.chess.fen());
    try {
      const mv = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      const no = mv.color === "w" ? `${Math.floor(r.idx / 2) + 1}.` : `${Math.floor(r.idx / 2) + 1}...`;
      return { no, san: mv.san, text: moveIdea(r.chess.fen(), mv.san, prevMove.current), piece: mv.piece };
    } catch {
      return null;
    }
  })();
  const PIECE_NAME: Record<string, string> = { p: t("Pawn"), n: t("Knight"), b: t("Bishop"), r: t("Rook"), q: t("Queen"), k: t("King") };
  (window as unknown as { __c67opening?: unknown }).__c67opening = r ? { moves: r.moves, idx: r.idx, user: r.user, mode } : null; // automated UI tests
  const orient = r?.user === "b" ? "black" : "white";
  if (needPick || picking)
    return (
      <RepertoirePicker
        first={needPick}
        initial={chosen}
        onDone={(ids) => {
          trainerStore.set({ families: ids, allLines: false });
          setPicking(false);
        }}
        onAll={() => {
          if (!plusOpen) return navigate("plus");
          trainerStore.set({ allLines: true });
          setPicking(false);
        }}
        onCancel={needPick ? undefined : () => setPicking(false)}
      />
    );
  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="row wrap" style={{ gap: 18 }}>
        <div className="stat">
          <span className="v">
            {learned}
            <span className="faint" style={{ fontSize: 16 }}>/{filtered.length}</span>
          </span>
          <span className="k">{t("Lines learned")}</span>
        </div>
        <div className="stat">
          <span className="v">{due.length}</span>
          <span className="k">{t("Due for review")}</span>
        </div>
        <div className="stat">
          <span className="v">{newLeft}</span>
          <span className="k">{t("New left today")}</span>
        </div>
        <div className="col grow" style={{ gap: 6, minWidth: 220 }}>
          <input
            type="search"
            placeholder={t("Focus on an opening family (e.g. Sicilian, Italian)…")}
            value={st.filter}
            onChange={(e) => trainerStore.set({ filter: e.target.value })}
          />
          <div className="row small muted">
            {t("New lines per day")}
            <select value={st.newPerDay} onChange={(e) => trainerStore.set({ newPerDay: Number(e.target.value) })}>
              {[5, 10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <button className="btn" onClick={() => begin(pickNext())}>
              {t("Apply")}
            </button>
          </div>
        </div>
      </div>

      {!current ? (
        <div className="card muted" style={{ textAlign: "center", padding: 30 }}>
          {t("All caught up. No reviews due and today's new lines are done. Raise \"new lines per day\" or come back tomorrow.")}
          <div className="row" style={{ justifyContent: "center", marginTop: 12, gap: 8 }}>
            <button className="btn" onClick={() => setPicking(true)}>
              {chosen.length ? t("Add more openings") : t("Pick your openings")}
            </button>
            {!allMode && plusOpen && (
              <button className="btn" onClick={() => trainerStore.set({ allLines: true })}>
                {t("All lines")}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="lesson-board-wrap">
          {(() => {
            const boardEl = (
              <Board
                fen={fen}
                resetKey={nonce}
                orientation={orient}
                movable={mode !== "done" && r && r.chess.turn() === r.user ? orient : null}
                lastMove={last}
                onMove={onMove}
                arrows={arrow}
                highlights={flash ? [{ square: flash, className: "bad" }] : []}
              />
            );
            return focus ? (
              <FocusLayout
                board={boardEl}
                moveBar={
                  <MoveBar
                    label={mode === "done" ? (mistakes === 0 ? t("Line done, no mistakes") : t("Line done · {count, plural, one {# mistake} other {# mistakes}}", { count: mistakes })) : t("{0} · you play {1}", { 0: current.line[0], 1: orient })}
                    extra={
                      mode === "done" ? (
                        <button className="btn primary" onClick={() => begin(pickNext())}>
                          {t("Next line")}
                        </button>
                      ) : undefined
                    }
                  />
                }
              />
            ) : (
              <div className="lesson-board">{boardEl}</div>
            );
          })()}
          <div className="col" style={{ gap: 10, flex: 1, minWidth: 240 }}>
            <div className="rep-bar row wrap">
              <div className="seg" role="tablist">
                <button className={!allMode ? "on" : ""} onClick={() => (chosen.length ? trainerStore.set({ allLines: false }) : setPicking(true))}>
                  {t("My openings")}
                </button>
                <button className={allMode ? "on" : ""} onClick={() => (plusOpen ? trainerStore.set({ allLines: true }) : navigate("plus"))} title={plusOpen ? undefined : t("Drills on every line are part of Plus.")}>
                  {t("All lines")}
                  {!plusOpen && <GoldKing size={14} />}
                </button>
              </div>
              {!allMode &&
                chosen.map((id) => (
                  <span key={id} className="pill">
                    {familyById(id)?.name ?? id}
                  </span>
                ))}
              <button className="btn small" onClick={() => setPicking(true)}>
                {chosen.length ? t("Add more openings") : t("Pick your openings")}
              </button>
            </div>
            <div className="ot-head">
              <span className="label">{current.isNew ? t("New line") : t("Review")}</span>
              <div className="ot-name">{current.line[1]}</div>
              <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
                <span className="pill">{current.line[0]}</span>
                <span className="pill">{orient === "white" ? t("You play White") : t("You play Black")}</span>
              </div>
              {guideFor(current.line[1], current.line[2]).idea && <div className="muted small" style={{ lineHeight: 1.5 }}>{guideFor(current.line[1], current.line[2]).idea}</div>}
            </div>
            <div className="ot-task">
              {mode === "done"
                ? mistakes === 0
                  ? t("Perfect. See you again later.")
                  : mistakes === 1
                    ? t("One slip. It'll come back a bit sooner.")
                    : t("Needs more practice. You'll see it again in 10 minutes.")
                : next
                  ? mode === "learn" || hinted
                    ? <>
                        <b>{t("Your move: {move}", { move: `${next.no} ${next.san}` })}</b>
                        <span>{next.text}</span>
                      </>
                    : <>
                        <b>{t("Your move ({no})", { no: next.no })}</b>
                        <span>{t("Play the next book move from memory. Stuck? Hint shows it and says what it does (the line then comes back sooner).")}</span>
                        <span className="faint small">{t("Clue: the piece to move is your {piece}", { piece: PIECE_NAME[next.piece] })}</span>
                      </>
                  : <span className="muted">{t("The opponent replies...")}</span>}
            </div>
            {notes.length > 0 && (
              <div className="ot-moves" data-testid="move-note">
                {notes.map((n, i) => (
                  <div key={i} className={`ot-move${n.mine ? " mine" : ""}`}>
                    <b>
                      {n.no} {n.san}
                    </b>
                    <span>{n.text}</span>
                  </div>
                ))}
              </div>
            )}
            {mode !== "done" && <div className="faint small">{t("Mistakes: {mistakes}", { mistakes })}</div>}
            <div className="row">
              {mode === "test" && (
                <button
                  className="btn"
                  onClick={() => {
                    // a hint shows the book move and counts as a slip, so the line comes back sooner
                    const r = run.current;
                    if (!r || r.idx >= r.moves.length) return;
                    const want = r.moves[r.idx];
                    mistakesRef.current += 1;
                    setMistakes(mistakesRef.current);
                    setArrow([{ from: want.slice(0, 2), to: want.slice(2, 4), color: "green" }]);
                    setHinted(true);
                  }}
                >
                  {t("Hint")}
                </button>
              )}
              <FocusButton className="btn" />
            </div>
            {mode === "done" && !stepRef.current && st.cards[current.line[2]] && (
              <div className="faint small">{t("Comes back {when}", { when: dueLabel(st.cards[current.line[2]].due) })}</div>
            )}
            {mode === "done" && (
              <div className="row wrap">
                <button className="btn primary big" onClick={() => begin(pickNext())}>
                  {t("Next line")}
                </button>
                <button className="btn" onClick={() => begin(current, true)}>
                  {t("Step through again")}
                </button>
              </div>
            )}
            <OpeningLearn name={current.line[1]} pgn={current.line[2]} compact={mode === "test"} noIdea />
          </div>
        </div>
      )}
    </div>
  );
}
