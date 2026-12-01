// Opening names (lichess chess-openings dataset, CC0), keyed by EPD.
let book: Record<string, string> | null = null;
let loading: Promise<void> | null = null;

export function loadOpenings(): Promise<void> {
  if (book) return Promise.resolve();
  if (!loading) {
    loading = fetch("/openings.json")
      .then((r) => r.json())
      .then((j) => {
        book = j;
      })
      .catch(() => {
        book = {};
      });
  }
  return loading;
}

function epd(fen: string): string {
  return fen.split(" ").slice(0, 4).join(" ");
}

/** "C50 Italian Game" or null. Call loadOpenings() first. */
export function lookupOpening(fen: string): string | null {
  if (!book || !fen) return null;
  const v = book[epd(fen)];
  if (!v) return null;
  const [eco, name] = v.split("|");
  return `${eco} ${name}`;
}

/** Name of the deepest known opening along a line of positions. */
export function openingOf(fens: string[]): string | null {
  let name: string | null = null;
  for (const f of fens) {
    const o = lookupOpening(f);
    if (o) name = o;
  }
  return name;
}
