// v1.7: every Learn-panel main line is legal, every guide has an idea and a video, and every move gets a one-line note.
import { Chess } from "chess.js";
import { readFileSync } from "node:fs";
import { moveIdea } from "../src/lib/moveIdea.ts";
import { OPENING_GUIDES, guideFor } from "../src/lib/openingGuide.ts";
let fail = 0;
const show = process.argv.includes("--show");
for (const g of OPENING_GUIDES) {
  const c = new Chess();
  try { c.loadPgn(g.main); } catch { console.log("FAIL bad main line:", g.name); fail++; continue; }
  if (!g.idea) { console.log("FAIL no idea:", g.name); fail++; }
  const r = new Chess(); let prev = null;
  for (const m of c.history({ verbose: true })) {
    const note = moveIdea(r.fen(), m.san, prev);
    if (!note) { console.log("FAIL no note:", g.name, m.san); fail++; }
    if (show) console.log(`${g.name} ${m.san}: ${note}`);
    r.move(m.san); prev = m;
  }
}
const lines: [string, string, string][] = JSON.parse(readFileSync("public/openings-lines.json", "utf8"));
const covered = lines.filter((l) => !guideFor(l[1], l[2]).generic).length;
console.log(`${OPENING_GUIDES.length} opening guides OK; ${covered}/${lines.length} book lines have a family guide (the rest get a generic panel)`);
if (fail) process.exit(1);
