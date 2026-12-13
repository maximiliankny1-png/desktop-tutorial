// Coach Ellis: Game Review's spoken notes (v1.5). Built from the review's own explanation (lib/explain.ts via
// review.ts): what the move does, why it's good or bad with the concrete reason, and what was better and why.
// Speech stays English for now (only the UI around it is translated).
import type { Cls, MoveReview } from "./review.ts";
import type { EllisMood } from "../components/Faces.tsx";

export function ellisMood(cls: Cls): EllisMood {
  if (cls === "brilliant" || cls === "great" || cls === "best") return "pleased";
  if (cls === "excellent" || cls === "good" || cls === "book") return "neutral";
  if (cls === "blunder") return "facepalm";
  return "concerned";
}

// v1.9.1: warm, dry, short. The joke is never on the player: it's on the pieces, the position, or Ellis himself.
// A line is used at most once per review (ellisPrepare); when a class runs out of lines, Ellis just says the note.
const OPENER: Record<Cls, string[]> = {
  brilliant: [
    "Now that is brilliant!",
    "Brilliant. I may need to sit down.",
    "Oh, that's beautiful. Frame it.",
    "Brilliant. The engine nodded slowly.",
    "A real sacrifice, and it works. Lovely.",
  ],
  great: [
    "Great move, the only one that works here.",
    "Great find. Everything else falls apart.",
    "The one move that holds it all together.",
    "Great. That was a narrow door, and you found it.",
    "Only move, and there it is.",
  ],
  best: [
    "That's the best move.",
    "Spot on, that's what I'd play.",
    "Best move. Nothing to add, which is rare for me.",
    "Exactly right.",
    "The engine would have played that too. Smug thing.",
    "Clean. Top choice.",
    "That's the one.",
    "Best. I'll put the red pen away.",
    "Textbook.",
    "Precisely the move.",
    "No notes. Well, one: it's the best move.",
    "Right on the money.",
  ],
  excellent: [
    "Excellent, nearly as good as the top move.",
    "Very good.",
    "Excellent. Splitting hairs to call anything better.",
    "Strong move, a whisker off the best.",
    "Very nice. The difference is homeopathic.",
    "Excellent choice.",
    "Close enough that the engine had to squint.",
    "Good, solid, sensible.",
  ],
  good: [
    "A decent move.",
    "Fine, nothing wrong with it.",
    "Reasonable. Not the sharpest, but reasonable.",
    "It does the job.",
    "Playable. There was a little more on offer.",
    "Good enough to keep things moving.",
    "Sensible, if a bit modest.",
  ],
  book: [
    "Book move, straight out of opening theory.",
    "That's theory. Good.",
    "Known territory. Millions have been here.",
    "Opening theory, played with confidence.",
    "Straight from the book.",
    "A well-trodden path.",
    "Theory. The pieces know where to go.",
  ],
  inaccuracy: [
    "Hmm, not quite.",
    "A small slip.",
    "Close, but there was better.",
    "Slightly off target.",
    "Not a disaster, just a little loose.",
    "A touch imprecise.",
    "This one leaks a bit of the advantage.",
  ],
  mistake: [
    "That's a mistake.",
    "Careful, that one hurts.",
    "That costs something real.",
    "This is where the position turns.",
    "A mistake. The position had other ideas.",
    "That one lets the opponent in.",
  ],
  miss: [
    "You let a chance slip there.",
    "There was more here.",
    "A chance went begging.",
    "The door was open for a moment.",
    "Something juicy was on the board.",
  ],
  blunder: [
    "Oh dear. That's a blunder.",
    "Ouch, that's a big one.",
    "That's the one that hurts.",
    "A blunder. The board just tilted.",
    "Big slip. Let's see what went wrong.",
    "That one gives away a lot.",
  ],
};

/** a review's openers, one per move, never the same line twice in a review (WeakMap by the move objects) */
const assigned = new WeakMap<MoveReview, string>();
export function ellisPrepare(moves: MoveReview[]): void {
  if (moves.length && assigned.has(moves[0])) return;
  const used = new Map<Cls, number>();
  moves.forEach((mv) => {
    const pool = OPENER[mv.cls];
    const n = used.get(mv.cls) ?? 0;
    used.set(mv.cls, n + 1);
    // a different starting point per game, then the pool in order: no line twice; empty once it runs out
    const start = (moves.length * 7) % pool.length;
    assigned.set(mv, n < pool.length ? pool[(start + n) % pool.length] : "");
  });
}


/** "Better was Qxd7, which wins a bishop." -> "Qxd7 was better: it wins a bishop." */
function spokenBetter(b: string): string {
  const m = b.match(/^Better was (\S+?),? which (.*)$/);
  if (m) return `${m[1]} was better: it ${m[2]}`;
  const p = b.match(/^The engine slightly preferred (\S+?)\.?$/);
  if (p) return `I'd have played ${p[1]}, but it's close.`;
  return b;
}

/** the move's own note, without the "Mistake." style label the old notes started with */
function core(mv: MoveReview): string {
  const p = (mv.problem ?? "").trim();
  if (p) return p;
  switch (mv.cls) {
    case "book":
      return `${mv.san} is a well-known opening move, played thousands of times.`;
    case "best":
    case "great":
      return `${mv.san} keeps everything under control.`;
    case "excellent":
      return `${mv.san} keeps the position on track.`;
    case "good":
      return `${mv.san} is playable, but there was something more precise.`;
    default:
      return (mv.explain ?? "").replace(/^(Inaccuracy|Mistake|Miss|Blunder)\.\s*/, "").replace(/\s*Better was[\s\S]*$/, "");
  }
}

/** What Coach Ellis says about a move: a few short sentences, the last one about the better move if there was one. */
export function ellisSpeech(mv: MoveReview, seed = mv.ply): { lines: string[]; better: string | null } {
  const openers = OPENER[mv.cls];
  const opener = assigned.has(mv) ? assigned.get(mv)! : openers[seed % openers.length];
  const lines = opener ? [opener] : [];
  const c = core(mv);
  // capitalise the sentence, but never a move in SAN ("e4 is...", "exd5 opens...")
  if (c) lines.push(/^[a-h](x?[a-h])?[1-8]/.test(c) ? c : c.charAt(0).toUpperCase() + c.slice(1));
  const better = mv.better ? spokenBetter(mv.better) : null;
  return { lines, better };
}
