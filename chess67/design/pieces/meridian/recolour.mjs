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
    else {
      // v1.10.0: one solid dark body, the black queen's (her shapes lie past the old left-to-right
      // gradient, so only the other pieces showed its pale side)
      s = s.replace(/fill:#000000/gi, "fill:#2e2e2e").replace(/fill="#000000"/gi, 'fill="#2e2e2e"');
      // the knight's mane is a white shine wedge in the original: keep the shape, lose the shine
      if (k === "n") s = s.replace(/style="[^"]*"(?=\s+d="M 36\.040387)/, 'style="fill:#3d3d3d;stroke:#000000;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"');
    }
    writeFileSync(new URL(`${c}${k.toUpperCase()}.svg`, out), s);
  }
