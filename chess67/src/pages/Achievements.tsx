import { useEffect, useState } from "react";
import { Icon } from "../components/icons.tsx";
import { ACH_CATEGORIES, ACH_CATEGORY_LABEL, ACHIEVEMENTS, checkAchievements, levelInfo, levelTitle, progressStore, type AchCategory } from "../lib/progress.ts";
import { loadCourses } from "../lib/courses.ts";
import { t } from "../lib/i18n.ts";

export const CAT_ICON: Record<AchCategory, () => JSX.Element> = {
  Learning: Icon.book,
  Puzzles: Icon.puzzle,
  Daily: Icon.calendar,
  Play: Icon.play,
  Review: Icon.analysis,
  Openings: Icon.target,
  "Board vision": Icon.grid,
  Milestones: Icon.trophy,
};

export default function Achievements() {
  const p = progressStore.use();
  const [, setTick] = useState(0);
  const [cat, setCat] = useState<AchCategory | "All">("All");
  useEffect(() => {
    // courses load async; re-render once they're in so course-based progress bars are right
    void loadCourses().then(() => {
      checkAchievements();
      setTick((tt) => tt + 1);
    });
  }, []);
  const lv = levelInfo(p.xp);
  const got = ACHIEVEMENTS.filter((a) => p.unlocked[a.id]).length;
  const cats = cat === "All" ? ACH_CATEGORIES : [cat];

  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <div className="page-head">
        <div className="grow">
          <h1>
            <span className="mark">{t("Achievements")}</span>
          </h1>
          <div className="muted">
            {t("{got} of {length} unlocked. Earn XP from puzzles, lessons, games, reviews and openings.", { got, length: ACHIEVEMENTS.length })}
          </div>
        </div>
      </div>
      <div className="card xp-card">
        <div className="xp-level">{lv.level}</div>
        <div className="col grow" style={{ gap: 6 }}>
          <div className="row">
            <b className="grow">
              {t("Level {level} · {levelTitle}", { level: lv.level, levelTitle: levelTitle(lv.level) })}
            </b>
            <span className="muted small tnum">{t("{xp} XP total", { xp: p.xp })}</span>
          </div>
          <div className="xp-bar">
            <div style={{ width: `${lv.pct * 100}%` }} />
          </div>
          <span className="faint small tnum">
            {t("{n} XP to level {n2}", { n: lv.need - lv.into, n2: lv.level + 1 })}
          </span>
        </div>
      </div>

      <div className="chip-row" role="tablist" aria-label={t("Category")}>
        {(["All", ...ACH_CATEGORIES] as const).map((c) => (
          <button key={c} role="tab" aria-selected={cat === c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      {cats.map((c) => {
        const list = ACHIEVEMENTS.filter((a) => a.cat === c);
        const done = list.filter((a) => p.unlocked[a.id]).length;
        const CatIcon = CAT_ICON[c];
        return (
          <section key={c} className="ach-section">
            <div className="section-title">
              <h2>{t(ACH_CATEGORY_LABEL[c])}</h2>
              <span className="faint small tnum">
                {done} / {list.length}
              </span>
            </div>
            <div className="ach-grid">
              {list.map((a) => {
                const tt = p.unlocked[a.id];
                let pr: [number, number] | null = null;
                if (!tt && a.progress) {
                  try {
                    pr = a.progress();
                  } catch {
                    pr = null;
                  }
                }
                return (
                  <div key={a.id} className={`ach ${tt ? "on" : ""}`}>
                    <span className="ach-icon" aria-hidden>
                      <CatIcon />
                    </span>
                    <div className="col grow" style={{ gap: 2, minWidth: 0 }}>
                      <b>{a.title}</b>
                      <span className="muted small">{a.desc}</span>
                      {tt && <span className="faint small">{t("Unlocked {n}", { n: new Date(tt).toLocaleDateString() })}</span>}
                      {pr && pr[0] > 0 && (
                        <div className="ach-progress" aria-label={t("{0} of {1}", { 0: pr[0], 1: pr[1] })}>
                          <div className="bar">
                            <div style={{ width: `${(pr[0] / pr[1]) * 100}%` }} />
                          </div>
                          <span className="faint small tnum">
                            {pr[0]}/{pr[1]}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
