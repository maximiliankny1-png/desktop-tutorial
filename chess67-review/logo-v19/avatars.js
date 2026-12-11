// Classical avatars (v1.9 proposal): a cameo, the ivory piece silhouette on a deep ground with a fine inner ring.
// Same ids as now ("N-g" = knight on colour g), so no database change: only the colours and the drawing change.
const fs = require("fs"), path = require("path");
const PIECES = "KQRBNP".split("");
const GROUNDS = { y: "#8a6a2f", g: "#2e4a38", b: "#22324f", r: "#5b1f27", p: "#46304f", k: "#2a2a2e" }; // brass, bottle green, navy, oxblood, aubergine, graphite
const IVORY = "#ece6d6";
const piece = (p) => fs.readFileSync(`C:/Users/GRIGS/Documents/GitHub/desktop-tutorial/chess67/public/pieces/cburnett/w${p}.svg`);
const avatar = (p, c, size) => `<div class="av" style="width:${size}px;height:${size}px;background:${GROUNDS[c]}">
  <div class="ring"></div><div class="pc" style="-webkit-mask-image:url(data:image/svg+xml;base64,${piece(p).toString("base64")})"></div></div>`;
(async () => {
  const logo = fs.readFileSync(path.join(__dirname, "a_board.svg")).toString("base64");
  const { chromium } = require(process.argv[2]);
  const b = await chromium.launch({ channel: "msedge" });
  const pg = await b.newPage({ viewport: { width: 1180, height: 760 } });
  let grid = "";
  for (const c of Object.keys(GROUNDS)) grid += `<div class="r">${PIECES.map((p) => avatar(p, c, 72)).join("")}</div>`;
  await pg.setContent(`<html><head><style>
  body{margin:0;background:#f3f2ee;font:600 20px system-ui;color:#222;display:flex;gap:60px;padding:50px}
  .av{position:relative;border-radius:50%;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
  .ring{position:absolute;inset:6%;border-radius:50%;border:1.5px solid ${IVORY};opacity:.45}
  .pc{position:absolute;inset:17%;background:${IVORY};-webkit-mask-size:contain;-webkit-mask-repeat:no-repeat;-webkit-mask-position:center}
  .r{display:flex;gap:14px;margin-bottom:14px}.col{display:flex;flex-direction:column;gap:18px}
  .big{display:flex;gap:18px;align-items:flex-end}</style></head><body>
  <div class="col"><p style="margin:0">Logo A, no number</p><div class="big">
   <img src="data:image/svg+xml;base64,${logo}" style="width:260px;border-radius:58px">
   <img src="data:image/svg+xml;base64,${logo}" style="width:72px;border-radius:16px">
   <img src="data:image/svg+xml;base64,${logo}" style="width:36px;border-radius:8px"></div>
   <p style="margin:18px 0 0">In the app, at real size</p><div class="big">${avatar("N", "g", 40)}${avatar("Q", "r", 40)}${avatar("K", "b", 40)}${avatar("R", "y", 28)}${avatar("B", "p", 28)}</div></div>
  <div class="col"><p style="margin:0">Classical avatars: 6 pieces × 6 grounds</p><div>${grid}</div></div></body></html>`);
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: path.join(__dirname, "avatars_sheet.png") });
  await b.close();
})();
