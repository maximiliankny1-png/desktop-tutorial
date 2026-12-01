// XP, levels, daily puzzle streak, weekly activity and achievements.
import { createStore, gamesStore, playStore, puzzleStore, load } from "./store.ts";
import { courseStore, coursesCached, LEVELS, levelStats } from "./courses.ts";

export type Activity = "puzzle" | "daily" | "lesson" | "exam" | "practice" | "game" | "review" | "opening" | "coords";

export interface ProgressState {
  xp: number;
  log: { t: number; kind: Activity; xp: number; ok?: boolean }[];
  daily: { streak: number; best: number; lastSolved: string | null; solvedOn: string[] };
  unlocked: Record<string, number>;
  coordsBest: number;
  openingsLearned: number;
}

export const progressStore = createStore<ProgressState>("progress", {
  xp: 0,
  log: [],
  daily: { streak: 0, best: 0, lastSolved: null, solvedOn: [] },
  unlocked: {},
  coordsBest: 0,
  openingsLearned: 0,
});

// ---------------------------------------------------------------- toast bus
type Listener = (msg: string) => void;
const listeners = new Set<Listener>();
export function subscribeXp(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
const emit = (m: string) => listeners.forEach((l) => l(m));

// ---------------------------------------------------------------- levels
/** total XP needed to reach `level` (level 1 = 0 XP; each level needs 100 more than the previous step) */
export function xpForLevel(level: number): number {
  return 50 * (level - 1) * level;
}
export function levelInfo(xp: number) {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, into: xp - base, need: next - base, pct: (xp - base) / (next - base) };
}
export const LEVEL_TITLES = ["Pawn", "Pawn", "Knight", "Knight", "Bishop", "Bishop", "Rook", "Rook", "Queen", "Queen", "King"];
export function levelTitle(level: number) {
  return LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, level - 1)];
}

export const XP = {
  puzzle: 10,
  puzzleFail: 2,
  daily: 30,
  practice: 20,
  exam: 50,
  gameWin: 40,
  gameDraw: 25,
  gameLoss: 15,
  review: 15,
  opening: 5,
  coords: 1,
};

export function addXp(kind: Activity, xp: number, ok?: boolean) {
  const before = levelInfo(progressStore.get().xp).level;
  progressStore.set((s) => ({ xp: s.xp + xp, log: [...s.log.slice(-1999), { t: Date.now(), kind, xp, ok }] }));
  const after = levelInfo(progressStore.get().xp).level;
  if (after > before) emit(`⭐ Level up! You're now level ${after} (${levelTitle(after)})`);
  checkAchievements();
}

// ---------------------------------------------------------------- daily puzzle
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
function yesterday() {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/** current streak, accounting for a missed day */
export function dailyStreak(): number {
  const d = progressStore.get().daily;
  if (d.lastSolved === today() || d.lastSolved === yesterday()) return d.streak;
  return 0;
}
export function dailySolvedToday() {
  return progressStore.get().daily.lastSolved === today();
}
export function markDailySolved() {
  if (dailySolvedToday()) return;
  progressStore.set((s) => {
    const streak = s.daily.lastSolved === yesterday() ? s.daily.streak + 1 : 1;
    return { daily: { streak, best: Math.max(s.daily.best, streak), lastSolved: today(), solvedOn: [...s.daily.solvedOn.slice(-365), today()] } };
  });
  addXp("daily", XP.daily, true);
  emit(`🔥 Daily puzzle solved! Streak: ${progressStore.get().daily.streak} day${progressStore.get().daily.streak === 1 ? "" : "s"}`);
}

// ---------------------------------------------------------------- weekly summary
export function weekSummary() {
  const since = Date.now() - 7 * 86400000;
  const log = progressStore.get().log.filter((e) => e.t >= since);
  const count = (k: Activity, ok?: boolean) => log.filter((e) => e.kind === k && (ok === undefined || e.ok === ok)).length;
  const days = new Set(log.map((e) => new Date(e.t).toDateString())).size;
  const ratingHist = (playStore.get().ratingHistory ?? []).filter((h) => h.t >= since);
  const puzzleHist = puzzleStore.get().history.filter((h) => h.date >= since);
  const perDay: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86400000).toDateString();
    perDay.push(log.filter((e) => new Date(e.t).toDateString() === day).reduce((a, e) => a + e.xp, 0));
  }
  return {
    xp: log.reduce((a, e) => a + e.xp, 0),
    days,
    puzzles: puzzleHist.length,
    puzzlesSolved: puzzleHist.filter((h) => h.solved).length,
    puzzleDelta: puzzleHist.length ? puzzleHist[puzzleHist.length - 1].ratingAfter - (puzzleHist[0].ratingAfter - 0) : 0,
    lessons: count("exam", true),
    games: count("game"),
    eloDelta: ratingHist.length ? ratingHist[ratingHist.length - 1].r - (ratingHist[0].r - 0) : 0,
    reviews: count("review"),
    perDay,
  };
}

// ---------------------------------------------------------------- achievements
export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  check: () => boolean;
}

const solvedPuzzles = () => puzzleStore.get().history.filter((h) => h.solved).length + progressStore.get().daily.solvedOn.length;
const passedLessons = () => Object.values(courseStore.get().progress).filter((p) => p.passed).length;
const ratedWins = () => (playStore.get().ratingHistory ?? []).filter((h) => h.s === 1);
const reviewedGames = () => gamesStore.get().games.filter((g) => g.accuracy).length;
const levelDone = (lv: (typeof LEVELS)[number]) => {
  const c = coursesCached();
  return !!c && levelStats(c, lv).complete;
};

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-puzzle", title: "First steps", desc: "Solve your first puzzle", icon: "🧩", check: () => solvedPuzzles() >= 1 },
  { id: "puzzles-50", title: "Puzzle fan", desc: "Solve 50 puzzles", icon: "🧠", check: () => solvedPuzzles() >= 50 },
  { id: "puzzles-250", title: "Tactician", desc: "Solve 250 puzzles", icon: "⚡", check: () => solvedPuzzles() >= 250 },
  { id: "puzzle-1500", title: "Sharp eye", desc: "Reach a 1500 puzzle rating", icon: "🎯", check: () => puzzleStore.get().rating >= 1500 },
  { id: "puzzle-2000", title: "Tactics master", desc: "Reach a 2000 puzzle rating", icon: "🏹", check: () => puzzleStore.get().rating >= 2000 },
  { id: "rush-15", title: "Speed demon", desc: "Score 15+ in Puzzle Rush", icon: "⏱️", check: () => puzzleStore.get().bestRush >= 15 },
  { id: "daily-3", title: "Habit forming", desc: "3-day daily-puzzle streak", icon: "🔥", check: () => progressStore.get().daily.best >= 3 },
  { id: "daily-7", title: "On fire", desc: "7-day daily-puzzle streak", icon: "🔥", check: () => progressStore.get().daily.best >= 7 },
  { id: "daily-30", title: "Unstoppable", desc: "30-day daily-puzzle streak", icon: "🌋", check: () => progressStore.get().daily.best >= 30 },
  { id: "first-lesson", title: "Student", desc: "Pass your first lesson exam", icon: "📘", check: () => passedLessons() >= 1 },
  { id: "lessons-10", title: "Bookworm", desc: "Pass 10 lesson exams", icon: "📚", check: () => passedLessons() >= 10 },
  { id: "lessons-40", title: "Scholar", desc: "Pass 40 lesson exams", icon: "🎓", check: () => passedLessons() >= 40 },
  { id: "level-beginner", title: "Beginner badge", desc: "Pass every Beginner exam", icon: "🌱", check: () => levelDone("Beginner") },
  { id: "level-intermediate", title: "Intermediate badge", desc: "Pass every Intermediate exam", icon: "⚔️", check: () => levelDone("Intermediate") },
  { id: "level-skilled", title: "Skilled badge", desc: "Pass every Skilled exam", icon: "🧠", check: () => levelDone("Skilled") },
  { id: "level-master", title: "Master badge", desc: "Pass every Master exam", icon: "👑", check: () => levelDone("Master") },
  { id: "first-game", title: "Let's play", desc: "Finish a rated game against Sev", icon: "♟️", check: () => (playStore.get().ratingGames ?? 0) >= 1 },
  { id: "first-win", title: "First victory", desc: "Beat Sev in a rated game", icon: "🏆", check: () => ratedWins().length >= 1 },
  { id: "beat-1500", title: "Giant slayer", desc: "Beat Sev at 1500 or higher", icon: "🗡️", check: () => ratedWins().some((h) => h.opp >= 1500) },
  { id: "beat-2000", title: "Expert hunter", desc: "Beat Sev at 2000 or higher", icon: "🐉", check: () => ratedWins().some((h) => h.opp >= 2000) },
  { id: "elo-1200", title: "Climbing", desc: "Reach 1200 My Elo", icon: "📈", check: () => (playStore.get().rating ?? 0) >= 1200 },
  { id: "elo-1600", title: "Club strength", desc: "Reach 1600 My Elo", icon: "🏅", check: () => (playStore.get().rating ?? 0) >= 1600 },
  { id: "review-1", title: "Self-reflection", desc: "Review a game with Stockfish", icon: "🔍", check: () => reviewedGames() >= 1 },
  { id: "review-10", title: "Analyst", desc: "Review 10 games", icon: "🔬", check: () => reviewedGames() >= 10 },
  { id: "openings-25", title: "Theory buff", desc: "Learn 25 opening lines", icon: "📖", check: () => progressStore.get().openingsLearned >= 25 },
  { id: "openings-100", title: "Walking encyclopedia", desc: "Learn 100 opening lines", icon: "🗂️", check: () => progressStore.get().openingsLearned >= 100 },
  { id: "coords-20", title: "Eagle eye", desc: "Score 20+ in Board vision", icon: "🦅", check: () => progressStore.get().coordsBest >= 20 },
  { id: "level-5", title: "Rising star", desc: "Reach level 5", icon: "⭐", check: () => levelInfo(progressStore.get().xp).level >= 5 },
  { id: "level-10", title: "Veteran", desc: "Reach level 10", icon: "🌟", check: () => levelInfo(progressStore.get().xp).level >= 10 },
];

export function checkAchievements() {
  const got = progressStore.get().unlocked;
  const fresh: Achievement[] = [];
  for (const a of ACHIEVEMENTS) {
    if (got[a.id]) continue;
    try {
      if (a.check()) fresh.push(a);
    } catch {
      /* ignore */
    }
  }
  if (!fresh.length) return;
  const now = Date.now();
  progressStore.set((s) => ({ unlocked: { ...s.unlocked, ...Object.fromEntries(fresh.map((a) => [a.id, now])) } }));
  emit(`🏆 Achievement unlocked: ${fresh.map((a) => a.title).join(", ")}`);
}

/** reviewed-games data for "puzzles from my mistakes" */
export function reviewFor(id: string) {
  return load<{ review: import("./review.ts").GameReview; ucis: string[] } | null>("review:" + id, null);
}
