// Plain-English game summary for the Game Review overview, built from the review data (no AI).
import { winPercent } from "../engines/stockfish.ts";
import { CLS_INFO, type Cls, type GameReview, type MoveReview } from "./review.ts";

export interface Moment {
  /** index into review.moves */
  idx: number;
  label: string;
  cls: Cls;
  text: string;
}

export interface GameSummary {
  lines: string[];
  best: { w: Moment | null; b: Moment | null };
  worst: { w: Moment | null; b: Moment | null };
  /** index into review.moves where the game was decided, if it was */
  decidedAt: number | null;
  workOn: { side: "w" | "b"; title: string; tip: string } | null;
}

const BAD: Cls[] = ["inaccuracy", "mistake", "miss", "blunder"];

export function moveLabel(idx: number, startFen: string, san: string): string {
  const [, turn, , , , full] = startFen.split(" ");
  const firstWhite = turn !== "b";
  const fullmove = Number(full) || 1;
  const plyFromWhite = idx + (firstWhite ? 0 : 1);
  const no = fullmove + Math.floor(plyFromWhite / 2);
  return plyFromWhite % 2 === 0 ? `${no}. ${san}` : `${no}... ${san}`;
}

/** which side made review.moves[idx] */
export function moverOf(idx: number, startFen: string): "w" | "b" {
  const firstWhite = startFen.split(" ")[1] !== "b";
  return (idx % 2 === 0) === firstWhite ? "w" : "b";
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function workOnFor(moves: MoveReview[]): { title: string; tip: string } {
  const text = moves.map((m) => (m.problem ?? m.explain ?? "").toLowerCase()).join(" | ");
  const count = (re: RegExp) => (text.match(re) ?? []).length;
  const themes = [
    { n: count(/undefended|wins it|puts your|loses (a|an|the) (knight|bishop|rook|queen|piece)/g), title: "Loose pieces", tip: "Before every move, check which pieces it stops defending and whether the square you're moving to is safe. A quick blunder check (checks, captures, threats for your opponent) catches most of these." },
    { n: count(/fork/g), title: "Forks", tip: "Look for squares where one enemy knight or queen could attack two of your pieces at once, and keep your king and big pieces off the same knight-jump pattern." },
    { n: count(/pin|skewer/g), title: "Pins and skewers", tip: "Don't line up your king, queen or rooks on the same file, rank or diagonal as an enemy bishop, rook or queen." },
    { n: count(/allows mate|forced mate|king/g), title: "King safety", tip: "Castle early, keep the pawns in front of your king, and always look at your opponent's checks first." },
    { n: count(/misses the chance|off the hook|misses a forced/g), title: "Punishing mistakes", tip: "When your opponent makes a mistake, slow down: look at every check, capture and threat before playing a quiet move." },
    { n: count(/initiative|costs too much time|improve their position/g), title: "Purposeful moves", tip: "Ask what your opponent wants before you move, and prefer moves that improve your worst piece or stop their plan." },
  ];
  themes.sort((a, b) => b.n - a.n);
  if (themes[0].n > 0) return { title: themes[0].title, tip: themes[0].tip };
  return { title: "Calculation", tip: "In sharp positions, compare at least two candidate moves and check your opponent's best reply to each." };
}

export function summarizeGame(
  review: GameReview,
  startFen: string,
  names: { w: string; b: string },
  opts: { result?: string; focus?: "w" | "b" | null } = {},
): GameSummary {
  const moves = review.moves;
  const lines: string[] = [];
  const side = (c: "w" | "b") => names[c];
  /** "White's", but "your" when the player is called "You" */
  const poss = (c: "w" | "b") => (names[c] === "You" ? "your" : `${names[c]}'s`);
  const label = (i: number) => moveLabel(i, startFen, moves[i].san);

  // opening
  if (review.opening) lines.push(`The game opened with the ${review.opening}.`);

  // where it was decided: the first time one side's winning chances passed 85% and never came back
  const wins = review.evals.map((e) => winPercent(e.cp));
  let decidedAt: number | null = null;
  for (let p = 1; p < wins.length; p++) {
    const leader = wins[p] >= 85 ? "w" : wins[p] <= 15 ? "b" : null;
    if (!leader) continue;
    const stays = wins.slice(p).every((w) => (leader === "w" ? w >= 70 : w <= 30));
    if (stays) {
      decidedAt = p - 1;
      break;
    }
  }
  if (decidedAt !== null) {
    // the decisive error is the biggest loss in the few moves leading up to it
    let k = decidedAt;
    for (let j = Math.max(0, decidedAt - 3); j <= decidedAt; j++) if (moves[j].loss > moves[k].loss) k = j;
    decidedAt = k;
    const m = moves[k];
    const who = moverOf(k, startFen);
    const winner: "w" | "b" = wins[k + 1] >= 50 ? "w" : "b";
    lines.push(
      BAD.includes(m.cls)
        ? `It was decided at ${label(k)}: ${poss(who)} ${CLS_INFO[m.cls].label.toLowerCase()} handed ${names[winner] === "You" ? "you" : side(winner)} a winning position.`
        : `${side(winner)} took control for good around ${label(k)}.`,
    );
  } else if (moves.length) {
    lines.push(opts.result === "1/2-1/2" ? "Neither side could break through, and the game stayed balanced." : "Neither side got a decisive advantage for long: the evaluation swung back and forth.");
  }

  // best / worst moments per side
  const best: GameSummary["best"] = { w: null, b: null };
  const worst: GameSummary["worst"] = { w: null, b: null };
  for (const c of ["w", "b"] as const) {
    const mine = moves.map((m, i) => ({ m, i })).filter(({ i }) => moverOf(i, startFen) === c);
    const top = mine.find(({ m }) => m.cls === "brilliant") ?? mine.find(({ m }) => m.cls === "great");
    // otherwise: the best move that punished an opponent error (biggest gain after their mistake)
    const punish = mine
      .filter(({ m, i }) => (m.cls === "best" || m.cls === "excellent") && i > 0 && BAD.includes(moves[i - 1].cls))
      .sort((a, b) => moves[b.i - 1].loss - moves[a.i - 1].loss)[0];
    const pick = top ?? punish;
    if (pick)
      best[c] = {
        idx: pick.i,
        label: label(pick.i),
        cls: pick.m.cls,
        text: top ? `${CLS_INFO[pick.m.cls].label} move.` : "Punished the opponent's mistake.",
      };
    const bad = mine.filter(({ m }) => BAD.includes(m.cls)).sort((a, b) => b.m.loss - a.m.loss)[0];
    if (bad)
      worst[c] = {
        idx: bad.i,
        label: label(bad.i),
        cls: bad.m.cls,
        text: bad.m.problem ? lower(bad.m.problem.replace(/^[^ ]+ /, "")) : CLS_INFO[bad.m.cls].label,
      };
  }
  for (const c of ["w", "b"] as const) {
    const parts: string[] = [];
    if (best[c]) parts.push(`best moment ${best[c]!.label}`);
    if (worst[c]) parts.push(`worst ${worst[c]!.label} (${CLS_INFO[worst[c]!.cls].label.toLowerCase()})`);
    if (parts.length) lines.push(`${side(c)}: ${parts.join(", ")}.`);
    else lines.push(`${side(c)} played a clean game with no real errors.`);
  }

  // one thing to work on: for the user's side if known, else the side with the lower accuracy
  const focus: "w" | "b" = opts.focus ?? (review.accuracy.w <= review.accuracy.b ? "w" : "b");
  const focusBad = moves.filter((m, i) => moverOf(i, startFen) === focus && BAD.includes(m.cls));
  const workOn = focusBad.length ? { side: focus, ...workOnFor(focusBad) } : null;

  return { lines, best, worst, decidedAt, workOn };
}
