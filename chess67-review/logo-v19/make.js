// Chess 67 logo options (v1.9). node make.js -> a_board.svg, b_engraved.svg, c_move.svg + sheet.png
const fs = require("fs"), path = require("path");
const OUT = __dirname;
// original knight head, facing left, in a 100x100 box (base at y=92)
const KNIGHT = "M30 92 C30 78 36 69 45 62 C40 63.5 33 64.5 27.5 62 C20.5 58.8 18.8 51.5 23 46.5 L37.5 31 C39 25.5 41.5 20.5 45 16.5 L47.5 7 L54.5 15.5 C69.5 18.5 80 32 80.5 52 C81 67 77 80 75.5 92 Z";
const EYE = { x: 44, y: 31, r: 3.2 };
const knight = (tx, ty, s, fill, extra = "") =>
  `<g transform="translate(${tx} ${ty}) scale(${s})"><path d="${KNIGHT}" fill="${fill}" ${extra}/></g>`;

// A: the board itself. Four squares in deep greens, the knight cut across them in the opposite colour of each square;
// "67" sits in a corner like the board's own coordinate labels.
function boardSvg() {
  const D = "#2e4a38", L = "#dfe6d3", S = 512;
  const sq = [[0, 0, L], [S, 0, D], [0, S, D], [S, S, L]];
  const KX = 152, KY = 150, KS = 7.2;
  const kn = (fill) => knight(KX, KY, KS, fill);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><defs>`;
  sq.forEach(([x, y], i) => (s += `<clipPath id="q${i}"><rect x="${x}" y="${y}" width="${S}" height="${S}"/></clipPath>`));
  s += `</defs>`;
  sq.forEach(([x, y, c]) => (s += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${c}"/>`));
  sq.forEach(([, , c], i) => (s += `<g clip-path="url(#q${i})">${kn(c === L ? D : L)}</g>`));
  // the eye, in the colour of the square under it (top-left = light square -> knight dark -> eye light)
  s += `<circle cx="${KX + EYE.x * KS}" cy="${KY + EYE.y * KS}" r="${EYE.r * KS}" fill="${L}"/>`;
  s += `<text x="${S + 40}" y="${128}" text-anchor="start" font-family="Figtree, sans-serif" font-weight="700" font-size="84" fill="${L}">67</text>`;
  return s + `</svg>`;
}

// B: line engraving. Hairlines on a near-black green, swelling towards the back of the neck like a banknote engraving.
function engravedSvg() {
  const G = "#13241b", INK = "#d8d2bb", tx = 150, ty = 88, k = 7.6;
  let lines = "";
  for (let y = 0; y <= 100; y += 2.6) {
    const w = 0.7 + 0.75 * (y / 100); // thicker lower down
    lines += `<path d="M0 ${y.toFixed(2)} L100 ${(y - 6).toFixed(2)}" stroke="${INK}" stroke-width="${w.toFixed(2)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><defs><clipPath id="k"><path d="${KNIGHT}"/></clipPath></defs>
<rect width="1024" height="1024" fill="${G}"/>
<g transform="translate(${tx} ${ty}) scale(${k})"><g clip-path="url(#k)">${lines}</g>
<path d="${KNIGHT}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
<circle cx="${EYE.x}" cy="${EYE.y}" r="${EYE.r}" fill="${G}" stroke="${INK}" stroke-width="0.8"/></g>
<text x="874" y="946" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="118" fill="${INK}">67</text></svg>`;
}

// C: the move. Oxblood ground, the knight on its square and its L-shaped jump drawn out: what the app teaches, one move at a time.
function moveSvg() {
  const R = "#4b1c25", B = "#efe6d8", F = "#5c2530", c = 300;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="${R}"/>`;
  // faint 3x2 grid of squares
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++)
    if ((i + j) % 2 === 0) s += `<rect x="${62 + i * c}" y="${212 + j * c}" width="${c}" height="${c}" fill="${F}"/>`;
  // L path: from the knight's square two across, one up
  s += `<path d="M372 662 H812 V440" fill="none" stroke="${B}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 74"/>`;
  s += `<circle cx="812" cy="362" r="64" fill="none" stroke="${B}" stroke-width="30"/>`;
  s += knight(62, 520, 2.9, B);
  return s + `</svg>`;
}

const files = { "a_board.svg": boardSvg(), "b_engraved.svg": engravedSvg(), "c_move.svg": moveSvg() };
for (const [n, svg] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), svg);

(async () => {
  const { chromium } = require(process.argv[2] || "playwright-core");
  const b = await chromium.launch({ channel: "msedge" });
  const p = await b.newPage({ viewport: { width: 1500, height: 820 } });
  const card = (n, label) => `<div class="c"><div class="row">
    <img src="data:image/svg+xml;base64,${Buffer.from(files[n]).toString("base64")}" style="width:300px;border-radius:66px">
    <div class="small"><img src="data:image/svg+xml;base64,${Buffer.from(files[n]).toString("base64")}" style="width:96px;border-radius:21px">
    <img src="data:image/svg+xml;base64,${Buffer.from(files[n]).toString("base64")}" style="width:48px;border-radius:11px">
    <img src="data:image/svg+xml;base64,${Buffer.from(files[n]).toString("base64")}" style="width:24px;border-radius:5px"></div></div><p>${label}</p></div>`;
  await p.setContent(`<html><head><style>@font-face{font-family:Figtree;src:url(file:///C:/Users/GRIGS/Documents/GitHub/desktop-tutorial/chess67/public/fonts/figtree-700.woff2)}
  body{margin:0;background:#f2f2f2;font:600 22px system-ui;display:flex;gap:40px;padding:60px 50px}
  .c{display:flex;flex-direction:column;gap:18px}.row{display:flex;gap:22px;align-items:flex-end}.small{display:flex;flex-direction:column;gap:14px;align-items:center}
  p{margin:0;color:#222}</style></head><body>${card("a_board.svg", "A · The board")}${card("b_engraved.svg", "B · Engraved")}${card("c_move.svg", "C · The move")}</body></html>`);
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(OUT, "sheet.png") });
  await b.close();
})();
