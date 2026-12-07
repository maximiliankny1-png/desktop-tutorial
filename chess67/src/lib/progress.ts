// XP, levels, daily puzzle streak, weekly activity and achievements.
import { t, tx } from "./i18n.ts";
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
type Listener = (msg: string, kind?: "achievement") => void;
const listeners = new Set<Listener>();
export function subscribeXp(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
const emit = (m: string, kind?: "achievement") => listeners.forEach((l) => l(m, kind));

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
  if (after > before) emit(t("Level up: you're now level {level} ({title})", { level: after, title: levelTitle(after) }));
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
  emit(t("Daily puzzle solved. Streak: {count, plural, one {# day} other {# days}}", { count: progressStore.get().daily.streak }));
}

// ---------------------------------------------------------------- v1.6: today's three + the active-day streak
const dayKey = (t: number | Date) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** days (YYYY-MM-DD) with any activity: XP earned or the daily puzzle solved */
export function activeDaySet(): Set<string> {
  const s = progressStore.get();
  const days = new Set(s.log.map((e) => dayKey(e.t)));
  for (const d of s.daily.solvedOn) days.add(d);
  return days;
}
/** days in a row with some activity, ending today (or yesterday, while today is still open) */
export function activityStreak(): number {
  const days = activeDaySet();
  let n = 0;
  let t = Date.now();
  if (!days.has(dayKey(t))) t -= 86400000;
  while (days.has(dayKey(t))) {
    n++;
    t -= 86400000;
  }
  return n;
}
/** this calendar week, Monday first: which days had activity; index of today */
export function weekRow(): { on: boolean[]; today: number; dates: Date[] } {
  const days = activeDaySet();
  const now = new Date();
  const dow = (now.getDay() + 6) % 7;
  const dates = Array.from({ length: 7 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow + i));
  return { on: dates.map((d) => days.has(dayKey(d))), today: dow, dates };
}
/** today's three: a lesson step, the daily puzzle and a game */
export function todayDone(): { lesson: boolean; puzzle: boolean; game: boolean } {
  const s = progressStore.get();
  const k = today();
  const log = s.log.filter((e) => dayKey(e.t) === k);
  return {
    lesson: log.some((e) => e.kind === "exam" || e.kind === "practice" || e.kind === "lesson"),
    puzzle: s.daily.lastSolved === k,
    game: log.some((e) => e.kind === "game"),
  };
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
// category names as shown (translated where displayed)
export const ACH_CATEGORY_LABEL: Record<AchCategory | "All", string> = {
  All: tx("All"),
  Learning: tx("Learning"),
  Puzzles: tx("Puzzles"),
  Daily: tx("Daily"),
  Play: tx("Play"),
  Review: tx("Review"),
  Openings: tx("Openings"),
  "Board vision": tx("Board vision"),
  Milestones: tx("Milestones"),
};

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
// v1.7.4 minimums (a new player who resigned after 2 moves got 5 achievements at once):
// - a game "counts" (Let's play, rated-game totals, Late night chess) once the player made 10+ moves;
// - a review counts for a game of 10+ moves;
// - accuracy/quality badges (Clean game, Precision) and a draw need a "full game": 20+ moves by the player, ended by
//   checkmate, time-out, an agreed or rule draw, or a resignation after that (never an early resignation);
// - wins always count (any win is a real result), puzzles/lessons/openings have their own pass rules.
// Older rating entries have no move count: they keep counting as before.
export const MIN_GAME_MOVES = 10;
export const MIN_FULL_GAME_MOVES = 20;
const ratedHist = () => playStore.get().ratingHistory ?? [];
const ratedWins = () => ratedHist().filter((h) => h.s === 1);
const countsAsGame = (h: { m?: number }) => h.m === undefined || h.m >= MIN_GAME_MOVES;
const ratedGames = () => {
  const hist = ratedHist();
  const total = playStore.get().ratingGames ?? 0;
  // the history keeps the last 300 games; anything older than that counted before
  return Math.max(0, total - hist.length) + hist.filter(countsAsGame).length;
};
/** the player's own moves in a saved game */
const userMovesIn = (g: SavedGame) => {
  const plies = plyCount(g.pgn);
  if (!g.userColor) return Math.ceil(plies / 2);
  const blackFirst = /\[FEN "[^"]* b /.test(g.pgn);
  const whiteMoves = blackFirst ? Math.floor(plies / 2) : Math.ceil(plies / 2);
  return g.userColor === "w" ? whiteMoves : plies - whiteMoves;
};
const FULL_ENDINGS = /checkmate|timeout|time|agreement|stalemate|repetition|insufficient|50-move|draw|resign|abandon/i;
/** a finished game of 20+ moves by the player that ended properly (not an early resignation, not unfinished) */
export const isFullGame = (g: SavedGame) => {
  if (!g.result || g.result === "*") return false;
  if (userMovesIn(g) < MIN_FULL_GAME_MOVES) return false;
  const why = g.reason ?? /\[Termination "([^"]*)"\]/.exec(g.pgn)?.[1];
  return !why || FULL_ENDINGS.test(why);
};
const reviewedGames = () => gamesStore.get().games.filter((g) => g.accuracy && userMovesIn(g) >= MIN_GAME_MOVES).length;
const importedGames = () => gamesStore.get().games.filter((g) => g.source !== "bot" && g.source !== "online").length;
const botGames = () => gamesStore.get().games.filter((g) => g.source === "bot" && g.userColor);
const userWon = (g: SavedGame) => (g.result === "1-0" && g.userColor === "w") || (g.result === "0-1" && g.userColor === "b");
const botWins = () => botGames().filter(userWon);
/** number of plies in a PGN (cheap: counts SAN tokens in the move text) */
const plyCount = (pgn: string) => {
  const body = pgn.replace(/\[[^\]]*\]/g, "").replace(/\{[^}]*\}/g, "").replace(/\d+\.(\.\.)?/g, " ");
  return body.split(/\s+/).filter((t) => /^[a-hNBRQKO]/.test(t)).length;
};
/** number of full moves in a PGN */
const fullMoves = (pgn: string) => Math.ceil(plyCount(pgn) / 2);
/** the player's accuracy, only for full games (20+ moves, a proper ending) */
const userAccuracy = (g: SavedGame) => (g.accuracy && g.userColor && isFullGame(g) ? g.accuracy[g.userColor] : 0);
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
  return { id, cat, title: t(title), desc: t(desc), check: () => cur() >= goal, progress: () => [Math.min(cur(), goal), goal] };
}
const once = (id: string, cat: AchCategory, title: string, desc: string, check: () => boolean): Achievement => ({ id, cat, title: t(title), desc: t(desc), check });

export const ACHIEVEMENTS: Achievement[] = [
  // Learning
  count("first-lesson", "Learning", tx("Student"), tx("Pass your first lesson exam"), passedLessons, 1),
  count("lessons-5", "Learning", tx("Getting serious"), tx("Pass 5 lesson exams"), passedLessons, 5),
  count("lessons-10", "Learning", tx("Bookworm"), tx("Pass 10 lesson exams"), passedLessons, 10),
  count("lessons-25", "Learning", tx("Study habit"), tx("Pass 25 lesson exams"), passedLessons, 25),
  count("lessons-40", "Learning", tx("Scholar"), tx("Pass 40 lesson exams"), passedLessons, 40),
  count("lessons-60", "Learning", tx("Professor"), tx("Pass 60 lesson exams"), passedLessons, 60),
  count("lessons-80", "Learning", tx("Library card"), tx("Pass 80 lesson exams"), passedLessons, 80),
  {
    id: "lessons-all",
    cat: "Learning",
    title: "Graduate",
    desc: "Pass every lesson in every course",
    check: () => totalLessons() > 0 && passedLessons() >= totalLessons(),
    progress: () => [Math.min(passedLessons(), totalLessons()), Math.max(1, totalLessons())],
  },
  count("perfect-1", "Learning", tx("Full marks"), tx("Score 100% on a lesson exam"), perfectExams, 1),
  count("perfect-10", "Learning", tx("Top of the class"), tx("Score 100% on 10 lesson exams"), perfectExams, 10),
  count("perfect-30", "Learning", tx("Valedictorian"), tx("Score 100% on 30 lesson exams"), perfectExams, 30),
  count("practice-10", "Learning", tx("Hands on"), tx("Finish 10 lesson practice tasks"), () => lessonProgress().filter((p) => p.practiced).length, 10),
  count("course-1", "Learning", tx("Course complete"), tx("Pass every lesson in one course"), coursesDone, 1),
  count("course-5", "Learning", tx("Well rounded"), tx("Complete 5 courses"), coursesDone, 5),
  count("course-12", "Learning", tx("Curriculum"), tx("Complete 12 courses"), coursesDone, 12),
  once("level-beginner", "Learning", tx("Beginner badge"), tx("Pass every Beginner exam"), () => levelDone("Beginner")),
  once("level-intermediate", "Learning", tx("Intermediate badge"), tx("Pass every Intermediate exam"), () => levelDone("Intermediate")),
  once("level-skilled", "Learning", tx("Skilled badge"), tx("Pass every Skilled exam"), () => levelDone("Skilled")),
  once("level-master", "Learning", tx("Master badge"), tx("Pass every Master exam"), () => levelDone("Master")),

  // Puzzles
  count("first-puzzle", "Puzzles", tx("First steps"), tx("Solve your first puzzle"), solvedPuzzles, 1),
  count("puzzles-10", "Puzzles", tx("Warming up"), tx("Solve 10 puzzles"), solvedPuzzles, 10),
  count("puzzles-50", "Puzzles", tx("Puzzle fan"), tx("Solve 50 puzzles"), solvedPuzzles, 50),
  count("puzzles-100", "Puzzles", tx("Centurion"), tx("Solve 100 puzzles"), solvedPuzzles, 100),
  count("puzzles-250", "Puzzles", tx("Tactician"), tx("Solve 250 puzzles"), solvedPuzzles, 250),
  count("puzzles-500", "Puzzles", tx("Pattern library"), tx("Solve 500 puzzles"), solvedPuzzles, 500),
  count("puzzles-1000", "Puzzles", tx("A thousand patterns"), tx("Solve 1,000 puzzles"), solvedPuzzles, 1000),
  once("puzzle-1400", "Puzzles", tx("Seeing more"), tx("Reach a 1400 puzzle rating"), () => puzzleStore.get().rating >= 1400),
  once("puzzle-1500", "Puzzles", tx("Sharp eye"), tx("Reach a 1500 puzzle rating"), () => puzzleStore.get().rating >= 1500),
  once("puzzle-1800", "Puzzles", tx("Combination artist"), tx("Reach an 1800 puzzle rating"), () => puzzleStore.get().rating >= 1800),
  once("puzzle-2000", "Puzzles", tx("Tactics master"), tx("Reach a 2000 puzzle rating"), () => puzzleStore.get().rating >= 2000),
  once("puzzle-2300", "Puzzles", tx("Calculator"), tx("Reach a 2300 puzzle rating"), () => puzzleStore.get().rating >= 2300),
  count("rush-10", "Puzzles", tx("Quick hands"), tx("Score 10+ in Puzzle Rush"), () => puzzleStore.get().bestRush, 10),
  count("rush-15", "Puzzles", tx("Speed demon"), tx("Score 15+ in Puzzle Rush"), () => puzzleStore.get().bestRush, 15),
  count("rush-25", "Puzzles", tx("Blur"), tx("Score 25+ in Puzzle Rush"), () => puzzleStore.get().bestRush, 25),
  count("rush-35", "Puzzles", tx("Lightning"), tx("Score 35+ in Puzzle Rush"), () => puzzleStore.get().bestRush, 35),
  count("streak-5", "Puzzles", tx("No slip-ups"), tx("Solve 5 in a row in Puzzle Streak"), () => puzzleStore.get().bestStreak, 5),
  count("streak-12", "Puzzles", tx("Steady nerves"), tx("Solve 12 in a row in Puzzle Streak"), () => puzzleStore.get().bestStreak, 12),
  count("streak-25", "Puzzles", tx("Untouchable"), tx("Solve 25 in a row in Puzzle Streak"), () => puzzleStore.get().bestStreak, 25),

  // Daily habit
  count("daily-3", "Daily", tx("Habit forming"), tx("3-day daily-puzzle streak"), () => daily().best, 3),
  count("daily-7", "Daily", tx("On fire"), tx("7-day daily-puzzle streak"), () => daily().best, 7),
  count("daily-14", "Daily", tx("Fortnight"), tx("14-day daily-puzzle streak"), () => daily().best, 14),
  count("daily-30", "Daily", tx("Unstoppable"), tx("30-day daily-puzzle streak"), () => daily().best, 30),
  count("daily-100", "Daily", tx("Century streak"), tx("100-day daily-puzzle streak"), () => daily().best, 100),
  count("daily-total-25", "Daily", tx("Regular"), tx("Solve 25 daily puzzles in total"), () => daily().solvedOn.length, 25),
  count("active-7", "Daily", tx("Week of chess"), tx("Train on 7 different days"), activeDays, 7),
  count("active-30", "Daily", tx("Month of chess"), tx("Train on 30 different days"), activeDays, 30),
  count("active-100", "Daily", tx("Lifer"), tx("Train on 100 different days"), activeDays, 100),
  once("early-bird", "Daily", tx("Early bird"), tx("Solve a puzzle between 4 and 7 am"), () => loggedAt(["puzzle", "daily"], true, (h) => h >= 4 && h < 7)),
  once("night-owl", "Daily", tx("Late night chess"), tx("Finish a game of 10+ moves between midnight and 4 am"), () =>
    botGames().some((g) => new Date(g.date).getHours() < 4 && userMovesIn(g) >= MIN_GAME_MOVES && g.result !== "*"),
  ),

  // Play
  count("first-game", "Play", tx("Let's play"), tx("Finish a rated game of 10+ moves against Sev"), ratedGames, 1),
  count("games-10", "Play", tx("Regular opponent"), tx("Finish 10 rated games of 10+ moves"), ratedGames, 10),
  count("games-50", "Play", tx("Sparring partner"), tx("Finish 50 rated games of 10+ moves"), ratedGames, 50),
  count("games-150", "Play", tx("Old rivals"), tx("Finish 150 rated games of 10+ moves"), ratedGames, 150),
  count("first-win", "Play", tx("First victory"), tx("Beat Sev in a rated game"), () => ratedWins().length, 1),
  count("wins-10", "Play", tx("Winning habit"), tx("Beat Sev 10 times in rated games"), () => ratedWins().length, 10),
  count("wins-50", "Play", tx("Dominant"), tx("Beat Sev 50 times in rated games"), () => ratedWins().length, 50),
  once("first-draw", "Play", tx("Honours even"), tx("Draw a rated game of 20+ moves"), () => ratedHist().some((h) => h.s === 0.5 && (h.m ?? 0) >= MIN_FULL_GAME_MOVES)),
  count("win-streak-3", "Play", tx("Hat-trick"), tx("Win 3 rated games in a row"), winStreak, 3),
  count("win-streak-5", "Play", tx("Rampage"), tx("Win 5 rated games in a row"), winStreak, 5),
  once("win-black", "Play", tx("Second mover"), tx("Beat Sev with the black pieces"), () => botWins().some((g) => g.userColor === "b")),
  once("win-mate", "Play", tx("Checkmate!"), tx("Beat Sev by checkmate"), () => botWins().some((g) => g.pgn.includes("#"))),
  once("win-fast", "Play", tx("Short and sweet"), tx("Beat Sev in 25 moves or fewer"), () => botWins().some((g) => fullMoves(g.pgn) <= 25)),
  once("long-game", "Play", tx("Marathon"), tx("Finish a game of 80 moves or more"), () => botGames().some((g) => fullMoves(g.pgn) >= 80 && g.result !== "*")),
  once("win-timed", "Play", tx("Beat the clock"), tx("Beat Sev in a timed game"), () => botWins().some((g) => !!g.timeControl && g.timeControl !== "-")),
  once("beat-1000", "Play", tx("Club rookie"), tx("Beat Sev at 1000 or higher"), () => ratedWins().some((h) => h.opp >= 1000)),
  once("beat-1500", "Play", tx("Giant slayer"), tx("Beat Sev at 1500 or higher"), () => ratedWins().some((h) => h.opp >= 1500)),
  once("beat-1800", "Play", tx("Expert hunter"), tx("Beat Sev at 1800 or higher"), () => ratedWins().some((h) => h.opp >= 1800)),
  once("beat-2000", "Play", tx("Dragon slayer"), tx("Beat Sev at 2000 or higher"), () => ratedWins().some((h) => h.opp >= 2000)),
  once("beat-2500", "Play", tx("Grandmaster scalp"), tx("Beat Sev at 2500 or higher"), () => ratedWins().some((h) => h.opp >= 2500)),
  once("elo-1200", "Play", tx("Climbing"), tx("Reach 1200 My Elo"), () => (playStore.get().rating ?? 0) >= 1200),
  once("elo-1400", "Play", tx("Club player"), tx("Reach 1400 My Elo"), () => (playStore.get().rating ?? 0) >= 1400),
  once("elo-1600", "Play", tx("Club strength"), tx("Reach 1600 My Elo"), () => (playStore.get().rating ?? 0) >= 1600),
  once("elo-1800", "Play", tx("Tournament ready"), tx("Reach 1800 My Elo"), () => (playStore.get().rating ?? 0) >= 1800),
  once("elo-2000", "Play", tx("Expert"), tx("Reach 2000 My Elo"), () => (playStore.get().rating ?? 0) >= 2000),

  // Review
  count("review-1", "Review", tx("Self-reflection"), tx("Review a game of 10+ moves with Stockfish"), reviewedGames, 1),
  count("review-10", "Review", tx("Analyst"), tx("Review 10 games of 10+ moves"), reviewedGames, 10),
  count("review-50", "Review", tx("Post-mortem"), tx("Review 50 games of 10+ moves"), reviewedGames, 50),
  once("accuracy-80", "Review", tx("Clean game"), tx("Score 80%+ accuracy in a reviewed game of 20+ moves"), () => gamesStore.get().games.some((g) => userAccuracy(g) >= 80)),
  once("accuracy-90", "Review", tx("Precision"), tx("Score 90%+ accuracy in a reviewed game of 20+ moves"), () => gamesStore.get().games.some((g) => userAccuracy(g) >= 90)),
  count("import-1", "Review", tx("Bring your games"), tx("Import a game from chess.com, lichess or PGN"), importedGames, 1),
  count("import-25", "Review", tx("Archivist"), tx("Import 25 games"), importedGames, 25),

  // Openings
  count("openings-10", "Openings", tx("First lines"), tx("Learn 10 opening lines"), () => progressStore.get().openingsLearned, 10),
  count("openings-25", "Openings", tx("Theory buff"), tx("Learn 25 opening lines"), () => progressStore.get().openingsLearned, 25),
  count("openings-50", "Openings", tx("Prepared"), tx("Learn 50 opening lines"), () => progressStore.get().openingsLearned, 50),
  count("openings-100", "Openings", tx("Walking encyclopedia"), tx("Learn 100 opening lines"), () => progressStore.get().openingsLearned, 100),
  count("openings-250", "Openings", tx("Opening book"), tx("Learn 250 opening lines"), () => progressStore.get().openingsLearned, 250),

  // Board vision
  count("coords-10", "Board vision", tx("Know your squares"), tx("Score 10+ in Board vision"), () => progressStore.get().coordsBest, 10),
  count("coords-20", "Board vision", tx("Eagle eye"), tx("Score 20+ in Board vision"), () => progressStore.get().coordsBest, 20),
  count("coords-30", "Board vision", tx("Mental map"), tx("Score 30+ in Board vision"), () => progressStore.get().coordsBest, 30),
  count("coords-40", "Board vision", tx("Blindfold ready"), tx("Score 40+ in Board vision"), () => progressStore.get().coordsBest, 40),

  // Milestones
  count("level-3", "Milestones", tx("On the board"), tx("Reach level 3"), lvl, 3),
  count("level-5", "Milestones", tx("Rising star"), tx("Reach level 5"), lvl, 5),
  count("level-10", "Milestones", tx("Veteran"), tx("Reach level 10"), lvl, 10),
  count("level-15", "Milestones", tx("Seasoned"), tx("Reach level 15"), lvl, 15),
  count("level-20", "Milestones", tx("Legend"), tx("Reach level 20"), lvl, 20),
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
  // v1.7.4: one toast per achievement (App queues them)
  for (const a of fresh) emit(t("Achievement unlocked: {names}", { names: t(a.title) }), "achievement");
}

/** reviewed-games data for "puzzles from my mistakes" */
export function reviewFor(id: string) {
  return load<{ review: import("./review.ts").GameReview; ucis: string[] } | null>("review:" + id, null);
}
