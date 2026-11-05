// ---------- Dead City locations for Part 2+: alley, pharmacy (outside + inside), props ----------
// Scale: a person s px tall; door ~1.15 s, counter ~.55 s, shelf unit ~1.15 s, window sill ~.6 s.

function bricks(ctx, x, y, w, h, col = '#8a5a4a', mortar = '#5e3d33', bw = 70, bh = 30) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = mortar; ctx.lineWidth = 3;
  for (let r = 0, yy = y; yy < y + h; r++, yy += bh) {
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke();
    for (let xx = x + (r % 2) * bw / 2; xx < x + w; xx += bw) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + bh); ctx.stroke(); }
  }
  ctx.restore();
}
// side-view alley wall (a long brick wall behind the action) with ground in front
function alleySide(ctx, t, cam, o = {}) {
  const dusk = o.dusk == null ? .7 : o.dusk, floor = o.floor || 1320;
  applyCam(ctx, cam, .05); citySky(ctx, dusk);
  applyCam(ctx, cam, .3); skyline(ctx, 500, 61, { col: mix('#8e7f7f', '#5a4f55', dusk), lw: 0, win: '#6f6466', winDark: '#544a4e', vine: '#857c74', vine2: '#7d746c', hMin: 200, hVar: 300 });
  applyCam(ctx, cam, 1);
  bricks(ctx, -2600, 260, 6400, floor - 260, mix('#8a5a4a', '#5e4038', dusk * .6), mix('#5e3d33', '#3e2a24', dusk * .6));
  line(ctx, -2600, 260, 3800, 260, 6);
  // drainpipe + vines on the wall
  for (const px of [-1300, -120, 760, 1500, 2400]) { rrect(ctx, px, 240, 34, floor - 240, 10); fillStroke(ctx, '#5a6066', 5); }
  const R = rng(o.seed || 3);
  for (let i = 0; i < 7; i++) { const vx = -400 + R() * 2200; ctx.beginPath(); ctx.moveTo(vx, 270); ctx.bezierCurveTo(vx + 20, 400, vx - 25, 600, vx + 10, 760); ctx.lineWidth = 6; ctx.strokeStyle = '#4b7a37'; ctx.stroke(); for (let k = 0; k < 6; k++) { ellipse(ctx, vx + (R() - .5) * 30, 280 + k * 85, 13, 9, R()); ctx.fillStyle = R() < .5 ? '#5f8f45' : '#4b7a37'; ctx.fill(); } }
  for (const wx of [-1500, -900, -260, 160, 1100, 1500, 2000, 2500]) for (const wy of [380, 640]) { rrect(ctx, wx, wy, 150, 170, 4); fillStroke(ctx, '#2a2a30', 5); for (let k = 1; k < 4; k++) line(ctx, wx + k * 37, wy, wx + k * 37, wy + 170, 4, '#6a6e72'); line(ctx, wx - 10, wy + 176, wx + 160, wy + 176, 8, '#5a4038'); }
  rrect(ctx, 560, 520, 150, 110, 8); fillStroke(ctx, '#9aa0a4', 5); for (let k = 0; k < 5; k++) line(ctx, 575, 540 + k * 18, 695, 540 + k * 18, 3, '#6a7074'); // AC unit
  for (const [bx, r] of [[1180, 50], [1250, 38], [-380, 46]]) { ellipse(ctx, bx, floor - r * .75, r * 1.1, r * .8); fillStroke(ctx, '#2f3a30', 5); }
  if (o.door) pharmacyDoor(ctx, o.door[0], floor, o.door[1], t);
  // ground (wet asphalt) + a puddle
  ctx.fillStyle = '#4f524f'; ctx.fillRect(-2600, floor, 6400, 1200); line(ctx, -2600, floor, 3800, floor, 6);
  ellipse(ctx, 300, floor + 150, 220, 26); ctx.fillStyle = 'rgba(150,170,190,.35)'; ctx.fill();
  if (o.glass) for (const [gx, gy, r] of o.glass) { ctx.save(); ctx.translate(gx, floor + gy); ctx.rotate(r); path(ctx, [[-26, 6], [4, -10], [30, 4], [8, 12]]); fillStroke(ctx, '#bfe3f2', 4); line(ctx, -8, 0, 14, -2, 3, '#ffffff'); ctx.restore(); }
  if (o.bin) dumpster(ctx, o.bin[0], floor, o.bin[1]);
}
function dumpster(ctx, x, floor, s) {
  rrect(ctx, x, floor - 1.0 * s * .6, 1.6 * s * .6, 1.0 * s * .6, 10); fillStroke(ctx, '#3f6b4a', 6);
  rrect(ctx, x - 10, floor - 1.0 * s * .6 - 24, 1.6 * s * .6 + 20, 30, 8); fillStroke(ctx, '#355a3e', 6);
  ellipse(ctx, x + 40, floor, 26, 26); fillStroke(ctx, '#2a2a2e', 5); ellipse(ctx, x + 1.6 * s * .6 - 40, floor, 26, 26); fillStroke(ctx, '#2a2a2e', 5);
}
// perspective alley looking down its length (vanishing point vx, vy); deadEnd draws the end wall
function alleyDeep(ctx, t, cam, o = {}) {
  const dusk = o.dusk == null ? .7 : o.dusk, vx = 540, vy = 880;
  applyCam(ctx, cam, .05); citySky(ctx, dusk);
  applyCam(ctx, cam, 1);
  const endW = 330, endTop = vy - 380, endBot = vy + 60;
  // end wall
  if (o.deadEnd !== false) { bricks(ctx, vx - endW / 2, endTop, endW, endBot - endTop, '#7a4e40', '#4e3229', 34, 15); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(vx - endW / 2, endTop, endW, endBot - endTop); }
  // side walls (trapezoids from the frame edges to the end wall)
  const wallL = [[-2400, -2006], [vx - endW / 2, endTop], [vx - endW / 2, endBot], [-2400, 6167]]; // same lines as the near edges at x -400, extended
  const wallR = [[3480, -2006], [vx + endW / 2, endTop], [vx + endW / 2, endBot], [3480, 6167]];
  for (const [pts, col] of [[wallL, '#6e4638'], [wallR, '#835646']]) {
    path(ctx, pts); ctx.fillStyle = col; ctx.fill();
    ctx.save(); path(ctx, pts); ctx.clip(); ctx.strokeStyle = 'rgba(40,20,15,.45)'; ctx.lineWidth = 3;
    for (let k = 0; k < 26; k++) { const f = k / 26; const y0 = lerp(-200, endTop, f * 0) ; ctx.beginPath(); ctx.moveTo(pts[0][0], lerp(-2006, 6167, f)); ctx.lineTo(pts[1][0], lerp(endTop, endBot, f)); ctx.stroke(); }
    ctx.restore(); path(ctx, pts); fillStroke(ctx, null, 6);
  }
  // perspective helpers: u = depth (0 near, 1 at the end wall), h = height on the wall (0 floor, 1 top)
  const LW = (u, h) => [lerp(-400, vx - endW / 2, u), lerp(lerp(2400, endBot, u), lerp(-200, endTop, u), h)];
  const RW = (u, h) => [lerp(1480, vx + endW / 2, u), lerp(lerp(2400, endBot, u), lerp(-200, endTop, u), h)];
  const quad = (W, u0, u1, h0, h1) => [W(u0, h0), W(u1, h0), W(u1, h1), W(u0, h1)];
  // vertical brick joints / pilasters receding
  for (const W of [LW, RW]) for (const u of [.12, .3, .46, .6, .72, .82, .9]) { const a = W(u, 0), b = W(u, 1); line(ctx, a[0], a[1], b[0], b[1], 3, 'rgba(40,20,15,.35)'); }
  // barred windows on both walls
  for (const [W, us] of [[LW, [.2, .52, .74]], [RW, [.34, .64]]]) for (const u of us) for (const hh of [.55, .8]) {
    const du = .07 * (1 - u * .5); path(ctx, quad(W, u, u + du, hh, hh + .12)); fillStroke(ctx, '#2a2a30', 4);
    for (let k = 1; k < 4; k++) { const a = W(u + du * k / 4, hh), b = W(u + du * k / 4, hh + .12); line(ctx, a[0], a[1], b[0], b[1], 3, '#6a6e72'); }
    const s0 = W(u - .005, hh - .01), s1 = W(u + du + .005, hh - .01); line(ctx, s0[0], s0[1], s1[0], s1[1], 6, '#5a4038');
  }
  // drainpipe down the left wall
  { const a = LW(.4, 0), b = LW(.4, 1); line(ctx, a[0], a[1], b[0], b[1], 16, INK); line(ctx, a[0], a[1], b[0], b[1], 9, '#5a6066'); }
  // fire escape on the right wall: landings + ladders
  for (const hh of [.45, .72]) {
    const p0 = RW(.18, hh), p1 = RW(.42, hh), q0 = [p0[0] - 60, p0[1] + 18], q1 = [p1[0] - 34, p1[1] + 10];
    path(ctx, [p0, p1, q1, q0]); fillStroke(ctx, '#3a3d42', 4);
    for (let k = 0; k <= 6; k++) { const a = [lerp(q0[0], q1[0], k / 6), lerp(q0[1], q1[1], k / 6)]; line(ctx, a[0], a[1], a[0], a[1] - 46 * (1 - k * .06), 3, '#3a3d42'); }
    line(ctx, q0[0], q0[1] - 46, q1[0], q1[1] - 30, 4, '#3a3d42');
  }
  { const a = RW(.3, .45), b = RW(.38, .72); line(ctx, a[0] - 40, a[1], b[0] - 30, b[1], 5, '#3a3d42'); }
  // hanging vines from the wall tops
  for (const [W, u] of [[LW, .08], [LW, .35], [RW, .25], [RW, .55], [LW, .66]]) { const a = W(u, 1); const len = 260 * (1 - u * .6); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.bezierCurveTo(a[0] + 10, a[1] + len * .4, a[0] - 15, a[1] + len * .7, a[0] + 5, a[1] + len); ctx.lineWidth = 6 * (1 - u * .5); ctx.strokeStyle = '#4b7a37'; ctx.stroke(); for (let k = 0; k < 6; k++) { ellipse(ctx, a[0] + Math.sin(k * 2.1) * 12, a[1] + len * k / 6, 14 * (1 - u * .5), 9 * (1 - u * .5), k); ctx.fillStyle = k % 2 ? '#5f8f45' : '#4b7a37'; ctx.fill(); } }
  // ground
  path(ctx, [[-2400, 6167], [vx - endW / 2, endBot], [vx + endW / 2, endBot], [3480, 6167]]); fillStroke(ctx, '#4f524f', 6);
  ctx.save(); path(ctx, [[-2400, 6167], [vx - endW / 2, endBot], [vx + endW / 2, endBot], [3480, 6167]]); ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 3; for (let k = 1; k < 9; k++) { const y = lerp(endBot, 2400, Math.pow(k / 9, 1.6)); ctx.beginPath(); ctx.moveTo(-2400, y); ctx.lineTo(3480, y); ctx.stroke(); }
  ellipse(ctx, 620, 1500, 200, 40); ctx.fillStyle = 'rgba(150,170,190,.3)'; ctx.fill(); ellipse(ctx, 470, 1180, 90, 16); ctx.fill();
  ctx.restore();
  // dumpster (left, near) + trash bags along both walls, all sitting on the ground
  { const s = 1.0; const bx = 30, by = 1690; rrect(ctx, bx - 190 * s, by - 230 * s, 300 * s, 230 * s, 12); fillStroke(ctx, '#3f6b4a', 6); rrect(ctx, bx - 200 * s, by - 252 * s, 320 * s, 30 * s, 8); fillStroke(ctx, '#355a3e', 6); }
  for (const [bx, by, r] of [[230, 1520, 60], [300, 1480, 46], [880, 1430, 52], [820, 1300, 38], [395, 1150, 28]]) { ellipse(ctx, bx, by - r * .7, r * 1.1, r * .8); fillStroke(ctx, '#2f3a30', 5); line(ctx, bx - r * .2, by - r * 1.4, bx + r * .1, by - r * 1.55, 5, '#2f3a30'); }
  // cables with laundry strung across overhead
  for (const [u, sag] of [[.28, 60], [.58, 30]]) { const a = LW(u, .93), b = RW(u + .05, .9); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2, b[0], b[1]); ctx.lineWidth = 3; ctx.strokeStyle = '#1a1a1e'; ctx.stroke();
    for (let k = 1; k < 4; k++) { const f = k / 4, x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f) + sag * 2 * 2 * f * (1 - f) * .99; const w = 46 * (1 - u * .5); rrect(ctx, x - w / 2, y, w, w * 1.2, 4); fillStroke(ctx, ['#b85a4a', '#d9c9a0', '#5a7a9a'][k - 1], 3); } }
  if (o.door) { // the pharmacy door on the right wall, near the far end
    const dx0 = vx + endW / 2 + 40, top = endTop + 150, bot = endBot + 80;
    path(ctx, [[dx0, top], [dx0 + 110, top - 40], [dx0 + 110, bot + 40], [dx0, bot]]); fillStroke(ctx, '#3d5a52', 5);
    ctx.save(); ctx.translate(dx0 + 55, top - 80); ctx.scale(.55, .55); greenCross(ctx, 0, 0, 80, o.door); ctx.restore();
  }
  overlay(ctx, '#140c10', .15 + dusk * .15);
}
// ALLEY(y): person size for ground y in the deep alley view
const ALLEY = y => 520 * (y - 900) / (1600 - 900);
function greenCross(ctx, x, y, r, glow = 0) {
  rrect(ctx, x - r, y - r, r * 2, r * 2, r * .25); fillStroke(ctx, '#e9e6da', r * .08);
  const a = r * .3, b = r * .8;
  path(ctx, [[x - a, y - b], [x + a, y - b], [x + a, y - a], [x + b, y - a], [x + b, y + a], [x + a, y + a], [x + a, y + b], [x - a, y + b], [x - a, y + a], [x - b, y + a], [x - b, y - a], [x - a, y - a]]);
  fillStroke(ctx, mix('#4f8f5a', '#6ad08a', glow), r * .07);
}
function pharmacyDoor(ctx, x, floor, s, t) {
  const w = .55 * s, h = 1.15 * s;
  rrect(ctx, x - 14, floor - h - 14, w + 28, h + 14, 6); fillStroke(ctx, '#3b3330', 6);
  rrect(ctx, x, floor - h, w, h, 4); fillStroke(ctx, '#3d5a52', 6);
  rrect(ctx, x + w * .15, floor - h * .9, w * .7, h * .4, 4); fillStroke(ctx, '#556b70', 5); // grimy glass
  circle(ctx, x + w * .85, floor - h * .48, 10); fillStroke(ctx, '#c9a24a', 4);
  ctx.save(); ctx.translate(x + w / 2, floor - h - 110); ctx.rotate(.08); greenCross(ctx, 0, 0, 70, 0); ctx.restore();
}
// pharmacy interior (front view). floor y = F. o.dark 0..1, o.win = window light
const PH_F = 1320;
function pharmacyIn(ctx, t, cam, o = {}) {
  const F = PH_F, dark = o.dark == null ? .3 : o.dark;
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#7f9a96'; ctx.fillRect(-2600, -1200, 6400, F + 1200); // back wall
  ctx.strokeStyle = 'rgba(40,60,60,.25)'; ctx.lineWidth = 3; for (let yy = 180; yy < F; yy += 80) { ctx.beginPath(); ctx.moveTo(-2600, yy); ctx.lineTo(3800, yy); ctx.stroke(); }
  rrect(ctx, 280, 290, 520, 90, 14); fillStroke(ctx, '#e9e6da', 6); text(ctx, 'PHARMACY', 540, 338, 58, '#4f8f5a', '#111', 0);
  // window (left) with the street outside
  const wx = -40, wy = 470, ww = 460, wh = 470;
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 6); ctx.clip();
  const g = ctx.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, mix('#c9a08a', '#5a4a5a', o.night || 0)); g.addColorStop(1, mix('#e0b090', '#6a5060', o.night || 0)); ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh);
  if (o.shadows) windowRush(ctx, wx, wy, ww, wh, t, o.shadows);
  ctx.fillStyle = 'rgba(120,110,90,.35)'; for (let i = 0; i < 9; i++) { ellipse(ctx, wx + 40 + i * 50, wy + wh - 20 - (i % 3) * 30, 40, 18); ctx.fill(); } // grime
  ctx.restore();
  rrect(ctx, wx, wy, ww, wh, 6); fillStroke(ctx, null, 10); line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 8); line(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, 8);
  // shelves (back right), mostly empty
  for (const sx of o.shelvesX || [560]) shelfUnit(ctx, sx, F, 600, o.fallen);
  // door (right)
  if (o.door !== false) { rrect(ctx, 960, F - 690, 330, 690, 4); fillStroke(ctx, '#3d5a52', 6); rrect(ctx, 1010, F - 640, 230, 260, 4); fillStroke(ctx, '#556b70', 5); }
  ctx.fillStyle = '#6d6a62'; ctx.fillRect(-2600, F, 6400, 1200); line(ctx, -2600, F, 3800, F, 6);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 3; for (let k = -24; k < 30; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 110, F); ctx.lineTo(540 + k * 300, F + 1200); ctx.stroke(); }
  // window light on the floor
  ctx.save(); ctx.globalCompositeOperation = 'screen'; path(ctx, [[wx, F], [wx + ww, F], [wx + ww + 260, F + 500], [wx + 120, F + 500]]); ctx.fillStyle = `rgba(255,190,140,${.18 * (1 - (o.night || 0))})`; ctx.fill(); ctx.restore();
  o._dark = dark;
}
function pharmacyDark(ctx, a) { overlay(ctx, '#0c0a12', a); }
// a shelf unit ~1.15 s tall, a few leftover boxes
function shelfUnit(ctx, x, F, s, fallen) {
  const w = .9 * s, h = 1.15 * s;
  ctx.save(); if (fallen) { ctx.translate(x + w, F); ctx.rotate(-1.35); ctx.translate(-(x + w), -F); }
  rrect(ctx, x, F - h, w, h, 6); fillStroke(ctx, '#9a8f80', 6);
  for (let r = 1; r <= 4; r++) { const sy = F - h + r * h / 4.4; line(ctx, x + 6, sy, x + w - 6, sy, 12, '#6e655a'); }
  const R = rng(Math.floor(x));
  for (let r = 1; r <= 4; r++) { const sy = F - h + r * h / 4.4; if (R() < .45) { const bx = x + 20 + R() * (w - 90); rrect(ctx, bx, sy - 60, 56, 54, 6); fillStroke(ctx, ['#e9e6da', '#d98f6a', '#8fb4c9'][Math.floor(R() * 3)], 4); } }
  ctx.restore();
}
function counterFront(ctx, x, F, w, s) {
  const h = .45 * s; // waist height on a cartoon person, so a chest shows above it
  rrect(ctx, x - 20, F - h - 26, w + 40, 30, 8); fillStroke(ctx, '#d8d2c2', 6); // top
  rrect(ctx, x, F - h, w, h, 4); fillStroke(ctx, '#e9e6da', 6);
  for (let i = 1; i < 4; i++) line(ctx, x + w * i / 4, F - h + 10, x + w * i / 4, F - 6, 4, 'rgba(0,0,0,.18)');
  ctx.save(); ctx.translate(x + w / 2, F - h / 2); greenCross(ctx, 0, 0, 55, 0); ctx.restore();
  return F - h - 26; // counter top y
}
// silhouettes racing past a window (density 0..1), drawn inside its clip
function windowRush(ctx, wx, wy, ww, wh, t, density) {
  const n = Math.round(10 * density);
  for (let i = 0; i < n; i++) {
    const sp = 900 + (i * 137) % 500, x = wx - 200 + ((t * sp + i * 173) % (ww + 400)), s = 230 + (i * 53) % 60;
    ctx.save(); ctx.translate(x, wy + wh - 10); ctx.scale(s, s); ctx.fillStyle = 'rgba(25,20,30,.7)'; ctx.strokeStyle = 'rgba(25,20,30,.7)'; ctx.lineCap = 'round';
    const k = Math.sin(t * 18 + i); ctx.lineWidth = .07; ctx.beginPath(); ctx.moveTo(0, -.3); ctx.lineTo(.12 * k, 0); ctx.moveTo(0, -.3); ctx.lineTo(-.12 * k, 0); ctx.stroke();
    ctx.rotate(.3); ellipse(ctx, 0, -.45, .1, .17); ctx.fill(); circle(ctx, .06, -.76, .16); ctx.fill(); ctx.restore();
  }
}
function firstAidKit(ctx, x, y, s, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -60, -46, 120, 92, 14); fillStroke(ctx, '#f2efe6', 6);
  rrect(ctx, -22, -62, 44, 20, 8); fillStroke(ctx, '#bdbab0', 5);
  path(ctx, [[-10, -30], [10, -30], [10, -10], [30, -10], [30, 10], [10, 10], [10, 30], [-10, 30], [-10, 10], [-30, 10], [-30, -10], [-10, -10]]); fillStroke(ctx, '#E8333A', 4);
  ctx.restore();
}
function waterBottle(ctx, x, y, s, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rrect(ctx, -.03, -.11, .06, .13, .02); fillStroke(ctx, 'rgba(170,215,240,.95)', .01);
  rrect(ctx, -.015, -.135, .03, .03, .008); fillStroke(ctx, '#2f63c9', .008);
  ctx.restore();
}
// a grey hand gripping the top edge of a counter at (x, y), seen from the front: knuckles above the edge,
// fingers hanging over the front; lift[i] (0..1) raises a fingertip (tapping)
function paleHand(ctx, x, y, s, lift = [0, 0, 0, 0]) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, -.2, .55, .24); fillStroke(ctx, '#AEB9A3', .06);
  for (let i = 0; i < 4; i++) {
    const fx = -.36 + i * .24, len = .55 - lift[i] * .38;
    rrect(ctx, fx - .1, -.25, .2, len + .25, .1); fillStroke(ctx, '#B9C4AE', .055);
    ellipse(ctx, fx, len - .07, .07, .05); ctx.fillStyle = '#d9dccf'; ctx.fill();
  }
  ctx.restore();
}
const PHARMACIST = { torso: '#E6E4DA', torso2: '#cfcdc2', leg: '#3a3a40', leg2: '#2c2c32', shoe: '#8f9886', hand: '#AEB9A3', hand2: '#97a28d' };
const SIT = { legs: { B: [1.45, 0], F: [1.5, 0] }, arms: { B: [.5, 1.6], F: [.8, 1.8] } };
