// Offline puzzle set (curated from the lichess.org open puzzle database, CC0).

export interface Puzzle {
  id: string;
  fen: string;
  moves: string[];
  rating: number;
  themes: number[];
}

let puzzles: Puzzle[] | null = null;
let themeNames: string[] = [];
let loading: Promise<void> | null = null;

export function loadPuzzles(): Promise<void> {
  if (puzzles) return Promise.resolve();
  if (!loading) {
    loading = fetch("/puzzles/puzzles.txt")
      .then((r) => r.text())
      .then((txt) => {
        const lines = txt.split("\n");
        const out: Puzzle[] = [];
        for (const line of lines) {
          if (!line) continue;
          if (line.startsWith("#themes")) {
            themeNames = line.split("\t")[1].split(",");
            continue;
          }
          const [id, fen, moves, rating, themes] = line.split("\t");
          out.push({
            id,
            fen,
            moves: moves.split(" "),
            rating: Number(rating),
            themes: themes ? themes.split(",").map(Number) : [],
          });
        }
        puzzles = out;
      });
  }
  return loading;
}

export function allThemes(): { id: number; key: string; name: string; count: number }[] {
  if (!puzzles) return [];
  const counts = new Array(themeNames.length).fill(0);
  for (const p of puzzles) for (const t of p.themes) counts[t]++;
  return themeNames
    .map((key, id) => ({ id, key, name: themeLabel(key), count: counts[id] }))
    .filter((t) => t.count >= 20 && !["short", "long", "veryLong", "oneMove", "master", "masterVsMaster", "superGM"].includes(t.key))
    .sort((a, b) => b.count - a.count);
}

const SPECIAL: Record<string, string> = {
  mateIn1: "Mate in 1",
  mateIn2: "Mate in 2",
  mateIn3: "Mate in 3",
  mateIn4: "Mate in 4",
  mateIn5: "Mate in 5",
  attackingF2F7: "Attacking f2/f7",
  xRayAttack: "X-ray attack",
  oneMove: "One-move",
  veryLong: "Very long",
  superGM: "Super GM",
  masterVsMaster: "Master vs Master",
};

export function themeLabel(key: string): string {
  if (SPECIAL[key]) return SPECIAL[key];
  const s = key.replace(/([A-Z])/g, " $1").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function themeKeys(p: Puzzle): string[] {
  return p.themes.map((t) => themeNames[t]);
}

export function themeIdByKey(key: string): number {
  return themeNames.indexOf(key);
}

export function pickPuzzle(target: number, opts: { theme?: number | null; exclude?: Set<string>; spread?: number } = {}): Puzzle | null {
  if (!puzzles || !puzzles.length) return null;
  let spread = opts.spread ?? 100;
  for (let tries = 0; tries < 8; tries++) {
    const cands = puzzles.filter(
      (p) =>
        Math.abs(p.rating - target) <= spread &&
        (opts.theme == null || p.themes.includes(opts.theme)) &&
        !opts.exclude?.has(p.id),
    );
    if (cands.length >= 3 || (tries >= 6 && cands.length)) return cands[Math.floor(Math.random() * cands.length)];
    spread *= 1.8;
  }
  const any = puzzles.filter((p) => opts.theme == null || p.themes.includes(opts.theme));
  return any.length ? any[Math.floor(Math.random() * any.length)] : null;
}

/** One puzzle per calendar day, the same for everyone (1300-1900, at least two moves to find). */
export function dailyPuzzle(day: string): Puzzle | null {
  if (!puzzles) return null;
  const pool = puzzles.filter((p) => p.rating >= 1300 && p.rating <= 1900 && p.moves.length >= 4);
  let h = 2166136261;
  for (const ch of day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return pool[h % pool.length] ?? null;
}

/** Elo-style update for the user's puzzle rating. */
export function updatedRating(user: number, puzzle: number, solved: boolean, games: number): number {
  const k = games < 20 ? 40 : games < 60 ? 28 : 18;
  const expected = 1 / (1 + Math.pow(10, (puzzle - user) / 400));
  return Math.round(user + k * ((solved ? 1 : 0) - expected));
}
