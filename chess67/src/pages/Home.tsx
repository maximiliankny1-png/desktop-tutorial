import { useEffect, useState } from "react";
import { progressStore, levelInfo, levelTitle, weekSummary, dailyStreak, dailySolvedToday, ACHIEVEMENTS, checkAchievements } from "../lib/progress.ts";
import { courseStore, coursesCached, loadCourses, nextLesson, LEVEL_COLOR, type Course } from "../lib/courses.ts";
import { loadPuzzles } from "../lib/puzzles.ts";
import { isWeb } from "../lib/platform.ts";
import { Icon } from "../components/icons.tsx";
import { resultPill } from "../components/common.tsx";
import { navigate } from "../lib/nav.ts";
import { gamesStore, playStore, puzzleStore, SOURCE_TAG } from "../lib/store.ts";
import { MyEloCard, ChessComCard, InsightsCard } from "../components/ProfileCards.tsx";
import { CAT_ICON } from "./Achievements.tsx";

/** Your accuracy in reviewed games where we know which side you played. */
function AccuracyTrend() {
  const { games } = gamesStore.use();
  const pts = games
    .filter((g) => g.accuracy && g.userColor)
    .slice(0, 30)
    .reverse()
    .map((g) => g.accuracy![g.userColor!]);
  if (pts.length < 2)
    return <div className="faint small">Review a few of your games to see your accuracy trend here.</div>;
  const avg = pts.reduce((a, b) => a + b, 0) / pts.length;
  const w = 280;
  const h = 70;
  const x = (i: number) => (i / (pts.length - 1)) * w;
  const y = (v: number) => h - (v / 100) * h;
  const d = pts.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <div className="col" style={{ gap: 4 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="k label">Accuracy trend</span>
        <span className="small muted">avg {avg.toFixed(1)}%</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: 70 }} preserveAspectRatio="none">
        <line x1={0} x2={w} y1={y(avg)} y2={y(avg)} style={{ stroke: "var(--border-strong)" }} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
        <path d={d + ` L${w},${h} L0,${h} Z`} style={{ fill: "color-mix(in srgb, var(--accent) 14%, transparent)" }} />
        <path d={d} fill="none" style={{ stroke: "var(--accent)" }} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

export default function Home() {
  const { games } = gamesStore.use();
  const ps = puzzleStore.use();
  const play = playStore.use();
  const prog = progressStore.use();
  const cs = courseStore.use();
  const [courses, setCourses] = useState<Course[] | null>(coursesCached());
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
  const greet = hour < 5 ? "Late night chess" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const lv = levelInfo(prog.xp);
  const next = courses ? nextLesson(courses) : null;
  const week = weekSummary();
  const streak = dailyStreak();
  const solvedToday = dailySolvedToday();
  const recentAch = ACHIEVEMENTS.filter((a) => prog.unlocked[a.id]).sort((a, b) => prog.unlocked[b.id] - prog.unlocked[a.id]).slice(0, 4);
  const allLessons = courses ? courses.reduce((n, c) => n + c.lessons.length, 0) : 0;
  const passedLessons = Object.values(cs.progress).filter((p) => p.passed).length;
  const maxDay = Math.max(10, ...week.perDay);

  const tiles = [
    {
      title: "Daily puzzle",
      text: solvedToday ? `Solved ✓ · ${streak}-day streak` : streak ? `Keep your ${streak}-day streak alive` : "One new puzzle every day",
      icon: Icon.calendar,
      sec: "var(--c-puzzles)",
      badge: streak ? streak : null,
      go: () => navigate("puzzles", { tab: "daily" }),
    },
    {
      title: "Play Sev",
      text: `Human-like bot at ${play.elo} · My Elo ${play.rating ?? 1000}`,
      icon: Icon.play,
      sec: "var(--c-play)",
      badge: null,
      go: () => navigate("play"),
    },
    {
      title: "Puzzles",
      text: `Rating ${ps.rating} · themes, rush & streak`,
      icon: Icon.puzzle,
      sec: "var(--c-puzzles)",
      badge: null,
      go: () => navigate("puzzles"),
    },
    {
      title: "Openings",
      text: "Memorise every book line",
      icon: Icon.target,
      sec: "var(--c-openings)",
      badge: null,
      go: () => navigate("learn"),
    },
  ];

  return (
    <div className="page home">
      <div className="home-top">
        <div className="grow">
          <h1>{greet}</h1>
          <div className="muted">Learn, play and review. Everything runs on your device.</div>
        </div>
        <div className="level-pill" onClick={() => navigate("achievements")} title="Your level">
          <span className="lvl">{lv.level}</span>
          <div className="col" style={{ gap: 3, minWidth: 120 }}>
            <span className="small" style={{ fontWeight: 700 }}>
              {levelTitle(lv.level)} · {prog.xp} XP
            </span>
            <div className="xp-bar thin">
              <div style={{ width: `${lv.pct * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      {next ? (
        <div
          className="hero-card"
          style={{ "--lv": LEVEL_COLOR[next.course.level] } as React.CSSProperties}
          onClick={() => navigate("courses", { lesson: next.lesson.id })}
        >
          <div className="hero-thumb">
            <img src={`https://i.ytimg.com/vi/${next.lesson.video.id}/mqdefault.jpg`} alt="" />
            <span className="play-dot">▶</span>
          </div>
          <div className="col grow" style={{ gap: 6, minWidth: 0 }}>
            <span className="eyebrow">
              {passedLessons ? "Continue learning" : "Start learning"} · {next.course.level}
            </span>
            <span className="hero-title">{next.lesson.title}</span>
            <span className="muted small">
              {next.course.title} · {next.lesson.video.minutes} min video, key points, practice and a short exam
            </span>
            <div className="row" style={{ gap: 10, marginTop: 4 }}>
              <div className="xp-bar grow" style={{ maxWidth: 260 }}>
                <div style={{ width: `${(passedLessons / Math.max(1, allLessons)) * 100}%`, background: "var(--lv)" }} />
              </div>
              <span className="faint small">
                {passedLessons}/{allLessons} lessons
              </span>
            </div>
          </div>
          <div className="col hero-actions" style={{ gap: 8 }}>
            <button className="btn primary big">
              {passedLessons ? "Continue" : "Start"} <Icon.next />
            </button>
            <button
              className="btn ghost"
              onClick={(e) => {
                e.stopPropagation();
                navigate("courses");
              }}
            >
              All courses
            </button>
          </div>
        </div>
      ) : courses ? (
        <div className="hero-card done" onClick={() => navigate("courses")}>
          <span className="state-icon good">
            <Icon.cap />
          </span>
          <div className="col grow">
            <span className="hero-title">Every lesson passed!</span>
            <span className="muted">You've completed all {allLessons} lessons. Replay any course to refresh.</span>
          </div>
        </div>
      ) : (
        <div className="hero-card skeleton" />
      )}

      <div className="home-grid">
        {tiles.map((t) => (
          <button key={t.title} className="tile tile-row" onClick={t.go}>
            <span className="ico">
              <t.icon />
            </span>
            <span className="col grow" style={{ gap: 1, minWidth: 0 }}>
              <span className="tile-title">
                {t.title}
                {t.badge && (
                  <span className="streak-badge" aria-label={`${t.badge}-day streak`}>
                    <Icon.fire /> {t.badge}
                  </span>
                )}
              </span>
              <span className="tile-text">{t.text}</span>
            </span>
            <span className="chev" aria-hidden>
              <Icon.next />
            </span>
          </button>
        ))}
      </div>

      <div className="home-cards">
        <div className="card col" style={{ gap: 12 }}>
          <div className="row">
            <h2 className="grow">This week</h2>
            <span className="pill">{week.xp} XP</span>
          </div>
          <div className="week-bars">
            {week.perDay.map((v, i) => {
              const d = new Date(Date.now() - (6 - i) * 86400000);
              return (
                <div key={i} className="wb">
                  <div className="bar-track">
                    <div className="bar-fill" style={{ height: `${Math.max(v ? 8 : 0, (v / maxDay) * 100)}%` }} />
                  </div>
                  <span className="faint small">{d.toLocaleDateString(undefined, { weekday: "narrow" })}</span>
                </div>
              );
            })}
          </div>
          <div className="week-stats">
            <div>
              <b>{week.days}</b>
              <span>active days</span>
            </div>
            <div>
              <b>{week.puzzlesSolved}</b>
              <span>puzzles solved</span>
            </div>
            <div>
              <b>{week.lessons}</b>
              <span>lessons passed</span>
            </div>
            <div>
              <b>{week.games}</b>
              <span>games played</span>
            </div>
          </div>
          {week.xp === 0 && <div className="faint small">Nothing yet this week. A daily puzzle is a great 2-minute start.</div>}
        </div>
        <MyEloCard />
        <ChessComCard />
      </div>

      <div className="home-cards">
        <InsightsCard />
        <div className="card col" style={{ gap: 10 }}>
          <div className="row">
            <h2 className="grow">Achievements</h2>
            <button className="btn ghost" onClick={() => navigate("achievements")}>
              See all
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
                <Icon.trophy />
              </div>
              <div>Solve a puzzle or pass a lesson to unlock your first achievement.</div>
            </div>
          )}
        </div>
        <div className="card col" style={{ gap: 14 }}>
          <h2>Your stats</h2>
          <div className="row" style={{ gap: 24 }}>
            <div className="stat">
              <span className="v">{ps.rating}</span>
              <span className="k">Puzzle rating</span>
            </div>
            <div className="stat">
              <span className="v">
                {wins}/{botGames.length}
              </span>
              <span className="k">Wins vs Sev</span>
            </div>
          </div>
          <div className="row" style={{ gap: 24 }}>
            <div className="stat">
              <span className="v">{ps.bestRush}</span>
              <span className="k">Best rush</span>
            </div>
            <div className="stat">
              <span className="v">{prog.daily.best}</span>
              <span className="k">Best daily streak</span>
            </div>
          </div>
          <AccuracyTrend />
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="row" style={{ marginBottom: 8 }}>
          <h2 className="grow">Recent games</h2>
          <button className="btn ghost" onClick={() => navigate("library")}>
            See all
          </button>
        </div>
        {games.length === 0 ? (
          <div className="empty">
            <div className="art">
              <Icon.play />
            </div>
            <div className="title">No games yet</div>
            <div>Play Sev or import your chess.com games. Every game gets a free Stockfish review.</div>
            <div className="row">
              <button className="btn primary" onClick={() => navigate("play")}>
                Play Sev
              </button>
              <button className="btn" onClick={() => navigate("import")}>
                Import games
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
