import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { progressStore, weekSummary, ACHIEVEMENTS, checkAchievements, todayDone, weekRow, activityStreak, today } from "../lib/progress.ts";
import { courseSkipped, courseStore, coursesCached, loadCourses, nextLesson, type Course, type Level } from "../lib/courses.ts";
import { dailyPuzzle, loadPuzzles, themeKeys, type Puzzle } from "../lib/puzzles.ts";
import { isWeb } from "../lib/platform.ts";
import { ArtClock, CountUp } from "../components/art/index.tsx";
import { resultPill } from "../components/common.tsx";
import { navigate } from "../lib/nav.ts";
import { gamesStore, load, playStore, puzzleStore, save, settingsStore, SOURCE_TAG, type SavedGame } from "../lib/store.ts";
import { ChessComCard, InsightsCard } from "../components/ProfileCards.tsx";
import { CAT_ICON } from "./Achievements.tsx";
import { SkillButtons } from "../components/SkillPick.tsx";
import { PlusLock } from "../components/Plus.tsx";
import { AdSlot } from "../components/Ads.tsx";
import { useUnlocked } from "../lib/plus.ts";
import { setSkill, skillAsked } from "../lib/skill.ts";
import { trainerStore } from "../components/OpeningTrainer.tsx";
import { SevFace } from "../components/Faces.tsx";
import { Marked } from "../components/Mark.tsx";
import { HomeStage, lineFrames, puzzleFrames, walkFrames, type Scene } from "../components/HomeStage.tsx";
import { motionOff } from "../lib/cursor.ts";
import { useIsMobile } from "../lib/mobile.ts";
import { currentLanguage, t } from "../lib/i18n.ts";

const LEVEL_PIECE: Record<Level, string> = { Beginner: "wP", Intermediate: "wN", Skilled: "wR", Master: "wK" };
/** shown on Home's board until there is a game to replay */
const ITALIAN = "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O";
const piece = (p: string) => `/pieces/cburnett/${p}.svg`;

/** Your accuracy in reviewed games where we know which side you played, oldest first. */
function accuracyPoints(games: SavedGame[]): number[] {
  return games
    .filter((g) => g.accuracy && g.userColor)
    .slice(0, 30)
    .reverse()
    .map((g) => g.accuracy![g.userColor!]);
}

/** a line that draws itself once; its last point is marked */
function Spark(props: { pts: number[] }) {
  const { pts } = props;
  const min = Math.min(...pts);
  const span = Math.max(1, Math.max(...pts) - min);
  const xy = pts.map((v, i) => [(i / Math.max(1, pts.length - 1)) * 196 + 2, 44 - ((v - min) / span) * 38] as const);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const [ex, ey] = xy[xy.length - 1];
  return (
    <span className="spark" aria-hidden>
      <svg viewBox="0 0 200 50" preserveAspectRatio="none">
        <path className="area" d={`${line} L198 50 L2 50 Z`} />
        <path className="line" d={line} pathLength={1} vectorEffect="non-scaling-stroke" />
      </svg>
      <i style={{ left: `${ex / 2}%`, top: `${ey * 2}%` }} />
    </span>
  );
}

/** a numbered step that turns into a green check when it's done today; the first time it does, it flips + bursts */
function Step(props: { n: number; done: boolean; id: string }) {
  const [fresh] = useState(() => {
    if (!props.done) return false;
    const seen = load<{ day: string; ids: string[] }>("homeSteps", { day: "", ids: [] });
    const ids = seen.day === today() ? seen.ids : [];
    if (ids.includes(props.id)) return false;
    save("homeSteps", { day: today(), ids: [...ids, props.id] });
    return true;
  });
  return (
    <span className={`step${props.done ? " done" : ""}${fresh ? " fresh" : ""}`} aria-label={props.done ? t("Done") : String(props.n)}>
      {props.done ? (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        props.n
      )}
      {fresh && (
        <span className="step-burst" aria-hidden>
          {["wP", "wN", "wB", "wR", "wQ", "wK", "wP"].map((p, i) => (
            <img key={i} src={piece(p)} alt="" style={{ "--a": `${(i / 7) * 360}deg` } as React.CSSProperties} />
          ))}
        </span>
      )}
    </span>
  );
}

/** Monday to Sunday as one rank of the board: a pawn walks to today, and becomes a queen on Sunday */
function WeekRank(props: { row: { on: boolean[]; today: number; dates: Date[] }; label: string }) {
  const { row } = props;
  const pawn = useRef<HTMLSpanElement>(null);
  const [queen, setQueen] = useState(row.today === 6 && motionOff());
  useEffect(() => {
    const el = pawn.current;
    if (!el || motionOff() || !el.animate) return;
    const hops = row.today;
    if (hops) {
      const frames: Keyframe[] = [];
      for (let i = 0; i <= hops; i++) {
        frames.push({ transform: `translate(${i * 100}%, 0)`, offset: i / hops, easing: "ease-out" });
        if (i < hops) frames.push({ transform: `translate(${(i + 0.5) * 100}%, -34%)`, offset: (i + 0.5) / hops, easing: "ease-in" });
      }
      const a = el.animate(frames, { duration: hops * 210, delay: 350, fill: "backwards" });
      a.onfinish = () => setQueen(row.today === 6);
      return () => a.cancel();
    }
  }, [row.today]);
  return (
    <div className="week-rank" role="img" aria-label={props.label}>
      {row.dates.map((d, i) => (
        <span key={i} className={`${row.on[i] ? "on" : ""}${i === row.today ? " now" : ""}`}>
          {d.toLocaleDateString(currentLanguage(), { weekday: "narrow" })}
        </span>
      ))}
      <span ref={pawn} className={`week-pawn${row.on[row.today] ? " solid" : ""}`} style={{ transform: `translate(${row.today * 100}%, 0)` }} aria-hidden>
        <img src={piece(`${row.on[row.today] ? "b" : "w"}${queen ? "Q" : "P"}`)} alt="" draggable={false} />
      </span>
    </div>
  );
}

/** Sev's line on Home: friendly, from his personality, one per day */
function sevLine(short: boolean, playedBefore: boolean): string {
  const day = Math.floor(Date.now() / 86400000);
  if (short) return playedBefore ? t("Rematch?") : t("Fancy a game?");
  const lines = playedBefore
    ? [
        t("Rematch? I've been practising my Caro-Kann."),
        t("Go easy on me today, I only had one coffee."),
        t("I've got a new idea against 1.e4. Want to see it?"),
        t("Last game was close. One more?"),
        t("I've been reading about knight forks. Just saying."),
      ]
    : [t("Hi, I'm Sev. I play like a person, mistakes and all. Fancy a game?"), t("I'll go easy on you. Probably.")];
  return lines[day % lines.length];
}

export default function Home() {
  const { games } = gamesStore.use();
  const ps = puzzleStore.use();
  const play = playStore.use();
  const open = useUnlocked(); // v1.9.0: stats + progress charts are Plus (everyone while PLUS_LIVE is off)
  const prog = progressStore.use();
  const cs = courseStore.use();
  const mobile = useIsMobile();
  const [courses, setCourses] = useState<Course[] | null>(coursesCached());
  const [puzzle, setPuzzle] = useState<Puzzle | null>(() => dailyPuzzle(today()));
  useEffect(() => {
    void loadCourses().then((c) => {
      setCourses(c);
      checkAchievements();
    });
    // the apps read the puzzle file from disk; the website leaves it to the service worker so the first visit stays
    // small, and only shows today's puzzle board once puzzles were used before (then they're cached)
    if (!isWeb || ps.games > 0) void loadPuzzles().then(() => setPuzzle(dailyPuzzle(today())));
  }, []);

  const hour = new Date().getHours();
  const greet =
    hour < 5
      ? t("Late night! Here's [today's three.]")
      : hour < 12
        ? t("Morning! Here's [today's three.]")
        : hour < 18
          ? t("Afternoon! Here's [today's three.]")
          : t("Evening! Here's [today's three.]");
  const done = todayDone();
  const next = courses ? nextLesson(courses, play.skill) : null;
  const week = weekSummary();
  const row = weekRow();
  const streak = activityStreak();
  const recentAch = ACHIEVEMENTS.filter((a) => prog.unlocked[a.id]).sort((a, b) => prog.unlocked[b.id] - prog.unlocked[a.id]).slice(0, 3);
  const allLessons = courses ? courses.reduce((n, c) => n + c.lessons.length, 0) : 0;
  const trainer = trainerStore.use();
  const due = Object.values(trainer.cards).filter((c) => c.due <= Date.now());
  const botGames = games.filter((g) => g.source === "bot");
  const wins = botGames.filter((g) => g.result !== "1/2-1/2" && (g.result === "1-0") === (g.userColor === "w")).length;
  const lastGame = (() => {
    const g = games[0];
    if (!g) return null;
    const plies = g.pgn
      .replace(/\[[^\]]*\]/g, " ")
      .replace(/\{[^}]*\}/g, " ")
      .replace(/\d+\.(\.\.)?/g, " ")
      .split(/\s+/)
      .filter((tt) => tt && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(tt)).length;
    const moves = Math.ceil(plies / 2);
    const res =
      g.result === "1/2-1/2" ? "draw" : !g.userColor || g.result === "*" ? "played" : (g.result === "1-0") === (g.userColor === "w") ? "won" : "lost";
    const opp = g.userColor === "w" ? g.black : g.userColor === "b" ? g.white : `${g.white} vs ${g.black}`;
    const text =
      res === "won"
        ? t("won vs {opp} in {moves}", { opp, moves })
        : res === "lost"
          ? t("lost vs {opp} in {moves}", { opp, moves })
          : res === "draw"
            ? t("drew vs {opp} in {moves}", { opp, moves })
            : t("{opp} in {moves}", { opp, moves });
    return { g, text };
  })();

  // ---------------------------------------------------------------- today's three, as rows
  const mate = puzzle ? themeKeys(puzzle).map((k) => k && k.match(/^mateIn(\d)$/)).find(Boolean) : null;
  const puzzleTitle = mate ? t("Mate in {n}", { n: Number(mate[1]) }) : t("Find the best move");
  const todayHist = ps.history.filter((h) => new Date(h.date).toDateString() === new Date().toDateString());
  const before = (() => {
    const i = ps.history.indexOf(todayHist[0]);
    return i > 0 ? ps.history[i - 1].ratingAfter : 1200;
  })();
  const puzzleDelta = todayHist.length ? todayHist[todayHist.length - 1].ratingAfter - before : 0;
  const line = sevLine(false, botGames.length > 0);
  const toMove = puzzle ? (puzzle.fen.split(" ")[1] === "w" ? t("Black to move") : t("White to move")) : "";
  const pic = (p: string) => <img src={piece(p)} alt="" draggable={false} />;
  const k = next ? next.course.lessons.indexOf(next.lesson) : 0;
  const steps: { id: "lesson" | "puzzle" | "game"; done: boolean; over: string; title: string; say: string; pic: ReactNode; act: string; go: () => void }[] = [
    next || !courses
      ? {
          id: "lesson",
          done: done.lesson,
          over: next ? t("Lesson {k} of {length} · {course}", { k: k + 1, length: next.course.lessons.length, course: next.course.title }) : t("Next lesson"),
          title: next?.lesson.title ?? "",
          say: next ? next.lesson.keyIdea || next.lesson.summary[0] : "",
          pic: pic(LEVEL_PIECE[next?.course.level ?? "Beginner"]),
          act: t("Continue"),
          go: () => (next ? navigate("courses", { lesson: next.lesson.id }) : navigate("courses")),
        }
      : { id: "lesson", done: true, over: t("Courses"), title: t("Every lesson passed"), say: t("All {allLessons} lessons done. Replay any course to refresh it.", { allLessons }), pic: pic("wK"), act: t("Open Courses"), go: () => navigate("courses") },
    {
      id: "puzzle",
      done: done.puzzle,
      over: t("Daily puzzle"),
      title: done.puzzle ? t("{title}, solved", { title: puzzleTitle }) : puzzleTitle,
      say: toMove,
      pic: pic(puzzle?.fen.split(" ")[1] === "w" ? "bK" : "wK"),
      act: t("Solve it"),
      go: () => navigate("puzzles", { tab: "daily" }),
    },
    {
      id: "game",
      done: done.game,
      over: t("Sev at {elo}", { elo: play.elo }),
      title: t("Play Sev"),
      say: line,
      pic: <SevFace mood="calm" />,
      act: t("Play"),
      go: () => navigate("play"),
    },
  ];
  const firstOpen = steps.findIndex((x) => !x.done);

  // the board beside them: it follows the row under the cursor, else goes round the three by itself
  const lastSev = botGames[0];
  const scenes = useMemo<Scene[]>(() => {
    const p = next?.lesson.practice as { line?: string; side?: string } | undefined;
    const own = p?.line ? lineFrames(p.line) : [];
    const replay = lastSev ? lineFrames(lastSev.pgn) : [];
    return [
      own.length > 1
        ? { id: `l-${next!.lesson.id}`, frames: own, pace: 950, flip: p?.side === "b" }
        : { id: `l-${next?.course.level ?? "Master"}`, frames: walkFrames(next?.course.level ?? "Master"), pace: 900, loop: true },
      puzzle
        ? { id: `p-${puzzle.id}`, frames: puzzleFrames(puzzle.fen, puzzle.moves[0]), pace: 900, flip: puzzle.fen.split(" ")[1] === "w" }
        : { id: "p-none", frames: walkFrames("Intermediate"), pace: 900, loop: true },
      { id: `g-${lastSev?.id ?? "line"}`, frames: replay.length > 1 ? replay : lineFrames(ITALIAN), pace: 750, flip: replay.length > 1 && lastSev?.userColor === "b", loop: true },
    ];
  }, [next?.lesson.id, puzzle?.id, lastSev?.id]);
  const [turn, setTurn] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const shown = over ?? turn ?? Math.max(0, firstOpen);
  const onEnd = () => over === null && setTurn((shown + 1) % 3);

  const todayPanel = (
    <section className="today">
      <div className="today-list">
        {steps.map((x, i) => (
          <div
            key={x.id}
            className={`today-row${i === shown ? " shown" : ""}${x.done ? " is-done" : ""}`}
            role="button"
            tabIndex={0}
            onClick={x.go}
            onKeyDown={(e) => e.key === "Enter" && x.go()}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOver(i)}
            onPointerLeave={(e) => e.pointerType === "mouse" && (setOver(null), setTurn(i))}
            onFocus={() => setTurn(i)}
          >
            <Step n={i + 1} done={x.done} id={x.id} />
            <span className="today-pic" data-look={x.id === "game" ? "" : undefined} aria-hidden>
              {x.pic}
            </span>
            <span className="today-t">
              <span className="over tnum">{x.over}</span>
              <b>{x.title}</b>
              {x.say && <span className="say">{x.say}</span>}
              {x.id === "lesson" && next && (
                <span className="pips" aria-hidden>
                  {next.course.lessons.map((l) => (
                    <i key={l.id} className={cs.progress[l.id]?.passed ? "f" : l.id === next.lesson.id ? "c" : ""} />
                  ))}
                </span>
              )}
            </span>
            <button className={`btn${i === firstOpen ? " primary" : ""}`} tabIndex={-1} onClick={(e) => (e.stopPropagation(), x.go())}>
              {x.act}
            </button>
          </div>
        ))}
      </div>
      <div className="stage" data-scene={steps[shown].id}>
        <HomeStage scene={scenes[shown]} onEnd={onEnd} />
        <p className="stage-say" key={shown}>
          {steps[shown].say}
        </p>
      </div>
    </section>
  );

  // ---------------------------------------------------------------- the figures
  const hist = play.ratingHistory ?? [];
  const ratingPts = [play.skill ?? 1000, ...hist.map((h) => h.r)].slice(-14);
  const accPts = accuracyPoints(games);
  const accAvg = accPts.reduce((a, b) => a + b, 0) / Math.max(1, accPts.length);
  const maxDay = Math.max(10, ...week.perDay);
  const num = (n: number) => n.toLocaleString(currentLanguage());
  const facts: [number | string, string][] = [
    [week.days, t("active days")],
    [week.puzzlesSolved, t("puzzles solved")],
    [week.lessons, t("lessons passed")],
    [week.games, t("games played")],
    ...(open
      ? ([
          [`${wins}/${botGames.length}`, t("Wins vs Sev")],
          [ps.bestRush, t("Best rush")],
          [prog.daily.best, t("Best daily streak")],
        ] as [number | string, string][])
      : []),
  ];
  const figures = (
    <section className="figures" data-testid="home-stats">
      <div className="fig-row">
        <button className="fig" onClick={() => navigate("play")}>
          <span className="k">{t("Your rating")}</span>
          <span className="v tnum">
            <CountUp id="home-rating" value={play.rating ?? 1000} format={num} />
            {week.eloDelta !== 0 && <em className={week.eloDelta > 0 ? "up" : "down"}>{`${week.eloDelta > 0 ? "+" : ""}${week.eloDelta}`}</em>}
          </span>
          {ratingPts.length > 1 ? <Spark pts={ratingPts} /> : <span className="none">{t("Play Sev to get your rating moving.")}</span>}
        </button>
        {!open && (
          <div className="fig wide">
            <PlusLock line={t("Stats and progress charts are part of Plus.")} />
          </div>
        )}
        {open && (
          <>
            <button className="fig" onClick={() => navigate("puzzles")}>
              <span className="k">{t("Puzzle rating")}</span>
              <span className="v tnum">
                {num(ps.rating)}
                {puzzleDelta !== 0 && <em className={puzzleDelta > 0 ? "up" : "down"}>{`${puzzleDelta > 0 ? "+" : ""}${puzzleDelta}`}</em>}
              </span>
              <span className="tries" aria-hidden>
                {Array.from({ length: 24 }, (_, i) => ps.history[ps.history.length - 24 + i]).map((h, i) => (
                  <i key={i} className={h ? (h.solved ? "yes" : "no") : ""} />
                ))}
              </span>
            </button>
            <button className="fig" onClick={() => navigate("library")}>
              <span className="k">{t("Accuracy trend")}</span>
              {accPts.length > 1 ? (
                <>
                  <span className="v tnum">{accAvg.toFixed(1)}%</span>
                  <Spark pts={accPts} />
                </>
              ) : (
                <span className="none">{t("Review a few of your games to see your accuracy trend here.")}</span>
              )}
            </button>
          </>
        )}
        <button className="fig" onClick={() => navigate("achievements")}>
          <span className="k">{t("This week")}</span>
          <span className="v tnum">
            <CountUp id="week-xp" value={week.xp} format={num} />
            <small>XP</small>
          </span>
          <span className="bars" aria-hidden>
            {week.perDay.map((v, i) => (
              <span key={i} className={i === 6 ? "now" : ""}>
                <i style={{ height: `${Math.max(v ? 10 : 4, (v / maxDay) * 100)}%`, animationDelay: `${i * 45}ms` }} />
                {new Date(Date.now() - (6 - i) * 86400000).toLocaleDateString(currentLanguage(), { weekday: "narrow" })}
              </span>
            ))}
          </span>
        </button>
      </div>
      <dl className="facts">
        {facts.map(([v, l]) => (
          <div key={l}>
            <dd className="tnum">{v}</dd>
            <dt>{l}</dt>
          </div>
        ))}
      </dl>
    </section>
  );

  // ---------------------------------------------------------------- courses, games, what's waiting
  const myCourses = (() => {
    if (!courses) return [];
    const all = courses.map((c) => ({ c, passed: c.lessons.filter((l) => cs.progress[l.id]?.passed).length, total: c.lessons.length }));
    const started = all.filter((x) => x.passed > 0 && x.passed < x.total);
    const doneC = all.filter((x) => x.passed === x.total && x.total > 0);
    const fresh = all.filter((x) => x.passed === 0 && !courseSkipped(x.c.id, play.skill));
    const cur = next ? all.find((x) => x.c.id === next.course.id) : undefined;
    const pick = [...(cur ? [cur] : []), ...started, ...fresh, ...doneC.reverse()];
    return [...new Map(pick.map((x) => [x.c.id, x])).values()].slice(0, 5);
  })();
  const head = (title: string, link?: string, go?: () => void) => (
    <header>
      <h2>{title}</h2>
      {link && (
        <button className="link tnum" onClick={go}>
          {link}
        </button>
      )}
    </header>
  );
  const coursesCol = (
    <section className="sheet-col">
      {head(t("Courses"), t("See all"), () => navigate("courses"))}
      {myCourses.map(({ c, passed, total }) => (
        <button key={c.id} className="line-row" onClick={() => navigate("courses")}>
          <img src={piece(LEVEL_PIECE[c.level])} alt="" className="nav-piece" draggable={false} />
          <span className="line-t">
            <b>{c.title}</b>
            <span className="pb">
              <i style={{ width: `${(passed / Math.max(1, total)) * 100}%` }} />
            </span>
          </span>
          <span className="line-end tnum">{passed === total ? t("done") : passed === 0 ? t("new") : t("{k} of {n}", { k: passed, n: total })}</span>
        </button>
      ))}
    </section>
  );
  const gamesCol = (
    <section className="sheet-col">
      {head(t("Recent games"), games.length ? t("See all") : undefined, () => navigate("library"))}
      {games.length === 0 ? (
        <div className="empty">
          <div className="art">
            <ArtClock size={56} />
          </div>
          <div className="title">{t("No games yet")}</div>
          <div>{t("Play Sev or import your chess.com games. Every game gets a free Stockfish review.")}</div>
          <div className="row">
            <button className="btn" onClick={() => navigate("play")}>
              {t("Play Sev")}
            </button>
            <button className="btn" onClick={() => navigate("import")}>
              {t("Import games")}
            </button>
          </div>
        </div>
      ) : (
        games.slice(0, 5).map((g) => (
          <button key={g.id} className="line-row" onClick={() => navigate("analysis", { gameId: g.id })}>
            {resultPill(g.result, g.userColor)}
            <span className="line-t">
              <b>
                {g.white} vs {g.black}
              </b>
              <span className="sub">{g.opening || SOURCE_TAG[g.source]}</span>
            </span>
            {g.accuracy && g.userColor && <span className="line-end tnum">{g.accuracy[g.userColor].toFixed(0)}%</span>}
          </button>
        ))
      )}
    </section>
  );
  const chessCom = settingsStore.get().chessComUser;
  const nextCol = (
    <section className="sheet-col">
      {head(t("Up next"))}
      <button className="line-row" onClick={() => navigate("learn")}>
        <span className="line-t">{due.length ? t("Openings due · lines to repeat today") : t("Openings · all caught up")}</span>
        <em className="line-end tnum">{due.length}</em>
      </button>
      <button className="line-row" onClick={() => (lastGame ? navigate("analysis", { gameId: lastGame.g.id }) : navigate("play"))}>
        <span className="line-t">{lastGame ? t("Last game · {text}", { text: lastGame.text }) : t("No games yet")}</span>
        <em className="line-end">{lastGame ? t("Review") : t("Play")}</em>
      </button>
      <button className="line-row" onClick={() => navigate("import")}>
        <span className="line-t">{chessCom ? <>{/* i18n-ignore */ "chess.com · @"}{chessCom}</> : t("chess.com · link your account")}</span>
        <em className="line-end">{chessCom ? t("Import") : t("Link")}</em>
      </button>
      <div className="earned">
        {head(t("Recently earned"), t("All {n}", { n: ACHIEVEMENTS.length }), () => navigate("achievements"))}
        {recentAch.length ? (
          <div className="earned-row">
            {recentAch.map((a) => {
              const I = CAT_ICON[a.cat];
              return (
                <span key={a.id} className="medal" title={a.title}>
                  <I />
                </span>
              );
            })}
            <span className="line-t">
              <b>{recentAch[0].title}</b>
              <span className="sub">{recentAch[0].desc}</span>
            </span>
          </div>
        ) : (
          <p className="none">{t("Solve a puzzle or pass a lesson to unlock your first achievement.")}</p>
        )}
      </div>
    </section>
  );

  const allDone = done.lesson && done.puzzle && done.game;
  return (
    <div className="page home3">
      <header className="home-top">
        <div>
          <h1 className="hello">
            <Marked text={greet} />
          </h1>
          <p>{allDone ? t("All three done today. See you tomorrow.") : t("A lesson, a puzzle and a game. About 25 minutes.")}</p>
        </div>
        <div className="week">
          <WeekRank row={row} label={t("{count, plural, one {# day in a row} other {# days in a row}}", { count: streak })} />
          <span className="tnum">{t("{count, plural, one {# day in a row} other {# days in a row}}", { count: streak })}</span>
        </div>
      </header>
      {!skillAsked(play) && (
        <div className="card col skill-card" data-testid="skill-card">
          <div className="row">
            <h2 className="grow">{t("How well do you play chess?")}</h2>
            <button className="btn ghost small" onClick={() => playStore.set({ skillDismissed: true })} aria-label={t("Not now")}>
              {t("Not now")}
            </button>
          </div>
          <p className="muted small">{t("Sev starts at your level. You can change it later in Settings.")}</p>
          <SkillButtons onPick={setSkill} />
        </div>
      )}
      {todayPanel}
      {figures}
      <div className="home-cols">
        {coursesCol}
        {gamesCol}
        {nextCol}
      </div>
      <div className="home-cols two">
        <ChessComCard />
        <InsightsCard />
        {!mobile && <AdSlot kind="side" />}
      </div>
      {mobile && <AdSlot kind="banner" />}
    </div>
  );
}
