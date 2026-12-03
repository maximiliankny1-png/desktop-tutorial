import { t } from "./i18n.ts";
import { CLS_INFO } from "./review.ts";
// Puzzles made from your own mistakes in reviewed games.
import { gamesStore } from "./store.ts";
import { GameTree } from "./tree.ts";
import { reviewFor } from "./progress.ts";
import type { Puzzle } from "./puzzles.ts";

export interface MistakePuzzle extends Puzzle {
  label: string;
  played: string;
}

export function mistakePuzzles(): MistakePuzzle[] {
  const out: MistakePuzzle[] = [];
  for (const g of gamesStore.get().games) {
    if (!g.userColor) continue;
    const rv = reviewFor(g.id);
    if (!rv) continue;
    let tree: GameTree;
    try {
      tree = GameTree.fromPgn(g.pgn);
    } catch {
      continue;
    }
    const main = tree.mainline();
    const fens = main.map((n) => n.fen);
    const ucis = main.slice(1).map((n) => n.uci!);
    if (ucis.join(" ") !== rv.ucis.join(" ")) continue; // review belongs to a different version of the game
    rv.review.moves.forEach((m, i) => {
      if (i < 1 || !m.bestUci) return;
      if (!["blunder", "mistake", "miss"].includes(m.cls)) return;
      if (fens[i].split(" ")[1] !== g.userColor) return;
      const opp = g.userColor === "w" ? g.black : g.white;
      out.push({
        id: `my-${g.id}-${i}`,
        fen: fens[i - 1],
        moves: [ucis[i - 1], m.bestUci],
        rating: 0,
        themes: [],
        label: t("vs {opponent} · move {move} ({cls})", { opponent: opp, move: Math.floor(i / 2) + 1, cls: t(CLS_INFO[m.cls].label).toLowerCase() }),
        played: m.san,
      });
    });
  }
  return out;
}
