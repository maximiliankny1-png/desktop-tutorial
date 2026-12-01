import { useEffect } from "react";
import { Icon } from "../components/icons.tsx";
import { ACHIEVEMENTS, checkAchievements, levelInfo, levelTitle, progressStore } from "../lib/progress.ts";
import { loadCourses } from "../lib/courses.ts";

export default function Achievements() {
  const p = progressStore.use();
  useEffect(() => {
    void loadCourses().then(() => checkAchievements());
  }, []);
  const lv = levelInfo(p.xp);
  const got = ACHIEVEMENTS.filter((a) => p.unlocked[a.id]).length;
  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <div className="page-head">
        <span className="sec-icon" style={{ "--sec": "var(--c-courses)" } as React.CSSProperties}>
          <Icon.trophy />
        </span>
        <div className="grow">
          <h1>Achievements</h1>
          <div className="muted">
            {got} of {ACHIEVEMENTS.length} unlocked. Earn XP from puzzles, lessons, games, reviews and openings.
          </div>
        </div>
      </div>
      <div className="card xp-card">
        <div className="xp-level">{lv.level}</div>
        <div className="col grow" style={{ gap: 6 }}>
          <div className="row">
            <b className="grow">
              Level {lv.level} · {levelTitle(lv.level)}
            </b>
            <span className="muted small">{p.xp} XP total</span>
          </div>
          <div className="xp-bar">
            <div style={{ width: `${lv.pct * 100}%` }} />
          </div>
          <span className="faint small">
            {lv.need - lv.into} XP to level {lv.level + 1}
          </span>
        </div>
      </div>
      <div className="ach-grid">
        {ACHIEVEMENTS.map((a) => {
          const t = p.unlocked[a.id];
          return (
            <div key={a.id} className={`ach ${t ? "on" : ""}`}>
              <span className="ach-icon">{a.icon}</span>
              <div className="col" style={{ gap: 2 }}>
                <b>{a.title}</b>
                <span className="muted small">{a.desc}</span>
                {t && <span className="faint small">Unlocked {new Date(t).toLocaleDateString()}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
