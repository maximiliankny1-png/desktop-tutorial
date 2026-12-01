// Sev's personality: short chat lines about your moves and its own.
import { Chess, type Move } from "chess.js";
import { Stockfish, whiteCp, winPercent } from "./stockfish.ts";

export const BOT_NAME = "Sev";

export interface ChatLine {
  from: "bot" | "coach" | "system";
  text: string;
}

const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

/** Evaluations are queued so they never cancel each other. */
export class Commentator {
  private sf = new Stockfish();
  private queue: Promise<unknown> = Promise.resolve();
  private cache = new Map<string, Promise<number>>();

  /** White-POV centipawns of a position (depth 11). */
  evaluate(fen: string): Promise<number> {
    let p = this.cache.get(fen);
    if (!p) {
      const c = new Chess(fen);
      if (c.isCheckmate()) p = Promise.resolve(c.turn() === "w" ? -10000 : 10000);
      else if (c.isDraw() || c.isStalemate()) p = Promise.resolve(0);
      else {
        p = this.queue.then(async () => {
          const r = await this.sf.analyze({ fen, depth: 11 });
          return r.lines[0] ? whiteCp(r.lines[0], fen.split(" ")[1] === "w") : 0;
        });
        this.queue = p.catch(() => 0);
      }
      this.cache.set(fen, p);
    }
    return p;
  }

  terminate() {
    this.sf.terminate();
  }
}

/** Comment on the user's move, given evals before/after (White POV cp). */
export function commentOnUserMove(move: Move, before: number, after: number, userWhite: boolean, ply: number): string | null {
  const sign = userWhite ? 1 : -1;
  const wb = winPercent(sign * before);
  const wa = winPercent(sign * after);
  const loss = wb - wa;
  const mateFor = sign * after >= 9000;
  if (move.san.includes("#")) return pick(["Checkmate. Well played! 👏", "And that's mate. GG!", "Ouch. Mate. You got me!"]);
  if (mateFor) return pick(["Hmm, I think I'm getting mated here…", "That looks like a forced mate. Uh oh.", "I see a mating net closing in 😬"]);
  if (loss >= 22) {
    if (move.captured) return pick(["Are you sure about that capture? 👀", "Grabbing that might cost you!", "Hmm, that trade doesn't look great for you."]);
    return pick([
      "Oof. I think that's a blunder. Let me see if I can punish it 😈",
      "Wait… did you leave something hanging?",
      "That one's going to hurt. Check what I can take!",
      "Hmm, that gives me a big chance.",
    ]);
  }
  if (loss >= 10) return pick(["Not the best. There was something stronger.", "Hmm, that's a bit loose.", "I'd have played differently there.", "That lets me back into the game."]);
  if (loss < 1 && ply > 8 && Math.random() < 0.35) {
    if (move.captured) return pick(["Good capture.", "Fair trade, nicely done.", "Yep, that's the right recapture."]);
    if (move.san.includes("+")) return pick(["Strong check!", "Good check, I have to deal with that."]);
    return pick(["Nice move! 👍", "Strong. That's what I was afraid of.", "Precise!", "Good one. You've been practising.", "That's the engine's move too!"]);
  }
  if (move.flags.includes("k") || move.flags.includes("q")) return pick(["Castled, king's safe. Smart.", "Good: king tucked away."]);
  return null;
}

/** Comment on the bot's own move (occasionally). */
export function commentOnBotMove(move: Move, botWin: number, ply: number): string | null {
  if (move.san.includes("#")) return pick(["Checkmate! Good game 🤝", "Mate! Want a rematch?"]);
  if (ply < 2) return null;
  if (move.captured && Math.random() < 0.4) {
    const piece = ({ p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen" } as Record<string, string>)[move.captured] ?? "piece";
    return pick([`I'll take that ${piece}, thanks 😋`, `Mmm, a free ${piece}?`, `Taking the ${piece}.`]);
  }
  if (move.san.includes("+") && Math.random() < 0.4) return pick(["Check!", "Check. Where will your king go?", "Check 😏"]);
  if (move.flags.includes("k") || move.flags.includes("q")) return pick(["Castling, safety first.", "Tucking my king away."]);
  if (botWin < 0.15 && Math.random() < 0.25) return pick(["I'm in trouble here…", "This isn't going well for me 😅", "You're crushing me."]);
  if (botWin > 0.85 && Math.random() < 0.2) return pick(["I like my position 😎", "Things are looking good for me.", "Feeling confident!"]);
  return null;
}

export function greeting(elo: number, coach?: string): string {
  if (coach && coach !== "generic") return `Hi! I'm Sev, your sparring partner and coach for this lesson. I'm playing at ${elo}. Let's practise what you learned.`;
  if (elo < 900) return pick([`Hi, I'm Sev! I'm still learning too (${elo}). Go easy on me 🙂`, `Hey! Sev here, playing at ${elo}. Have fun!`]);
  if (elo < 1600) return pick([`Hi, I'm Sev. ${elo} today. Good luck!`, `Sev here at ${elo}. Let's have a good game.`]);
  if (elo < 2200) return pick([`Sev at ${elo}. I won't make it easy 😏`, `Ready? I'm playing at ${elo} this time.`]);
  return pick([`Sev at ${elo}. Full focus mode. Good luck, you'll need it 😈`, `${elo}? Okay, I'm taking this seriously.`]);
}

export function farewell(result: "win" | "loss" | "draw"): string {
  if (result === "win") return pick(["Well played, you got me! Rematch? 🤝", "GG! You earned that one.", "Nice win. Check the game review to see your best moves!"]);
  if (result === "loss") return pick(["GG! Review the game to see where it turned.", "Good fight! Want to try again?", "That was fun. Let's look at the review together."]);
  return pick(["A draw. Fair result! 🤝", "Draw, well defended.", "Neither of us could break through. GG!"]);
}

// ------------------------------------------------------------- lesson coaching

export interface CoachState {
  moved: Set<string>; // squares our moved pieces stand on (for "moved twice")
  queenWarned: boolean;
  castleReminded: boolean;
  said: Set<string>;
}

export function newCoachState(): CoachState {
  return { moved: new Set(), queenWarned: false, castleReminded: false, said: new Set() };
}

/** Lesson-specific tips, triggered by the user's move. */
export function coachOnUserMove(coach: string, move: Move, chess: Chess, userWhite: boolean, fullmove: number, st: CoachState): string | null {
  const once = (key: string, text: string) => {
    if (st.said.has(key)) return null;
    st.said.add(key);
    return text;
  };
  if (coach === "opening") {
    const central = ["d4", "e4", "d5", "e5", "c4", "c5"];
    if (fullmove === 1 && move.piece === "p" && central.includes(move.to)) return once("centre", "👍 Great start: a pawn in the centre. Principle #1: control the centre.");
    if (fullmove <= 2 && move.piece === "p" && ["a", "h"].includes(move.to[0])) return once("edge", "🤔 An edge-pawn move doesn't fight for the centre. Try a central pawn or develop a knight.");
    if (move.piece === "q" && fullmove <= 6 && !st.queenWarned) {
      st.queenWarned = true;
      return "⚠️ Coach: the queen came out early. Remember, she can get chased around while I develop with tempo.";
    }
    if (move.piece === "n" && ["a", "h"].includes(move.to[0])) return once("rim", "📏 A knight on the rim is dim! Knights belong towards the centre (c3/f3, c6/f6).");
    if (move.piece !== "p" && move.piece !== "k") {
      // a piece that already moved once (it stands on a square we recorded) is moving again
      const again = st.moved.has(move.from);
      st.moved.delete(move.from);
      st.moved.add(move.to);
      if (again && fullmove <= 10 && !move.captured) return once("twice", `⏱️ You moved the same piece twice (${move.san}). That costs a tempo. Try to develop a new piece each move.`);
    }
    if (move.flags.includes("k") || move.flags.includes("q")) return once("castled", "🏰 Castled: king safe and a rook heading to the centre. Principle #3 ✓");
    if (fullmove >= 10 && !st.castleReminded) {
      const kingSq = userWhite ? "e1" : "e8";
      const k = chess.get(kingSq as never);
      if (k && k.type === "k") {
        st.castleReminded = true;
        return "👑 Your king is still in the centre on move 10. Look for a chance to castle!";
      }
    }
    if (move.piece === "n" || move.piece === "b") {
      const back = userWhite ? "1" : "8";
      if (move.from[1] === back && Math.random() < 0.4) return "✓ Developing a minor piece. Principle #2.";
    }
    return null;
  }
  if (coach === "minority") {
    if (move.piece === "p" && (move.to === "b4" || move.to === "b5")) return once(move.to, move.to === "b4" ? "👍 b4! The minority attack begins: two pawns against three." : "💥 b5! The pawn break: whatever Black does, a weakness appears on the queenside.");
    if (move.piece === "r" && move.to[0] === "c") return once("cfile", "✓ Rook on the c-file, ready to attack the weak pawn once lines open.");
    if (move.piece === "p" && move.to === "a4") return once("a4", "a4 supports b5. Good preparation.");
    return null;
  }
  if (coach === "backward") {
    if (move.to === "d5" && move.piece !== "p") return once("d5", "🎯 A piece on d5, the hole in front of the backward d6 pawn. Exactly the plan!");
    if (move.captured && (move.captured === "n" || move.captured === "b")) return once("trade", "✓ Trading minor pieces makes the backward pawn weaker. Fewer defenders.");
    if (move.piece === "r" && move.to[0] === "d") return once("dfile", "✓ Rook on the d-file: pressure on d6.");
    return null;
  }
  if (coach === "hanging") {
    if (move.captured && move.captured !== "p") return once("trade" + move.to, "✓ Trading pieces is the plan against hanging pawns. With fewer pieces they're harder to defend.");
    if (move.piece === "r" && (move.to[0] === "c" || move.to[0] === "d")) return once("rook" + move.to[0], "✓ Rook lined up against the hanging pawns. Pile up!");
    return null;
  }
  if (coach === "endgame") {
    const kings = chess.board().flat().filter((p) => p && p.type === "k");
    if (kings.length === 2 && move.piece === "k") {
      // opposition: kings on the same file/rank with one square between
      const sqs = chess.board().flatMap((row, r) => row.map((p, f) => (p && p.type === "k" ? [f, r] : null))).filter(Boolean) as number[][];
      const [a, b] = sqs;
      const df = Math.abs(a[0] - b[0]);
      const dr = Math.abs(a[1] - b[1]);
      if ((df === 0 && dr === 2) || (dr === 0 && df === 2)) return once("opp" + move.to, "♔ You took the opposition: the kings face each other and I must give way.");
    }
    if (move.piece === "r" && move.to[1] === "4" && userWhite) return once("bridge", "🌉 Rook to the 4th rank: the Lucena bridge is ready to block checks.");
    return null;
  }
  return null;
}
