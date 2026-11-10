// ---------- Mitts Explains Ep 2: "Why earthquakes happen" (/mitts-explains) ----------
// Many surroundings (city, underground, space, mantle, room...), every change is a transition, images do the explaining.
const Lt = (S, i) => S.lines[Math.min(i, S.lines.length - 1)].start - S.start;
const Le = (S, i) => S.lines[Math.min(i, S.lines.length - 1)].end - S.start;
const Wt = (S, re, n = 0) => { const h = TL.words.filter(w => w.s >= S.start && w.s < S.start + S.dur && re.test(w.w)); return h.length ? h[Math.min(n, h.length - 1)].s - S.start : 1e9; };
function camK(ctx, lt, keys) { const v = kf(lt, keys, t => ease(t)); camAt(ctx, v[0], v[1], v[2], v[3] || 0); }
const MX = 540, HEAD = [540, 1023];
const BIG_L = [666, 1250, 1.55], BIG_C = [540, 1250, 1.55], RX = 820;
const big = (c, str, x, y, size, col = '#ffffff') => text(c, str, x, y, size, col, '#000', 0);
const lbl = (c, str, x, y, size, col = '#ffffff') => { c.save(); c.font = `700 ${size}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * .22; c.strokeStyle = 'rgba(20,10,40,.75)'; c.strokeText(str, x, y); c.fillStyle = col; c.fillText(str, x, y); c.restore(); };
window.READY = Promise.resolve();
const DRAW = {};
window.TIP_END = {};
const sceneOf = t => TL.scenes.find(s => t >= s.start && t < s.start + s.dur) || TL.scenes[TL.scenes.length - 1];
window.NO_CAPS = t => t < SCN('hook').start + SCN('hook').dur - .05;

// ================= backgrounds (no fixed theme: the setting changes with the idea) =================
function bgGrad(c, stops) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 0, 0, H); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
function bgSpace(c, t) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createRadialGradient(540, 900, 50, 540, 900, 1300); g.addColorStop(0, '#22125E'); g.addColorStop(1, '#05031A'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 140; i++) { const R = rng(i + 500); const x = R() * W, y = R() * H, tw = .5 + .5 * Math.sin(t * (1 + R() * 2) + i); if (i % 15 === 0) sparkle(c, x, y, 10 + R() * 10, t + i, `rgba(200,220,255,${.5 + .4 * tw})`); else { circle(c, x, y, .8 + R() * 2); c.fillStyle = `rgba(255,255,255,${.25 + .6 * tw})`; c.fill(); } }
  c.restore();
}
function bgSkyDay(c, t) { bgGrad(c, ['#5FB7F2', '#9ED8F7', '#D9F1FB']); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); [[180, 320, 120, 1], [820, 230, 100, 2], [600, 520, 80, 3]].forEach(([x, y, s, sd]) => drawCloud(c, ((x + t * 12 * sd) % 1400) - 150, y, s, sd, .95)); c.restore(); }
function bgUnder(c, t) { bgGrad(c, ['#5A3A2A', '#3E2418', '#2A140C']); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 40; i++) { const R = rng(i + 900); ellipse(c, R() * W, R() * H, 20 + R() * 40, 10 + R() * 18, R()); c.fillStyle = 'rgba(0,0,0,.12)'; c.fill(); } c.restore(); }
function bgNavy(c, t) { bgGrad(c, ['#0F1C3F', '#16295A', '#1D3570']); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 2; for (let x = 0; x <= W; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += 90) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.restore(); }
// city street (world space): skyline + road; buildings can sway (k = shake amount)
function city(c, t, k = 0, crackK = 0) {
  const cols = [['#F2B880', '#E09A5E'], ['#8FB8DE', '#6C97C2'], ['#E88A8A', '#C96A6A'], ['#B6A6E0', '#9282C4'], ['#9AD1B4', '#73B394'], ['#F5D37A', '#DDB65A']];
  const B = [[-460, 760, 0], [-250, 980, 1], [-60, 640, 2], [140, 1040, 3], [360, 720, 4], [560, 900, 5], [790, 680, 0], [990, 1010, 2], [1210, 760, 1], [1420, 920, 3]];
  B.forEach(([x, h, ci], i) => { c.save(); c.translate(x + 95, FLOOR); c.rotate(Math.sin(t * 9 + i * 1.7) * .035 * k); const [a, b] = cols[ci];
    rrect(c, -95, -h, 190, h, 18); c.fillStyle = a; c.fill(); rrect(c, 40, -h, 55, h, 18); c.fillStyle = b; c.fill();
    for (let wy = -h + 50; wy < -90; wy += 90) for (let wx = -65; wx < 60; wx += 52) { rrect(c, wx, wy, 32, 46, 8); c.fillStyle = (i + wx + wy) % 3 ? 'rgba(255,255,255,.75)' : 'rgba(255,240,170,.9)'; c.fill(); }
    c.restore(); });
  // road + sidewalk (solid ground)
  c.fillStyle = '#B9B2A8'; c.fillRect(-1500, FLOOR - 8, 4000, 60); c.fillStyle = '#4B4B57'; c.fillRect(-1500, FLOOR + 52, 4000, 1400);
  for (let x = -1500; x < 2500; x += 220) { rrect(c, x, FLOOR + 230, 120, 22, 11); c.fillStyle = '#F5E6A8'; c.fill(); }
  if (crackK > 0) { c.save(); c.lineWidth = 16; c.strokeStyle = '#1E1E26'; c.lineJoin = 'round'; c.beginPath(); const pts = [[-200, FLOOR + 60], [-60, FLOOR + 140], [60, FLOOR + 110], [200, FLOOR + 260], [360, FLOOR + 220], [520, FLOOR + 380], [700, FLOOR + 330], [900, FLOOR + 480], [1100, FLOOR + 440]]; const n = Math.max(2, Math.floor(pts.length * clamp(crackK))); pts.slice(0, n).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.restore(); }
}
// solid ground with an underground cross-section beneath (world space, y > FLOOR)
function underground(c, t, o = {}) {
  const top = FLOOR; const layers = [['#7BC86C', 40], ['#8A5A3C', 260], ['#74472E', 300], ['#5E3622', 360], ['#4A2817', 900]];
  let y = top; layers.forEach(([col, h], i) => { c.beginPath(); c.moveTo(-1500, y + (i ? Math.sin(i) * 10 : 0)); for (let x = -1500; x <= 2600; x += 100) c.lineTo(x, y + Math.sin(x * .004 + i) * 14); c.lineTo(2600, y + h + 40); c.lineTo(-1500, y + h + 40); c.closePath(); c.fillStyle = col; c.fill(); y += h; });
  for (let i = 0; i < 30; i++) { const R = rng(i + 60); ellipse(c, -600 + R() * 2400, top + 120 + R() * 1400, 14 + R() * 26, 8 + R() * 12, R()); c.fillStyle = 'rgba(0,0,0,.15)'; c.fill(); }
  if (o.fault) { // a fault under Mitts: left plate moves left, right plate moves right
    const fx = o.fx || 560; c.save(); c.lineWidth = 10; c.strokeStyle = 'rgba(30,12,6,.9)'; c.beginPath(); for (let i = 0; i <= 12; i++) { const yy = top + 300 + i * 100; const xx = fx + (i % 2 ? 26 : -26); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore();
    chevrons(c, fx - 260, top + 800, Math.PI, t, '#FFB46B', 3, 46); chevrons(c, fx + 260, top + 800, 0, t, '#FFB46B', 3, 46);
  }
  if (o.crack > 0) { c.save(); c.lineWidth = 18; c.strokeStyle = '#FFD86B'; c.shadowColor = '#FF8A2A'; c.shadowBlur = 30; c.lineJoin = 'round'; c.beginPath(); const fx = o.fx || 560; const pts = []; for (let i = 0; i <= 10; i++) pts.push([fx + (i % 2 ? 40 : -40), top + 1300 - i * 130]); const n = Math.max(2, Math.ceil(pts.length * clamp(o.crack))); pts.slice(0, n).forEach(([x, yy], i) => i ? c.lineTo(x, yy) : c.moveTo(x, yy)); c.stroke(); c.restore(); }
}
// ================= props =================
// ---- a REAL globe (user, 10 Nov: "get it right... make the borders of the plates rotate with it") ----
// orthographic projection of real coastlines (LAND) and real plate boundaries (PLATES), both rotating together with the planet
const D2R = Math.PI / 180;
function ortho(lon, lat, lon0, lat0) {
  const l = (lon - lon0) * D2R, p = lat * D2R, p0 = lat0 * D2R;
  const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
  let x = Math.cos(p) * Math.sin(l), y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l);
  if (cosc < 0) { const n = Math.hypot(x, y) || 1; x /= n; y /= n; }   // far side: pinned to the limb, so filled shapes stay closed
  return [x, -y, cosc];
}
function globeLon(t, o) { return (o.lon0 != null ? o.lon0 : 10) - t * (o.spin != null ? o.spin : 8); }  // degrees; spins west->east like the real Earth
function earth(c, x, y, r, t, o = {}) {
  // o.cut (0..1) opens a wedge showing the layers; o.plates (0..1) draws the real plate boundaries (on the same rotation as the land)
  const lon0 = globeLon(t, o), lat0 = o.lat0 != null ? o.lat0 : 15;
  glow(c, x, y, r * 1.7, 'rgba(90,160,255,.35)');
  c.save(); c.translate(x, y);
  circle(c, 0, 0, r); const g = c.createRadialGradient(-r * .4, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, '#4FB3F5'); g.addColorStop(1, '#1650B0'); c.fillStyle = g; c.fill();
  c.save(); circle(c, 0, 0, r); c.clip();
  // land, properly clipped to the visible hemisphere: hidden stretches are replaced by the shortest arc along the limb
  LAND.forEach(poly => { if (poly.some(q => q[1] < -60)) return;
    const P = poly.map(([lo, la]) => ortho(lo, la, lon0, lat0)); const vi = P.findIndex(q => q[2] > 0); if (vi < 0) return;
    const n = P.length, R = P.slice(vi).concat(P.slice(0, vi)); c.beginPath(); let hidden = false, exitA = 0;
    R.forEach(([px, py, cc], k) => { if (cc > 0) { if (hidden) { let a2 = Math.atan2(py, px), d = a2 - exitA; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; c.arc(0, 0, r, exitA, exitA + d, d < 0); hidden = false; } k ? c.lineTo(px * r, py * r) : c.moveTo(px * r, py * r); }
      else if (!hidden) { hidden = true; exitA = Math.atan2(py, px); c.lineTo(Math.cos(exitA) * r, Math.sin(exitA) * r); } });
    if (hidden) { const [px, py] = R[0]; let a2 = Math.atan2(py, px), d = a2 - exitA; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; c.arc(0, 0, r, exitA, exitA + d, d < 0); }
    c.closePath(); c.fillStyle = '#5DBE62'; c.fill(); c.lineWidth = r * .006; c.strokeStyle = '#3F9A4A'; c.stroke(); });
  if (o.plates > 0) { c.lineCap = 'round'; c.lineJoin = 'round';
    PLATES.forEach(([pa, line], k) => { const shown = Math.ceil(line.length * clamp(o.plates * 1.4 - (k % 7) * .05)); if (shown < 2) return; c.beginPath(); let pen = false;
      for (let i = 0; i < shown; i++) { const [lo, la] = line[i]; const [px, py, cc] = ortho(lo, la, lon0, lat0); if (cc <= .02 || (i && Math.abs(lo - line[i - 1][0]) > 180)) { pen = false; continue; } if (!pen) { c.moveTo(px * r, py * r); pen = true; } else c.lineTo(px * r, py * r); }
      const ring = o.ring && pa; c.lineWidth = r * (ring ? .02 : .012); c.strokeStyle = ring ? '#FF8A3A' : 'rgba(255,200,110,.9)'; c.shadowColor = '#FF9A3A'; c.shadowBlur = ring ? 22 : 10; c.stroke(); c.shadowBlur = 0; }); }
  // terminator shading on the night side + rim light, so it reads as a sphere
  const sh = c.createRadialGradient(-r * .35, -r * .35, r * .3, 0, 0, r * 1.05); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(5,15,60,.45)'); c.fillStyle = sh; c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
  circle(c, 0, 0, r); c.lineWidth = r * .02; c.strokeStyle = 'rgba(160,220,255,.6)'; c.stroke();
  if (o.cut > 0) { // wedge cutaway (top-right quarter) revealing crust / mantle / outer core / inner core, to scale
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI / 2 * easeOut(clamp(o.cut));
    const ring = (rr, col) => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, rr, a0, a1); c.closePath(); c.fillStyle = col; c.fill(); };
    ring(r, '#8A5A3C'); ring(r * .985, '#E8662E'); ring(r * .55, '#F7A23A'); ring(r * .19, '#FFF2A8');   // crust ~0.5%, outer core 55%, inner core 19% of the radius
    glow(c, 0, 0, r * .35, 'rgba(255,240,150,.55)');
  }
  ellipse(c, -r * .45, -r * .5, r * .2, r * .1, -.6); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
  c.restore();
}
const earthPt = (x, y, r, t, o, lon, lat) => { const p = ortho(lon, lat, globeLon(t, o), o.lat0 != null ? o.lat0 : 15); return [x + p[0] * r, y + p[1] * r, p[2]]; };
function peach(c, x, y, r, t) { c.save(); c.translate(x, y); glow(c, 0, 0, r * 1.6, 'rgba(255,170,120,.35)'); circle(c, 0, 0, r); c.fillStyle = '#FF9A6B'; c.fill(); circle(c, 0, 0, r * .9); c.fillStyle = '#FFD08A'; c.fill(); ellipse(c, 0, 0, r * .38, r * .48); c.fillStyle = '#B5552E'; c.fill(); ellipse(c, -r * .1, -r * .15, r * .1, r * .16); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(); c.save(); c.translate(r * .3, -r * .98); c.rotate(.5); ellipse(c, 0, 0, r * .3, r * .12); c.fillStyle = '#5DBB63'; c.fill(); c.restore(); c.restore(); }
function finger(c, x, y, s, grow) { // a fingertip with a growing nail
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -60, -40, 120, 420, 60); c.fillStyle = '#F6C9A8'; c.fill(); rrect(c, 20, -40, 40, 420, 30); c.fillStyle = '#E3A882'; c.fill();
  rrect(c, -42, -40 - grow * 70, 84, 120 + grow * 70, 36); c.fillStyle = '#FFE9E1'; c.fill(); rrect(c, -42, -40 - grow * 70, 84, 26, 13); c.fillStyle = '#FFFFFF'; c.fill();
  c.restore();
}
function ruler(c, x0, y0, x1, y1, bend, snapped, t) { // a wooden ruler between two points, bowing down by `bend`; snapped = split in the middle
  c.save(); c.lineCap = 'round';
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + bend;
  const seg = (ax, ay, cx, cy, bx, by) => { c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(cx, cy, bx, by); c.lineWidth = 40; c.strokeStyle = '#E8B860'; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#C48C3A'; c.stroke(); };
  if (!snapped) seg(x0, y0, mx, my + bend, x1, y1);
  else { const k = snapped; c.save(); c.translate(-k * 60, k * 90); c.rotate(-k * .5); seg(x0, y0, (x0 + mx) / 2, (y0 + my) / 2 + bend * .3, mx - 10, my); c.restore(); c.save(); c.translate(k * 60, k * 90); c.rotate(k * .5); seg(mx + 10, my, (mx + x1) / 2, (my + y1) / 2 + bend * .3, x1, y1); c.restore(); }
  c.restore();
}
function slab(c, x, y, w, h, col, top) { rrect(c, x, y, w, h, 18); c.fillStyle = col; c.fill(); rrect(c, x, y, w, 16, 8); c.fillStyle = top; c.fill(); }
function mantle(c, x, y, w, h, t) { // glowing mantle block with two convection cells
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#E8662E'); g.addColorStop(1, '#B8301E'); rrect(c, x, y, w, h, 30); c.fillStyle = g; c.fill();
  [[x + w * .27, '#FFB46B', -1], [x + w * .73, '#FFB46B', 1]].forEach(([cx, col, dir]) => { const cy = y + h * .5, rx = w * .2, ry = h * .32;
    c.save(); c.lineWidth = 10; c.strokeStyle = 'rgba(255,220,160,.35)'; ellipse(c, cx, cy, rx, ry); c.stroke(); c.restore();
    for (let i = 0; i < 5; i++) { const a = (t * .9 * dir + i / 5 * TAU); const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry; chevrons(c, px, py, a + dir * Math.PI / 2, 0, '#FFE2B0', 1, 26); }
  });
  for (let i = 0; i < 6; i++) { const ph = (t * .35 + i / 6) % 1; circle(c, x + w * .5 + Math.sin(i * 2) * 30, y + h - ph * h, 18 + i % 3 * 6); c.fillStyle = `rgba(255,${200 - ph * 120},${120 - ph * 80},.7)`; c.fill(); }
}
function mountain(c, x, base, w, h) { c.beginPath(); c.moveTo(x - w / 2, base); c.quadraticCurveTo(x - w * .15, base - h * 1.1, x, base - h); c.quadraticCurveTo(x + w * .15, base - h * 1.1, x + w / 2, base); c.closePath(); c.fillStyle = '#7A8BA3'; c.fill(); c.beginPath(); c.moveTo(x - w * .14, base - h * .78); c.quadraticCurveTo(x, base - h * 1.05, x + w * .14, base - h * .78); c.quadraticCurveTo(x, base - h * .7, x - w * .14, base - h * .78); c.fillStyle = '#FFFFFF'; c.fill(); }
function table(c, x, y, w) { rrect(c, x - w / 2, y, w, 40, 14); c.fillStyle = '#B9773E'; c.fill(); rrect(c, x - w / 2, y, w, 14, 7); c.fillStyle = '#D69553'; c.fill(); [-1, 1].forEach(sd => { rrect(c, x + sd * (w / 2 - 50) - 18, y + 30, 36, 300, 12); c.fillStyle = '#9A6030'; c.fill(); }); }

// ================= retention widget: a live seismograph strip (spikes on the snap and the waves) =================
function quake(t) {
  const sn = SCN('snap'), wv = SCN('waves'), hk = SCN('hook'); const tSnap = sn.start + Le(sn, 0) - .2;
  return .05 + .25 * kf(t - (hk.start + Le(hk, 1) - .3), [[0, 0], [.1, 1], [1.5, .1]]) + 1.0 * kf(t - tSnap, [[0, 0], [.1, 1], [4, .25], [8, 0]]) + .6 * kf(t - (wv.start + Lt(wv, 3)), [[0, 0], [.2, 1], [4, 0]]);
}
METER = t => (t > SCN('hook').start + SCN('hook').dur ? { amp: quake(t) } : null);
window.addEventListener('load', () => { meter = function (ctx, t, m) {
  ctx.save(); const x0 = 660, y0 = 150, w = 360;
  ctx.font = '700 22px Poppins'; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.textAlign = 'left'; ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 8; ctx.fillText('SEISMOGRAPH', x0, y0 - 36);
  ctx.beginPath(); for (let i = 0; i <= 120; i++) { const tt = t - (120 - i) * .025, a = quake(tt) * 60; const v = Math.sin(tt * 57) * .6 + Math.sin(tt * 31 + 1) * .4; const x = x0 + i * w / 120, y = y0 + v * a; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.lineWidth = 4; ctx.strokeStyle = quake(t) > .5 ? '#FF5A4A' : '#7FE7FF'; ctx.stroke(); circle(ctx, x0 + w, y0 + (Math.sin(t * 57) * .6) * quake(t) * 60, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
};
 });

// ================= HOOK (<= 5 s): Mitts on a sunny street, the camera sinks into the ground: the plates under him are moving... then it cracks =================
DRAW.hook = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), snap = Le(S, 1) - .45;
  camK(ctx, lt, [[0, [540, 1250, 1.2]], [1.0, [540, 1290, 1.15]], [a1 + .2, [540, 2050, .95]], [S.dur, [540, 2000, 1.0]]]);
  bgSkyDay(ctx, t); city(ctx, t, lt > snap ? 1 : 0);
  underground(ctx, t, { fault: 1, fx: 560, crack: lt > a1 ? (lt - a1) / (snap - a1 + .01) : 0 });
  mitts(ctx, { x: MX, t, pose: lt > snap ? P.head : P.stand, face: { eye: lt > a1 ? 'wide' : 'normal', look: lt > .8 ? [0, .8] : [0, 0], browAng: lt > a1 ? .3 : 0 }, rest: lt > a1 ? 'wobble' : 'smile' });
  if (lt > snap) { burstDrops(ctx, 560, FLOOR, lt - snap, 18, 4, '#8A5A3C', 600, 20); }
  const gy = toScr(ctx, [540, FLOOR])[1]; ui(ctx);
  const ws = TL.words.filter(w => w.s >= S.start && w.s < S.start + S.dur).map(w => w.s - S.start);
  const rows = lt < a1 ? [['THE GROUND', 2, 210, 96, '#ffffff'], ['UNDER YOU', 5, 320, 96, '#ffffff'], ['IS MOVING', 8, 440, 110, '#FFD23A']] : [['ONE DAY', 9, 230, 100, '#ffffff'], ["IT'LL SNAP", 13, 370, 130, '#FF5A4A']];
  const dy = Math.min(gy + 130, 1500) - 210;  // words ride just below the ground line (under Mitts's feet), so they never cover his face
  rows.forEach(([str, wi, y, size, col]) => { const t0 = ws[Math.min(wi, ws.length - 1)] ?? .1; const k = pk(lt, t0 - .05, .25); if (k <= 0) return; ctx.save(); ctx.translate(540, y + dy); ctx.scale(k, k); lbl(ctx, str, 0, 0, size, col); ctx.restore(); });
};
// ================= TITLE: "EARTHQUAKES" splits along a glowing fault, the halves slip past each other =================
DRAW.title = (ctx, lt, t, S) => {
  bgUnder(ctx, t); ui(ctx);
  const Y = 900, split = easeOut(clamp((lt - 1.1) / .4)), k = pk(lt, .05, .4);
  glow(ctx, 540, Y, 600, 'rgba(255,150,60,.35)');
  const zig = c => { c.beginPath(); c.moveTo(0, 0); c.lineTo(500, 0); [[500, Y - 120], [560, Y - 40], [500, Y + 20], [580, Y + 120], [520, Y + 200]].forEach(p => c.lineTo(...p)); c.lineTo(0, 2000); c.lineTo(0, 0); c.closePath(); };
  [[1, -1], [0, 1]].forEach(([left, dir]) => { ctx.save(); ctx.beginPath(); if (left) { ctx.moveTo(-10, 0); ctx.lineTo(540, 0); ctx.lineTo(520, Y - 120); ctx.lineTo(560, Y - 30); ctx.lineTo(515, Y + 40); ctx.lineTo(560, Y + 140); ctx.lineTo(540, 1920); ctx.lineTo(-10, 1920); } else { ctx.moveTo(1090, 0); ctx.lineTo(540, 0); ctx.lineTo(520, Y - 120); ctx.lineTo(560, Y - 30); ctx.lineTo(515, Y + 40); ctx.lineTo(560, Y + 140); ctx.lineTo(540, 1920); ctx.lineTo(1090, 1920); } ctx.closePath(); ctx.clip();
    ctx.translate(dir * split * 10, dir * split * 46 * (left ? 1 : 1)); ctx.translate(540, Y); ctx.scale(k, k); ctx.translate(-540, -Y);
    lbl(ctx, 'EARTHQUAKES', 540, Y, 118, '#FFD23A'); ctx.restore(); });
  if (lt > 1.0) { ctx.save(); ctx.lineWidth = 10; ctx.strokeStyle = '#FFD86B'; ctx.shadowColor = '#FF8A2A'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.moveTo(520, Y - 120); ctx.lineTo(560, Y - 30); ctx.lineTo(515, Y + 40); ctx.lineTo(560, Y + 140); ctx.globalAlpha = clamp((lt - 1) / .3); ctx.stroke(); ctx.restore(); burstDrops(ctx, 540, Y, lt - 1.15, 16, 8, '#C88A5A', 500, 14); }
  popAt(ctx, 540, Y - 190, pk(lt, .3, .35), c => lbl(c, 'why do we get', 0, 0, 56));
  popAt(ctx, 540, Y + 220, pk(lt, .6, .35), c => lbl(c, 'Mitts explains', 0, 0, 46, '#FFB46B'));
};
// ================= INTRO: Mitts on the street, talking to camera; then we dive underground =================
DRAW.intro = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1);
  camK(ctx, lt, [[0, BIG_L], [a1 + .3, BIG_L], [S.dur, [540, 2350, .9]]]);
  bgSkyDay(ctx, t); city(ctx, t); underground(ctx, t);
  mitts(ctx, { x: MX, t, pose: lt < a1 ? P.wave(t) : P.point(.25), face: { look: lt > a1 + .3 ? [0, .9] : [.3, 0] } });
  ui(ctx);
  if (lt < a1) popAt(ctx, RX, 520, pk(lt, .4), c => { lbl(c, 'why does the', 0, -40, 54); lbl(c, 'Earth shake?', 0, 40, 70, '#FFD23A'); });
  if (lt > a1 + .4) { chevrons(ctx, 540, 1100, Math.PI / 2, t, '#FFD23A', 3, 60); popAt(ctx, 540, 900, pk(lt, a1 + .6), c => lbl(c, 'way down', 0, 0, 80, '#FFD23A')); }
};
// ================= LAYERS: a peach morphs into the Earth, which opens up to show its layers =================
DRAW.layers = (ctx, lt, t, S) => beats(ctx, lt, t, S, [
  [0, (c, lt, t) => { bgSpace(c, t); ui(c); const k = pk(lt, .1, .5); popAt(c, 540, 820, k, cc => peach(cc, 0, 0, 300, t)); popAt(c, 540, 330, pk(lt, Wt(S, /peach/i) - .2), cc => lbl(cc, 'like a giant peach', 0, 0, 64)); }],
  [Le(S, 0) - .2, (c, lt, t) => { bgSpace(c, t); ui(c);
    const cut = clamp((lt - Le(S, 0)) / 1.0); c.save(); const z = 1 + clamp(lt - Lt(S, 1)) * .05; c.translate(540, 820); c.scale(z, z); c.translate(-540, -820); earth(c, 540, 820, 380, t, { cut }); c.restore();
    const L = (i, str, sub, px, py, x, y, col) => { const a = Lt(S, i); if (lt < a) return; pointer(c, px, py, x - (x < 540 ? -150 : 150), y, fi(lt, a, .35)); popAt(c, x, y, pk(lt, a + .2), cc => { lbl(cc, str, 0, -24, 50, col); lbl(cc, sub, 0, 32, 32, '#FFE9D6'); }); };
    L(1, 'iron core', '~5,000 °C', 560, 800, 260, 1150, '#FFE66B'); L(2, 'mantle', 'slowly flowing rock', 700, 600, 860, 1150, '#FF9A5A'); L(3, 'crust', 'where we live', 650, 450, 820, 330, '#E0B48A'); }, 'iris', 540, 820],
]);
// ================= PLATES: the shell cracks into plates that drift; as slow as fingernails grow =================
DRAW.plates = (ctx, lt, t, S) => beats(ctx, lt, t, S, [
  [0, (c, lt, t) => { bgSpace(c, t); ui(c); const pl = clamp((lt - Lt(S, 1)) / 1.2); 
    earth(c, 540, 820, 400, t, { plates: pl });
    if (lt < Lt(S, 1)) popAt(c, 540, 300, pk(lt, .2), cc => lbl(cc, 'one solid shell?', 0, 0, 64));
    else popAt(c, 540, 300, pk(lt, Lt(S, 1) + .3), cc => lbl(cc, 'tectonic plates', 0, 0, 72, '#FFB46B'));
    if (lt > Lt(S, 2)) { // arrows ON the plates, in their real directions of motion, rotating with the globe
      [[-140, 20, -1, .6], [-100, 45, -1, -.2], [20, 5, .6, 1], [80, 50, 1, .1], [110, -25, .3, 1], [-60, -25, -.2, -.4], [-15, 40, -.5, .3]].forEach(([lo, la, dl, dp]) => { const p1 = earthPt(540, 820, 400, t, {}, lo, la), p2 = earthPt(540, 820, 400, t, {}, lo + dl * 6, la + dp * 6); if (p1[2] < .25) return; c.save(); c.globalAlpha = clamp((p1[2] - .25) * 3); chevrons(c, p1[0], p1[1], Math.atan2(p2[1] - p1[1], p2[0] - p1[0]), t, '#FFE2B0', 2, 30); c.restore(); }); popAt(c, 540, 1180, pk(lt, Lt(S, 2) + .2), cc => lbl(cc, '~12 big ones, always moving', 0, 0, 44)); } }],
  [Lt(S, 3) - .1, (c, lt, t) => { bgNavy(c, t); ui(c); const l = lt - Lt(S, 3), gr = clamp(l / 3);
    glow(c, 360, 860, 420, 'rgba(255,200,170,.25)'); finger(c, 360, 760, 1.15, gr);
    c.save(); c.lineWidth = 10; c.strokeStyle = '#FFD23A'; c.lineCap = 'round'; c.beginPath(); c.moveTo(560, 660); c.lineTo(560, 660 - 80 * gr); c.stroke(); c.restore();
    slab(c, 640, 720, 200, 90, '#C98A5A', '#E8B07A'); slab(c, 860 + gr * 40, 720, 200, 90, '#B07048', '#D69A6A'); chevrons(c, 960, 860, 0, t, '#FFD23A', 2, 34);
    popAt(c, 760, 560, pk(l, .3), cc => { lbl(cc, 'same speed:', 0, -30, 44); lbl(cc, '2-5 cm a year', 0, 34, 54, '#FFD23A'); }); }, 'slide'],
]);
// ================= CONVECTION: the mantle churns like soup; the plates ride on top =================
const CROSS = (c, lt, t, drift) => { bgUnder(c, t); ui(c);
  mantle(c, 70, 640, 940, 560, t);
  slab(c, 70 - drift, 520, 460, 120, '#8A5A3C', '#7BC86C'); slab(c, 550 + drift, 520, 460, 120, '#8A5A3C', '#7BC86C');
  if (drift > 0) { chevrons(c, 230 - drift, 470, Math.PI, t, '#FFE2B0', 2, 40); chevrons(c, 850 + drift, 470, 0, t, '#FFE2B0', 2, 40); } };
DRAW.convect = (ctx, lt, t, S) => beats(ctx, lt, t, S, [
  [0, (c, lt, t) => { CROSS(c, lt, t, 0); popAt(c, 540, 330, pk(lt, Wt(S, /heat/i) - .1), cc => lbl(cc, 'HEAT', 0, 0, 120, '#FF7A3A')); glow(c, 540, 1150, 300 * fi(lt, Wt(S, /heat/i), .4), 'rgba(255,200,90,.5)'); }],
  [Wt(S, /soup/i) - .3, (c, lt, t) => { bgNavy(c, t); ui(c); glow(c, 540, 900, 420, 'rgba(255,170,90,.3)'); pot(c, 540, 980, 1.6, t); [[-1, 800], [1, 800]].forEach(([dir], i) => { for (let j = 0; j < 4; j++) { const a = t * 1.4 * dir + j * TAU / 4; chevrons(c, 540 + dir * 120 + Math.cos(a) * 90, 860 + Math.sin(a) * 60, a + dir * Math.PI / 2, 0, '#FFE2B0', 1, 26); } }); popAt(c, 540, 400, pk(lt, Wt(S, /soup/i)), cc => lbl(cc, 'like soup in a pot', 0, 0, 60)); }, 'iris', 540, 900],
  [Lt(S, 2) - .1, (c, lt, t) => { CROSS(c, lt, t, clamp((lt - Lt(S, 2)) / 2.5) * 60); popAt(c, 540, 330, pk(lt, Lt(S, 2) + .2), cc => lbl(cc, 'plates get dragged along', 0, 0, 52)); }, 'iris', 540, 900],
]);
// ================= EDGES: pull apart / crash / grind (slides like Ref B's split screen) =================
const EDGE = (title, col, draw) => (c, lt, t, S) => { bgGrad(c, ['#3B6DB8', '#6FA8E0', '#BFE3F7']); ui(c); draw(c, lt, t); popAt(c, 540, 300, pk(lt, .2), cc => lbl(cc, title, 0, 0, 70, col)); };
DRAW.edges = (ctx, lt, t, S) => beats(ctx, lt, t, S, [
  [0, EDGE('plate boundaries', '#ffffff', (c, lt, t) => { slab(c, 90, 760, 440, 160, '#8A5A3C', '#7BC86C'); slab(c, 550, 760, 440, 160, '#7A4E34', '#6FBF62'); pointer(c, 540, 760, 540, 560, fi(lt, .5, .4)); popAt(c, 540, 520, pk(lt, .8), cc => lbl(cc, 'where they meet', 0, 0, 46, '#FFD23A')); })],
  [Lt(S, 1) - .1, EDGE('pulling apart', '#7FE7FF', (c, lt, t) => { const l = lt - Lt(S, 1), g = clamp(l / 2) * 90; mantle(c, 90, 900, 900, 300, t); slab(c, 90 - g, 760, 440, 150, '#8A5A3C', '#7BC86C'); slab(c, 550 + g, 760, 440, 150, '#8A5A3C', '#7BC86C'); rrect(c, 520 - g * .6, 770, 40 + g * 1.2, 200, 18); c.fillStyle = '#FF7A3A'; c.fill(); glow(c, 540, 820, 160, 'rgba(255,150,60,.6)'); chevrons(c, 250 - g, 700, Math.PI, t, '#ffffff', 2, 36); chevrons(c, 830 + g, 700, 0, t, '#ffffff', 2, 36); }), 'slide'],
  [Lt(S, 2) - .1, EDGE('crashing together', '#FFB46B', (c, lt, t) => { const l = lt - Lt(S, 2), g = clamp(l / 2.2); c.save(); c.translate(540, 840); c.rotate(.18 * g); slab(c, -60, -70, 520, 140, '#5E6E86', '#7FA0C0'); c.restore(); slab(c, 30, 760, 520, 150, '#8A5A3C', '#7BC86C'); mountain(c, 470, 770, 300, 260 * g); chevrons(c, 220, 700, 0, t, '#ffffff', 2, 36); chevrons(c, 900, 700, Math.PI, t, '#ffffff', 2, 36); }), 'slide'],
  [Lt(S, 3) - .1, EDGE('grinding past', '#FFD23A', (c, lt, t) => { const l = lt - Lt(S, 3), g = (l * 40) % 300; slab(c, 90, 600, 440, 520, '#8A5A3C', '#7BC86C'); slab(c, 550, 600, 440, 520, '#7A4E34', '#6FBF62');
    c.save(); c.lineWidth = 16; c.strokeStyle = '#F5E6A8'; c.lineCap = 'round'; c.beginPath(); c.moveTo(160, 860 - g * .2); c.lineTo(530, 860 - g * .2); c.moveTo(550, 860 + g * .2); c.lineTo(940, 860 + g * .2); c.stroke(); c.restore(); chevrons(c, 310, 700, -Math.PI / 2, t, '#ffffff', 2, 36); chevrons(c, 770, 1020, Math.PI / 2, t, '#ffffff', 2, 36); }), 'slide'],
]);
// ================= STUCK: rough edges lock; Mitts bends a ruler; the stress builds for centuries =================
DRAW.stuck = (ctx, lt, t, S) => beats(ctx, lt, t, S, [
  [0, (c, lt, t) => { bgNavy(c, t); ui(c); const push = Math.sin(t * 6) * 4; c.save(); c.translate(-push, 0);
      c.beginPath(); c.moveTo(80, 560); c.lineTo(520, 560); [[560, 640], [500, 720], [570, 800], [490, 880], [560, 960], [500, 1040], [540, 1120]].forEach(p => c.lineTo(...p)); c.lineTo(80, 1120); c.closePath(); c.fillStyle = '#8A5A3C'; c.fill(); c.restore();
      c.save(); c.translate(push, 0); c.beginPath(); c.moveTo(1000, 560); c.lineTo(530, 560); [[575, 640], [515, 720], [585, 800], [505, 880], [575, 960], [515, 1040], [555, 1120]].forEach(p => c.lineTo(...p)); c.lineTo(1000, 1120); c.closePath(); c.fillStyle = '#7A4E34'; c.fill(); c.restore();
      chevrons(c, 250, 840, 0, t, '#FFD23A', 2, 40); chevrons(c, 830, 840, Math.PI, t, '#FFD23A', 2, 40);
      popAt(c, 540, 380, pk(lt, Wt(S, /stuck/i) - .1), cc => lbl(cc, 'STUCK', 0, 0, 120, '#FF5A4A')); }],
  [Lt(S, 1) - .1, (c, lt, t) => { camAt(c, ...BIG_C); window.THEME = 'cream'; studio(c, t); const l = lt - Lt(S, 1), bend = 30 + clamp(l / 3) * 120;
      mitts(c, { x: MX, t, pose: { L: [1.25, .4], R: [1.25, .4] }, face: { eye: 'normal', look: [0, .6], browAng: .3 }, rest: 'flat' });
      const pL = toScr(c, [MX - 175 - 150, 1210]), pR = toScr(c, [MX + 175 + 150, 1210]); ui(c); ruler(c, pL[0] - 60, pL[1], pR[0] + 60, pR[1], bend, 0, t);
      popAt(c, 540, 330, pk(l, .3), cc => lbl(cc, 'the rock bends...', 0, 0, 64, '#3A2A55')); }, 'zoom'],
  [Lt(S, 2) - .1, (c, lt, t) => { bgNavy(c, t); ui(c); const l = lt - Lt(S, 2), k = clamp(l / Math.max(1, Le(S, 2) - Lt(S, 2)));
      popAt(c, 540, 380, pk(l, .1), cc => { lbl(cc, `${Math.round(k * 300)} years`, 0, 0, 96, '#FFD23A'); });
      rrect(c, 190, 720, 700, 70, 35); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); rrect(c, 190, 720, 700 * k, 70, 35); c.fillStyle = mixC('#FFD23A', '#FF3A3A', k); c.fill();
      lbl(c, 'stored energy', 540, 860, 48); glow(c, 190 + 700 * k, 755, 140, 'rgba(255,90,60,.5)'); }, 'zoom'],
]);
// ================= SNAP: the ruler breaks -> the fault slips, energy bursts out =================
DRAW.snap = (ctx, lt, t, S) => { const sn = Le(S, 0) - .45; beats(ctx, lt, t, S, [
  [0, (c, lt, t) => { camAt(c, ...BIG_C); window.THEME = 'cream'; studio(c, t); const k = lt > sn ? clamp((lt - sn) / .5) : 0;
      mitts(c, { x: MX, t, pose: { L: [1.25, .4], R: [1.25, .4] }, face: { eye: k ? 'wide' : 'normal', look: [0, .6], browAng: .3 }, rest: k ? 'o' : 'flat' });
      const pL = toScr(c, [MX - 325, 1210]), pR = toScr(c, [MX + 325, 1210]); ui(c); ruler(c, pL[0] - 60, pL[1], pR[0] + 60, pR[1], 150 + Math.sin(t * 40) * (k ? 0 : 6), k, t);
      if (k > 0) { burstDrops(c, 540, (pL[1] + pR[1]) / 2 + 150, lt - sn, 18, 6, '#E8B860', 700, 18); popAt(c, 540, 380, pk(lt, sn), cc => lbl(cc, 'SNAP!', 0, 0, 150, '#FF5A4A')); } }],
  [Lt(S, 1) - .1, (c, lt, t) => { bgUnder(c, t); ui(c); const l = lt - Lt(S, 1);
      for (let i = 0; i < 6; i++) { const r = ((l * 520 + i * 160) % 960); c.save(); c.globalAlpha = 1 - r / 960; c.lineWidth = 14; c.strokeStyle = i % 2 ? '#FFD86B' : '#FF7A3A'; c.shadowColor = '#FF8A2A'; c.shadowBlur = 30; circle(c, 540, 900, r); c.stroke(); c.restore(); }
      glow(c, 540, 900, 300, 'rgba(255,220,120,.8)'); sparkle(c, 540, 900, 90, t, '#FFF6D0');
      popAt(c, 540, 330, pk(l, .2), cc => { lbl(cc, 'all that energy', 0, -40, 60); lbl(cc, 'in seconds', 0, 40, 76, '#FFD23A'); }); }, 'zoom'],
]); };
// ================= WAVES: rings spread from the focus; the epicentre above; then the city shakes =================
DRAW.waves = (ctx, lt, t, S) => beats(ctx, lt, t, S, [
  [0, (c, lt, t) => { camAt(c, 540, 1960, .78); bgSkyDay(c, t); city(c, t); underground(c, t); const fx = 540, fy = 2450;
      c.save(); circle(c, 0, 0, 0); c.rect(-2000, FLOOR + 30, 5000, 3000); c.clip(); for (let i = 0; i < 6; i++) { const r = ((lt * 380 + i * 140) % 840); c.globalAlpha = 1 - r / 840; c.lineWidth = 12; c.strokeStyle = '#FFD86B'; circle(c, fx, fy, r); c.stroke(); } c.restore();
      if (lt > Lt(S, 1) - .1) { c.save(); c.translate(fx, fy); sparkle(c, 0, 0, 60, t, '#FFF2A0'); c.restore(); }
      const pf = toScr(c, [fx, fy]), pe = toScr(c, [fx, FLOOR]); ui(c);
      if (lt > Lt(S, 1)) { pointer(c, pf[0] + 20, pf[1], 860, pf[1] - 40, fi(lt, Lt(S, 1), .3)); popAt(c, 860, pf[1] - 110, pk(lt, Lt(S, 1) + .2), cc => lbl(cc, 'focus', 0, 0, 60, '#FFD23A')); }
      if (lt > Lt(S, 2)) { pointer(c, pe[0], pe[1], 300, pe[1] - 260, fi(lt, Lt(S, 2), .3)); popAt(c, 300, pe[1] - 320, pk(lt, Lt(S, 2) + .2), cc => lbl(cc, 'epicentre', 0, 0, 60, '#FF7A3A')); }
      popAt(c, 540, 330, pk(lt, .2) * (1 - fi(lt, Lt(S, 1), .3)), cc => lbl(cc, 'seismic waves', 0, 0, 72)); }],
  [Lt(S, 3) - .1, (c, lt, t) => { const l = lt - Lt(S, 3), sh = Math.min(1, l / .6); camAt(c, 540, 1250, 1.05 + Math.sin(t * 30) * .004 * sh); bgSkyDay(c, t); city(c, t, sh, clamp(l / 2)); underground(c, t);
      mitts(c, { x: 380, t, pose: P.head, face: { eye: 'wide', look: [.5, -.4], browAng: .3, sweat: 1 }, rest: 'wobble' }); ui(c);
      popAt(c, 760, 420, pk(l, .3), cc => lbl(cc, 'buildings sway', 0, 0, 56)); popAt(c, 760, 520, pk(l, 1.0), cc => lbl(cc, 'roads crack', 0, 0, 56, '#FFD23A')); }, 'iris', 540, 1100],
]);
// ================= MAGNITUDE: every step up = x32 the energy (dot grids) =================
DRAW.magnitude = (ctx, lt, t, S) => { bgNavy(ctx, t); ui(ctx);
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  popAt(ctx, 540, 300, pk(lt, .2), c => lbl(c, 'magnitude', 0, 0, 80, '#7FE7FF'));
  const col = (x, n, label, k, size) => { if (k <= 0) return; const per = Math.ceil(Math.sqrt(n)); const cell = Math.min(size / per, 26); for (let i = 0; i < Math.round(n * clamp(k)); i++) { const cx = x + (i % per - (per - 1) / 2) * cell, cy = 900 + (Math.floor(i / per) - (per - 1) / 2) * cell; circle(ctx, cx, cy, Math.max(2.2, cell * .38)); ctx.fillStyle = n > 500 ? '#FF7A3A' : n > 20 ? '#FFD23A' : '#7FE7FF'; ctx.fill(); } lbl(ctx, label, x, 1180, 64); };
  col(170, 1, 'M5', pk(lt, .4), 60); if (lt > a1) { col(400, 32, 'M6', clamp((lt - a1) / 1.2), 200); popAt(ctx, 285, 760, pk(lt, a1 + .3), c => lbl(c, 'x32', 0, 0, 52, '#FFD23A')); }
  if (lt > a2) { col(780, 1024, 'M7', clamp((lt - a2) / 1.8), 460); popAt(ctx, 780, 560, pk(lt, a2 + .4), c => lbl(c, '~1,000x a five', 0, 0, 56, '#FF7A3A')); }
};
// ================= WHERE: the Ring of Fire around the Pacific; Japan pulses =================
DRAW.where = (ctx, lt, t, S) => { bgSpace(ctx, t); ui(ctx);
  const a1 = Lt(S, 1), o = { lon0: -175 + 0, spin: 2, lat0: 12, plates: clamp((lt - .2) / 1.2), ring: 1 }, R = 430, X = 540, Y = 860;
  const z = 1 + lt * .015; ctx.save(); ctx.translate(X, Y); ctx.scale(z, z); ctx.translate(-X, -Y); earth(ctx, X, Y, R, lt, o); ctx.restore();
  popAt(ctx, 540, 300, pk(lt, Wt(S, /ring/i) - .1), c => lbl(c, 'the Ring of Fire', 0, 0, 72, '#FF9A5A'));
  if (lt > a1) { let [jx, jy] = earthPt(X, Y, R, lt, o, 138.5, 36.5); jx = X + (jx - X) * z; jy = Y + (jy - Y) * z;
    for (let i = 0; i < 3; i++) { const r = ((lt * 90 + i * 40) % 120); ctx.save(); ctx.globalAlpha = 1 - r / 120; ctx.lineWidth = 6; ctx.strokeStyle = '#FFFFFF'; circle(ctx, jx, jy, r); ctx.stroke(); ctx.restore(); } organDot(ctx, jx, jy, 14);
    pointer(ctx, jx, jy, 300, 1170, fi(lt, a1 + .2, .3)); popAt(ctx, 300, 1200, pk(lt, a1 + .4), c => { lbl(c, 'Japan', 0, -30, 54, '#FFD23A'); lbl(c, '~1,500 a year', 0, 34, 46); }); }
};
// ================= TIP: drop, cover, hold on (indoors) =================
function room(c) { bgGrad(c, ['#F4E1C8', '#EBCFAE', '#E2C29C']); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.restore(); }
DRAW.tip = (ctx, lt, t, S) => { window.THEME = 'cream'; const a1 = Lt(S, 1), wD = Wt(S, /drop/i), wC = Wt(S, /cover/i), wH = Wt(S, /hold/i);
  camK(ctx, lt, [[0, [540, 1250, 1.3]], [S.dur, [540, 1300, 1.38]]]); room(ctx);
  ctx.fillStyle = '#C49A6C'; ctx.fillRect(-1500, FLOOR, 4000, 1400); ctx.fillStyle = '#B38A5C'; ctx.fillRect(-1500, FLOOR, 4000, 18);
  rrect(ctx, 880, 700, 360, 460, 24); ctx.fillStyle = '#9ED8F7'; ctx.fill(); ctx.lineWidth = 22; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(1060, 700); ctx.lineTo(1060, 1160); ctx.stroke();
  const crouch = lt > wD ? clamp((lt - wD) / .4) : 0, under = crouch;
  mitts(ctx, { x: 480, y: FLOOR + crouch * 430, t, pose: lt > wH ? { L: [1.6, 1.2], R: [1.6, 1.2] } : lt > wC ? P.head : P.stand, face: { eye: 'normal', look: [.4, 0] } });
  ctx.fillStyle = '#C49A6C'; ctx.fillRect(-1500, FLOOR + 6, 4000, 1400);  // floor in front of his legs when he drops
  if (lt > wC - .3) { const k = fi(lt, wC - .3, .4); ctx.save(); ctx.globalAlpha = k; table(ctx, 480, FLOOR - 330, 620); ctx.restore(); }
  if (lt > a1) { ctx.save(); ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.strokeStyle = '#E8333A'; const k = fi(lt, a1 + .3, .4); ctx.beginPath(); ctx.moveTo(920, 740); ctx.lineTo(920 + 280 * k, 740 + 380 * k); ctx.moveTo(1200, 740); ctx.lineTo(1200 - 280 * k, 740 + 380 * k); ctx.stroke(); ctx.restore(); }
  ui(ctx);
  [['DROP', wD, 520], ['COVER', wC, 640], ['HOLD ON', wH, 760]].forEach(([w, tw, y]) => popAt(ctx, 800, y, pk(lt, tw - .05), c => lbl(c, w, 0, 0, 84, '#3A2A55')));
};
TIP_END.tip = () => SCN('tip').start + Lt(SCN('tip'), 1);
// ================= OUTRO: back on the street; a faint glow under the ground: it's just waiting =================
DRAW.outro = (ctx, lt, t, S) => { const a1 = Lt(S, 1);
  camK(ctx, lt, [[0, [540, 1900, .85]], [a1 - .1, [540, 1300, 1.25]], [S.dur, [540, 1280, 1.3]]]);
  bgGrad(ctx, ['#2B1055', '#7A2A7F', '#F0715A']); city(ctx, t); underground(ctx, t, { fault: 1, fx: 560 });
  const pulse = .5 + .5 * Math.sin(t * 3); ctx.save(); ctx.lineWidth = 16; ctx.strokeStyle = `rgba(255,200,90,${.3 + .4 * pulse})`; ctx.shadowColor = '#FF8A2A'; ctx.shadowBlur = 40; ctx.beginPath(); for (let i = 0; i <= 10; i++) { const y = FLOOR + 1300 - i * 120; const x = 560 + (i % 2 ? 40 : -40); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
  mitts(ctx, { x: MX, t, pose: lt > a1 ? P.wave(t) : P.stand, face: { look: lt < a1 ? [0, .8] : [0, 0] } });
  ui(ctx); if (lt < a1) popAt(ctx, 540, 380, pk(lt, Wt(S, /waiting/i) - .1), c => lbl(c, "it's just waiting", 0, 0, 72, '#FFD23A'));
  else popAt(ctx, 540, 380, pk(lt, a1 + .3), c => { lbl(c, 'follow for more', 0, -40, 64); lbl(c, 'Mitts explains', 0, 40, 52, '#FFB46B'); });
};
