import { useEffect, useMemo, useState } from "react";
import { Chess } from "chess.js";
import Board from "../components/Board.tsx";
import PuzzleRunner from "../components/PuzzleRunner.tsx";
import { Icon } from "../components/icons.tsx";
import { navigate } from "../lib/nav.ts";
import { createStore, puzzleStore } from "../lib/store.ts";
import { playSound } from "../lib/sound.ts";

export interface Lesson {
  id: string;
  title: string;
  video: { id: string; title: string; author: string; minutes: number };
  summary: string[];
  keyIdea: string;
  practice:
    | { type: "puzzles"; themes: string[]; count: number; maxRating: number }
    | { type: "game"; fen: string; line?: string; side: "w" | "b"; elo: number; coach: string; goal: string }
    | { type: "find"; fen: string; line?: string; side: "w" | "b"; best: string[]; elo: number; goal: string };
  exam: { q: string; options: string[]; answer: number }[];
}
export interface Course {
  id: string;
  title: string;
  level: string;
  color: string;
  description: string;
  lessons: Lesson[];
}

let cache: Course[] | null = null;
export async function loadCourses(): Promise<Course[]> {
  if (!cache) cache = (await fetch("/courses.json").then((r) => r.json())).courses as Course[];
  return cache;
}

export interface LessonProgress {
  watched?: boolean;
  read?: boolean;
  practiced?: boolean;
  best?: number; // best exam score (0..1)
  passed?: boolean;
}
export const courseStore = createStore<{ progress: Record<string, LessonProgress> }>("courses", { progress: {} });
export function markLesson(id: string, patch: Partial<LessonProgress>) {
  courseStore.set((s) => ({ progress: { ...s.progress, [id]: { ...s.progress[id], ...patch } } }));
}

type Step = "video" | "summary" | "practice" | "exam";
const STEPS: { id: Step; label: string }[] = [
  { id: "video", label: "1 · Watch" },
  { id: "summary", label: "2 · Key points" },
  { id: "practice", label: "3 · Practice" },
  { id: "exam", label: "4 · Exam" },
];

export default function Courses({ lessonId }: { lessonId?: string }) {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [open, setOpen] = useState<string | null>(lessonId ?? null);
  const { progress } = courseStore.use();

  useEffect(() => {
    void loadCourses().then(setCourses);
  }, []);

  if (!courses) return <div className="page row"><span className="spinner" /> Loading courses…</div>;

  const all = courses.flatMap((c) => c.lessons.map((l) => ({ c, l })));
  const found = open ? all.find((x) => x.l.id === open) : null;
  if (found) {
    const idx = all.indexOf(found);
    const nextL = all[idx + 1];
    return <LessonView course={found.c} lesson={found.l} onBack={() => setOpen(null)} onNext={nextL ? () => setOpen(nextL.l.id) : undefined} />;
  }

  const total = all.length;
  const passed = all.filter((x) => progress[x.l.id]?.passed).length;
  return (
    <div className="page">
      <div className="row" style={{ alignItems: "flex-end", marginBottom: 6 }}>
        <div className="grow">
          <h1>Courses</h1>
          <div className="muted">Watch a lesson, review the key points, practise it on the board, then pass the exam.</div>
        </div>
        <div className="stat" style={{ alignItems: "flex-end" }}>
          <span className="v">
            {passed}/{total}
          </span>
          <span className="k">Lessons passed</span>
        </div>
      </div>
      <div style={{ height: 6, background: "#2a2f37", borderRadius: 3, overflow: "hidden", margin: "10px 0 22px" }}>
        <div style={{ height: "100%", width: `${(passed / total) * 100}%`, background: "var(--accent)" }} />
      </div>
      <div className="col" style={{ gap: 18 }}>
        {courses.map((c) => {
          const done = c.lessons.filter((l) => progress[l.id]?.passed).length;
          return (
            <div key={c.id} className="card col" style={{ gap: 12, borderLeft: `4px solid ${c.color}` }}>
              <div className="row">
                <div className="grow">
                  <h2>{c.title}</h2>
                  <div className="muted small" style={{ marginTop: 3 }}>
                    {c.description}
                  </div>
                </div>
                <span className="pill">{c.level}</span>
                <span className={`pill ${done === c.lessons.length ? "win" : ""}`}>
                  {done}/{c.lessons.length}
                </span>
              </div>
              <div className="lesson-grid">
                {c.lessons.map((l, k) => {
                  const pr = progress[l.id];
                  return (
                    <div key={l.id} className="lesson-card" onClick={() => setOpen(l.id)}>
                      <img className="thumb" src={`https://i.ytimg.com/vi/${l.video.id}/mqdefault.jpg`} alt="" loading="lazy" />
                      <div className="col" style={{ gap: 2, padding: "8px 10px 10px" }}>
                        <span className="faint small">Lesson {k + 1} · {l.video.minutes} min</span>
                        <span style={{ fontWeight: 700 }}>{l.title}</span>
                        <span className="small" style={{ color: pr?.passed ? "var(--accent)" : "var(--faint)" }}>
                          {pr?.passed ? `✓ Passed (${Math.round((pr.best ?? 0) * 100)}%)` : pr?.watched ? "In progress" : "Not started"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LessonView({ course, lesson, onBack, onNext }: { course: Course; lesson: Lesson; onBack: () => void; onNext?: () => void }) {
  const [step, setStep] = useState<Step>("video");
  const pr = courseStore.use().progress[lesson.id] ?? {};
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
        {lesson.video.title} · by {lesson.video.author}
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
            <span className="faint small grow">Video by {lesson.video.author}, streamed from YouTube (needs internet). Everything else works offline.</span>
            <a className="btn" href={`https://www.youtube.com/watch?v=${lesson.video.id}`} target="_blank" rel="noreferrer">
              Open on YouTube
            </a>
          </div>
        </div>
      )}

      {step === "summary" && (
        <div className="card col" style={{ gap: 12 }}>
          <div className="key-idea">💡 {lesson.keyIdea}</div>
          <ul className="summary-list">
            {lesson.summary.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
          <div className="faint small">Summary written from the video's transcript.</div>
        </div>
      )}

      {step === "practice" && <Practice lesson={lesson} onDone={() => markLesson(lesson.id, { practiced: true })} />}

      {step === "exam" && <Exam lesson={lesson} onNext={onNext} />}

      {nextStep && (
        <div className="row" style={{ justifyContent: "flex-end", marginTop: 16 }}>
          <button className="btn primary big" onClick={() => go(nextStep)}>
            Next: {STEPS.find((s) => s.id === nextStep)!.label.split("· ")[1]} <Icon.next />
          </button>
        </div>
      )}
    </div>
  );
}

function Practice({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const p = lesson.practice;
  const rating = puzzleStore.get().rating;
  const [finished, setFinished] = useState<string | null>(null);
  const [findState, setFindState] = useState<"try" | "ok" | "wrong">("try");
  const [fen, setFen] = useState(p.type === "puzzles" ? "" : p.fen);

  if (p.type === "puzzles") {
    return (
      <div className="card col" style={{ gap: 12 }}>
        <div className="muted">Solve these puzzles. They use the ideas from the lesson.</div>
        {finished ? (
          <div className="puzzle-status ok">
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
        <div className="lesson-board">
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
        </div>
        <div className="col" style={{ gap: 10, flex: 1, minWidth: 220 }}>
          <span className="label">{p.type === "find" ? "Find the move" : "Guided game"}</span>
          <div style={{ lineHeight: 1.5 }}>{p.goal}</div>
          {p.line && <div className="faint small">Position after {p.line}</div>}
          {p.type === "find" && findState === "wrong" && <div className="error">Not this time. Look again!</div>}
          {p.type === "find" && findState === "ok" && (
            <div className="puzzle-status ok">
              <span className="big">Correct! That's the lesson's idea.</span>
            </div>
          )}
          {(p.type === "game" || findState === "ok") && (
            <button className="btn primary big" onClick={() => startGame(fen)}>
              <Icon.play /> {p.type === "game" ? "Start guided game" : "Play it out vs the bot"}
            </button>
          )}
          <div className="faint small">
            The bot (Elo {p.elo}) talks you through the game and comments on your moves using the ideas from this lesson.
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
    markLesson(lesson.id, { best: Math.max(prev, pct), passed: courseStore.get().progress[lesson.id]?.passed || pass });
    playSound(pass ? "correct" : "wrong");
  };

  return (
    <div className="card col" style={{ gap: 16 }}>
      <div className="muted">Answer from what the video taught. You pass with 4 out of 5 (80%).</div>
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
          Submit exam
        </button>
      ) : (
        <div className={`puzzle-status ${pass ? "ok" : "fail"}`}>
          <span style={{ fontSize: 30 }}>{pass ? "🎓" : "📚"}</span>
          <div className="col grow" style={{ gap: 4 }}>
            <span className="big">
              {score}/{qs.length} · {pass ? "Passed!" : "Not passed yet"}
            </span>
            <span className="small">{pass ? "Great job, this lesson is complete." : "Rewatch the video or reread the key points, then try again."}</span>
          </div>
          {pass && onNext ? (
            <button className="btn primary" onClick={onNext}>
              Next lesson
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
              Retake
            </button>
          )}
        </div>
      )}
    </div>
  );
}
