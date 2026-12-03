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

const OPENER: Record<Cls, string[]> = {
  brilliant: ["Now that is brilliant!", "Brilliant. I love this one."],
  great: ["Great move, the only one that works here.", "Great find."],
  best: ["That's the best move.", "Spot on, that's what I'd play."],
  excellent: ["Excellent, nearly as good as the top move.", "Very good."],
  good: ["A decent move.", "Fine, nothing wrong with it."],
  book: ["Book move, straight out of opening theory.", "That's theory. Good."],
  inaccuracy: ["Hmm, not quite.", "A small slip."],
  mistake: ["That's a mistake.", "Careful, that one hurts."],
  miss: ["You let a chance slip there.", "There was more here."],
  blunder: ["Oh dear. That's a blunder.", "Ouch, that's a big one."],
};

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
      return `${mv.san} is the engine's first choice here.`;
    case "excellent":
      return `${mv.san} is almost as strong as the engine's pick.`;
    case "good":
      return `${mv.san} is playable, but there was something more precise.`;
    default:
      return (mv.explain ?? "").replace(/^(Inaccuracy|Mistake|Miss|Blunder)\.\s*/, "").replace(/\s*Better was[\s\S]*$/, "");
  }
}

/** What Coach Ellis says about a move: a few short sentences, the last one about the better move if there was one. */
export function ellisSpeech(mv: MoveReview, seed = mv.ply): { lines: string[]; better: string | null } {
  const openers = OPENER[mv.cls];
  const opener = openers[seed % openers.length];
  const lines = [opener];
  const c = core(mv);
  // capitalise the sentence, but never a move in SAN ("e4 is...", "exd5 opens...")
  if (c) lines.push(/^[a-h](x?[a-h])?[1-8]/.test(c) ? c : c.charAt(0).toUpperCase() + c.slice(1));
  const better = mv.better ? spokenBetter(mv.better) : null;
  return { lines, better };
}
