// XP, levels, daily puzzle streak, weekly activity and achievements.
import { createStore, gamesStore, playStore, puzzleStore, load, type SavedGame } from "./store.ts";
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
  if (after > before) emit(`Level up: you're now level ${after} (${levelTitle(after)})`);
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
  emit(`Daily puzzle solved. Streak: ${progressStore.get().daily.streak} day${progressStore.get().daily.streak === 1 ? "" : "s"}`);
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
export type AchCategory = "Puzzles" | "Daily" | "Learning" | "Play" | "Review" | "Openings" | "Board vision" | "Milestones";
export const ACH_CATEGORIES: AchCategory[] = ["Learning", "Puzzles", "Daily", "Play", "Review", "Openings", "Board vision", "Milestones"];

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  cat: AchCategory;
  check: () => boolean;
  /** [current, goal] for a progress bar on countable achievements */
  progress?: () => [number, number];
}

const solvedPuzzles = () => puzzleStore.get().history.filter((h) => h.solved).length + progressStore.get().daily.solvedOn.length;
const lessonProgress = () => Object.values(courseStore.get().progress);
const passedLessons = () => lessonProgress().filter((p) => p.passed).length;
const perfectExams = () => lessonProgress().filter((p) => p.passed && (p.best ?? 0) >= 1).length;
const ratedHist = () => playStore.get().ratingHistory ?? [];
const ratedWins = () => ratedHist().filter((h) => h.s === 1);
const ratedGames = () => playStore.get().ratingGames ?? 0;
const reviewedGames = () => gamesStore.get().games.filter((g) => g.accuracy).length;
const importedGames = () => gamesStore.get().games.filter((g) => g.source !== "bot").length;
const botGames = () => gamesStore.get().games.filter((g) => g.source === "bot" && g.userColor);
const userWon = (g: SavedGame) => (g.result === "1-0" && g.userColor === "w") || (g.result === "0-1" && g.userColor === "b");
const botWins = () => botGames().filter(userWon);
/** number of full moves in a PGN (cheap: counts SAN tokens in the move text) */
const fullMoves = (pgn: string) => {
  const body = pgn.replace(/\[[^\]]*\]/g, "").replace(/\{[^}]*\}/g, "");
  const sans = body.split(/\s+/).filter((t) => /^[a-hNBRQKO]/.test(t));
  return Math.ceil(sans.length / 2);
};
const userAccuracy = (g: SavedGame) => (g.accuracy && g.userColor ? g.accuracy[g.userColor] : 0);
const winStreak = () => {
  let best = 0;
  let cur = 0;
  for (const h of ratedHist()) {
    cur = h.s === 1 ? cur + 1 : 0;
    best = Math.max(best, cur);
  }
  return best;
};
const activeDays = () => new Set(progressStore.get().log.map((e) => new Date(e.t).toDateString())).size;
const loggedAt = (kinds: Activity[], ok: boolean | undefined, hours: (h: number) => boolean) =>
  progressStore.get().log.some((e) => kinds.includes(e.kind) && (ok === undefined || e.ok === ok) && hours(new Date(e.t).getHours()));
const levelDone = (lv: (typeof LEVELS)[number]) => {
  const c = coursesCached();
  return !!c && levelStats(c, lv).complete;
};
const coursesDone = () => {
  const c = coursesCached();
  if (!c) return 0;
  const pr = courseStore.get().progress;
  return c.filter((x) => x.lessons.length > 0 && x.lessons.every((l) => pr[l.id]?.passed)).length;
};
const totalLessons = () => coursesCached()?.reduce((n, c) => n + c.lessons.length, 0) ?? 0;
const lvl = () => levelInfo(progressStore.get().xp).level;
const daily = () => progressStore.get().daily;

/** count-based achievement with a progress bar */
function count(id: string, cat: AchCategory, title: string, desc: string, cur: () => number, goal: number): Achievement {
  return { id, cat, title, desc, check: () => cur() >= goal, progress: () => [Math.min(cur(), goal), goal] };
}
const once = (id: string, cat: AchCategory, title: string, desc: string, check: () => boolean): Achievement => ({ id, cat, title, desc, check });

export const ACHIEVEMENTS: Achievement[] = [
  // Learning
  count("first-lesson", "Learning", "Student", "Pass your first lesson exam", passedLessons, 1),
  count("lessons-5", "Learning", "Getting serious", "Pass 5 lesson exams", passedLessons, 5),
  count("lessons-10", "Learning", "Bookworm", "Pass 10 lesson exams", passedLessons, 10),
  count("lessons-25", "Learning", "Study habit", "Pass 25 lesson exams", passedLessons, 25),
  count("lessons-40", "Learning", "Scholar", "Pass 40 lesson exams", passedLessons, 40),
  count("lessons-60", "Learning", "Professor", "Pass 60 lesson exams", passedLessons, 60),
  count("lessons-80", "Learning", "Library card", "Pass 80 lesson exams", passedLessons, 80),
  {
    id: "lessons-all",
    cat: "Learning",
    title: "Graduate",
    desc: "Pass every lesson in every course",
    check: () => totalLessons() > 0 && passedLessons() >= totalLessons(),
    progress: () => [Math.min(passedLessons(), totalLessons()), Math.max(1, totalLessons())],
  },
  count("perfect-1", "Learning", "Full marks", "Score 100% on a lesson exam", perfectExams, 1),
  count("perfect-10", "Learning", "Top of the class", "Score 100% on 10 lesson exams", perfectExams, 10),
  count("perfect-30", "Learning", "Valedictorian", "Score 100% on 30 lesson exams", perfectExams, 30),
  count("practice-10", "Learning", "Hands on", "Finish 10 lesson practice tasks", () => lessonProgress().filter((p) => p.practiced).length, 10),
  count("course-1", "Learning", "Course complete", "Pass every lesson in one course", coursesDone, 1),
  count("course-5", "Learning", "Well rounded", "Complete 5 courses", coursesDone, 5),
  count("course-12", "Learning", "Curriculum", "Complete 12 courses", coursesDone, 12),
  once("level-beginner", "Learning", "Beginner badge", "Pass every Beginner exam", () => levelDone("Beginner")),
  once("level-intermediate", "Learning", "Intermediate badge", "Pass every Intermediate exam", () => levelDone("Intermediate")),
  once("level-skilled", "Learning", "Skilled badge", "Pass every Skilled exam", () => levelDone("Skilled")),
  once("level-master", "Learning", "Master badge", "Pass every Master exam", () => levelDone("Master")),

  // Puzzles
  count("first-puzzle", "Puzzles", "First steps", "Solve your first puzzle", solvedPuzzles, 1),
  count("puzzles-10", "Puzzles", "Warming up", "Solve 10 puzzles", solvedPuzzles, 10),
  count("puzzles-50", "Puzzles", "Puzzle fan", "Solve 50 puzzles", solvedPuzzles, 50),
  count("puzzles-100", "Puzzles", "Centurion", "Solve 100 puzzles", solvedPuzzles, 100),
  count("puzzles-250", "Puzzles", "Tactician", "Solve 250 puzzles", solvedPuzzles, 250),
  count("puzzles-500", "Puzzles", "Pattern library", "Solve 500 puzzles", solvedPuzzles, 500),
  count("puzzles-1000", "Puzzles", "A thousand patterns", "Solve 1,000 puzzles", solvedPuzzles, 1000),
  once("puzzle-1400", "Puzzles", "Seeing more", "Reach a 1400 puzzle rating", () => puzzleStore.get().rating >= 1400),
  once("puzzle-1500", "Puzzles", "Sharp eye", "Reach a 1500 puzzle rating", () => puzzleStore.get().rating >= 1500),
  once("puzzle-1800", "Puzzles", "Combination artist", "Reach an 1800 puzzle rating", () => puzzleStore.get().rating >= 1800),
  once("puzzle-2000", "Puzzles", "Tactics master", "Reach a 2000 puzzle rating", () => puzzleStore.get().rating >= 2000),
  once("puzzle-2300", "Puzzles", "Calculator", "Reach a 2300 puzzle rating", () => puzzleStore.get().rating >= 2300),
  count("rush-10", "Puzzles", "Quick hands", "Score 10+ in Puzzle Rush", () => puzzleStore.get().bestRush, 10),
  count("rush-15", "Puzzles", "Speed demon", "Score 15+ in Puzzle Rush", () => puzzleStore.get().bestRush, 15),
  count("rush-25", "Puzzles", "Blur", "Score 25+ in Puzzle Rush", () => puzzleStore.get().bestRush, 25),
  count("rush-35", "Puzzles", "Lightning", "Score 35+ in Puzzle Rush", () => puzzleStore.get().bestRush, 35),
  count("streak-5", "Puzzles", "No slip-ups", "Solve 5 in a row in Puzzle Streak", () => puzzleStore.get().bestStreak, 5),
  count("streak-12", "Puzzles", "Steady nerves", "Solve 12 in a row in Puzzle Streak", () => puzzleStore.get().bestStreak, 12),
  count("streak-25", "Puzzles", "Untouchable", "Solve 25 in a row in Puzzle Streak", () => puzzleStore.get().bestStreak, 25),

  // Daily habit
  count("daily-3", "Daily", "Habit forming", "3-day daily-puzzle streak", () => daily().best, 3),
  count("daily-7", "Daily", "On fire", "7-day daily-puzzle streak", () => daily().best, 7),
  count("daily-14", "Daily", "Fortnight", "14-day daily-puzzle streak", () => daily().best, 14),
  count("daily-30", "Daily", "Unstoppable", "30-day daily-puzzle streak", () => daily().best, 30),
  count("daily-100", "Daily", "Century streak", "100-day daily-puzzle streak", () => daily().best, 100),
  count("daily-total-25", "Daily", "Regular", "Solve 25 daily puzzles in total", () => daily().solvedOn.length, 25),
  count("active-7", "Daily", "Week of chess", "Train on 7 different days", activeDays, 7),
  count("active-30", "Daily", "Month of chess", "Train on 30 different days", activeDays, 30),
  count("active-100", "Daily", "Lifer", "Train on 100 different days", activeDays, 100),
  once("early-bird", "Daily", "Early bird", "Solve a puzzle between 4 and 7 am", () => loggedAt(["puzzle", "daily"], true, (h) => h >= 4 && h < 7)),
  once("night-owl", "Daily", "Late night chess", "Finish a game between midnight and 4 am", () => loggedAt(["game"], undefined, (h) => h < 4)),

  // Play
  count("first-game", "Play", "Let's play", "Finish a rated game against Sev", ratedGames, 1),
  count("games-10", "Play", "Regular opponent", "Finish 10 rated games", ratedGames, 10),
  count("games-50", "Play", "Sparring partner", "Finish 50 rated games", ratedGames, 50),
  count("games-150", "Play", "Old rivals", "Finish 150 rated games", ratedGames, 150),
  count("first-win", "Play", "First victory", "Beat Sev in a rated game", () => ratedWins().length, 1),
  count("wins-10", "Play", "Winning habit", "Beat Sev 10 times in rated games", () => ratedWins().length, 10),
  count("wins-50", "Play", "Dominant", "Beat Sev 50 times in rated games", () => ratedWins().length, 50),
  once("first-draw", "Play", "Honours even", "Draw a rated game", () => ratedHist().some((h) => h.s === 0.5)),
  count("win-streak-3", "Play", "Hat-trick", "Win 3 rated games in a row", winStreak, 3),
  count("win-streak-5", "Play", "Rampage", "Win 5 rated games in a row", winStreak, 5),
  once("win-black", "Play", "Second mover", "Beat Sev with the black pieces", () => botWins().some((g) => g.userColor === "b")),
  once("win-mate", "Play", "Checkmate!", "Beat Sev by checkmate", () => botWins().some((g) => g.pgn.includes("#"))),
  once("win-fast", "Play", "Short and sweet", "Beat Sev in 25 moves or fewer", () => botWins().some((g) => fullMoves(g.pgn) <= 25)),
  once("long-game", "Play", "Marathon", "Finish a game of 80 moves or more", () => botGames().some((g) => fullMoves(g.pgn) >= 80)),
  once("win-timed", "Play", "Beat the clock", "Beat Sev in a timed game", () => botWins().some((g) => !!g.timeControl && g.timeControl !== "-")),
  once("beat-1000", "Play", "Club rookie", "Beat Sev at 1000 or higher", () => ratedWins().some((h) => h.opp >= 1000)),
  once("beat-1500", "Play", "Giant slayer", "Beat Sev at 1500 or higher", () => ratedWins().some((h) => h.opp >= 1500)),
  once("beat-1800", "Play", "Expert hunter", "Beat Sev at 1800 or higher", () => ratedWins().some((h) => h.opp >= 1800)),
  once("beat-2000", "Play", "Dragon slayer", "Beat Sev at 2000 or higher", () => ratedWins().some((h) => h.opp >= 2000)),
  once("beat-2500", "Play", "Grandmaster scalp", "Beat Sev at 2500 or higher", () => ratedWins().some((h) => h.opp >= 2500)),
  once("elo-1200", "Play", "Climbing", "Reach 1200 My Elo", () => (playStore.get().rating ?? 0) >= 1200),
  once("elo-1400", "Play", "Club player", "Reach 1400 My Elo", () => (playStore.get().rating ?? 0) >= 1400),
  once("elo-1600", "Play", "Club strength", "Reach 1600 My Elo", () => (playStore.get().rating ?? 0) >= 1600),
  once("elo-1800", "Play", "Tournament ready", "Reach 1800 My Elo", () => (playStore.get().rating ?? 0) >= 1800),
  once("elo-2000", "Play", "Expert", "Reach 2000 My Elo", () => (playStore.get().rating ?? 0) >= 2000),

  // Review
  count("review-1", "Review", "Self-reflection", "Review a game with Stockfish", reviewedGames, 1),
  count("review-10", "Review", "Analyst", "Review 10 games", reviewedGames, 10),
  count("review-50", "Review", "Post-mortem", "Review 50 games", reviewedGames, 50),
  once("accuracy-80", "Review", "Clean game", "Play a reviewed game with 80%+ accuracy", () => gamesStore.get().games.some((g) => userAccuracy(g) >= 80)),
  once("accuracy-90", "Review", "Precision", "Play a reviewed game with 90%+ accuracy", () => gamesStore.get().games.some((g) => userAccuracy(g) >= 90)),
  count("import-1", "Review", "Bring your games", "Import a game from chess.com, lichess or PGN", importedGames, 1),
  count("import-25", "Review", "Archivist", "Import 25 games", importedGames, 25),

  // Openings
  count("openings-10", "Openings", "First lines", "Learn 10 opening lines", () => progressStore.get().openingsLearned, 10),
  count("openings-25", "Openings", "Theory buff", "Learn 25 opening lines", () => progressStore.get().openingsLearned, 25),
  count("openings-50", "Openings", "Prepared", "Learn 50 opening lines", () => progressStore.get().openingsLearned, 50),
  count("openings-100", "Openings", "Walking encyclopedia", "Learn 100 opening lines", () => progressStore.get().openingsLearned, 100),
  count("openings-250", "Openings", "Opening book", "Learn 250 opening lines", () => progressStore.get().openingsLearned, 250),

  // Board vision
  count("coords-10", "Board vision", "Know your squares", "Score 10+ in Board vision", () => progressStore.get().coordsBest, 10),
  count("coords-20", "Board vision", "Eagle eye", "Score 20+ in Board vision", () => progressStore.get().coordsBest, 20),
  count("coords-30", "Board vision", "Mental map", "Score 30+ in Board vision", () => progressStore.get().coordsBest, 30),
  count("coords-40", "Board vision", "Blindfold ready", "Score 40+ in Board vision", () => progressStore.get().coordsBest, 40),

  // Milestones
  count("level-3", "Milestones", "On the board", "Reach level 3", lvl, 3),
  count("level-5", "Milestones", "Rising star", "Reach level 5", lvl, 5),
  count("level-10", "Milestones", "Veteran", "Reach level 10", lvl, 10),
  count("level-15", "Milestones", "Seasoned", "Reach level 15", lvl, 15),
  count("level-20", "Milestones", "Legend", "Reach level 20", lvl, 20),
  once(
    "all-rounder",
    "Milestones",
    "All-rounder",
    "Solve a puzzle, pass a lesson, finish a game and review one",
    () => solvedPuzzles() > 0 && passedLessons() > 0 && ratedGames() > 0 && reviewedGames() > 0,
  ),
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
  emit(`Achievement unlocked: ${fresh.map((a) => a.title).join(", ")}`);
}

/** reviewed-games data for "puzzles from my mistakes" */
export function reviewFor(id: string) {
  return load<{ review: import("./review.ts").GameReview; ucis: string[] } | null>("review:" + id, null);
}
