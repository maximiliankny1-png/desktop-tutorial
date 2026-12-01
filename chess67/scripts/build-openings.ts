// Builds public/openings.json: { "<epd>": "ECO|Name" } from the lichess chess-openings TSVs (CC0).
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { Chess } from "chess.js";

const out: Record<string, string> = {};
const outLines: [string, string, string][] = [];
for (const f of readdirSync("data").filter((x) => x.endsWith(".tsv")).sort()) {
  const lines = readFileSync(`data/${f}`, "utf8").split("\n").slice(1);
  for (const line of lines) {
    const [eco, name, pgn] = line.split("\t");
    if (!pgn) continue;
    const c = new Chess();
    c.loadPgn(pgn.trim());
    const epd = c.fen().split(" ").slice(0, 4).join(" ");
    out[epd] = `${eco}|${name}`;
    outLines.push([eco, name, pgn.trim()]);
  }
}
writeFileSync("public/openings.json", JSON.stringify(out));
writeFileSync("public/openings-lines.json", JSON.stringify(outLines));
console.log(Object.keys(out).length, "opening positions");
