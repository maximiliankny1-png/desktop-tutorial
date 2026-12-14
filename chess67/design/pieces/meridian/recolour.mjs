// v1.9.4: kmar's "meridian_shaded" (CC0, github.com/kmar/chess_svg_piece_sets; originals next to this file),
// recoloured to ivory and soft grey, with a viewBox added. -> public/pieces/meridian/
//   node design/pieces/meridian/recolour.mjs
import { readFileSync, writeFileSync } from "node:fs";
const here = new URL("./", import.meta.url);
const out = new URL("../../../public/pieces/meridian/", import.meta.url);
for (const c of "wb")
  for (const k of "kqrbnp") {
    let s = readFileSync(new URL(`${c}${k}.svg`, here), "utf8");
    s = s.replace(/<svg\b/, '<svg viewBox="0 0 64 64"');
    if (c === "w") s = s.replace(/#ffffff/gi, "#f7f0e3").replace(/#989898/gi, "#c6b89f");
    else
      s = s.replace(/fill:#000000/gi, "fill:url(#c67body)").replace(/fill="#000000"/gi, 'fill="url(#c67body)"')
        .replace(/<\/svg>\s*$/, '<defs><linearGradient id="c67body" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="56" y2="0"><stop offset="0" stop-color="#6e6e6e"/><stop offset="1" stop-color="#2e2e2e"/></linearGradient></defs></svg>\n');
    writeFileSync(new URL(`${c}${k.toUpperCase()}.svg`, out), s);
  }
