import { useEffect, useState } from "react";
import { Chess } from "../lib/chess.ts";
import { progressStore, weekSummary, ACHIEVEMENTS, checkAchievements, todayDone, weekRow, activityStreak, today } from "../lib/progress.ts";
import { courseSkipped, courseStore, coursesCached, loadCourses, nextLesson, LEVEL_LABEL, type Course, type Level } from "../lib/courses.ts";
import { dailyPuzzle, loadPuzzles, themeKeys, type Puzzle } from "../lib/puzzles.ts";
import { isWeb } from "../lib/platform.ts";
import { ArtClock, ArtTrophy, CountUp } from "../components/art/index.tsx";
import { resultPill } from "../components/common.tsx";
import { navigate } from "../lib/nav.ts";
import { boardColors, gamesStore, load, playStore, puzzleStore, save, settingsStore, SOURCE_TAG } from "../lib/store.ts";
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
import { useIsMobile } from "../lib/mobile.ts";
import { currentLanguage, t } from "../lib/i18n.ts";

const LEVEL_PIECE: Record<Level, string> = { Beginner: "wP", Intermediate: "wN", Skilled: "wR", Master: "wK" };
const piece = (p: string) => `/pieces/cburnett/${p}.svg`;

/** Your accuracy in reviewed games where we know which side you played. */
function AccuracyTrend() {
  const { games } = gamesStore.use();
  const pts = games
    .filter((g) => g.accuracy && g.userColor)
    .slice(0, 30)
    .reverse()
    .map((g) => g.accuracy![g.userColor!]);
  if (pts.length < 2) return <div className="faint small">{t("Review a few of your games to see your accuracy trend here.")}</div>;
  const avg = pts.reduce((a, b) => a + b, 0) / pts.length;
  const w = 280;
  const h = 70;
  const x = (i: number) => (i / (pts.length - 1)) * w;
  const y = (v: number) => h - (v / 100) * h;
  const d = pts.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <div className="col" style={{ gap: 4 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="k label">{t("Accuracy trend")}</span>
        <span className="small muted">{t("avg {avg}%", { avg: avg.toFixed(1) })}</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: 70 }} preserveAspectRatio="none">
        <line x1={0} x2={w} y1={y(avg)} y2={y(avg)} style={{ stroke: "var(--line)" }} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
        <path d={d + ` L${w},${h} L0,${h} Z`} style={{ fill: "var(--s2)" }} />
        <path d={d} fill="none" style={{ stroke: "var(--ink)" }} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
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

/** a small static picture of a position (Home's daily puzzle), in the user's board colours and piece set */
function MiniBoard(props: { fen: string; flip?: boolean }) {
  const s = settingsStore.use();
  const { light, dark } = boardColors(s);
  const rows = props.fen.split(" ")[0].split("/");
  const cells: { sq: string; dark: boolean; p?: string }[] = [];
  rows.forEach((row, r) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) {
        for (let k = 0; k < Number(ch); k++, f++) cells.push({ sq: `${r}${f}`, dark: (r + f) % 2 === 1 });
      } else {
        cells.push({ sq: `${r}${f}`, dark: (r + f) % 2 === 1, p: (ch === ch.toUpperCase() ? "w" : "b") + ch.toUpperCase() });
        f++;
      }
    }
  });
  const list = props.flip ? [...cells].reverse() : cells;
  return (
    <div className="mini-board" aria-hidden>
      {list.map((c) => (
        <span key={c.sq} style={{ background: c.dark ? dark : light }}>
          {c.p && <img src={`/pieces/${s.pieceSet}/${c.p}.svg`} alt="" draggable={false} />}
        </span>
      ))}
    </div>
  );
}

/** Home's spot art for the next lesson: the course level's piece in a yellow circle, aiming at a king and a rook */
function LessonArt(props: { level: Level }) {
  return (
    <svg className="lesson-art" viewBox="0 0 220 220" aria-hidden>
      <circle cx="110" cy="118" r="92" fill="var(--hi)" />
      <image href={piece(LEVEL_PIECE[props.level])} x="62" y="104" width="96" height="96" />
      <image href="/pieces/cburnett/bK.svg" x="20" y="18" width="62" height="62" />
      <image href="/pieces/cburnett/bR.svg" x="140" y="18" width="62" height="62" />
      <path d="M98 112 C88 90 70 84 58 80" fill="none" stroke="var(--ink)" strokeWidth="3.5" strokeDasharray="7 6" strokeLinecap="round" />
      <path d="M124 112 C134 90 152 84 166 80" fill="none" stroke="var(--ink)" strokeWidth="3.5" strokeDasharray="7 6" strokeLinecap="round" />
    </svg>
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

/** the cards fade up only on the first open of the day */
function firstOpenToday(): boolean {
  const d = load<string>("homeEnterDay", "");
  if (d === today()) return false;
  save("homeEnterDay", today());
  return true;
}
let enterChecked: boolean | null = null;

export default function Home() {
  const [enter] = useState(() => (enterChecked ??= firstOpenToday()));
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

  // ---------------------------------------------------------------- 1. next lesson
  const lessonCard = next ? (
    (() => {
      const k = next.course.lessons.indexOf(next.lesson);
      const go = () => navigate("courses", { lesson: next.lesson.id });
      return (
        <div className="t3 lesson3" role="button" tabIndex={0} onClick={go} onKeyDown={(e) => e.key === "Enter" && go()}>
          <div className="hd">
            <Step n={1} done={done.lesson} id="lesson" />
            <b className="tnum">
              {mobile
                ? t("Lesson {k} of {length}", { k: k + 1, length: next.course.lessons.length })
                : t("Lesson {k} of {length} · {course}", { k: k + 1, length: next.course.lessons.length, course: next.course.title })}
            </b>
          </div>
          <h2>{next.lesson.title}</h2>
          <p>{next.lesson.keyIdea || next.lesson.summary[0]}</p>
          <LessonArt level={next.course.level} />
          <div className="foot">
            <button className="btn primary" onClick={(e) => (e.stopPropagation(), go())}>
              {mobile ? t("Continue") : t("Continue lesson")}
            </button>
            <span className="pills" aria-hidden>
              {next.course.lessons.slice(0, 8).map((l) => (
                <i key={l.id} className={cs.progress[l.id]?.passed ? "f" : l.id === next.lesson.id ? "c" : ""} />
              ))}
            </span>
          </div>
        </div>
      );
    })()
  ) : courses ? (
    <div className="t3 lesson3" role="button" tabIndex={0} onClick={() => navigate("courses")}>
      <div className="hd">
        <Step n={1} done id="lesson-all" />
        <b>{t("Courses")}</b>
      </div>
      <h2>{t("Every lesson passed")}</h2>
      <p>{t("All {allLessons} lessons done. Replay any course to refresh it.", { allLessons })}</p>
      <span className="lesson-art">
        <ArtTrophy size={150} />
      </span>
    </div>
  ) : (
    <div className="t3 lesson3 skeleton" />
  );

  // ---------------------------------------------------------------- 2. daily puzzle
  const mate = puzzle ? themeKeys(puzzle).map((k) => k && k.match(/^mateIn(\d)$/)).find(Boolean) : null;
  const puzzleTitle = mate ? t("Mate in {n}", { n: Number(mate[1]) }) : t("Find the best move");
  const todayHist = ps.history.filter((h) => new Date(h.date).toDateString() === new Date().toDateString());
  const before = (() => {
    const i = ps.history.indexOf(todayHist[0]);
    return i > 0 ? ps.history[i - 1].ratingAfter : 1200;
  })();
  const puzzleDelta = todayHist.length ? todayHist[todayHist.length - 1].ratingAfter - before : 0;
  const puzzleFen = (() => {
    if (!puzzle) return null;
    try {
      const c = new Chess(puzzle.fen);
      const m = puzzle.moves[0];
      c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
      return c.fen();
    } catch {
      return puzzle.fen;
    }
  })();
  const puzzleCard = (
    <div className="t3 puz3" role="button" tabIndex={0} onClick={() => navigate("puzzles", { tab: "daily" })} onKeyDown={(e) => e.key === "Enter" && navigate("puzzles", { tab: "daily" })}>
      <div className="puz3-text">
        <div className="hd">
          <Step n={2} done={done.puzzle} id="puzzle" />
          <b>{mobile ? t("Puzzle") : t("Daily puzzle")}</b>
        </div>
        <h3>{done.puzzle ? t("{title}, solved", { title: puzzleTitle }) : puzzleTitle}</h3>
        <div className="k tnum">
          {mobile ? ps.rating : t("Puzzle rating {n}", { n: ps.rating })}
          {puzzleDelta !== 0 && (
            <span className={puzzleDelta > 0 ? "up" : "down"}>
              {" "}
              {puzzleDelta > 0 ? "+" : ""}
              {puzzleDelta}
            </span>
          )}
        </div>
      </div>
      {!mobile && puzzleFen && <MiniBoard fen={puzzleFen} flip={puzzleFen.split(" ")[1] === "b"} />}
    </div>
  );

  // ---------------------------------------------------------------- 3. play Sev
  const line = sevLine(mobile, botGames.length > 0);
  const sevCard = (
    <div className="t3 sev3" role="button" tabIndex={0} onClick={() => navigate("play")} onKeyDown={(e) => e.key === "Enter" && navigate("play")}>
      <div className="hd">
        <Step n={3} done={done.game} id="game" />
        <b className="tnum">{mobile ? t("Play Sev") : t("Play Sev · {elo}", { elo: play.elo })}</b>
      </div>
      {mobile ? (
        <>
          <div className="sev3-row">
            <span className="sev3-face">
              <SevFace mood="calm" />
            </span>
            <h3>{line}</h3>
          </div>
          <div className="k tnum">{t("Sev at {elo}", { elo: play.elo })}</div>
        </>
      ) : (
        <div className="sev3-row">
          <span className="sev3-face">
            <SevFace mood="calm" />
          </span>
          <div className="bubble sev3-bubble">
            <span key={line} className="bubble-text">
              {line}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  // ---------------------------------------------------------------- the week: 7 squares in the board's colours
  const bc = boardColors(settingsStore.get());
  const [dropToday] = useState(() => row.on[row.today] && load<string>("homeCoin", "") !== today());
  useEffect(() => {
    if (dropToday) save("homeCoin", today());
  }, [dropToday]);
  const weekStrip = (
    <div className="week3">
      <div className="rank" role="img" aria-label={t("{count, plural, one {# day in a row} other {# days in a row}}", { count: streak })}>
        {row.dates.map((d, i) => (
          <div key={i} className={row.on[i] ? "on" : ""} style={{ background: i % 2 ? bc.dark : bc.light }}>
            {row.on[i] && <i className={`coin${i === row.today && dropToday ? " drop" : ""}`} />}
            <span className={i % 2 ? "on-dark" : "on-light"}>{d.toLocaleDateString(currentLanguage(), { weekday: "narrow" })}</span>
          </div>
        ))}
      </div>
      {!mobile && (
        <div className="txt">
          <b className="tnum">{t("{count, plural, one {# day in a row} other {# days in a row}}", { count: streak })}</b>
          <p>{done.lesson && done.puzzle && done.game ? t("All three done today. See you tomorrow.") : t("Finish today's three to keep it going.")}</p>
        </div>
      )}
    </div>
  );

  // ---------------------------------------------------------------- your courses (desktop)
  const myCourses = (() => {
    if (!courses) return [];
    const stat = (c: Course) => {
      const passed = c.lessons.filter((l) => cs.progress[l.id]?.passed).length;
      return { c, passed, total: c.lessons.length };
    };
    const all = courses.map(stat);
    const started = all.filter((x) => x.passed > 0 && x.passed < x.total);
    const doneC = all.filter((x) => x.passed === x.total && x.total > 0);
    const fresh = all.filter((x) => x.passed === 0 && !courseSkipped(x.c.id, play.skill));
    const cur = next ? all.find((x) => x.c.id === next.course.id) : undefined;
    const pick = [...(doneC.length ? [doneC[doneC.length - 1]] : []), ...(cur ? [cur] : []), ...started, ...fresh];
    return [...new Map(pick.map((x) => [x.c.id, x])).values()].slice(0, 3);
  })();
  const coursesRow = !mobile && myCourses.length > 0 && (
    <div className="courses3">
      {myCourses.map(({ c, passed, total }) => (
        <button key={c.id} className="cr" onClick={() => navigate("courses")}>
          <img src={piece(LEVEL_PIECE[c.level])} alt="" className="nav-piece" draggable={false} />
          <span className="cr-t">
            <b>{c.title}</b>
            <span className="tnum">
              {t(LEVEL_LABEL[c.level])} · {passed === total ? t("done") : passed === 0 ? t("new") : t("{k} of {n}", { k: passed, n: total })}
            </span>
            <span className="pb">
              <i style={{ width: `${(passed / Math.max(1, total)) * 100}%` }} />
            </span>
          </span>
        </button>
      ))}
    </div>
  );

  // ---------------------------------------------------------------- right column
  const hist = play.ratingHistory ?? [];
  const pts = [play.skill ?? 1000, ...hist.map((h) => h.r)].slice(-12);
  const spark = (() => {
    const min = Math.min(...pts) - 10;
    const max = Math.max(...pts) + 10;
    const xy = pts.map((v, i) => [(i / Math.max(1, pts.length - 1)) * 292 + 4, 32 - ((v - min) / (max - min)) * 26] as const);
    return { d: xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" "), end: xy[xy.length - 1] };
  })();
  const ratingCard = (
    <div className="card3">
      <h4>
        {t("Your rating")}
        <button className="link" onClick={() => navigate("play")}>
          {t("vs Sev")}
        </button>
      </h4>
      <div className="rate">
        <b className="tnum">
          <CountUp id="home-rating" value={play.rating ?? 1000} format={(n) => n.toLocaleString(currentLanguage())} />
        </b>
        {week.eloDelta !== 0 && (
          <span className={week.eloDelta > 0 ? "up" : "down"}>{t("{delta} this week", { delta: `${week.eloDelta > 0 ? "+" : ""}${week.eloDelta}` })}</span>
        )}
      </div>
      {pts.length > 1 ? (
        <div className="spark">
          <svg viewBox="0 0 300 36" preserveAspectRatio="none" aria-hidden>
            <path d={spark.d} fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="spark-dot" style={{ left: `${(spark.end[0] / 300) * 100}%`, top: `${(spark.end[1] / 36) * 100}%` }} aria-hidden />
        </div>
      ) : (
        <div className="faint small">{t("Play Sev to get your rating moving.")}</div>
      )}
    </div>
  );
  const earnedCard = (
    <div className="card3">
      <h4>
        {t("Recently earned")}
        <button className="link tnum" onClick={() => navigate("achievements")}>
          {t("All {n}", { n: ACHIEVEMENTS.length })}
        </button>
      </h4>
      {recentAch.length ? (
        <div className="ach3">
          {recentAch.map((a) => {
            const I = CAT_ICON[a.cat];
            return (
              <span key={a.id} className="medal" title={a.title}>
                <I />
              </span>
            );
          })}
          <span className="ach3-t">
            <b>{recentAch[0].title}</b>
            <span>{recentAch[0].desc}</span>
          </span>
        </div>
      ) : (
        <div className="faint small">{t("Solve a puzzle or pass a lesson to unlock your first achievement.")}</div>
      )}
    </div>
  );
  const chessCom = settingsStore.get().chessComUser;
  const upNext = (
    <div className={mobile ? "plist" : "card3 list3"}>
      {!mobile && (
        <h4>
          {t("Up next")}
          <button className="link" onClick={() => navigate("library")}>
            {t("See all")}
          </button>
        </h4>
      )}
      <button className="lrow" onClick={() => navigate("learn")}>
        <span>{due.length ? t("Openings due · lines to repeat today") : t("Openings · all caught up")}</span>
        <em className="tnum">{due.length}</em>
      </button>
      <button className="lrow" onClick={() => (lastGame ? navigate("analysis", { gameId: lastGame.g.id }) : navigate("play"))}>
        <span>{lastGame ? t("Last game · {text}", { text: lastGame.text }) : t("No games yet")}</span>
        <em>{lastGame ? (mobile ? t("Review ›") : t("Review")) : t("Play")}</em>
      </button>
      <button className="lrow" onClick={() => navigate("import")}>
        <span>{chessCom ? <>{/* i18n-ignore */ "chess.com · @"}{chessCom}</> : t("chess.com · link your account")}</span>
        <em>{chessCom ? t("Import") : t("Link")}</em>
      </button>
    </div>
  );

  // ---------------------------------------------------------------- everything else Home had, below
  const maxDay = Math.max(10, ...week.perDay);
  const below = (
    <section className="home-below">
      <div className="home-cards">
        <div className="card col" style={{ gap: 12 }}>
          <div className="row">
            <h2 className="grow">{t("This week")}</h2>
            <span className="pill">
              <CountUp id="week-xp" value={week.xp} /> XP
            </span>
          </div>
          <div className="week-bars">
            {week.perDay.map((v, i) => {
              const d = new Date(Date.now() - (6 - i) * 86400000);
              return (
                <div key={i} className="wb">
                  <div className="bar-track">
                    <div className="bar-fill" style={{ height: `${Math.max(v ? 8 : 0, (v / maxDay) * 100)}%` }} />
                  </div>
                  <span className="faint small">{d.toLocaleDateString(currentLanguage(), { weekday: "narrow" })}</span>
                </div>
              );
            })}
          </div>
          <div className="week-stats">
            <div>
              <b>{week.days}</b>
              <span>{t("active days")}</span>
            </div>
            <div>
              <b>{week.puzzlesSolved}</b>
              <span>{t("puzzles solved")}</span>
            </div>
            <div>
              <b>{week.lessons}</b>
              <span>{t("lessons passed")}</span>
            </div>
            <div>
              <b>{week.games}</b>
              <span>{t("games played")}</span>
            </div>
          </div>
          {week.xp === 0 && <div className="faint small">{t("Nothing yet this week. A daily puzzle is a great 2-minute start.")}</div>}
        </div>
        <div className="card col" style={{ gap: 14 }} data-testid="home-stats">
          <h2>{t("Your stats")}</h2>
          {!open && <PlusLock line={t("Stats and progress charts are part of Plus.")} />}
          {open && (<>
          <div className="row" style={{ gap: 24 }}>
            <div className="stat">
              <span className="v">{ps.rating}</span>
              <span className="k">{t("Puzzle rating")}</span>
            </div>
            <div className="stat">
              <span className="v">
                {wins}/{botGames.length}
              </span>
              <span className="k">{t("Wins vs Sev")}</span>
            </div>
          </div>
          <div className="row" style={{ gap: 24 }}>
            <div className="stat">
              <span className="v">{ps.bestRush}</span>
              <span className="k">{t("Best rush")}</span>
            </div>
            <div className="stat">
              <span className="v">{prog.daily.best}</span>
              <span className="k">{t("Best daily streak")}</span>
            </div>
          </div>
          <AccuracyTrend />
          </>)}
        </div>
        <ChessComCard />
      </div>
      <div className="home-cards">
        <InsightsCard />
        <div className="card col home-recent">
          <div className="row" style={{ marginBottom: 8 }}>
            <h2 className="grow">{t("Recent games")}</h2>
            <button className="btn ghost" onClick={() => navigate("library")}>
              {t("See all")}
            </button>
          </div>
          {games.length === 0 ? (
            <div className="empty">
              <div className="art">
                <ArtClock size={56} />
              </div>
              <div className="title">{t("No games yet")}</div>
              <div>{t("Play Sev or import your chess.com games. Every game gets a free Stockfish review.")}</div>
              <div className="row">
                <button className="btn primary" onClick={() => navigate("play")}>
                  {t("Play Sev")}
                </button>
                <button className="btn" onClick={() => navigate("import")}>
                  {t("Import games")}
                </button>
              </div>
            </div>
          ) : (
            <div className="list">
              {games.slice(0, 6).map((g) => (
                <div key={g.id} className="list-item" onClick={() => navigate("analysis", { gameId: g.id })}>
                  <span className="src-tag">{SOURCE_TAG[g.source]}</span>
                  <div className="grow col" style={{ gap: 1, minWidth: 0 }}>
                    <span style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {g.white} vs {g.black}
                    </span>
                    <span className="faint small">
                      {new Date(g.date).toLocaleDateString()}
                      {g.opening ? ` · ${g.opening}` : ""}
                    </span>
                  </div>
                  {g.accuracy && g.userColor && <span className="pill">{g.accuracy[g.userColor].toFixed(0)}%</span>}
                  {resultPill(g.result, g.userColor)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );

  return (
    <div className={`page home3${enter ? " enter" : ""}`}>
      <div className="home3-grid">
        <div className="home3-main">
          <h1 className="hello">
            <Marked text={greet} />
          </h1>
          <div className="sub">{t("A lesson, a puzzle and a game. About 25 minutes.")}</div>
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
          <div className="three">
            {lessonCard}
            {mobile ? (
              <div className="prow">
                {puzzleCard}
                {sevCard}
              </div>
            ) : (
              <>
                {puzzleCard}
                {sevCard}
              </>
            )}
          </div>
          {weekStrip}
          {coursesRow}
          {mobile && upNext}
        </div>
        <aside className="home3-side">
          {ratingCard}
          {earnedCard}
          {!mobile && upNext}
          {!mobile && <AdSlot kind="side" />}
        </aside>
      </div>
      {below}
      {mobile && <AdSlot kind="banner" />}
    </div>
  );
}
