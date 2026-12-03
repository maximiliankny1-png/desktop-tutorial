import { useEffect, useState } from "react";
import { progressStore, weekSummary, dailyStreak, dailySolvedToday, ACHIEVEMENTS, checkAchievements } from "../lib/progress.ts";
import { courseStore, coursesCached, loadCourses, nextLesson, type Course } from "../lib/courses.ts";
import { loadPuzzles } from "../lib/puzzles.ts";
import { isWeb } from "../lib/platform.ts";
import { Icon } from "../components/icons.tsx";
import { ArtBook, ArtFlame, ArtMedal, ArtTrophy, ArtClock, CountUp } from "../components/art/index.tsx";
import { resultPill } from "../components/common.tsx";
import { navigate } from "../lib/nav.ts";
import { gamesStore, playStore, puzzleStore, SOURCE_TAG } from "../lib/store.ts";
import { MyEloCard, ChessComCard, InsightsCard } from "../components/ProfileCards.tsx";
import { CAT_ICON } from "./Achievements.tsx";
import { enterHome, leaveHome } from "../lib/music.ts";
import { trainerStore } from "../components/OpeningTrainer.tsx";
import { currentLanguage, t } from "../lib/i18n.ts";

/** Your accuracy in reviewed games where we know which side you played. */
function AccuracyTrend() {
  const { games } = gamesStore.use();
  const pts = games
    .filter((g) => g.accuracy && g.userColor)
    .slice(0, 30)
    .reverse()
    .map((g) => g.accuracy![g.userColor!]);
  if (pts.length < 2)
    return <div className="faint small">{t("Review a few of your games to see your accuracy trend here.")}</div>;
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
        <line x1={0} x2={w} y1={y(avg)} y2={y(avg)} style={{ stroke: "var(--border-strong)" }} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
        <path d={d + ` L${w},${h} L0,${h} Z`} style={{ fill: "color-mix(in srgb, var(--accent) 14%, transparent)" }} />
        <path d={d} fill="none" style={{ stroke: "var(--accent)" }} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

/** Home's cards fade up only on the first open of the session */
let homeOpened = false;
export default function Home() {
  const [homeFirst] = useState(() => {
    const f = !homeOpened;
    homeOpened = true;
    return f;
  });
  const { games } = gamesStore.use();
  const ps = puzzleStore.use();
  const play = playStore.use();
  const prog = progressStore.use();
  const cs = courseStore.use();
  const [courses, setCourses] = useState<Course[] | null>(coursesCached());
  // Home is the only page with music: it fades in here and out as soon as Home closes
  useEffect(() => {
    enterHome();
    return () => leaveHome();
  }, []);
  useEffect(() => {
    void loadCourses().then((c) => {
      setCourses(c);
      checkAchievements();
    });
    // the apps read the puzzle file from disk; the website leaves it to the service worker so the first visit stays small
    if (!isWeb) void loadPuzzles();
  }, []);
  void cs;
  const botGames = games.filter((g) => g.source === "bot");
  const wins = botGames.filter((g) => g.result !== "1/2-1/2" && (g.result === "1-0") === (g.userColor === "w")).length;
  const hour = new Date().getHours();
  const greet = hour < 5 ? t("Late night chess") : hour < 12 ? t("Good morning") : hour < 18 ? t("Good afternoon") : t("Good evening");
  const next = courses ? nextLesson(courses) : null;
  const week = weekSummary();
  const streak = dailyStreak();
  const solvedToday = dailySolvedToday();
  const recentAch = ACHIEVEMENTS.filter((a) => prog.unlocked[a.id]).sort((a, b) => prog.unlocked[b.id] - prog.unlocked[a.id]).slice(0, 4);
  const allLessons = courses ? courses.reduce((n, c) => n + c.lessons.length, 0) : 0;
  const passedLessons = Object.values(cs.progress).filter((p) => p.passed).length;
  const maxDay = Math.max(10, ...week.perDay);
  const trainer = trainerStore.use();
  const openingsDue = Object.values(trainer.cards).filter((c) => c.due <= Date.now()).length;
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
    const verb = res === "won" ? t("Won") : res === "lost" ? t("Lost") : res === "draw" ? t("Drawn") : t("Played");
    const acc = g.accuracy && g.userColor ? ` · ${g.accuracy[g.userColor].toFixed(0)}% accuracy` : "";
    return { g, text: t("{result} in {moves}", { result: verb, moves }) + acc };
  })();

  return (
    <div className={`page home${homeFirst ? " home-enter" : ""}`}>
      <section className="home-head">
        <div className="home-hello">
          <h1>{greet}</h1>
          <div className="sub tnum">
            {t("Rating {n}", { n: play.rating ?? 1000 })}
            {streak ? t(" · {count, plural, one {#-day streak} other {#-day streak}}", { count: streak }) : ""}
          </div>
          {next ? (
            (() => {
              const k = next.course.lessons.indexOf(next.lesson);
              return (
                <div
                  className="next-up"
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate("courses", { lesson: next.lesson.id })}
                  onKeyDown={(e) => e.key === "Enter" && navigate("courses", { lesson: next.lesson.id })}
                >
                  <span className="kicker">
                    {passedLessons ? t("Next lesson") : t("First lesson")} · {next.course.title}
                  </span>
                  <h2>{next.lesson.title}</h2>
                  <span className="meta tnum">
                    <span className="dots" aria-hidden>
                      {next.course.lessons.slice(0, 8).map((l) => (
                        <i key={l.id} className={cs.progress[l.id]?.passed ? "done" : ""} />
                      ))}
                    </span>
                    {t("Lesson {k} of {length} · about {minutes} minutes", { k: k + 1, length: next.course.lessons.length, minutes: next.lesson.video.minutes })}
                  </span>
                  <button className="btn primary">{passedLessons ? t("Continue") : t("Start")}</button>
                  <span className="next-art" aria-hidden>
                    <ArtBook size={88} />
                  </span>
                </div>
              );
            })()
          ) : courses ? (
            <div className="next-up" role="button" tabIndex={0} onClick={() => navigate("courses")}>
              <span className="kicker">{t("Courses")}</span>
              <h2>{t("Every lesson passed")}</h2>
              <span className="meta">{t("All {allLessons} lessons done. Replay any course to refresh it.", { allLessons })}</span>
              <span className="next-art" aria-hidden>
                <ArtTrophy size={88} />
              </span>
            </div>
          ) : (
            <div className="next-up skeleton" />
          )}
        </div>

        <div className="home-rows">
          <button className="home-row" onClick={() => navigate("play")}>
            <span className="t">
              <b>{t("Play Sev")}</b>
              <span>{t("Human-like bot at {elo}", { elo: play.elo })}</span>
            </span>
            <span className="chev" aria-hidden>
              <Icon.next />
            </span>
          </button>
          <button className="home-row" onClick={() => navigate("puzzles", { tab: "daily" })}>
            <span className="t">
              <b>{t("Daily puzzle")}</b>
              <span>{solvedToday ? t("Solved today") : streak ? t("Keep your {count, plural, one {#-day streak} other {#-day streak}}", { count: streak }) : t("One new puzzle every day")}</span>
            </span>
            <span className="v">
              <CountUp id="puzzle-rating" value={ps.rating} art={streak ? <ArtFlame size={20} /> : <ArtMedal size={20} />} />
            </span>
          </button>
          <button className="home-row" onClick={() => navigate("learn")}>
            <span className="t">
              <b>{t("Openings due")}</b>
              <span>{openingsDue ? t("Lines to repeat today") : t("All caught up")}</span>
            </span>
            <span className="v">{openingsDue}</span>
          </button>
          <button className="home-row" onClick={() => (lastGame ? navigate("analysis", { gameId: lastGame.g.id }) : navigate("play"))}>
            <span className="t">
              <b>{t("Last game")}</b>
              <span>{lastGame ? lastGame.text : t("No games yet")}</span>
            </span>
            <span className="chev" aria-hidden>
              <Icon.next />
            </span>
          </button>
        </div>
      </section>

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
        <MyEloCard />
        <ChessComCard />
      </div>

      <div className="home-cards">
        <InsightsCard />
        <div className="card col" style={{ gap: 10 }}>
          <div className="row">
            <h2 className="grow">{t("Achievements")}</h2>
            <button className="btn ghost" onClick={() => navigate("achievements")}>
              {t("See all")}
            </button>
          </div>
          {recentAch.length ? (
            recentAch.map((a) => (
              <div key={a.id} className="row ach-mini">
                <span className="ach-icon" aria-hidden>
                  {(() => {
                    const I = CAT_ICON[a.cat];
                    return <I />;
                  })()}
                </span>
                <div className="col" style={{ gap: 0 }}>
                  <b>{a.title}</b>
                  <span className="faint small">{a.desc}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="empty" style={{ padding: 12 }}>
              <div className="art">
                <ArtTrophy size={56} />
              </div>
              <div>{t("Solve a puzzle or pass a lesson to unlock your first achievement.")}</div>
            </div>
          )}
        </div>
        <div className="card col" style={{ gap: 14 }}>
          <h2>{t("Your stats")}</h2>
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
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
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
  );
}
