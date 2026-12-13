import { setMusicBlock } from "../lib/music.ts";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { activeLiveGame, subscribeLive } from "../lib/online.ts";
import { Chess } from "../lib/chess.ts";
import Board from "../components/Board.tsx";
import PuzzleRunner from "../components/PuzzleRunner.tsx";
import { Icon } from "../components/icons.tsx";
import { Burst, LEVEL_ART } from "../components/art/index.tsx";
import { navigate } from "../lib/nav.ts";
import { puzzleStore } from "../lib/store.ts";
import { playSound } from "../lib/sound.ts";
import {
  courseStore,
  loadCourses,
  markLesson,
  LEVELS,
  LEVEL_COLOR,
  LEVEL_LABEL,
  levelStats,
  nextLesson,
  courseSkipped,
  type Course,
  type Lesson,
} from "../lib/courses.ts";
import { addXp, checkAchievements, XP } from "../lib/progress.ts";
import { FocusButton, FocusLayout, MoveBar, useFocusLeaveOnUnmount, useFocusMode } from "../components/FocusLayout.tsx";
import { t } from "../lib/i18n.ts";
import { playStore } from "../lib/store.ts";
import { useUnlocked } from "../lib/plus.ts";
import { PlusCard } from "../components/Plus.tsx";
import { AdSlot } from "../components/Ads.tsx";
import { useIsMobile } from "../lib/mobile.ts";

type Step = "video" | "summary" | "practice" | "exam";
const STEPS: { id: Step; label: string }[] = [
  { id: "video", label: t("1 · Watch") },
  { id: "summary", label: t("2 · Key points") },
  { id: "practice", label: t("3 · Practice") },
  { id: "exam", label: t("4 · Exam") },
];

export default function Courses({ lessonId }: { lessonId?: string }) {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [open, setOpen] = useState<string | null>(lessonId ?? null);
  const { progress, filter } = courseStore.use();
  const skill = playStore.use().skill;
  const mobile = useIsMobile();

  useEffect(() => {
    void loadCourses().then((c) => {
      setCourses(c);
      checkAchievements();
    });
  }, []);

  if (!courses)
    return (
      <div className="page row">
        <span className="spinner" /> {t("Loading courses…")}
      </div>
    );

  const all = courses.flatMap((c) => c.lessons.map((l) => ({ c, l })));
  const found = open ? all.find((x) => x.l.id === open) : null;
  if (found) {
    const idx = all.indexOf(found);
    const nextL = all[idx + 1];
    return (
      <LessonView
        key={found.l.id}
        course={found.c}
        lesson={found.l}
        onBack={() => setOpen(null)}
        onNext={nextL ? () => setOpen(nextL.l.id) : undefined}
      />
    );
  }

  const total = all.length;
  const passed = all.filter((x) => progress[x.l.id]?.passed).length;
  const next = nextLesson(courses, skill);
  const levels = filter === "All" ? LEVELS : [filter];

  return (
    <div className="page" style={{ maxWidth: 1240 }}>
      <div className="page-head">
        <span className="sec-icon" style={{ "--sec": "var(--c-courses)" } as React.CSSProperties}>
          <Icon.book />
        </span>
        <div className="grow">
          <h1>
            <span className="mark">{t("Courses")}</span>
          </h1>
          <div className="muted">
            {t("{length} courses · {total} lessons. Watch, read the key points, practise on the board, pass the exam.", { length: courses.length, total })}
          </div>
        </div>
        <div className="stat hide-phone" style={{ alignItems: "flex-end" }}>
          <span className="v">
            {passed}/{total}
          </span>
          <span className="k">{t("Lessons passed")}</span>
        </div>
      </div>

      <div className="level-filter">
        {(["All", ...LEVELS] as const).map((lv) => (
          <button
            key={lv}
            className={`level-chip ${filter === lv ? "on" : ""}`}
            style={{ "--lv": lv === "All" ? "var(--c-courses)" : LEVEL_COLOR[lv] } as React.CSSProperties}
            onClick={() => courseStore.set({ filter: lv })}
          >
            {lv !== "All" && <span className="lv-dot" />}
            {lv === "All" ? t("All levels") : t(LEVEL_LABEL[lv])}
          </button>
        ))}
      </div>

      {next && filter === "All" && (
        <div
          className="continue-card"
          style={{ "--lv": LEVEL_COLOR[next.course.level] } as React.CSSProperties}
          onClick={() => setOpen(next.lesson.id)}
        >
          <img src={`https://i.ytimg.com/vi/${next.lesson.video.id}/mqdefault.jpg`} alt="" />
          <div className="col grow" style={{ gap: 4, minWidth: 0 }}>
            <span className="eyebrow">{t("Continue learning · {level}", { level: t(LEVEL_LABEL[next.course.level]) })}</span>
            <span className="title">{next.lesson.title}</span>
            <span className="muted small">{next.course.title}</span>
          </div>
          <button className="btn primary">
            {t("Start")} <Icon.next />
          </button>
        </div>
      )}

      {levels.map((lv) => {
        const st = levelStats(courses, lv);
        const list = courses.filter((c) => c.level === lv);
        if (!list.length) return null;
        return (
          <section key={lv} className="level-section" style={{ "--lv": LEVEL_COLOR[lv] } as React.CSSProperties}>
            <div className="level-head">
              <span
                className={`badge ${st.complete ? "earned" : ""}`}
                title={st.complete ? t("{0} badge earned", { 0: lv }) : t("Pass every {0} exam to earn this badge", { 0: lv })}
              >
                <Icon.trophy />
              </span>
              {LEVEL_ART[lv] && <span className="level-art" aria-hidden>{LEVEL_ART[lv]({ size: 44 })}</span>}
              <div className="grow">
                <h2>
                  <span className="lv-dot" />
                  {t(LEVEL_LABEL[lv])}
                </h2>
                <div className="muted small">
                  {t("{count, plural, one {# course} other {# courses}} · {passed}/{total} lessons passed", { count: list.length, passed: st.passed, total: st.total })}{st.complete ? t(" · Badge earned") : ""}
                </div>
              </div>
              <div className="level-bar hide-phone">
                <div style={{ width: `${(st.passed / Math.max(1, st.total)) * 100}%` }} />
              </div>
            </div>
            <div className="course-grid">
              {list.map((c) => {
                const done = c.lessons.filter((l) => progress[l.id]?.passed).length;
                const skipped = courseSkipped(c.id, skill) && done < c.lessons.length;
                return (
                  <div key={c.id} className={`course-card${skipped ? " skipped" : ""}`} data-course={c.id} data-skipped={skipped ? "1" : undefined}>
                    <div className="row">
                      <h3 className="grow">{c.title}</h3>
                      {skipped ? (
                        <span className="pill skip-pill">{t("Skipped: at your level")}</span>
                      ) : (
                        <span className={`pill ${done === c.lessons.length ? "win" : ""}`}>
                          {done}/{c.lessons.length}
                        </span>
                      )}
                    </div>
                    <div className="muted small" style={{ lineHeight: 1.45 }}>
                      {c.description}
                    </div>
                    <div className="mini-bar">
                      <div style={{ width: `${(done / c.lessons.length) * 100}%` }} />
                    </div>
                    <div className="lesson-list">
                      {c.lessons.map((l, k) => {
                        const pr = progress[l.id];
                        return (
                          <button key={l.id} className="lesson-row" onClick={() => setOpen(l.id)}>
                            <span className={`dotnum ${pr?.passed ? "done" : skipped ? "skip" : pr?.watched ? "started" : ""}`}>{pr?.passed ? "✓" : skipped ? "–" : k + 1}</span>
                            <span className="grow">{l.title}</span>
                            <span className="faint small">{t("{minutes} min", { minutes: l.video.minutes })}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      {mobile && <AdSlot kind="banner" />}
    </div>
  );
}

function LessonView({ course, lesson, onBack, onNext }: { course: Course; lesson: Lesson; onBack: () => void; onNext?: () => void }) {
  const [step, setStep] = useState<Step>("video");
  // the lesson video has its own sound: no lobby music while it's on screen
  useEffect(() => {
    setMusicBlock("video", step === "video");
    return () => setMusicBlock("video", false);
  }, [step]);
  const pr = courseStore.use().progress[lesson.id] ?? {};
  // v1.9.0 Plus: the video and its practice stay free; key points (our own summary) and the exam are Plus
  const open = useUnlocked();
  // v1.9.1: no exams during a live game
  const liveGame = useSyncExternalStore(subscribeLive, activeLiveGame);
  const go = (s: Step) => {
    if (step === "video") markLesson(lesson.id, { watched: true });
    if (step === "summary") markLesson(lesson.id, { read: true });
    setStep(s);
  };
  const order = STEPS.map((s) => s.id);
  const nextStep = order[order.indexOf(step) + 1];

  return (
    <div className="page" style={{ maxWidth: 1100 }}>
      <div className="row" style={{ marginBottom: 12 }}>
        <button className="btn ghost" onClick={onBack}>
          <Icon.prev /> {course.title}
        </button>
      </div>
      <h1>{lesson.title}</h1>
      <div className="muted small" style={{ marginBottom: 14 }}>
        {t("{title} · by {author}", { title: lesson.video.title, author: lesson.video.author })}
      </div>
      <div className="seg" style={{ display: "flex", marginBottom: 16 }}>
        {STEPS.map((s) => (
          <button key={s.id} className={step === s.id ? "on" : ""} style={{ flex: 1 }} onClick={() => go(s.id)}>
            {s.label}
            {s.id === "practice" && pr.practiced ? " ✓" : ""}
            {s.id === "exam" && pr.passed ? " ✓" : ""}
          </button>
        ))}
      </div>

      {step === "video" && (
        <div className="col" style={{ gap: 12 }}>
          <div className="video-frame">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${lesson.video.id}?rel=0&modestbranding=1`}
              title={lesson.video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <div className="row">
            <span className="faint small grow">{t("Video by {author}, streamed from YouTube (needs internet). Everything else works offline.", { author: lesson.video.author })}</span>
            <a className="btn" href={`https://www.youtube.com/watch?v=${lesson.video.id}`} target="_blank" rel="noreferrer">
              {t("Open on YouTube")}
            </a>
          </div>
        </div>
      )}

      {step === "summary" && !open && <PlusCard reason="feature" title={t("Key points and exams are part of Plus")} />}
      {step === "exam" && !open && <PlusCard reason="feature" title={t("Key points and exams are part of Plus")} />}
      {step === "summary" && open && (
        <div className="card col" style={{ gap: 12 }}>
          <div className="key-idea">{lesson.keyIdea}</div>
          <ul className="summary-list">
            {lesson.summary.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
          <div className="faint small">
            {lesson.basis === "chapters" ? t("Key points follow the video's chapters.") : t("Summary written from the video's transcript.")}
          </div>
        </div>
      )}

      {step === "practice" && (
        <Practice
          lesson={lesson}
          onDone={() => {
            if (!courseStore.get().progress[lesson.id]?.practiced) addXp("practice", XP.practice, true);
            markLesson(lesson.id, { practiced: true });
          }}
        />
      )}

      {step === "exam" && open && liveGame && (
        <div className="card col live-lock" style={{ gap: 10 }}>
          <h3>{t("Finish your game first")}</h3>
          <button className="btn primary" onClick={() => navigate("online", { gameId: liveGame })}>
            {t("Back to your game")}
          </button>
        </div>
      )}
      {step === "exam" && open && !liveGame && <Exam lesson={lesson} onNext={onNext} />}

      {nextStep && (
        <div className="row" style={{ justifyContent: "flex-end", marginTop: 16 }}>
          <button className="btn primary big" onClick={() => go(nextStep)}>
            {t("Next:")} {STEPS.find((s) => s.id === nextStep)!.label.split("· ")[1]} <Icon.next />
          </button>
        </div>
      )}
    </div>
  );
}

/** the lesson board in focus mode (board + a one-line goal), or just the board */
function FocusOrInline({ on, label, children }: { on: boolean; label: React.ReactNode; children: React.ReactElement }) {
  return on ? <FocusLayout board={children} moveBar={<MoveBar label={label} />} /> : children;
}

function Practice({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const focus = useFocusMode();
  useFocusLeaveOnUnmount();
  const p = lesson.practice;
  const rating = puzzleStore.get().rating;
  const [finished, setFinished] = useState<string | null>(null);
  const [findState, setFindState] = useState<"try" | "ok" | "wrong">("try");
  const [fen, setFen] = useState(p.type === "puzzles" ? "" : p.fen);

  if (p.type === "puzzles") {
    return (
      <div className="card col" style={{ gap: 12 }}>
        <div className="muted">{t("Solve these puzzles. They use the ideas from the lesson.")}</div>
        {finished ? (
          <div className="puzzle-status ok">
            <Burst />
            <span className="big">{finished}</span>
          </div>
        ) : (
          <PuzzleRunner
            themes={p.themes}
            count={p.count}
            maxRating={p.maxRating}
            target={Math.min(rating, p.maxRating)}
            onDone={(n) => {
              onDone();
              setFinished(`Practice complete: ${n}/${p.count} solved on the first try. Now take the exam!`);
            }}
          />
        )}
      </div>
    );
  }

  const orient = p.side === "w" ? "white" : "black";
  const startGame = (startFen: string) => {
    onDone();
    navigate("play", { fen: startFen, coach: p.type === "game" ? p.coach : "generic", lesson: lesson.id, elo: p.elo, color: p.side });
  };

  return (
    <div className="card col" style={{ gap: 12 }}>
      <div className="lesson-board-wrap">
        <div className={focus ? "" : "lesson-board"}>
          <FocusOrInline
            on={focus}
            label={p.type === "find" ? (findState === "ok" ? t("Found it") : findState === "wrong" ? t("Not this time") : p.goal) : p.goal}
          >
          <Board
            fen={fen}
            orientation={orient}
            movable={p.type === "find" && findState === "try" ? orient : null}
            onMove={(from, to, promo) => {
              if (p.type !== "find") return;
              const uci = from + to + (promo ?? "");
              if (p.best.includes(uci)) {
                const c = new Chess(fen);
                c.move({ from, to, promotion: promo });
                setFen(c.fen());
                setFindState("ok");
                playSound("correct");
              } else {
                setFindState("wrong");
                playSound("wrong");
                setTimeout(() => setFindState("try"), 900);
              }
            }}
          />
          </FocusOrInline>
        </div>
        <div className="col" style={{ gap: 10, flex: 1, minWidth: 220 }}>
          <div className="row">
            <span className="label grow">{p.type === "find" ? t("Find the move") : t("Guided game")}</span>
            <FocusButton />
          </div>
          <div style={{ lineHeight: 1.5 }}>{p.goal}</div>
          {p.line && <div className="faint small">{t("Position after {line}", { line: p.line })}</div>}
          {p.type === "find" && findState === "wrong" && <div className="error">{t("Not this time. Look again!")}</div>}
          {p.type === "find" && findState === "ok" && (
            <div className="puzzle-status ok">
              <span className="big">{t("Correct! That's the lesson's idea.")}</span>
            </div>
          )}
          {(p.type === "game" || findState === "ok") && (
            <button className="btn primary big" onClick={() => startGame(fen)}>
              <Icon.play /> {p.type === "game" ? t("Start guided game") : t("Play it out vs the bot")}
            </button>
          )}
          <div className="faint small">
            {t("The bot (Elo {elo}) talks you through the game and comments on your moves using the ideas from this lesson.", { elo: p.elo })}
          </div>
        </div>
      </div>
    </div>
  );
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = arr.slice();
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Exam({ lesson, onNext }: { lesson: Lesson; onNext?: () => void }) {
  const [attempt, setAttempt] = useState(1);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const qs = useMemo(
    () =>
      lesson.exam.map((q, qi) => ({
        ...q,
        order: shuffle(
          q.options.map((_, i) => i),
          attempt * 31 + qi * 7 + lesson.id.length,
        ),
      })),
    [lesson, attempt],
  );
  const score = qs.filter((q, i) => answers[i] === q.answer).length;
  const pct = score / qs.length;
  const pass = pct >= 0.8;

  const submit = () => {
    setSubmitted(true);
    const prev = courseStore.get().progress[lesson.id]?.best ?? 0;
    const wasPassed = !!courseStore.get().progress[lesson.id]?.passed;
    markLesson(lesson.id, { best: Math.max(prev, pct), passed: wasPassed || pass, ...(pass && !wasPassed ? { passedAt: Date.now() } : {}) });
    if (pass && !wasPassed) addXp("exam", XP.exam, true);
    playSound(pass ? "correct" : "wrong");
  };

  return (
    <div className="card col" style={{ gap: 16 }}>
      <div className="muted">{t("Answer from what the video taught. You pass with {need} out of {count} (80%).", { need: Math.ceil(qs.length * 0.8), count: qs.length })}</div>
      {qs.map((q, i) => (
        <div key={i} className="col" style={{ gap: 6 }}>
          <div style={{ fontWeight: 700 }}>
            {i + 1}. {q.q}
          </div>
          {q.order.map((oi) => {
            const chosen = answers[i] === oi;
            const cls = submitted ? (oi === q.answer ? "correct" : chosen ? "wrong" : "") : chosen ? "chosen" : "";
            return (
              <button key={oi} className={`exam-opt ${cls}`} disabled={submitted} onClick={() => setAnswers({ ...answers, [i]: oi })}>
                {q.options[oi]}
              </button>
            );
          })}
        </div>
      ))}
      {!submitted ? (
        <button className="btn primary big" disabled={Object.keys(answers).length < qs.length} onClick={submit}>
          {t("Submit exam")}
        </button>
      ) : (
        <div className={`puzzle-status ${pass ? "ok" : "fail"}`}>
          {pass ? <Burst /> : <span className="state-icon"><Icon.book /></span>}
          <div className="col grow" style={{ gap: 4 }}>
            <span className="big">
              {score}/{qs.length} · {pass ? t("Passed!") : t("Not passed yet")}
            </span>
            <span className="small">{pass ? t("Great job, this lesson is complete.") : t("Rewatch the video or reread the key points, then try again.")}</span>
          </div>
          {pass && onNext ? (
            <button className="btn primary" onClick={onNext}>
              {t("Next lesson")}
            </button>
          ) : (
            <button
              className="btn"
              onClick={() => {
                setAttempt((a) => a + 1);
                setAnswers({});
                setSubmitted(false);
              }}
            >
              {t("Retake")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
