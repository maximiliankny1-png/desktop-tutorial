import { tx } from "./i18n.ts";
import { createStore } from "./store.ts";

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
export async function loadCourses(): Promise<Course[]> {
  if (!cache) cache = (await fetch("/courses.json").then((r) => r.json())).courses as Course[];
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

/** The lesson to continue with: the first unpassed lesson after the last one touched, else the first unpassed overall. */
export function nextLesson(courses: Course[]): { course: Course; lesson: Lesson; index: number } | null {
  const all = courses.flatMap((c) => c.lessons.map((l) => ({ course: c, lesson: l })));
  const { progress, lastLesson } = courseStore.get();
  const start = lastLesson ? all.findIndex((x) => x.lesson.id === lastLesson) : -1;
  if (start >= 0 && !progress[all[start].lesson.id]?.passed) return { ...all[start], index: start };
  for (let i = Math.max(0, start); i < all.length; i++) if (!progress[all[i].lesson.id]?.passed) return { ...all[i], index: i };
  for (let i = 0; i < all.length; i++) if (!progress[all[i].lesson.id]?.passed) return { ...all[i], index: i };
  return null;
}

export function levelStats(courses: Course[], level: Level) {
  const lessons = courses.filter((c) => c.level === level).flatMap((c) => c.lessons);
  const { progress } = courseStore.get();
  const passed = lessons.filter((l) => progress[l.id]?.passed).length;
  return { total: lessons.length, passed, complete: lessons.length > 0 && passed === lessons.length };
}
