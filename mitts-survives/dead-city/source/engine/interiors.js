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
  brickTint(ctx, -1900, 260, 4300, floor - 260, 70, 30, o.seed || 3);
  { const g = ctx.createLinearGradient(0, 260, 0, floor); g.addColorStop(0, 'rgba(255,190,140,.10)'); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,12,10,.38)'); ctx.fillStyle = g; ctx.fillRect(-2600, 260, 6400, floor - 260); }
  // stone cornice along the top of the wall
  ctx.fillStyle = '#7d7470'; ctx.fillRect(-2600, 222, 6400, 56); line(ctx, -2600, 222, 3800, 222, 6); line(ctx, -2600, 278, 3800, 278, 6);
  for (let x = -2600; x < 3800; x += 60) { rrect(ctx, x + 12, 278, 32, 22, 3); fillStroke(ctx, '#6a625e', 4); }
  // a set-back building beside the alley wall
  rrect(ctx, 1720, 120, 420, floor - 120, 0); fillStroke(ctx, mix('#6c5a54', '#4a3c38', dusk * .6), 6);
  for (const wy of [200, 420, 640, 860]) { rrect(ctx, 1790, wy, 110, 130, 3); fillStroke(ctx, '#2a2a30', 5); rrect(ctx, 1960, wy, 110, 130, 3); fillStroke(ctx, (wy / 220) % 2 ? '#2a2a30' : '#3a3530', 5); }
  // back doors with a little lamp, steps and a light pool
  for (const [dx, lit] of [[-760, 1], [2240, 0]]) {
    rrect(ctx, dx - 20, floor - 520, 300, 520, 4); fillStroke(ctx, '#3b3330', 6);
    rrect(ctx, dx, floor - 500, 260, 500, 4); fillStroke(ctx, lit ? '#4c5a62' : '#55463c', 6);
    for (const yy of [floor - 420, floor - 170]) { rrect(ctx, dx + 30, yy, 200, 110, 4); fillStroke(ctx, null, 4); }
    circle(ctx, dx + 225, floor - 250, 12); fillStroke(ctx, '#c9a24a', 4);
    rrect(ctx, dx - 40, floor - 18, 340, 26, 4); fillStroke(ctx, '#8a8580', 5);
    rrect(ctx, dx + 100, floor - 600, 60, 34, 8); fillStroke(ctx, '#3a3d42', 5);
    ellipse(ctx, dx + 130, floor - 560, 22, 14); fillStroke(ctx, lit ? '#ffd98a' : '#8a8478', 4);
    if (lit) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(dx + 130, floor - 560, 10, dx + 130, floor - 300, 420); g.addColorStop(0, 'rgba(255,210,140,.45)'); g.addColorStop(1, 'rgba(255,210,140,0)'); ctx.fillStyle = g; path(ctx, [[dx + 100, floor - 560], [dx + 160, floor - 560], [dx + 380, floor + 40], [dx - 120, floor + 40]]); ctx.fill(); ctx.restore(); }
  }
  // a hanging cable with bulbs across the top
  { ctx.beginPath(); ctx.moveTo(-2600, 300); for (let x = -2600; x <= 3800; x += 400) ctx.quadraticCurveTo(x + 200, 380, x + 400, 300); ctx.lineWidth = 4; ctx.strokeStyle = '#1a1a1e'; ctx.stroke();
    for (let x = -2400; x < 3800; x += 400) { line(ctx, x, 339, x, 360, 3, '#1a1a1e'); circle(ctx, x, 370, 12); fillStroke(ctx, (x / 400) % 3 ? '#e8d8a8' : '#6a665e', 4); } }
  // drainpipe + vines on the wall
  for (const px of [-1300, -120, 760, 1500, 2400]) { rrect(ctx, px, 240, 34, floor - 240, 10); fillStroke(ctx, '#5a6066', 5); }
  const R = rng(o.seed || 3);
  for (let i = 0; i < 7; i++) { const vx = -400 + R() * 2200; ctx.beginPath(); ctx.moveTo(vx, 270); ctx.bezierCurveTo(vx + 20, 400, vx - 25, 600, vx + 10, 760); ctx.lineWidth = 6; ctx.strokeStyle = '#4b7a37'; ctx.stroke(); for (let k = 0; k < 6; k++) { ellipse(ctx, vx + (R() - .5) * 30, 280 + k * 85, 13, 9, R()); ctx.fillStyle = R() < .5 ? '#5f8f45' : '#4b7a37'; ctx.fill(); } }
  for (const wx of [-1500, -900, -260, 160, 1100, 1500, 2000, 2500]) for (const wy of [380, 640]) { rrect(ctx, wx, wy, 150, 170, 4); fillStroke(ctx, '#2a2a30', 5); for (let k = 1; k < 4; k++) line(ctx, wx + k * 37, wy, wx + k * 37, wy + 170, 4, '#6a6e72'); line(ctx, wx - 10, wy + 176, wx + 160, wy + 176, 8, '#5a4038'); }
  // spray-painted warnings
  ctx.save(); ctx.globalAlpha = .75; ctx.translate(-480, 560); ctx.rotate(-.08); text(ctx, 'RUN', 0, 0, 130, '#e9e4d8', 'rgba(0,0,0,0)', 0); for (const dx of [-70, 10, 80]) line(ctx, dx, 50, dx, 50 + 30 + (dx & 31), 6, '#e9e4d8'); ctx.restore();
  ctx.save(); ctx.globalAlpha = .7; line(ctx, 1240, 880, 1360, 1000, 14, '#c0392b'); line(ctx, 1360, 880, 1240, 1000, 14, '#c0392b'); ctx.restore();
  // wall lamp with a soft cone of light
  { const lx = 330, ly = 470; rrect(ctx, lx - 10, ly - 40, 20, 40, 4); fillStroke(ctx, '#3a3d42', 4); path(ctx, [[lx - 40, ly], [lx + 40, ly], [lx + 24, ly - 26], [lx - 24, ly - 26]]); fillStroke(ctx, '#3a3d42', 4); ellipse(ctx, lx, ly + 4, 22, 9); ctx.fillStyle = '#ffe2a0'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(0, ly, 0, floor); g.addColorStop(0, 'rgba(255,214,150,.35)'); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; path(ctx, [[lx - 34, ly + 4], [lx + 34, ly + 4], [lx + 300, floor], [lx - 300, floor]]); ctx.fill(); ctx.restore(); }
  rrect(ctx, 560, 520, 150, 110, 8); fillStroke(ctx, '#9aa0a4', 5); for (let k = 0; k < 5; k++) line(ctx, 575, 540 + k * 18, 695, 540 + k * 18, 3, '#6a7074'); // AC unit
  // trash cans, crates and boxes along the foot of the wall
  for (const [cx, c] of [[-1100, '#6a7076'], [-1000, '#5d646a'], [1450, '#6a7076']]) { rrect(ctx, cx - 45, floor - 130, 90, 130, 8); fillStroke(ctx, c, 5); for (let k = 1; k < 4; k++) line(ctx, cx - 45 + k * 22, floor - 120, cx - 45 + k * 22, floor - 10, 3, 'rgba(0,0,0,.25)'); rrect(ctx, cx - 54, floor - 146, 108, 22, 8); fillStroke(ctx, c, 5); }
  for (const [cx, w, h, c] of [[1530, 150, 120, '#9a7650'], [1560, 110, 90, '#b08a5c'], [-1350, 160, 110, '#a07c54']]) { const yb = cx === 1560 ? floor - 120 : floor; rrect(ctx, cx, yb - h, w, h, 3); fillStroke(ctx, c, 5); line(ctx, cx + 6, yb - h / 2, cx + w - 6, yb - h / 2, 3, 'rgba(0,0,0,.2)'); }
  for (const [bx, r] of [[1180, 50], [1250, 38], [-380, 46]]) { ellipse(ctx, bx, floor - r * .75, r * 1.1, r * .8); fillStroke(ctx, '#2f3a30', 5); line(ctx, bx - r * .2, floor - r * 1.45, bx + r * .1, floor - r * 1.6, 5, '#2f3a30'); }
  for (const wx of [-900, -560, 60, 980, 1380, 1680, 2500]) weeds(ctx, wx, floor, .8, Math.abs(wx) % 97);
  if (o.door) pharmacyDoor(ctx, o.door[0], floor, o.door[1], t);
  // ground: a strip of old pavement at the wall, then wet asphalt with a gutter and puddles
  ctx.fillStyle = '#6c6c66'; ctx.fillRect(-2600, floor, 6400, 60); ctx.fillStyle = '#4f524f'; ctx.fillRect(-2600, floor + 60, 6400, 1200);
  line(ctx, -2600, floor, 3800, floor, 6); line(ctx, -2600, floor + 60, 3800, floor + 60, 4, 'rgba(0,0,0,.45)');
  for (let x = -2600; x < 3800; x += 180) line(ctx, x, floor + 4, x, floor + 58, 3, 'rgba(0,0,0,.25)');
  line(ctx, -2600, floor + 260, 3800, floor + 260, 5, 'rgba(0,0,0,.22)');
  for (const gx of [-500, 1300]) { rrect(ctx, gx, floor + 236, 120, 46, 4); fillStroke(ctx, '#2c2e30', 4); for (let k = 1; k < 6; k++) line(ctx, gx + k * 20, floor + 240, gx + k * 20, floor + 278, 3, '#5a5e60'); }
  { const g = ctx.createLinearGradient(0, floor, 0, floor + 500); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(-2600, floor + 60, 6400, 500); }
  for (const [px, py, rw] of [[300, 150, 220], [-1150, 220, 160], [1650, 120, 140]]) { ellipse(ctx, px, floor + py, rw, rw * .12); ctx.fillStyle = 'rgba(150,170,190,.32)'; ctx.fill(); line(ctx, px - rw * .5, floor + py - 4, px - rw * .1, floor + py - 4, 4, 'rgba(255,255,255,.35)'); }
  if (o.glass) for (const [gx, gy, r] of o.glass) { ctx.save(); ctx.translate(gx, floor + gy); ctx.rotate(r); path(ctx, [[-26, 6], [4, -10], [30, 4], [8, 12]]); fillStroke(ctx, '#bfe3f2', 4); line(ctx, -8, 0, 14, -2, 3, '#ffffff'); ctx.restore(); }
  // the near edge of the alley floor: cracks, weeds in them, a pallet, a tyre and a fallen sign
  ctx.strokeStyle = 'rgba(20,20,22,.5)'; ctx.lineWidth = 4;
  for (const [cx, cy] of [[-300, 420], [200, 520], [700, 380], [1100, 560], [-900, 600], [1600, 450]]) { let x = cx, y = floor + cy; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 4; k++) { x += 40 + k * 10; y += (k % 2 ? -1 : 1) * 18; ctx.lineTo(x, y); } ctx.stroke(); weeds(ctx, cx + 20, floor + cy + 8, .9, cx & 63); }
  { const px = -200, py = floor + 470; for (let k = 0; k < 5; k++) { rrect(ctx, px + k * 70, py - 30, 56, 30, 3); fillStroke(ctx, '#8a6a48', 5); } rrect(ctx, px - 6, py, 350, 26, 3); fillStroke(ctx, '#74583c', 5); }
  { ellipse(ctx, 980, floor + 420, 110, 34); fillStroke(ctx, '#232326', 6); ellipse(ctx, 980, floor + 412, 52, 14); ctx.fillStyle = '#3e3e42'; ctx.fill(); }
  { ctx.save(); ctx.translate(560, floor + 600); ctx.rotate(-.06); rrect(ctx, -150, -40, 300, 80, 8); fillStroke(ctx, '#c9b98a', 6); text(ctx, 'NO EXIT', 0, 2, 44, '#7a2a24', '#111', 0); ctx.restore(); }
  if (o.bin) dumpster(ctx, o.bin[0], floor, o.bin[1]);
  fog(ctx, floor - 40, 160, .12, '#c8b8b0');
}
// random lighter / darker bricks so a wall doesn't look like wallpaper
function brickTint(ctx, x, y, w, h, bw, bh, seed) {
  const R = rng(seed + 50); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let r = 0, yy = y; yy < y + h; r++, yy += bh) for (let xx = x + (r % 2) * bw / 2 - bw; xx < x + w; xx += bw) { const v = R(); if (v < .22) { ctx.fillStyle = v < .11 ? 'rgba(0,0,0,.14)' : 'rgba(255,220,190,.10)'; ctx.fillRect(xx + 2, yy + 2, bw - 4, bh - 4); } }
  ctx.restore();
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
    ctx.save(); path(ctx, pts); ctx.clip(); ctx.strokeStyle = 'rgba(40,20,15,.6)'; ctx.lineWidth = 3;
    for (let k = 0; k < 60; k++) { const f = k / 60; const y0 = lerp(-200, endTop, f * 0) ; ctx.beginPath(); ctx.moveTo(pts[0][0], lerp(-2006, 6167, f)); ctx.lineTo(pts[1][0], lerp(endTop, endBot, f)); ctx.stroke(); }
    ctx.restore(); path(ctx, pts); fillStroke(ctx, null, 6);
  }
  // walls get darker toward the far end; light spills in from the open end
  for (const [pts, x0] of [[wallL, -400], [wallR, 1480]]) { ctx.save(); path(ctx, pts); ctx.clip(); const g = ctx.createLinearGradient(x0, 0, vx, 0); g.addColorStop(0, 'rgba(255,200,160,.06)'); g.addColorStop(1, 'rgba(15,8,10,.28)'); ctx.fillStyle = g; ctx.fillRect(-2600, -2200, 6400, 8600); ctx.restore(); }
  if (o.deadEnd === false) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(vx, endBot - 120, 20, vx, endBot - 120, 520); g.addColorStop(0, 'rgba(255,200,170,.55)'); g.addColorStop(1, 'rgba(255,200,170,0)'); ctx.fillStyle = g; ctx.fillRect(vx - 600, endTop - 500, 1200, 1100); ctx.restore(); }
  // perspective helpers: u = depth (0 near, 1 at the end wall), h = height on the wall (0 floor, 1 top)
  const LW = (u, h) => [lerp(-400, vx - endW / 2, u), lerp(lerp(2400, endBot, u), lerp(-200, endTop, u), h)];
  const RW = (u, h) => [lerp(1480, vx + endW / 2, u), lerp(lerp(2400, endBot, u), lerp(-200, endTop, u), h)];
  const quad = (W, u0, u1, h0, h1) => [W(u0, h0), W(u1, h0), W(u1, h1), W(u0, h1)];
  for (const W of [LW, RW]) for (let r = 0; r < 60; r++) { const h0 = r / 60, h1 = (r + 1) / 60; for (let k = 0; k < 40; k++) { const u = Math.pow(k / 40, .7) * .97 + (r % 2) * .006; const a = W(u, h0), b = W(u, h1); line(ctx, a[0], a[1], b[0], b[1], 2, 'rgba(40,20,15,.35)'); } }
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
  // gutter down the middle, a drain grate, and weeds where the walls meet the ground
  line(ctx, vx, endBot, 560, 2400, 5, 'rgba(0,0,0,.3)');
  { ctx.save(); ctx.translate(548, 1360); ctx.scale(1, .3); rrect(ctx, -70, -70, 140, 140, 8); fillStroke(ctx, '#2c2e30', 8); for (let k = -2; k <= 2; k++) line(ctx, k * 24, -60, k * 24, 60, 6, '#5a5e60'); ctx.restore(); }
  for (const u of [.1, .25, .42, .6, .78]) { const a = LW(u, 0), b = RW(u + .04, 0); weeds(ctx, a[0] + 10, a[1], 1 - u * .7, Math.floor(u * 90)); weeds(ctx, b[0] - 10, b[1], 1 - u * .7, Math.floor(u * 70) + 3); }
  // wall lamp on the left wall with a pool of light on the ground
  { const a = LW(.45, .62); rrect(ctx, a[0] - 6, a[1] - 20, 30, 20, 4); fillStroke(ctx, '#3a3d42', 4); ellipse(ctx, a[0] + 26, a[1] - 4, 16, 9); ctx.fillStyle = '#ffe2a0'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const p = LW(.45, 0); const g = ctx.createRadialGradient(p[0] + 140, p[1] + 10, 10, p[0] + 140, p[1] + 10, 260); g.addColorStop(0, 'rgba(255,214,150,.35)'); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.save(); ctx.translate(p[0] + 140, p[1] + 10); ctx.scale(1, .3); ctx.translate(-(p[0] + 140), -(p[1] + 10)); ctx.fillRect(p[0] - 200, p[1] - 300, 700, 600); ctx.restore();
    const g2 = ctx.createLinearGradient(a[0], a[1], p[0] + 100, p[1]); g2.addColorStop(0, 'rgba(255,214,150,.22)'); g2.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g2; path(ctx, [[a[0] + 14, a[1]], [a[0] + 40, a[1]], [p[0] + 330, p[1] + 20], [p[0] - 20, p[1] + 20]]); ctx.fill(); ctx.restore(); }
  // a steaming vent low on the right wall
  { const a = RW(.5, .18); rrect(ctx, a[0] - 34, a[1] - 26, 34, 40, 4); fillStroke(ctx, '#7a7e82', 4); for (let k = 0; k < 3; k++) line(ctx, a[0] - 30, a[1] - 18 + k * 12, a[0] - 4, a[1] - 18 + k * 12, 3, '#4a4e52');
    for (let k = 0; k < 4; k++) { const f = (t * .35 + k / 4) % 1; ctx.save(); ctx.globalAlpha = .35 * (1 - f); circle(ctx, a[0] - 40 - f * 60, a[1] - 20 - f * 160, 18 + f * 40); ctx.fillStyle = '#d8d4cc'; ctx.fill(); ctx.restore(); } }
  // dumpster (left, near) + trash bags along both walls, all sitting on the ground
  { const s = 1.0; const bx = 30, by = 1690; rrect(ctx, bx - 190 * s, by - 230 * s, 300 * s, 230 * s, 12); fillStroke(ctx, '#3f6b4a', 6); rrect(ctx, bx - 200 * s, by - 252 * s, 320 * s, 30 * s, 8); fillStroke(ctx, '#355a3e', 6); }
  for (const [bx, by, r] of [[230, 1520, 60], [300, 1480, 46], [880, 1430, 52], [820, 1300, 38], [395, 1150, 28]]) { ellipse(ctx, bx, by - r * .7, r * 1.1, r * .8); fillStroke(ctx, '#2f3a30', 5); line(ctx, bx - r * .2, by - r * 1.4, bx + r * .1, by - r * 1.55, 5, '#2f3a30'); }
  for (const [bx, by, w, h, c] of [[880, 1940, 200, 150, '#9a7650'], [920, 1790, 140, 110, '#b08a5c'], [-60, 1990, 170, 120, '#a07c54']]) { rrect(ctx, bx, by - h, w, h, 4); fillStroke(ctx, c, 6); line(ctx, bx + 8, by - h / 2, bx + w - 8, by - h / 2, 4, 'rgba(0,0,0,.2)'); }
  fog(ctx, endBot - 60, 200, .18, '#c8b8b0');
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
