// v1.9.3: three original piece sets (walnut, slate, punch) -> public/pieces/<set>/{w,b}{K,Q,R,B,N,P}.svg
//   node design/pieces/make_v193.mjs
// A piece = `body` (silhouette shapes, outlined as one union) + `cut` (detail lines) + optional `dot` (eyes).
import { mkdirSync, writeFileSync } from "node:fs";

const out = new URL("../../public/pieces/", import.meta.url);
const P = (d) => `<path d="${d}"/>`;
const C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const R = (x, y, w, h, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;

// ---------------------------------------------------------------- walnut: turned, Staunton-like
const base = R(20, 82, 60, 11, 4) + P("M25 83 C27 76 33 75 36 73 L64 73 C67 75 73 76 75 83 Z");
const walnut = {
  P: { body: base + C(50, 33, 13) + R(36, 43, 28, 7, 3.5) + P("M43 49 C43 62 37 68 32 74 L68 74 C63 68 57 62 57 49 Z"), cut: "M27 82 H73 M37 73 H63" },
  R: { body: base + P("M28 18 H38 V25 H45 V18 H55 V25 H62 V18 H72 V36 H28 Z") + P("M34 35 H66 C62 48 62 61 68 74 H32 C38 61 38 48 34 35 Z"), cut: "M27 82 H73 M34 73 H66 M31 36 H69" },
  B: { body: base + C(50, 12, 5) + P("M50 15 C40 23 32 33 34 43 C35 50 41 54 50 54 C59 54 65 50 66 43 C68 33 60 23 50 15 Z") + R(34, 52, 32, 7, 3.5) + P("M43 58 C43 65 38 70 33 74 L67 74 C62 70 57 65 57 58 Z"), cut: "M57 24 L46 40 M27 82 H73 M37 73 H63" },
  Q: { body: base + C(50, 10, 5.5) + P("M29 45 L23 20 C28 26 32 27 35 24 C37 27 41 26 43 19 C45 23 47 23 50 17 C53 23 55 23 57 19 C59 26 63 27 65 24 C68 27 72 26 77 20 L71 45 Z") + R(31, 43, 38, 8, 4) + P("M39 50 C40 61 36 68 31 74 L69 74 C64 68 60 61 61 50 Z"), cut: "M27 82 H73 M35 73 H65 M34 44 H66" },
  K: { body: base + P("M46 5 H54 V11 H60 V19 H54 V26 H46 V19 H40 V11 H46 Z") + P("M32 46 C24 38 26 27 37 27 C43 27 46 24 50 23 C54 24 57 27 63 27 C74 27 76 38 68 46 Z") + R(31, 44, 38, 8, 4) + P("M39 51 C40 61 36 68 31 74 L69 74 C64 68 60 61 61 51 Z"), cut: "M27 82 H73 M35 73 H65 M34 45 H66" },
  N: { body: base + P("M31 74 C32 62 40 57 46 49 C41 49 37 52 33 54 C28 57 20 53 21 47 C22 42 29 38 35 28 C38 22 43 19 48 18 L49 7 L57 16 C71 19 78 34 76 50 C75 61 70 66 70 74 Z"), cut: "M54 20 C66 27 70 43 63 60 M25 48 L29 46 M27 82 H73 M33 73 H68", dot: C(45, 29, 3) },
};
const wood = (c) => c === "w"
  ? { hi: "#fcebc4", mid: "#eccb8f", lo: "#c4934f", edge: "#4a2a10", cut: "#6b421d", grain: "#a8713a" }
  : { hi: "#96603a", mid: "#6b3d21", lo: "#3a1d0c", edge: "#140803", cut: "#d9a873", grain: "#2a1206" };
function walnutSvg(k, c) {
  const p = walnut[k], w = wood(c);
  return `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="80" y2="0"><stop offset="0" stop-color="${w.mid}"/><stop offset=".3" stop-color="${w.hi}"/><stop offset="1" stop-color="${w.lo}"/></linearGradient><clipPath id="s">${p.body}</clipPath></defs>` +
    `<g fill="${w.edge}" stroke="${w.edge}" stroke-width="6" stroke-linejoin="round">${p.body}</g><g fill="url(#g)">${p.body}</g>` +
    `<g clip-path="url(#s)" fill="none" stroke="${w.grain}" stroke-width="1.3" opacity=".45"><path d="M42 0 C38 30 46 55 40 100 M56 0 C62 30 52 62 59 100 M67 0 C70 25 64 60 69 100"/></g>` +
    `<path d="${p.cut}" fill="none" stroke="${w.cut}" stroke-width="2.6" stroke-linecap="round"/>` +
    (p.dot ? `<g fill="${w.cut}">${p.dot}</g>` : "");
}

// ---------------------------------------------------------------- slate: flat geometry, floating base bar
const bar = R(22, 83, 56, 10, 2);
const slate = {
  P: { body: C(50, 36, 15) + P("M42 54 H58 L68 77 H32 Z") },
  R: { body: P("M27 17 H39 V27 H44 V17 H56 V27 H61 V17 H73 V40 H64 V77 H36 V40 H27 Z") },
  B: { body: P("M50 8 C66 22 72 36 68 47 C65 56 58 58 50 58 C42 58 35 56 32 47 C28 36 34 22 50 8 Z") + P("M41 63 H59 L66 77 H34 Z"), cut: "M62 23 L47 42" },
  Q: { body: P("M32 77 L18 27 L35 47 L40 17 L50 43 L60 17 L65 47 L82 27 L68 77 Z") + C(18, 22, 6) + C(40, 13, 6) + C(60, 13, 6) + C(82, 22, 6) },
  K: { body: P("M45 7 H55 V16 H64 V26 H55 V38 H45 V26 H36 V16 H45 Z") + P("M24 41 H76 L66 77 H34 Z"), cut: "M50 48 V68" },
  N: { body: P("M32 77 L36 61 L52 46 L34 53 L22 45 L43 20 L44 8 L56 18 C70 23 76 36 74 52 L69 77 Z"), dot: C(47, 28, 3.6) },
};
function slateSvg(k, c) {
  const p = slate[k];
  const [fill, edge, ew, detail] = c === "w" ? ["#fbfaf5", "#262b36", 7, "#262b36"] : ["#323a4b", "#10131a", 6, "#f4f2ea"];
  const all = p.body + bar;
  return `<g fill="${edge}" stroke="${edge}" stroke-width="${ew}" stroke-linejoin="round">${all}</g><g fill="${fill}">${all}</g>` +
    (c === "b" ? `<rect x="27" y="86.5" width="46" height="3" rx="1.5" fill="#aeb6c8"/>` : "") +
    (p.cut ? `<path d="${p.cut}" fill="none" stroke="${detail}" stroke-width="5" stroke-linecap="round"/>` : "") +
    (p.dot ? `<g fill="${detail}">${p.dot}</g>` : "");
}

// ---------------------------------------------------------------- punch: chunky, heavy outline, high contrast
const slab = R(17, 76, 66, 16, 8);
const punch = {
  P: { body: C(50, 40, 18) + P("M28 78 C28 54 72 54 72 78 Z") + slab, cut: "M26 77 H74" },
  R: { body: P("M22 16 H37 V28 H43 V16 H57 V28 H63 V16 H78 V44 H22 Z") + R(30, 40, 40, 40) + slab, cut: "M26 77 H74 M31 44 H69" },
  B: { body: C(50, 13, 7) + P("M50 16 C74 30 76 46 72 56 C68 68 58 70 50 70 C42 70 32 68 28 56 C24 46 26 30 50 16 Z") + P("M34 78 L40 64 H60 L66 78 Z") + slab, cut: "M63 30 L44 52 M26 77 H74" },
  Q: { body: C(22, 27, 10) + C(50, 16, 11) + C(78, 27, 10) + P("M28 76 L16 30 L36 46 L44 20 H56 L64 46 L84 30 L72 76 Z") + slab, cut: "M26 77 H74 M32 62 H68" },
  K: { body: P("M43 4 H57 V14 H68 V27 H57 V40 H43 V27 H32 V14 H43 Z") + R(20, 37, 60, 24, 11) + P("M28 56 H72 L68 78 H32 Z") + slab, cut: "M26 77 H74 M29 60 H71" },
  N: { body: P("M28 78 C28 64 38 58 46 52 L28 58 C18 58 14 46 22 40 L40 18 L42 5 L56 15 C74 18 82 34 80 52 L74 78 Z") + slab, cut: "M26 77 H74 M58 23 C68 32 70 48 66 60", dot: C(43, 30, 5.5) },
};
function punchSvg(k, c) {
  const p = punch[k];
  const [fill, detail] = c === "w" ? ["#ffffff", "#000000"] : ["#0b0b0d", "#ffffff"];
  const g = (col, w) => `<g fill="${col}" stroke="${col}" stroke-width="${w}" stroke-linejoin="round">${p.body}</g>`;
  // white: black ring. black: black body inside a white ring and a thin black keyline, so it stands out on dark squares
  return (c === "w" ? g("#000000", 9) : g("#000000", 10) + g("#ffffff", 7)) + `<g fill="${fill}">${p.body}</g>` +
    `<path d="${p.cut}" fill="none" stroke="${detail}" stroke-width="4" stroke-linecap="round"/>` +
    (p.dot ? `<g fill="${detail}">${p.dot}</g>` : "");
}

for (const [set, draw] of [["walnut", walnutSvg], ["slate", slateSvg], ["punch", punchSvg]]) {
  mkdirSync(new URL(`${set}/`, out), { recursive: true });
  for (const k of "KQRBNP") for (const c of "wb")
    writeFileSync(new URL(`${set}/${c}${k}.svg`, out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="45" height="45">${draw(k, c)}</svg>\n`);
}
