import { currentLanguage, tx } from "./i18n.ts";
import { createStore, playStore } from "./store.ts";
import { levelLessonsFor, placementStart } from "./placement.ts";

export type Level = "Beginner" | "Intermediate" | "Skilled" | "Master";
export const LEVELS: Level[] = ["Beginner", "Intermediate", "Skilled", "Master"];
/** level names as shown (translate with t() where displayed) */
export const LEVEL_LABEL: Record<Level, string> = { Beginner: tx("Beginner"), Intermediate: tx("Intermediate"), Skilled: tx("Skilled"), Master: tx("Master") };
export const LEVEL_COLOR: Record<Level, string> = {
  Beginner: "var(--lv-beginner)",
  Intermediate: "var(--lv-intermediate)",
  Skilled: "var(--lv-skilled)",
  Master: "var(--lv-master)",
};

export type Practice =
  | { type: "puzzles"; themes: string[]; count: number; maxRating: number }
  | { type: "game"; fen: string; line?: string; side: "w" | "b"; elo: number; coach: string; goal: string }
  | { type: "find"; fen: string; line?: string; side: "w" | "b"; best: string[]; elo: number; goal: string };

export interface Lesson {
  id: string;
  title: string;
  video: { id: string; title: string; author: string; minutes: number };
  summary: string[];
  keyIdea: string;
  practice: Practice;
  exam: { q: string; options: string[]; answer: number }[];
  /** "chapters": key points written from the video's chapters + description (no transcript available) */
  basis?: string;
}
export interface Course {
  id: string;
  title: string;
  level: Level;
  color?: string;
  description: string;
  lessons: Lesson[];
}

let cache: Course[] | null = null;
/** v1.10.1: exam questions and answer choices in the app's language. public/locales/exams/<lang>.json is keyed by
 *  lesson id: 10 entries { q, options } in the English order, so the answer index never moves. A question missing
 *  from the file (or a language without a file) stays English. */
export type ExamTranslations = Record<string, { q: string; options: string[] }[]>;
export function translateExams(courses: Course[], map: ExamTranslations): Course[] {
  for (const c of courses)
    for (const l of c.lessons) {
      const tr = map[l.id];
      l.exam = (l.exam || []).map((e, i) => {
        const t = tr?.[i];
        return t && t.options?.length === e.options.length ? { ...e, q: t.q || e.q, options: t.options.map((o, k) => o || e.options[k]) } : e;
      });
    }
  return courses;
}
export async function loadCourses(): Promise<Course[]> {
  if (!cache) {
    const courses = (await fetch("/courses.json").then((r) => r.json())).courses as Course[];
    const lang = currentLanguage();
    let map: ExamTranslations = {};
    if (lang !== "en") map = await fetch(`/locales/exams/${lang}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    cache = translateExams(courses, map);
  }
  return cache;
}
export function coursesCached(): Course[] | null {
  return cache;
}

export interface LessonProgress {
  watched?: boolean;
  read?: boolean;
  practiced?: boolean;
  best?: number; // best exam score (0..1)
  passed?: boolean;
  passedAt?: number;
}
export const courseStore = createStore<{ progress: Record<string, LessonProgress>; lastLesson: string | null; filter: Level | "All" }>(
  "courses",
  { progress: {}, lastLesson: null, filter: "All" },
);
export function markLesson(id: string, patch: Partial<LessonProgress>) {
  courseStore.set((s) => ({ progress: { ...s.progress, [id]: { ...s.progress[id], ...patch } }, lastLesson: id }));
}

/**
 * v1.9.0: where each course sits on the skill question's scale (lib/skill.ts: 100 Complete beginner, 400 Decent
 * chesser, 800 Knows the game, 1200 Intermediate, 1800 Advanced, 2100 Expert). Every course BELOW the player's answer
 * shows as "Skipped: at your level" (not a passed exam, no XP or badge) and the first course at their level is next.
 * Skips are worked out from the current answer every time, so changing the level in Settings moves them, and a lesson
 * that was really passed always stays passed. Skipped courses stay open; passing one counts normally.
 */
export const COURSE_SKILL: Record<string, number> = {
  "b-rules": 100,
  "b-tactics": 400,
  "b-openings": 400,
  "b-optraps": 400,
  "b-endgames": 400,
  "b-thinking": 400,
  "i-tactics": 800,
  "i-mates": 800,
  "i-attack": 800,
  "i-white": 800,
  "i-black": 800,
  "i-practical": 800,
  "i-pawns": 1200,
  "i-middlegame": 1200,
  "i-endings": 1200,
  "s-positional": 1800,
  "s-structures": 1800,
  "s-attack": 1800,
  "s-visual": 1800,
  "s-defence": 1800,
  "s-rooks": 1800,
  "s-tactics": 1800,
  "m-strategy": 2100,
  "m-endgames": 2100,
  "m-theory": 2100,
  "m-classics": 2100,
  "m-thinking": 2100,
};
/** this course is below the player's level (skill = the "How well do you play chess?" answer; none = nothing skipped) */
// v1.9.1 Part E: placement rounds DOWN to the start of a course (lib/placement.ts): the level is a point on the list
// of lessons; only whole courses before the course it falls in are skipped, never part of one, and a lower course
// that comes later in the list is never skipped past a course at the player's level.
export function courseSkipped(courseId: string, skill: number | undefined = playStore.get().skill, courses: Course[] | null = coursesCached()): boolean {
  if (skill == null) return false;
  if (!courses) return (COURSE_SKILL[courseId] ?? 0) < skill;
  const sizes = courses.map((c) => ({ id: c.id, lessons: c.lessons.length }));
  return placementStart(sizes, levelLessonsFor(sizes, COURSE_SKILL, skill)).skipped.includes(courseId);
}
/** passed, or skipped at the player's level */
export function lessonDone(courseId: string, lessonId: string, progress: Record<string, LessonProgress>, skill: number | undefined = playStore.get().skill): boolean {
  return !!progress[lessonId]?.passed || courseSkipped(courseId, skill);
}

/** The lesson to continue with: the first lesson not done after the last one touched, else the first not done overall.
 *  v1.9.0: courses below the player's level count as done here (skipped). */
export function nextLesson(courses: Course[], skill: number | undefined = playStore.get().skill): { course: Course; lesson: Lesson; index: number } | null {
  const all = courses.flatMap((c) => c.lessons.map((l) => ({ course: c, lesson: l })));
  const { progress, lastLesson } = courseStore.get();
  const done = (i: number) => lessonDone(all[i].course.id, all[i].lesson.id, progress, skill);
  const start = lastLesson ? all.findIndex((x) => x.lesson.id === lastLesson) : -1;
  if (start >= 0 && !done(start)) return { ...all[start], index: start };
  for (let i = Math.max(0, start); i < all.length; i++) if (!done(i)) return { ...all[i], index: i };
  for (let i = 0; i < all.length; i++) if (!done(i)) return { ...all[i], index: i };
  return null;
}

export function levelStats(courses: Course[], level: Level) {
  const lessons = courses.filter((c) => c.level === level).flatMap((c) => c.lessons);
  const { progress } = courseStore.get();
  const passed = lessons.filter((l) => progress[l.id]?.passed).length;
  return { total: lessons.length, passed, complete: lessons.length > 0 && passed === lessons.length };
}
