import { Icon } from "../components/icons.tsx";
import { resultPill } from "../components/common.tsx";
import { navigate } from "../lib/nav.ts";
import { gamesStore, playStore, puzzleStore } from "../lib/store.ts";
import { MyEloCard, ChessComCard, InsightsCard } from "../components/ProfileCards.tsx";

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
        <line x1={0} x2={w} y1={y(avg)} y2={y(avg)} stroke="#4a505a" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
        <path d={d + ` L${w},${h} L0,${h} Z`} fill="rgba(91,155,213,0.15)" />
        <path d={d} fill="none" stroke="#5b9bd5" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

export default function Home() {
  const { games } = gamesStore.use();
  const ps = puzzleStore.use();
  const play = playStore.use();
  const botGames = games.filter((g) => g.source === "bot");
  const wins = botGames.filter((g) => g.result !== "1/2-1/2" && (g.result === "1-0") === (g.userColor === "w")).length;
  const hour = new Date().getHours();
  const greet = hour < 5 ? "Late night chess" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const tiles = [
    {
      title: "Courses",
      text: "Video lessons → key points → practice → exam. Openings, tactics, mates, strategy, endgames.",
      icon: Icon.book,
      color: "#81b64c",
      go: () => navigate("courses"),
    },
    {
      title: "Play Sev",
      text: `One human-like bot, any Elo from 400 to 3000. It chats and comments on your moves. Next: ${play.elo}.`,
      icon: Icon.play,
      color: "#3aa39a",
      go: () => navigate("play"),
    },
    {
      title: "Puzzles",
      text: `39,000 real puzzles. Your rating: ${ps.rating}. Try Rush or Streak.`,
      icon: Icon.puzzle,
      color: "#e6912c",
      go: () => navigate("puzzles"),
    },
    {
      title: "Openings trainer",
      text: "Memorise all 3,800+ book openings with spaced repetition.",
      icon: Icon.target,
      color: "#a77fd6",
      go: () => navigate("learn"),
    },
  ];

  return (
    <div className="page">
      <h1>{greet}</h1>
      <div className="muted">Learn, play and review: everything runs on your device.</div>

      <div className="home-grid">
        {tiles.map((t) => (
          <div key={t.title} className="tile" onClick={t.go}>
            <div className="ico" style={{ background: t.color + "26", color: t.color }}>
              <t.icon />
            </div>
            <h3>{t.title}</h3>
            <p>{t.text}</p>
          </div>
        ))}
      </div>

      <div className="home-cards">
        <MyEloCard />
        <ChessComCard />
        <InsightsCard />
      </div>

      <div className="home-bottom">
        <div className="card">
          <div className="row" style={{ marginBottom: 8 }}>
            <h2 className="grow">Recent games</h2>
            <button className="btn ghost" onClick={() => navigate("library")}>
              See all
            </button>
          </div>
          {games.length === 0 ? (
            <div className="muted" style={{ padding: "18px 4px" }}>
              No games yet. Play a bot or import your chess.com games to get started.
            </div>
          ) : (
            <div className="list">
              {games.slice(0, 6).map((g) => (
                <div key={g.id} className="list-item" onClick={() => navigate("analysis", { gameId: g.id })}>
                  <span style={{ fontSize: 17 }}>{g.source === "bot" ? "🤖" : g.source === "chess.com" ? "♟" : g.source === "lichess" ? "🐴" : "📄"}</span>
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
        <div className="card col" style={{ gap: 16 }}>
          <h2>Your stats</h2>
          <div className="stat">
            <span className="v">{ps.rating}</span>
            <span className="k">Puzzle rating</span>
          </div>
          <div className="stat">
            <span className="v">
              {wins}/{botGames.length}
            </span>
            <span className="k">Wins vs bots</span>
          </div>
          <div className="row" style={{ gap: 24 }}>
            <div className="stat">
              <span className="v">{ps.bestRush}</span>
              <span className="k">Best rush</span>
            </div>
            <div className="stat">
              <span className="v">{ps.bestStreak}</span>
              <span className="k">Best streak</span>
            </div>
          </div>
          <AccuracyTrend />
        </div>
      </div>
    </div>
  );
}
