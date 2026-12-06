// v1.7.4 Openings trainer: "Pick your openings". A repertoire = one or more opening families per group (White,
// against 1.e4, against 1.d4). The trainer then drills only those families, from the family's side.
import { tx } from "./i18n.ts";

export type RepGroup = "white" | "e4" | "d4";
export const REP_GROUPS: { id: RepGroup; label: string }[] = [
  { id: "white", label: tx("With White") },
  { id: "e4", label: tx("Against 1.e4") },
  { id: "d4", label: tx("Against 1.d4") },
];

type Line = [eco: string, name: string, pgn: string];

export interface Family {
  id: string;
  group: RepGroup;
  /** the side you play in this family's lines */
  side: "w" | "b";
  /** opening names stay English (like the rest of the openings data) */
  name: string;
  /** one short line on why you'd pick it (opening content: English, like the opening names and guides) */
  blurb: string;
  match: (l: Line) => boolean;
}

const named = (...prefixes: string[]) => (l: Line) => prefixes.some((p) => l[1].startsWith(p));

export const FAMILIES: Family[] = [
  // White
  { id: "italian", group: "white", side: "w", name: "Italian Game", blurb: "Quick development and a classic attack on f7", match: named("Italian Game") },
  { id: "london", group: "white", side: "w", name: "London System", blurb: "One solid setup against almost anything", match: (l) => l[1].includes("London System") },
  { id: "queens-gambit", group: "white", side: "w", name: "Queen's Gambit", blurb: "Central control with d4 and c4", match: named("Queen's Gambit Declined", "Queen's Gambit Accepted", "Queen's Gambit Refused", "Slav Defense") },
  { id: "ruy-lopez", group: "white", side: "w", name: "Ruy Lopez", blurb: "Long-term pressure on e5", match: named("Ruy Lopez") },
  { id: "scotch", group: "white", side: "w", name: "Scotch Game", blurb: "Opens the centre straight away", match: named("Scotch Game") },
  { id: "english", group: "white", side: "w", name: "English Opening", blurb: "Flexible and positional", match: named("English Opening") },
  // against 1.e4
  { id: "caro-kann", group: "e4", side: "b", name: "Caro-Kann Defense", blurb: "Solid, with a healthy pawn structure", match: named("Caro-Kann Defense") },
  { id: "e5", group: "e4", side: "b", name: "1...e5", blurb: "Classical open games: Italian, Ruy Lopez, Scotch from Black's side", match: (l) => l[2].startsWith("1. e4 e5") },
  { id: "sicilian", group: "e4", side: "b", name: "Sicilian Defense", blurb: "Sharp and unbalanced, plays for a win", match: named("Sicilian Defense") },
  { id: "french", group: "e4", side: "b", name: "French Defense", blurb: "A rock-solid centre and clear pawn breaks", match: named("French Defense") },
  { id: "scandinavian", group: "e4", side: "b", name: "Scandinavian Defense", blurb: "Simple to learn, with a clear setup", match: named("Scandinavian Defense") },
  // against 1.d4
  { id: "qgd", group: "d4", side: "b", name: "Queen's Gambit Declined", blurb: "Holds the centre with ...e6 and ...d5", match: named("Queen's Gambit Declined") },
  { id: "slav", group: "d4", side: "b", name: "Slav Defense", blurb: "Supports d5 and keeps the light bishop free", match: named("Slav Defense", "Semi-Slav Defense") },
  { id: "kid", group: "d4", side: "b", name: "King's Indian Defense", blurb: "Lets White take the centre, then strikes back", match: named("King's Indian Defense") },
  { id: "nimzo", group: "d4", side: "b", name: "Nimzo-Indian Defense", blurb: "Pins the knight and fights for e4", match: named("Nimzo-Indian Defense") },
];
export const familyById = (id: string) => FAMILIES.find((f) => f.id === id);

/** the suggested first repertoire for a rating: one for White, one against 1.e4, one against 1.d4 */
export function suggestedFamilies(rating: number): string[] {
  if (rating < 1200) return ["italian", "caro-kann", "qgd"];
  if (rating < 1800) return ["queens-gambit", "e5", "slav"];
  return ["ruy-lopez", "sicilian", "nimzo"];
}

/** the family of a line in the chosen repertoire (first match in the order chosen), or null */
export function familyOf(line: Line, chosen: string[]): Family | null {
  for (const id of chosen) {
    const f = familyById(id);
    if (f && f.match(line)) return f;
  }
  return null;
}
