// Shared bits for all Z1LLxGMD overlays. Settings come from the URL: page.html?name=Z1LL&c=cyan
const P = new URLSearchParams(location.search);
const arg = (k, d) => (P.get(k) ?? d);
const COL = { cyan: '#3FE0FF', purple: '#B57BFF', yellow: '#FFD43B', green: '#4BE38A', pink: '#FF6FB5', white: '#FFFFFF' };
const col = (k, d) => COL[arg(k, d)] || arg(k, d) || COL[d];
const INK = '#0A0820';
const fontsReady = () => Promise.all([
  new FontFace('Lilita', 'url(fonts/LilitaOne.ttf)').load(),
  new FontFace('Mont', 'url(fonts/Montserrat900.ttf)', { weight: '900' }).load()
]).then(fs => fs.forEach(f => document.fonts.add(f))).catch(() => {});

// GD-style cube icon (cyan body, purple face) drawn on a canvas context, centred at 0,0
function cube(g, s, body = COL.cyan, face = COL.purple) {
  const r = s / 2, w = Math.max(3, s * 0.07);
  g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = INK;
  g.fillStyle = body; rr(g, -r, -r, s, s, s * 0.08); g.fill(); g.stroke();
  g.fillStyle = face; rr(g, -r * 0.55, -r * 0.55, s * 0.55, s * 0.55, s * 0.04); g.fill(); g.stroke();
  g.fillStyle = INK; g.fillRect(-r * 0.36, -r * 0.18, s * 0.12, s * 0.14); g.fillRect(r * 0.12, -r * 0.18, s * 0.12, s * 0.14);
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
// time source: live clock, or a fixed time when rendering video frames (window.__t)
const T0 = performance.now();
const now = () => (window.__t ?? (performance.now() - T0) / 1000);
function loop(draw) { const f = () => { draw(now()); if (window.__t == null) requestAnimationFrame(f); }; f(); window.__draw = draw; }
