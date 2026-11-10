// ---------- Mitts Explains: studio, props and diagram pieces (flat cartoon, thick ink, everything rounded) ----------
const FLOOR = 1600;
const BLUE = '#2f9bdc', RED = '#E8333A', YEL = '#F7D23A', CREAM = '#fffaf0';
const pk = (lt, t0, d = .35) => backOut(clamp((lt - t0) / d));       // pop-in scale 0..1 (with overshoot)
const fi = (lt, t0, d = .3) => easeOut(clamp((lt - t0) / d));         // ease-in 0..1
function popAt(ctx, x, y, k, fn) { if (k <= .001) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(ctx); ctx.restore(); }
function camAt(ctx, cx, cy, z = 1, r = 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 960); ctx.rotate(r); ctx.scale(z, z); ctx.translate(-cx, -cy); }
// studio: flat cream stage (like the reference), a soft floor band so feet sit on something
const BG = '#FFF5C8';
function studio(ctx, t, o = {}) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = o.bg || BG; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(540, 820, 200, 540, 900, 1300); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-1500, FLOOR + 30); ctx.quadraticCurveTo(540, FLOOR - 30, 2600, FLOOR + 30); ctx.lineTo(2600, 3500); ctx.lineTo(-1500, 3500); ctx.closePath(); ctx.fillStyle = o.floor || 'rgba(214,190,120,.28)'; ctx.fill();
  if (o.motes !== false) motes(ctx, t);
}
// Mitts with water inside him: drawn offscreen, then the water is painted only over his own pixels (source-atop)
const OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; const octx = OFF.getContext('2d');
function mittsW(ctx, o, level, t) {
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.setTransform(ctx.getTransform());
  mitts(octx, o);
  if (level > 0) {
    const s = o.s || 620, y0 = (o.y || FLOOR), wy = y0 - s * 1.06 * level, x = o.x;
    octx.save(); octx.globalCompositeOperation = 'source-atop';
    octx.beginPath(); octx.moveTo(x - s, wy); for (let i = 0; i <= 24; i++) { const xx = x - s * .5 + i * s / 24; octx.lineTo(xx, wy + Math.sin(i * .9 + t * 5) * s * .008); } octx.lineTo(x + s, y0 - 4); octx.lineTo(x - s, y0 - 4); octx.closePath();
    octx.fillStyle = 'rgba(70,185,250,.42)'; octx.fill();
    octx.beginPath(); for (let i = 0; i <= 24; i++) { const xx = x - s * .5 + i * s / 24; const yy = wy + Math.sin(i * .9 + t * 5) * s * .008; i ? octx.lineTo(xx, yy) : octx.moveTo(xx, yy); } octx.lineWidth = s * .012; octx.strokeStyle = 'rgba(255,255,255,.85)'; octx.stroke();
    for (let i = 0; i < 5; i++) { const ph = (t * .5 + i * .2) % 1; circle(octx, x - s * .08 + i * s * .04, lerp(y0 - s * .1, wy, ph), s * .008); octx.fillStyle = 'rgba(255,255,255,.7)'; octx.fill(); }
    octx.restore();
    mitts(octx, Object.assign({}, o, { mitOnly: true }));  // mittens stay yellow above the water
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(OFF, 0, 0); ctx.restore();
}
// drops bursting off a point (like the reference's hair shards): fly out, spin, fall, fade
function burstDrops(ctx, x, y, lt, n = 14, seed = 1, col = '#5cc0f2', spd = 520, sz = 16) {
  if (lt < 0 || lt > 1.6) return; const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (R() - .5) * 2.6, v = spd * (.6 + R() * .6), r = sz * (.7 + R() * .6);
    const px = x + Math.cos(a) * v * lt, py = y + Math.sin(a) * v * lt + 700 * lt * lt;
    ctx.save(); ctx.globalAlpha = clamp(1.4 - lt); drop(ctx, px, py, r * (1 - lt * .3), col); ctx.restore();
  }
}
// red pointer line that draws from a point on the body to a label (reference style)
function pointer(ctx, x0, y0, x1, y1, k) {
  if (k <= 0) return; const e = easeOut(clamp(k));
  circle(ctx, x0, y0, 14 * Math.min(1, k * 3)); fillStroke(ctx, RED, 5);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = RED; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, e), lerp(y0, y1, e)); ctx.stroke(); ctx.restore();
}
function tuft(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 14 - 6, 0); ctx.quadraticCurveTo(i * 20, -40 - (i === 0) * 14, i * 14 + 6, 0); ctx.closePath(); fillStroke(ctx, '#7cc35e', 5); } ctx.restore(); }
// talking: Mitts is the narrator, so his mouth moves while a word is being spoken
const talking = t => TL.words.some(w => t >= w.s - .03 && t < w.e + .02 && !w.who);
const blink = t => { const p = (t + 1.3) % 3.7; return p < .12 ? Math.sin(p / .12 * Math.PI) : 0; };
function mitts(ctx, o) {
  const t = o.t; const face = Object.assign({ eye: 'normal', look: [.5, 0], blink: blink(t), mouth: talking(t) ? 'talk' : (o.rest || 'smile') }, o.face || {});
  if (o.face && o.face.mouth === undefined && talking(t)) face.mouth = 'talk';
  person(ctx, Object.assign({ kind: 'mitts', s: 620, y: FLOOR, wind: .3 }, o, { face }));
}
// poses (angles from vertical: + = forward; second number = elbow bend)
let P = {
  stand: STAND,
  explain: t => ({ legs: STAND.legs, arms: { B: [.15, .3], F: [1.25 + Math.sin(t * 2.2) * .12, .55] } }),
  point: (a = 2.1) => ({ legs: STAND.legs, arms: { B: [.12, .3], F: [a, .08] } }),
  wave: t => ({ legs: STAND.legs, arms: { B: [.12, .3], F: [2.7, .35 + Math.sin(t * 11) * .35] } }),
  hold: { legs: STAND.legs, arms: { B: [.12, .3], F: [1.75, 1.0] } },
  drink: { legs: STAND.legs, arms: { B: [.12, .3], F: { ik: [.24, -.72], bend: -1 } } },
  head: { legs: STAND.legs, arms: { B: [.12, .3], F: { ik: [.08, -1.02], bend: -1 } } },
  cup: { legs: STAND.legs, arms: { B: [1.35, .7], F: [1.2, .75] } },
  walk: t => walkPose(t * 6, .55),
};
// a water drop (point up, round bottom) with a highlight and optional face
function drop(ctx, x, y, r, col = '#5cc0f2', face = null, t = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -r * 1.5); ctx.bezierCurveTo(r * .25, -r * 1.05, r, -r * .55, r, r * .1); ctx.arc(0, r * .1, r, 0, Math.PI); ctx.bezierCurveTo(-r, -r * .55, -r * .25, -r * 1.05, 0, -r * 1.5); ctx.closePath();
  fillStroke(ctx, col, Math.max(3, r * .09));
  ellipse(ctx, -r * .42, -r * .15, r * .14, r * .26, .4); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
  if (face) cuteFace(ctx, 0, r * .2, r * .9, face, t);
  ctx.restore();
}
// generic front-facing cartoon face (for organs and props)
function cuteFace(ctx, x, y, s, f = {}, t = 0) {
  const mood = f.mood || 'happy', bl = blink(t + (f.seed || 0));
  [-1, 1].forEach(sd => {
    const ex = x + sd * s * .3, ey = y - s * .08;
    if (mood === 'dizzy') { ctx.beginPath(); for (let a = 0; a < 12; a += .3) { const rr = s * (.01 + a * .009); const px = ex + Math.cos(a + t * 8) * rr, py = ey + Math.sin(a + t * 8) * rr; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.lineWidth = s * .05; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); return; }
    if (mood === 'tired') { ctx.beginPath(); ctx.arc(ex, ey, s * .1, .2, Math.PI - .2); ctx.lineWidth = s * .055; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); return; }
    ellipse(ctx, ex, ey, s * .12, s * .14 * (1 - bl * .9)); fillStroke(ctx, '#fff', s * .045);
    circle(ctx, ex + s * .02, ey + s * .02, s * .065 * (1 - bl)); ctx.fillStyle = INK; ctx.fill();
    circle(ctx, ex + s * .045, ey - s * .015, s * .022 * (1 - bl)); ctx.fillStyle = '#fff'; ctx.fill();
  });
  ctx.lineWidth = s * .05; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  const my = y + s * .22;
  if (mood === 'happy') { ctx.beginPath(); ctx.moveTo(x - s * .16, my - s * .03); ctx.quadraticCurveTo(x, my + s * .17, x + s * .16, my - s * .03); ctx.closePath(); fillStroke(ctx, '#8B2E3A', s * .045); }
  else if (mood === 'sad' || mood === 'tired') { ctx.beginPath(); ctx.arc(x, my + s * .1, s * .12, Math.PI + .5, -.5); ctx.stroke(); }
  else if (mood === 'worried' || mood === 'dizzy') { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const px = x - s * .14 + i * s * .035, py = my + Math.sin(i * 1.7 + t * 14) * s * .025; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  else if (mood === 'o') { ellipse(ctx, x, my, s * .07, s * .09); fillStroke(ctx, '#8B2E3A', s * .045); }
  if (f.blush !== false && mood === 'happy') { [-1, 1].forEach(sd => { ellipse(ctx, x + sd * s * .42, y + s * .14, s * .09, s * .05); ctx.fillStyle = 'rgba(255,120,140,.45)'; ctx.fill(); }); }
}
// rounded white card
function card(ctx, x, y, w, h, fill = CREAM, lw = 7, r = 28) { rrect(ctx, x - w / 2, y - h / 2, w, h, r); ctx.save(); ctx.shadowColor = 'rgba(30,40,60,.18)'; ctx.shadowOffsetY = 10; ctx.shadowBlur = 0; ctx.fillStyle = fill; ctx.fill(); ctx.restore(); fillStroke(ctx, null, lw); }
function label(ctx, str, x, y, size = 46, col = INK, align = 'center') { text(ctx, str, x, y, size, col, INK, 0, 'Poppins', 700, align); }
function badge(ctx, str, x, y, size = 60, fill = RED, col = '#fff') {
  ctx.save(); ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + size * .9;
  rrect(ctx, x - w / 2, y - size * .72, w, size * 1.44, size * .72); fillStroke(ctx, fill, 7);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(str, x, y + size * .05); ctx.restore();
}
function check(ctx, x, y, r, ok = true) {
  circle(ctx, x, y, r); fillStroke(ctx, ok ? '#53c46a' : RED, 6);
  ctx.lineWidth = r * .26; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.beginPath();
  if (ok) { ctx.moveTo(x - r * .45, y); ctx.lineTo(x - r * .1, y + r * .35); ctx.lineTo(x + r * .5, y - r * .35); } else { ctx.moveTo(x - r * .38, y - r * .38); ctx.lineTo(x + r * .38, y + r * .38); ctx.moveTo(x + r * .38, y - r * .38); ctx.lineTo(x - r * .38, y + r * .38); }
  ctx.stroke();
}
// water bottle in the hand (person units), level 0..1
function bottleProp(level, tilt = 0) {
  return (ctx, hx, hy) => { ctx.save(); ctx.translate(hx, hy - .02); ctx.rotate(tilt);
    rrect(ctx, -.04, -.15, .08, .2, .025); ctx.fillStyle = 'rgba(220,240,255,.9)'; ctx.fill();
    if (level > 0) { ctx.save(); rrect(ctx, -.04, -.15, .08, .2, .025); ctx.clip(); ctx.fillStyle = '#6cc8f5'; ctx.fillRect(-.06, .05 - .19 * level, .12, .2); ctx.restore(); }
    rrect(ctx, -.04, -.15, .08, .2, .025); fillStroke(ctx, null, .012);
    rrect(ctx, -.025, -.19, .05, .045, .012); fillStroke(ctx, BLUE, .012); ctx.restore(); };
}
// big jug with a water level and a number
function jug(ctx, x, y, w, h, level, str) {
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -w / 2, -h / 2, w, h, w * .2); ctx.fillStyle = 'rgba(235,248,255,.95)'; ctx.fill();
  ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, w * .2); ctx.clip(); const wy = h / 2 - h * level;
  ctx.beginPath(); ctx.moveTo(-w, wy); for (let i = 0; i <= 20; i++) ctx.lineTo(-w / 2 + i * w / 20, wy + Math.sin(i * .9 + performance.now() * 0) * 4); ctx.lineTo(w, h); ctx.lineTo(-w, h); ctx.closePath(); ctx.fillStyle = '#5cc0f2'; ctx.fill(); ctx.restore();
  rrect(ctx, -w / 2, -h / 2, w, h, w * .2); fillStroke(ctx, null, 8);
  rrect(ctx, -w * .22, -h / 2 - 40, w * .44, 50, 16); fillStroke(ctx, BLUE, 7);
  ellipse(ctx, -w * .3, -h * .15, w * .05, h * .18); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
  if (str) text(ctx, str, 0, h * .12, w * .3, '#fff', INK, 12);
  ctx.restore();
}
function heart(ctx, x, y, r, mood = 'happy', t = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, r * .95); ctx.bezierCurveTo(-r * 1.25, r * .1, -r * 1.05, -r * 1.05, 0, -r * .45); ctx.bezierCurveTo(r * 1.05, -r * 1.05, r * 1.25, r * .1, 0, r * .95); ctx.closePath();
  fillStroke(ctx, '#f0525e', r * .08); ellipse(ctx, -r * .5, -r * .45, r * .14, r * .22, .5); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
  cuteFace(ctx, 0, -r * .05, r * .8, { mood }, t); ctx.restore();
}
function kidney(ctx, x, y, r, flip = 1, mood = 'happy', t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  ctx.beginPath(); ctx.moveTo(-r * .2, -r); ctx.bezierCurveTo(r * .9, -r * 1.25, r * 1.05, r * 1.25, -r * .2, r); ctx.bezierCurveTo(-r * .75, r * .9, -r * .7, r * .35, -r * .3, r * .15);
  ctx.quadraticCurveTo(-r * .15, 0, -r * .3, -r * .15); ctx.bezierCurveTo(-r * .7, -r * .35, -r * .75, -r * .9, -r * .2, -r); ctx.closePath();
  fillStroke(ctx, '#c8505a', r * .08); ctx.restore();
  cuteFace(ctx, x + flip * r * .2, y, r * .6, { mood }, t + flip);
}
function brain(ctx, x, y, r, mood = 'happy', t = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); const N = 9; for (let i = 0; i < N; i++) { const a = Math.PI + i / (N - 1) * Math.PI; const cx = Math.cos(a) * r * .72, cy = Math.sin(a) * r * .55; ctx.moveTo(cx + r * .32, cy); ctx.arc(cx, cy, r * .32, 0, TAU); }
  ctx.moveTo(r, r * .1); ctx.ellipse(0, r * .1, r, r * .62, 0, 0, TAU);
  ctx.lineWidth = r * .16; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#f59ab5'; ctx.fill();
  ctx.lineWidth = r * .05; ctx.strokeStyle = '#d96f92'; ctx.lineCap = 'round';
  [[-.5, -.2, -.2, .05], [.2, -.3, .5, -.05], [-.3, .3, .05, .45]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a * r, b * r); ctx.quadraticCurveTo((a + c) / 2 * r, (b + d) / 2 * r - r * .15, c * r, d * r); ctx.stroke(); });
  cuteFace(ctx, 0, r * .18, r * .62, { mood }, t); ctx.restore();
}
// blood vessel: a rounded tube with red cells flowing; thick = 0 (watery) .. 1 (thick, crowded, slow)
function vessel(ctx, x, y, w, h, thick, t, tPrev = 0) {
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = mixC('#ffe1d6', '#f0a090', thick); ctx.fill();
  ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.clip();
  const n = Math.round(9 + thick * 22), spd = lerp(260, 90, thick), R = rng(7);
  for (let i = 0; i < 31; i++) {
    const vis = i < n; const bx = R(), by = R(), bp = R(); if (!vis) continue;
    const px = ((bx * w + t * spd * (.85 + bp * .3)) % (w + 120)) - w / 2 - 60, py = (by - .5) * (h - 70);
    ctx.save(); ctx.translate(px, py); ctx.rotate(bp * 3 + t * (1 - thick)); ellipse(ctx, 0, 0, 34, 24); fillStroke(ctx, '#e0303e', 5); ellipse(ctx, 0, 0, 15, 9); ctx.fillStyle = '#b81f2c'; ctx.fill(); ctx.restore();
  }
  ctx.restore(); rrect(ctx, -w / 2, -h / 2, w, h, h / 2); fillStroke(ctx, null, 8); ctx.restore();
}
function mixC(a, b, k) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }
function thermo(ctx, x, y, h, level) {
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -26, -h, 52, h, 26); fillStroke(ctx, '#fff', 7);
  rrect(ctx, -12, -h * level, 24, h * level, 12); ctx.fillStyle = RED; ctx.fill();
  circle(ctx, 0, 20, 44); fillStroke(ctx, RED, 7); ctx.restore();
}
function peeChart(ctx, x, y, k, mark, t) {
  const C = ['#fbf8dc', '#f8ef9e', '#f2d75a', '#e2b13a', '#c58423'];
  C.forEach((c, i) => popAt(ctx, x + (i - 2) * 150, y, pk(k, i * .12), c2 => { rrect(c2, -62, -90, 124, 180, 40); fillStroke(c2, c, 7); }));
  if (k > .9) { label(ctx, 'good', x - 225, y + 140, 40, '#2f8a43'); label(ctx, 'drink!', x + 225, y + 140, 40, RED); }
  if (mark != null) { const mx = x + (mark - 2) * 150; ctx.save(); ctx.translate(mx, y - 140 + Math.sin(t * 6) * 8); ctx.beginPath(); ctx.moveTo(-26, -30); ctx.lineTo(26, -30); ctx.lineTo(0, 8); ctx.closePath(); ctx.lineJoin = 'round'; fillStroke(ctx, YEL, 7); ctx.restore(); }
}
function pot(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = -1; i <= 1; i++) { const f = 1 + Math.sin(t * 14 + i * 2) * .12; ctx.beginPath(); ctx.moveTo(i * 60 - 34, 120); ctx.quadraticCurveTo(i * 60 - 30, 60, i * 60, 120 - 90 * f); ctx.quadraticCurveTo(i * 60 + 30, 60, i * 60 + 34, 120); ctx.closePath(); fillStroke(ctx, '#ff9f1c', 6); }
  rrect(ctx, -170, -60, 340, 170, 46); fillStroke(ctx, '#8a95a5', 8);
  rrect(ctx, -195, -80, 390, 44, 22); fillStroke(ctx, '#a7b1bf', 8);
  for (let i = 0; i < 6; i++) { const ph = (t * .9 + i * .17) % 1; circle(ctx, -120 + i * 48, -110 - ph * 180, 14 + ph * 16); ctx.save(); ctx.globalAlpha = 1 - ph; fillStroke(ctx, '#e8f7ff', 5); ctx.restore(); }
  ctx.restore();
}
function sunIcon(ctx, x, y, r, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * .4);
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * TAU / 8); rrect(ctx, -r * .13, -r * 1.55, r * .26, r * .45, r * .13); fillStroke(ctx, '#ffb72b', 6); ctx.restore(); }
  circle(ctx, 0, 0, r); fillStroke(ctx, '#ffd23a', 7); ctx.restore(); cuteFace(ctx, x, y, r * .8, { mood: 'happy' }, t);
}
function puffy(ctx, x, y, s, seed, fill, lw = 8, stroke = INK) { cloudShape(ctx, x, y, s, seed); ctx.lineWidth = lw * 2; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); cloudShape(ctx, x, y, s, seed); ctx.fillStyle = fill; ctx.fill(); }
function fog(ctx, x, y, s, t, a = 1) { ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 3; i++) { const dx = Math.sin(t * .8 + i * 2) * 30; ctx.save(); ctx.globalAlpha = a * .7; cloudShape(ctx, x + (i - 1) * s * .6 + dx, y - s * .25 + (i % 2) * s * .2, s * .6, i + 3); ctx.fillStyle = '#eef0f6'; ctx.fill(); ctx.restore(); } ctx.restore(); }
function starsAround(ctx, x, y, r, t, n = 4) { for (let i = 0; i < n; i++) { const a = t * 3 + i * TAU / n; star5(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * .35, 26, a, '#ffe14d'); } }
function sugarCube(ctx, x, y, s) { rrect(ctx, x - s / 2, y - s / 2, s, s, s * .2); fillStroke(ctx, '#fff', 6); for (let i = 0; i < 4; i++) { circle(ctx, x - s * .2 + (i % 2) * s * .4, y - s * .2 + (i > 1) * s * .4, s * .05); ctx.fillStyle = '#ddd'; ctx.fill(); } }
function shaker(ctx, x, y, s) { rrect(ctx, x - s * .35, y - s * .4, s * .7, s * .9, s * .2); fillStroke(ctx, '#fff', 6); ctx.beginPath(); ctx.ellipse(x, y - s * .4, s * .35, s * .22, 0, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#b9c2cc', 6); for (let i = -1; i <= 1; i++) { circle(ctx, x + i * s * .12, y - s * .5, s * .03); ctx.fillStyle = INK; ctx.fill(); } }
function spoon(ctx, x, y, s, n) { ctx.save(); ctx.translate(x, y); ctx.rotate(-.5); rrect(ctx, -s * .05, 0, s * .1, s * .8, s * .05); fillStroke(ctx, '#c9d2dc', 5); ellipse(ctx, 0, -s * .05, s * .18, s * .24); fillStroke(ctx, '#c9d2dc', 6); ctx.restore(); }
// ---------- screen-space helpers: graphics live in SCREEN space so Mitts can be framed big ----------
// world point -> screen point under the current camera (call before ui())
function toScr(ctx, p) { const q = ctx.getTransform().transformPoint(new DOMPoint(p[0], p[1])); return [q.x, q.y]; }
function ui(ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); }
// soft glow behind a graphic (Kurzgesagt-style bloom)
function glow(ctx, x, y, r, col = 'rgba(255,255,255,.7)') { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
// drifting dust motes so the frame is never static
function motes(ctx, t, n = 18, col = 'rgba(255,255,255,.55)') { ctx.save(); ui(ctx); for (let i = 0; i < n; i++) { const R = rng(i + 90); const x = (R() * 1200 + t * (8 + R() * 14)) % 1200 - 60, y = (R() * 2000 - t * (10 + R() * 20) % 2000 + 2000) % 2000 - 40; circle(ctx, x, y, 3 + R() * 5); ctx.fillStyle = col; ctx.fill(); } ctx.restore(); }
// pulsing chevron arrows (forces, flow, direction): dir angle in radians, n chevrons marching outward
function chevrons(ctx, x, y, dir, t, col = '#ffffff', n = 3, size = 34) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(dir);
  for (let i = 0; i < n; i++) { const ph = (t * 1.6 + i / n) % 1; ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.translate(ph * size * 2.4, 0);
    ctx.beginPath(); ctx.moveTo(-size * .4, -size * .55); ctx.lineTo(size * .2, 0); ctx.lineTo(-size * .4, size * .55); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = size * .32; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = size * .18; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
// split-screen comparison panel that slides in from the right (k 0..1); draw(c, w, h) paints its contents
function splitPanel(ctx, k, label, fill, draw, x0 = 540) {
  if (k <= 0) return; ui(ctx); const x = lerp(1100, x0, easeOut(clamp(k)));
  ctx.save(); rrect(ctx, x, 230, 1080 - x0 - 30, 1000, 40); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.clip(); ctx.translate(x, 230); draw(ctx, 1080 - x0 - 30, 1000); ctx.restore();
  if (label) badge(ctx, label, x + (1080 - x0 - 30) / 2, 1180, 36, INK);
}

// =====================================================================================================
// ART BIBLE layer (6-7 Nov 2026): everything below overrides the older stick-figure / ink-outline look.
// =====================================================================================================
// 1) Ref B outlines: thin COLOURED outlines (a darker shade of the fill), never black ink.
function shadeHex(c, k) { // k<1 darker, k>1 lighter
  if (typeof c !== 'string' || c[0] !== '#' || c.length < 7) return 'rgba(40,30,70,.35)';
  const p = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  return '#' + p.map(v => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1))))).map(v => v.toString(16).padStart(2, '0')).join('');
}
const _fillStroke = fillStroke;
fillStroke = function (ctx, fill, lw = 6, stroke = INK) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  const col = stroke === INK || stroke === '#111' ? (fill && fill[0] === '#' ? shadeHex(fill, .72) : 'rgba(40,30,70,.3)') : stroke;
  ctx.lineWidth = lw * .5; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.stroke();
};
// cards: white with a soft tinted rim, no hard shadow
card = function (ctx, x, y, w, h, fill = '#ffffff', lw = 7, r = 28) { rrect(ctx, x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(80,60,120,.18)'; ctx.stroke(); };
// 2) Ref A pointer: thin red line + red ring marker with black centre
pointer = function (ctx, x0, y0, x1, y1, k) {
  if (k <= 0) return; const e = easeOut(clamp(k));
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#E0201C'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, e), lerp(y0, y1, e)); ctx.stroke(); ctx.restore();
  organDot(ctx, x0, y0, 13, Math.min(1, k * 3));
};
// 3) Mitts = the vector character (mitts_vector.js); the old stick poses map onto vector arm poses
P = {
  stand: { L: [.18, .1], R: [.18, .1] },
  explain: t => ({ L: [.18, .1], R: [.55, 1.35 + Math.sin(t * 2.2) * .18] }),
  point: (a = 2.1) => ({ L: [.18, .1], R: [a, .05] }),
  wave: t => ({ L: [.18, .1], R: [2.5, .45 + Math.sin(t * 11) * .4] }),
  hold: { L: [.18, .1], R: [.6, 1.8] },
  drink: { L: [.18, .1], R: [1.0, 2.0] },
  head: { L: [.18, .1], R: [2.7, .97] },  // hand on the side of the head, never over the face
  cup: { L: [.3, -1.9], R: [.3, -1.9] },
  walk: t => ({ L: [.18 + Math.sin(t * 6) * .2, .2], R: [.18 - Math.sin(t * 6) * .2, .2] }),
};
mitts = function (ctx, o) {
  const t = o.t, f = o.face || {};
  const eyes = { wide: 'wide', squint: 'tired', spiral: 'wide', shut: 'shut', normal: 'open' }[f.eye] || 'open';
  let mouth = f.mouth || (talking(t) ? 'talk' : ({ wobble: 'worried', frown: 'worried' }[o.rest] || o.rest || 'smile'));
  if (talking(t) && f.mouth === undefined) mouth = 'talk';
  mouth = { wobble: 'worried', frown: 'worried' }[mouth] || mouth;
  const look = f.eye === 'spiral' ? [Math.cos(t * 9), Math.sin(t * 9)] : (f.look ? [f.look[0] * .6, f.look[1] * .8] : [0, 0]);
  const s = o.s || 620, x = o.x, y = o.y || FLOOR;
  const pose = (o.pose && o.pose.L) ? o.pose : P.stand;
  vMitts(ctx, { x, y, s, t, pose, prop: o.prop, diagram: o.diagram, mitOnly: o.mitOnly, face: { eyes, brows: (f.browAng || 0) > 0 ? 1 : 0, mouth, look } });
  if (f.sweat && !o.mitOnly) drop(ctx, x - s * .19, y - s * 1.06, s * .025, '#8fd8ff');
};
// 4) Biscuit in Ref B mascot construction: chubby, rounded, glossy highlights, no black outlines (sitting, front-ish)
biscuit = function (ctx, o) {
  const s = (o.s || 260) * 1.05, t = o.t || 0, fl = o.flip || 1, wag = Math.sin(t * (o.wag ? 14 : 8)) * (o.wag || .6);
  const B = '#D9944F', B2 = '#B87634', B3 = '#A8693A', CR = '#F2D5A8';
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * fl, s);
  ellipse(ctx, 0, 0, .42, .05); ctx.fillStyle = 'rgba(60,40,60,.14)'; ctx.fill();
  // tail
  ctx.save(); ctx.translate(-.3, -.18); ctx.rotate(-.9 + wag * .5); rrect(ctx, -.045, -.32, .09, .34, .045); ctx.fillStyle = B2; ctx.fill(); ctx.restore();
  // body (pear) + belly + back legs
  ctx.beginPath(); ctx.ellipse(-.02, -.3, .3, .3, 0, 0, TAU); ctx.fillStyle = B; ctx.fill();
  ctx.beginPath(); ctx.ellipse(.06, -.27, .15, .2, 0, 0, TAU); ctx.fillStyle = CR; ctx.fill();
  ellipse(ctx, -.18, -.08, .14, .09); ctx.fillStyle = B2; ctx.fill();
  [.0, .17].forEach((x, i) => { rrect(ctx, x - .045, -.32, .09, .32, .045); ctx.fillStyle = i ? B : B2; ctx.fill(); ellipse(ctx, x + .01, -.015, .065, .035); ctx.fillStyle = i ? CR : B; ctx.fill(); });
  // collar + gold B tag
  rrect(ctx, -.12, -.56, .3, .055, .027); ctx.fillStyle = '#E8333A'; ctx.fill();
  circle(ctx, .05, -.49, .04); ctx.fillStyle = '#F2C62E'; ctx.fill(); text(ctx, 'B', .05, -.485, .045, '#8a5a10', '#000', 0);
  // head
  const hx = .04, hy = -.74 + Math.sin(t * 2) * .006;
  ctx.beginPath(); ctx.ellipse(hx, hy, .23, .2, 0, 0, TAU); ctx.fillStyle = B; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, .23, .2, 0, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.ellipse(hx + .05, hy + .05, .23, .2, 0, 0, TAU); ctx.ellipse(hx, hy, .26, .23, 0, 0, TAU, true); ctx.fillStyle = B2; ctx.fill('evenodd'); ctx.restore();
  ellipse(ctx, hx + .06, hy + .08, .12, .08); ctx.fillStyle = CR; ctx.fill();
  ellipse(ctx, hx + .07, hy + .04, .045, .032); ctx.fillStyle = '#3a2418'; ctx.fill();
  ellipse(ctx, hx + .055, hy + .03, .014, .009); ctx.fillStyle = '#fff'; ctx.fill();
  if (o.tongue) { rrect(ctx, hx + .045, hy + .11, .05, .07, .025); ctx.fillStyle = '#F48FA6'; ctx.fill(); }
  // eyes: big shiny
  [-.06, .12].forEach(ex => { ellipse(ctx, hx + ex, hy - .04, .038, .045); ctx.fillStyle = '#2a1a14'; ctx.fill(); circle(ctx, hx + ex + .012, hy - .056, .013); ctx.fillStyle = '#fff'; ctx.fill(); });
  // floppy ear + perky ear
  ctx.save(); ctx.translate(hx - .17, hy - .12); ctx.rotate(.35 + Math.sin(t * 3) * .05); ctx.beginPath(); ctx.ellipse(0, .1, .07, .14, 0, 0, TAU); ctx.fillStyle = B3; ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(hx + .16, hy - .15); ctx.rotate(-.4); ctx.beginPath(); ctx.ellipse(0, 0, .06, .1, 0, 0, TAU); ctx.fillStyle = B3; ctx.fill(); ctx.restore();
  // glossy highlight
  ellipse(ctx, hx - .1, hy - .1, .05, .025, -.5); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  ctx.restore();
};

// ---------- v2 (user, 9 Nov): very pale white stage, Ref B "stunning" polish, no AI-looking boxes ----------
const PALE = '#FBFBF8';
studio = function (ctx, t, o = {}) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const base = o.bg ? mixC(PALE, o.bg, .55) : PALE; ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
  // soft coloured light pools that drift (cool blue + a warm one), like the glow fields in Ref B but on white
  [[260 + Math.sin(t * .2) * 60, 520, 640, 'rgba(150,205,255,.22)'], [860, 1300 + Math.cos(t * .17) * 60, 700, 'rgba(255,214,170,.16)'], [540, 900, 900, 'rgba(255,255,255,.6)']].forEach(([x, y, r, c]) => glow(ctx, x, y, r, c));
  ctx.restore();
  // a barely-there floor so feet are grounded
  ctx.beginPath(); ctx.moveTo(-1500, FLOOR + 30); ctx.quadraticCurveTo(540, FLOOR - 25, 2600, FLOOR + 30); ctx.lineTo(2600, 3500); ctx.lineTo(-1500, 3500); ctx.closePath(); ctx.fillStyle = 'rgba(170,190,215,.14)'; ctx.fill();
  if (o.motes !== false) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 22; i++) { const R = rng(i + 90); const x = (R() * 1200 + t * (8 + R() * 14)) % 1200 - 60, y = (R() * 2000 - t * (10 + R() * 20) % 2000 + 2000) % 2000 - 40; if (i % 4 === 0) sparkle(ctx, x, y, 7 + R() * 7, t + i, 'rgba(120,180,255,.55)'); else { circle(ctx, x, y, 2 + R() * 4); ctx.fillStyle = 'rgba(120,170,230,.22)'; ctx.fill(); } } ctx.restore(); }
};
// 4-point sparkle star (Ref B)
function sparkle(ctx, x, y, r, t = 0, col = '#ffffff') {
  const k = .75 + .25 * Math.sin(t * 3); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.quadraticCurveTo(Math.cos(a + Math.PI / 4) * r * .18, Math.sin(a + Math.PI / 4) * r * .18, Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
// glossy hero drop (Ref B blob treatment: gradient body, coloured rim, big soft highlight, rim light, glow)
function glossyDrop(ctx, x, y, r, t = 0, face = null) {
  glow(ctx, x, y, r * 2.4, 'rgba(90,180,255,.35)');
  ctx.save(); ctx.translate(x, y);
  const path = () => { ctx.beginPath(); ctx.moveTo(0, -r * 1.5); ctx.bezierCurveTo(r * .25, -r * 1.05, r, -r * .55, r, r * .1); ctx.arc(0, r * .1, r, 0, Math.PI); ctx.bezierCurveTo(-r, -r * .55, -r * .25, -r * 1.05, 0, -r * 1.5); ctx.closePath(); };
  const g = ctx.createLinearGradient(0, -r * 1.5, 0, r * 1.1); g.addColorStop(0, '#9be0ff'); g.addColorStop(.55, '#3fb2f2'); g.addColorStop(1, '#1d7fd6');
  path(); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * .045; ctx.strokeStyle = '#1767b8'; ctx.stroke();
  ctx.save(); path(); ctx.clip(); ellipse(ctx, r * .35, r * .55, r * .8, r * .5, -.4); ctx.fillStyle = 'rgba(10,60,140,.18)'; ctx.fill(); ctx.restore();
  ellipse(ctx, -r * .42, -r * .2, r * .2, r * .38, .35); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
  circle(ctx, -r * .2, -r * .62, r * .08); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill();
  if (face) cuteFace(ctx, 0, r * .25, r * .8, face, t);
  ctx.restore();
}
// labels without boxes (Ref A typography): bold title in a palette colour + a softer note line, small accent dot
card = function () {};

// ---------- v3 (user, 9 Nov): dark space-glow stage (Ref B), light text ----------
studio = function (ctx, t, o = {}) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B0424'); g.addColorStop(.55, '#170838'); g.addColorStop(1, '#22104A'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const warm = o.bg ? 1 : 0; // any tint request (danger beats) = a red glow
  [[300 + Math.sin(t * .2) * 70, 560, 760, 'rgba(120,20,190,.38)'], [880, 1250 + Math.cos(t * .17) * 70, 820, 'rgba(70,40,200,.30)'], [540, 980, 700, warm ? 'rgba(230,50,70,.30)' : 'rgba(99,0,137,.30)']].forEach(([x, y, r, c]) => glow(ctx, x, y, r, c));
  // stars + sparkles + dust drifting
  for (let i = 0; i < 70; i++) { const R = rng(i + 300); const x = (R() * 1180 + t * (3 + R() * 6)) % 1180 - 50, y = (R() * 1980 - t * (2 + R() * 4) % 1980 + 1980) % 1980 - 30; const tw = .5 + .5 * Math.sin(t * (1 + R() * 3) + i);
    if (i % 9 === 0) sparkle(ctx, x, y, 9 + R() * 9, t + i, `rgba(190,170,255,${.5 + .4 * tw})`); else { circle(ctx, x, y, .8 + R() * 2.2); ctx.fillStyle = `rgba(${R() > .7 ? '140,210,255' : '235,225,255'},${.25 + .5 * tw})`; ctx.fill(); } }
  ctx.restore();
  // a glowing ground line so feet stay grounded
  ctx.beginPath(); ctx.moveTo(-1500, FLOOR + 30); ctx.quadraticCurveTo(540, FLOOR - 25, 2600, FLOOR + 30); ctx.lineTo(2600, 3500); ctx.lineTo(-1500, 3500); ctx.closePath(); ctx.fillStyle = 'rgba(90,50,170,.35)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-1500, FLOOR + 30); ctx.quadraticCurveTo(540, FLOOR - 25, 2600, FLOOR + 30); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(190,150,255,.45)'; ctx.stroke();
};
// text on dark: map the dark label colours to light ones
const _text = text;
text = function (ctx, str, x, y, size, fill = '#fff', stroke, sw, font, weight, align) {
  const map = { '#2b2a4a': '#ffffff', '#221c22': '#ffffff', '#3a3550': '#f1ecff', '#5a6a86': '#c9bfe8', '#7a8496': '#b7aee0', '#6a6470': '#c9bfe8', '#1a1a1a': '#ffffff', '#111': '#ffffff', '#1d7fd6': '#62c4ff', '#2f9bdc': '#62c4ff', '#2f8a43': '#7be38d' };
  ctx.save(); ctx.shadowColor = 'rgba(160,90,255,.55)'; ctx.shadowBlur = 18;
  _text(ctx, str, x, y, size, map[fill] || fill, stroke, sw, font, weight, align); ctx.restore();
};

// ---------- themes (user, 10 Nov: try several backgrounds) : window.THEME = space | cream | sky | sunset | ocean | mint ----------
const THEMES = {
  space: { stops: ['#0B0424', '#170838', '#22104A'], glows: ['rgba(120,20,190,.38)', 'rgba(70,40,200,.30)', 'rgba(99,0,137,.30)'], dark: 1, floor: 'rgba(90,50,170,.35)', line: 'rgba(190,150,255,.45)', dots: 'rgba(235,225,255,A)', spark: 'rgba(190,170,255,A)' },
  cream: { stops: ['#FFF8C0', '#FFF4B8', '#FBEBA6'], glows: ['rgba(255,255,255,.55)', 'rgba(255,210,150,.25)', 'rgba(255,255,255,.4)'], dark: 0, floor: 'rgba(214,190,120,.30)', line: 'rgba(200,170,100,.0)', dots: 'rgba(230,180,90,A)', spark: 'rgba(255,190,90,A)' },
  sky: { stops: ['#3EA6E8', '#5EC2F0', '#A8E3F7'], glows: ['rgba(255,255,255,.35)', 'rgba(140,230,255,.35)', 'rgba(255,255,255,.25)'], dark: 1, floor: 'rgba(255,255,255,.25)', line: 'rgba(255,255,255,.55)', dots: 'rgba(255,255,255,A)', spark: 'rgba(255,255,255,A)' },
  sunset: { stops: ['#2B1055', '#7A2A7F', '#F0715A'], glows: ['rgba(255,120,90,.35)', 'rgba(255,190,90,.30)', 'rgba(200,60,140,.30)'], dark: 1, floor: 'rgba(60,10,60,.35)', line: 'rgba(255,190,140,.55)', dots: 'rgba(255,230,210,A)', spark: 'rgba(255,210,160,A)' },
  ocean: { stops: ['#04203F', '#063C66', '#0B5E8A'], glows: ['rgba(40,170,230,.35)', 'rgba(20,120,200,.30)', 'rgba(60,220,220,.22)'], dark: 1, floor: 'rgba(10,40,80,.45)', line: 'rgba(120,220,255,.45)', dots: 'rgba(190,240,255,A)', spark: 'rgba(160,230,255,A)' },
  mint: { stops: ['#E6FBF4', '#CDF3E6', '#A8E6D2'], glows: ['rgba(255,255,255,.6)', 'rgba(120,220,190,.25)', 'rgba(255,255,255,.4)'], dark: 0, floor: 'rgba(60,150,120,.18)', line: 'rgba(60,150,120,.0)', dots: 'rgba(60,170,140,A)', spark: 'rgba(80,190,160,A)' },
};
const TH = () => THEMES[(new URLSearchParams(location.search)).get('theme') || window.THEME || 'space'] || THEMES.space;
studio = function (ctx, t, o = {}) {
  const T = TH();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); T.stops.forEach((c, i) => g.addColorStop(i / (T.stops.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  [[300 + Math.sin(t * .2) * 70, 560, 760, T.glows[0]], [880, 1250 + Math.cos(t * .17) * 70, 820, T.glows[1]], [540, 980, 700, o.bg ? 'rgba(230,50,70,.30)' : T.glows[2]]].forEach(([x, y, r, c]) => glow(ctx, x, y, r, c));
  for (let i = 0; i < 60; i++) { const R = rng(i + 300); const x = (R() * 1180 + t * (3 + R() * 6)) % 1180 - 50, y = (R() * 1980 - t * (2 + R() * 4) % 1980 + 1980) % 1980 - 30; const tw = .5 + .5 * Math.sin(t * (1 + R() * 3) + i);
    if (i % 9 === 0) sparkle(ctx, x, y, 9 + R() * 9, t + i, T.spark.replace('A', (.4 + .4 * tw).toFixed(2))); else { circle(ctx, x, y, .8 + R() * 2.2); ctx.fillStyle = T.dots.replace('A', (.2 + .45 * tw).toFixed(2)); ctx.fill(); } }
  ctx.restore();
  // SOLID ground (user, 10 Nov): opaque gradient slab with a lit top edge, a darker lip and a few rounded pebbles on its surface
  const G = GROUND[(new URLSearchParams(location.search)).get('theme') || window.THEME || 'space'] || GROUND.space;
  const edge = () => { ctx.beginPath(); ctx.moveTo(-1500, FLOOR + 30); ctx.quadraticCurveTo(540, FLOOR - 25, 2600, FLOOR + 30); };
  edge(); ctx.lineTo(2600, 3500); ctx.lineTo(-1500, 3500); ctx.closePath();
  const gg = ctx.createLinearGradient(0, FLOOR - 20, 0, FLOOR + 600); gg.addColorStop(0, G[0]); gg.addColorStop(1, G[1]); ctx.fillStyle = gg; ctx.fill();
  edge(); ctx.lineWidth = 10; ctx.strokeStyle = G[2]; ctx.stroke();
  ctx.save(); edge(); ctx.lineTo(2600, 3500); ctx.lineTo(-1500, 3500); ctx.closePath(); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-1500, FLOOR + 60); ctx.quadraticCurveTo(540, FLOOR + 5, 2600, FLOOR + 60); ctx.lineWidth = 26; ctx.strokeStyle = G[3]; ctx.stroke(); ctx.restore();
  [[-260, 70, 26], [160, 120, 16], [880, 80, 22], [1240, 140, 18], [420, 210, 12], [700, 260, 20]].forEach(([x, dy, r]) => { const yy = FLOOR + dy + (Math.abs(x - 540) / 1000) * 20; ellipse(ctx, x, yy, r * 1.6, r * .8); ctx.fillStyle = G[3]; ctx.fill(); ellipse(ctx, x - r * .3, yy - r * .3, r * .7, r * .25); ctx.fillStyle = G[2]; ctx.fill(); });
};
const GROUND = { // top, bottom, lit edge, shade
  space: ['#3A1F70', '#1A0B3A', '#B58CFF', '#2A1458'], cream: ['#E8C97A', '#C9A458', '#FFF1B8', '#B88F45'], sky: ['#6FBF5A', '#3E8B3B', '#B6EE8C', '#4E9A44'],
  sunset: ['#6A2552', '#2E0D2E', '#FFAE85', '#4A1640'], ocean: ['#1C5E7A', '#0A2E44', '#7FD8F0', '#134A62'], mint: ['#7FCFA8', '#4E9E7A', '#D4FBE6', '#5FB08A'],
};
text = function (ctx, str, x, y, size, fill = '#fff', stroke, sw, font, weight, align) {
  const T = TH();
  const map = T.dark ? { '#2b2a4a': '#ffffff', '#221c22': '#ffffff', '#3a3550': '#f1ecff', '#5a6a86': '#e3dcff', '#7a8496': '#d6cff5', '#6a6470': '#e3dcff', '#1a1a1a': '#ffffff', '#111': '#ffffff', '#1d7fd6': '#ffffff', '#2f9bdc': '#ffffff', '#2f8a43': '#7be38d' } : {};
  ctx.save(); if (T.dark) { ctx.shadowColor = 'rgba(20,0,60,.55)'; ctx.shadowBlur = 16; }
  _text(ctx, str, x, y, size, map[fill] || fill, stroke, sw, font, weight, align); ctx.restore();
};

// ---------- beats + reference-style transitions inside a scene (user, 10 Nov: "more transitions like the videos I sent",
// "you don't need Mitts in every frame"). beats: [[localStart, drawFn(ctx, lt, t, S), 'zoom'|'iris'|'slide'], ...]
const _BA = document.createElement('canvas'), _BB = document.createElement('canvas'); _BA.width = _BB.width = W; _BA.height = _BB.height = H;
const _ca = _BA.getContext('2d'), _cb = _BB.getContext('2d');
const TRB = .55;
function beats(ctx, lt, t, S, list) {
  let i = 0; for (let k = 0; k < list.length; k++) if (lt >= list[k][0]) i = k;
  const [st, fn, tr] = list[i], p = (lt - st) / TRB;
  if (i === 0 || p >= 1) { fn(ctx, lt, t, S); return; }
  const prev = list[i - 1][1];
  [_ca, _cb].forEach(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.globalAlpha = 1; });
  prev(_ca, lt, t, S); fn(_cb, lt, t, S);
  const e = easeOut(clamp(p)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (tr === 'iris') {           // Ref A morph: the new beat opens as a growing circle from the centre of interest
    ctx.drawImage(_BA, 0, 0); ctx.beginPath(); ctx.arc(list[i][3] || 540, list[i][4] || 900, 1300 * easeIn(clamp(p * 1.1)) + 1, 0, TAU); ctx.clip(); ctx.drawImage(_BB, 0, 0);
  } else if (tr === 'slide') {   // Ref B split-screen style push: new panel slides in from the right
    ctx.drawImage(_BA, -W * .35 * e, 0); ctx.drawImage(_BB, W * (1 - e), 0); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(W * (1 - e) - 3, 0, 6, H);
  } else {                       // zoom-through: old beat pushes in and fades, new one settles from a slight zoom-out
    ctx.translate(540, 900); ctx.scale(1 + .5 * e, 1 + .5 * e); ctx.translate(-540, -900); ctx.globalAlpha = 1; ctx.drawImage(_BA, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = e; const z = .82 + .18 * backOut(clamp(p)); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900); ctx.drawImage(_BB, 0, 0);
  }
  ctx.restore();
}
// full-screen infographic frame: theme stage with a slow push-in; draw(c) paints in screen space around (540, 900)
function fsFrame(ctx, lt, t, draw, push = .012) {
  camAt(ctx, 540, 960, 1); studio(ctx, t); ui(ctx);
  ctx.save(); const z = 1 + lt * push; ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900); draw(ctx); ctx.restore();
}
