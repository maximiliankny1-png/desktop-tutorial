// ---------- Dead City environment: overgrown ruined city, grey sky, fog, wrecked cars ----------
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(t)))).join(',')})`; }
function applyCam(ctx, cam, depth = 1) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const z = 1 + (cam.z - 1) * depth;
  ctx.translate(W / 2, H / 2); ctx.rotate((cam.r || 0) * depth); ctx.scale(z, z);
  ctx.translate(-(540 + (cam.x - 540) * depth), -(960 + (cam.y - 960) * depth));
}
function ik(side, sx, sy, tx, ty, l1, l2, bend = 1) {
  let vx = tx - sx, vy = ty - sy; let d = Math.hypot(vx, vy);
  const md = (l1 + l2) * .999; if (d > md) d = md; d = Math.max(d, Math.abs(l1 - l2) + 1e-4);
  const at = Math.atan2(side * vx, vy);
  const al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const be = Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  return [at + bend * al, -bend * (Math.PI - be)];
}
function overlay(ctx, col, a, op = 'source-over') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = op; ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(window.SX0 || 0, 0, window.SWD || W, H); ctx.restore(); }

// dusk 0 (grey afternoon) .. 1 (orange-grey sunset, darker)
function citySky(ctx, dusk = 0) {
  const g = ctx.createLinearGradient(0, -600, 0, 1300);
  g.addColorStop(0, mix('#8c959c', '#4c4a5a', dusk)); g.addColorStop(.6, mix('#b9bfbe', '#9a8a8a', dusk)); g.addColorStop(1, mix('#d5d8d2', '#d99a72', dusk));
  ctx.fillStyle = g; ctx.fillRect(-3000, -3000, 7080, 6000);
}
function paleSun(ctx, x, y, r, dusk) {
  ctx.save(); const g = ctx.createRadialGradient(x, y, r * .3, x, y, r * 5);
  g.addColorStop(0, `rgba(255,${Math.round(lerp(245, 190, dusk))},${Math.round(lerp(220, 140, dusk))},.55)`); g.addColorStop(1, 'rgba(255,200,150,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
  circle(ctx, x, y, r); ctx.fillStyle = mix('#f4efe2', '#f2b27a', dusk); ctx.fill(); ctx.restore();
}
function cloudBank(ctx, y, t, col, a = .7, seed = 3) {
  const R = rng(seed); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col;
  for (let i = 0; i < 9; i++) { const x = -400 + i * 230 + ((t * (8 + R() * 6)) % 230); ellipse(ctx, x, y + R() * 60, 180 + R() * 120, 45 + R() * 30); ctx.fill(); }
  ctx.restore();
}
// one ruined building (front face), drawn from its base
function building(ctx, x, base, w, h, o = {}) {
  const R = rng(o.seed || 1); const top = base - h;
  const col = o.col || '#a7aca4', ink = o.ink == null ? INK : o.ink, lw = o.lw == null ? 6 : o.lw;
  // broken roofline
  const pts = [[x, base], [x, top + R() * 30]];
  const n = 5; for (let i = 1; i < n; i++) { const bx = x + w * i / n; pts.push([bx, top + (o.broken && R() < .55 ? R() * h * .25 : R() * 12)]); }
  pts.push([x + w, top + R() * 20]); pts.push([x + w, base]);
  path(ctx, pts); ctx.fillStyle = col; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.lineJoin = 'round'; ctx.stroke(); }
  // windows
  if (o.windows !== false) {
    ctx.save(); path(ctx, pts); ctx.clip();
    const cw = Math.max(26, w / 6), ch = cw * 1.3;
    for (let yy = top + 40; yy < base - ch; yy += ch * 1.55) for (let xx = x + cw * .6; xx < x + w - cw; xx += cw * 1.6) {
      const r = R(); ctx.fillStyle = r < .25 ? (o.winDark || '#3c4148') : (o.win || '#6e7680');
      ctx.fillRect(xx, yy, cw, ch);
      if (lw && r > .7) { ctx.strokeStyle = o.winDark || '#3c4148'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + cw, yy + ch); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(30,25,40,.12)'; ctx.fillRect(x + w * .7, top - 40, w * .3, h + 60);
    ctx.restore();
  }
  // vines + moss
  if (o.vines !== false) {
    const vc = o.vine || '#5f8f45', vc2 = o.vine2 || '#4b7a37';
    for (let i = 0; i < 4 + w / 80; i++) {
      const vx = x + R() * w, vy = top + R() * h * .4, len = 80 + R() * h * .5;
      ctx.beginPath(); ctx.moveTo(vx, vy); ctx.bezierCurveTo(vx + 20, vy + len * .3, vx - 20, vy + len * .6, vx + 8, vy + len);
      ctx.lineWidth = 5; ctx.strokeStyle = vc2; ctx.stroke();
      for (let k = 0; k < 5; k++) { ellipse(ctx, vx + (R() - .5) * 30, vy + len * k / 5, 10 + R() * 8, 7 + R() * 5, R()); ctx.fillStyle = R() < .5 ? vc : vc2; ctx.fill(); }
    }
    // moss on the roofline
    for (let i = 1; i < pts.length - 1; i++) { ellipse(ctx, pts[i][0], pts[i][1] + 6, 22 + R() * 18, 10 + R() * 6); ctx.fillStyle = vc; ctx.fill(); }
  }
}
function skyline(ctx, base, seed, o = {}) {
  const R = rng(seed); let x = o.x0 == null ? -700 : o.x0;
  const vl = o.vl == null ? -1e9 : o.vl;
  while (x < (o.x1 || 1800)) {
    const w = (o.wMin || 120) + R() * (o.wVar || 160), h = (o.hMin || 300) + R() * (o.hVar || 500);
    const bs = Math.floor(R() * 1000) + 1, br = R() < .5;
    if (x + w > vl) building(ctx, x, base, w, h, Object.assign({}, o, { seed: bs, broken: br }));
    x += w + (o.gap || 0) + R() * 20;
  }
}
function fog(ctx, y, h, a, col = '#d8dbd5') {
  const g = ctx.createLinearGradient(0, y - h, 0, y + h);
  const [r, gg, b] = hex2rgb(col);
  g.addColorStop(0, `rgba(${r},${gg},${b},0)`); g.addColorStop(.5, `rgba(${r},${gg},${b},${a})`); g.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  ctx.fillStyle = g; ctx.fillRect(-3000, y - h, 7080, h * 2);
}
// ground: sidewalk + cracked road from horizon y0 down
function street(ctx, y0, o = {}) {
  const L0 = -3000, L1 = 16000; // long enough for tracking shots
  ctx.fillStyle = o.walk || '#9b9d94'; ctx.fillRect(L0, y0, L1 - L0, 70); line(ctx, L0, y0, L1, y0, 6);
  ctx.fillStyle = '#7d7f78'; ctx.fillRect(L0, y0 + 70, L1 - L0, 18); line(ctx, L0, y0 + 88, L1, y0 + 88, 5);
  ctx.fillStyle = o.road || '#5f625e'; ctx.fillRect(L0, y0 + 88, L1 - L0, 3000);
  ctx.fillStyle = 'rgba(230,220,170,.35)'; for (let i = -14; i < 74; i++) ctx.fillRect(i * 220, y0 + 330, 120, 14);
  // cracks + weeds, repeated in 2100 px tiles with the same pattern
  for (let tile = -1; tile < 7; tile++) {
    const R = rng(o.seed || 9), ox = tile * 2100;
    ctx.strokeStyle = 'rgba(30,30,35,.55)'; ctx.lineWidth = 4;
    for (let i = 0; i < 14; i++) { let cx = ox - 400 + R() * 1900, cy = y0 + 110 + R() * 500; ctx.beginPath(); ctx.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += (R() - .3) * 80; cy += (R() - .5) * 40; ctx.lineTo(cx, cy); } ctx.stroke(); }
    for (let i = 0; i < 26; i++) weeds(ctx, ox - 500 + R() * 2100, y0 + (R() < .4 ? 72 : 100 + R() * 500), .6 + R() * .7, Math.floor(R() * 99));
  }
}
function weeds(ctx, x, y, s, seed = 1) {
  const R = rng(seed); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 6; i++) { const a = (R() - .5) * 1.4, l = 30 + R() * 40; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.sin(a) * l * .3, -l * .6, Math.sin(a) * l, -l); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = R() < .5 ? '#6aa04c' : '#4f8a3a'; ctx.stroke(); }
  ctx.restore();
}
// wrecked car, side view. o: col, flip, alarm (0..1 flash), dent, vines
function car(ctx, x, y, s, o = {}) {
  const R = rng(o.seed || 4); const col = o.col || '#8a4b3a';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip || 1), s);
  ellipse(ctx, 0, 0, 230, 18); ctx.fillStyle = 'rgba(20,20,25,.3)'; ctx.fill();
  // body
  ctx.beginPath(); ctx.moveTo(-220, -40); ctx.lineTo(-215, -100); ctx.quadraticCurveTo(-200, -120, -150, -122); ctx.lineTo(-100, -125); ctx.lineTo(-60, -190); ctx.quadraticCurveTo(-50, -200, 0, -200); ctx.lineTo(70, -200); ctx.quadraticCurveTo(95, -198, 110, -175); ctx.lineTo(145, -125); ctx.quadraticCurveTo(210, -118, 222, -95); ctx.lineTo(225, -40); ctx.closePath();
  fillStroke(ctx, col, 7);
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(-230, -75, 460, 40);
  for (let i = 0; i < 7; i++) { ellipse(ctx, -200 + R() * 400, -60 - R() * 120, 12 + R() * 22, 8 + R() * 12, R()); ctx.fillStyle = R() < .5 ? '#8a5a2a' : '#6e4422'; ctx.fill(); } // rust
  ctx.restore();
  // windows (cracked)
  ctx.beginPath(); ctx.moveTo(-85, -128); ctx.lineTo(-52, -183); ctx.lineTo(10, -183); ctx.lineTo(10, -128); ctx.closePath(); fillStroke(ctx, '#556270', 5);
  ctx.beginPath(); ctx.moveTo(25, -128); ctx.lineTo(25, -183); ctx.lineTo(68, -183); ctx.lineTo(118, -128); ctx.closePath(); fillStroke(ctx, '#556270', 5);
  ctx.strokeStyle = 'rgba(230,240,245,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(50, -160); ctx.lineTo(30, -140); ctx.moveTo(50, -160); ctx.lineTo(80, -150); ctx.moveTo(50, -160); ctx.lineTo(55, -180); ctx.stroke();
  line(ctx, 17, -128, 17, -40, 4); // door seam
  // lights
  const al = o.alarm || 0;
  rrect(ctx, 200, -98, 24, 20, 6); fillStroke(ctx, al > .5 ? '#fff6b0' : '#d8d2b0', 4);
  rrect(ctx, -222, -98, 18, 20, 5); fillStroke(ctx, al > .5 ? '#ff5544' : '#8a2a2a', 4);
  if (al > .5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [lx, c] of [[220, '255,240,170'], [-215, '255,80,60']]) { const g = ctx.createRadialGradient(lx, -88, 5, lx, -88, 160); g.addColorStop(0, `rgba(${c},.9)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(lx - 160, -250, 320, 320); } ctx.restore(); }
  // wheels (one flat)
  for (const [wx, flat] of [[-130, 0], [140, o.flat ? 1 : 0]]) { ellipse(ctx, wx, -38 + flat * 8, 44, 44 - flat * 10); fillStroke(ctx, '#2a2a2e', 7); circle(ctx, wx, -38 + flat * 8, 17); fillStroke(ctx, '#8d9090', 4); }
  // vines over the roof
  if (o.vines !== false) for (let i = 0; i < 9; i++) { ellipse(ctx, -60 + R() * 170, -198 + R() * 20, 14 + R() * 10, 9 + R() * 5, R()); ctx.fillStyle = R() < .5 ? '#5f8f45' : '#4b7a37'; ctx.fill(); }
  ctx.restore();
}
function lamppost(ctx, x, y, h, bend = 0) {
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h * .7); ctx.quadraticCurveTo(x, y - h, x + 60 + bend, y - h + bend * .5); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#4a4e52'; ctx.stroke();
  rrect(ctx, x + 40 + bend, y - h - 10 + bend * .5, 60, 22, 8); fillStroke(ctx, '#3a3e42', 5);
}
function rain(ctx, t, a = 1, n = 120, ang = .18) {
  n = Math.round(n * (window.SWD || W) / W);
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = .5 * a; ctx.strokeStyle = '#e8eef2'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const R = rng(77); ctx.beginPath();
  for (let i = 0; i < n; i++) { const x0 = (window.SX0 || 0) + R() * ((window.SWD || W) + 400) - 200, sp = 1800 + R() * 900, y = ((R() * H + t * sp) % (H + 200)) - 100, x = x0 - y * ang; ctx.moveTo(x, y); ctx.lineTo(x - 50 * ang * 2, y + 50 + R() * 30); }
  ctx.stroke(); ctx.restore();
}
function grassHill(ctx, pts, col = '#6f9a4e', dark = '#567c3c') {
  path(ctx, pts); fillStroke(ctx, col, 7);
  ctx.save(); path(ctx, pts); ctx.clip(); const R = rng(5);
  for (let i = 0; i < 60; i++) { ellipse(ctx, -400 + R() * 2000, pts[1][1] + R() * 1400, 30 + R() * 60, 10 + R() * 18); ctx.fillStyle = R() < .5 ? dark : '#7b6a4e'; ctx.fill(); }
  ctx.restore();
}
// tiny far-away Pale crowd (flat silhouettes), each with a shuffle
function crowd(ctx, n, x0, x1, y0, y1, s0, s1, t, seed = 2, col = '#5d6460', eyes = 0) {
  const R = rng(seed); const list = [];
  for (let i = 0; i < n; i++) { const u = R(); list.push([x0 + R() * (x1 - x0), y0 + u * (y1 - y0), s0 + u * (s1 - s0), R() * 6, R() < .5 ? 1 : -1, R()]); }
  list.sort((a, b) => a[1] - b[1]);
  for (const [x, y, s, ph, fl, sp] of list) {
    const sw = Math.sin(t * (1.5 + sp) + ph); const xx = x + fl * t * s * .15 * sp;
    ctx.save(); ctx.translate(xx, y); ctx.scale(s * fl, s); ctx.rotate(.18 + sw * .05);
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
    ctx.lineWidth = .07; ctx.beginPath(); ctx.moveTo(0, -.3); ctx.lineTo(-.06 + sw * .05, 0); ctx.moveTo(0, -.3); ctx.lineTo(.06 - sw * .05, 0); ctx.stroke();
    ellipse(ctx, 0, -.45, .1, .17); ctx.fill();
    ctx.lineWidth = .055; ctx.beginPath(); ctx.moveTo(.02, -.55); ctx.lineTo(.22, -.5 + sw * .03); ctx.stroke();
    circle(ctx, .04, -.76, .16); ctx.fill();
    if (eyes) { ctx.fillStyle = `rgba(235,255,225,${eyes})`; circle(ctx, .11, -.78, .035); ctx.fill(); }
    ctx.restore();
  }
}
// full street setup: sky, far + mid skyline in fog, near facades, street
function streetBG(ctx, t, cam, o = {}) {
  const dusk = o.dusk || 0;
  applyCam(ctx, cam, .05); citySky(ctx, dusk);
  applyCam(ctx, cam, .1); cloudBank(ctx, 120, t, mix('#c9cdca', '#b38a86', dusk), .5, 2);
  const hz = o.horizon || 1050;
  const vis = d => [540 + (cam.x - 540) * d - 1400 / cam.z, Math.max(1800, 540 + (cam.x - 540) * d + 1400 / cam.z)];
  applyCam(ctx, cam, .25); skyline(ctx, hz - 40, o.seed || 11, { vl: vis(.25)[0], x1: vis(.25)[1], col: mix('#b4bab6', '#a49290', dusk), win: mix('#a7aeab', '#9a8a88', dusk), winDark: mix('#9aa19e', '#8a7c7c', dusk), lw: 0, vine: mix('#9fb39a', '#988f86', dusk), vine2: mix('#98ab93', '#8f877f', dusk), hMin: 400, hVar: 600 });
  if (o.sun) { applyCam(ctx, cam, .08); paleSun(ctx, o.sun[0], o.sun[1], o.sun[2] || 60, dusk); }
  fog(ctx, hz - 120, 220, .65, mix('#d4d8d2', '#d4a88c', dusk));
  applyCam(ctx, cam, .5); skyline(ctx, hz, (o.seed || 11) + 5, { vl: vis(.5)[0], x1: vis(.5)[1], col: mix('#9aa29b', '#8e7f7f', dusk), win: mix('#7d8782', '#6f6466', dusk), winDark: mix('#5f6863', '#544a4e', dusk), lw: 4, ink: '#3a3c40', hMin: 260, hVar: 420, wMin: 150 });
  if (o.crowdFar) { const c = o.crowdFar; crowd(ctx, c.n, c.x0 || -300, c.x1 || 1400, hz - 20, hz + 40, c.s0 || 40, c.s1 || 60, t, c.seed || 5, mix('#6b716d', '#5e5458', dusk), c.eyes || 0); }
  fog(ctx, hz - 20, 120, .45, mix('#d4d8d2', '#d4a88c', dusk));
  applyCam(ctx, cam, 1);
  if (o.near !== false) skyline(ctx, hz + 6, (o.seed || 11) + 9, { x0: -900, vl: vis(1)[0], x1: Math.max(2000, vis(1)[1]), col: mix('#a9ae9f', '#9c8a80', dusk), hMin: 700, hVar: 500, wMin: 260, wVar: 200, gap: 160 });
  street(ctx, hz, { seed: o.seed || 9 });
}
// basement shelves full of cans (Mrs. Okafor's)
function shelves(ctx, x, y, w, h, t, glow = 0) {
  rrect(ctx, x, y, w, h, 10); fillStroke(ctx, '#6b4a30', 7);
  const R = rng(31); const rows = 4;
  for (let r = 0; r < rows; r++) {
    const sy = y + (r + 1) * h / rows; line(ctx, x + 10, sy - 6, x + w - 10, sy - 6, 12, '#4a3220');
    for (let cx = x + 25; cx < x + w - 50; cx += 56) {
      const cc = ['#c94b3b', '#e0b13a', '#4f86c6', '#5aa05a', '#d9d4c4'][Math.floor(R() * 5)];
      rrect(ctx, cx, sy - 92, 46, 80, 6); fillStroke(ctx, '#c7c9cc', 5); ctx.fillStyle = cc; ctx.fillRect(cx + 3, sy - 76, 40, 40);
    }
  }
  if (glow) for (let i = 0; i < 6; i++) sparkle(ctx, x + 60 + i * (w - 120) / 5, y + 60 + (i % 3) * h / 3, 30 * glow * (.6 + .4 * Math.sin(t * 6 + i)), glow);
}
function sparkle(ctx, x, y, r, a = 1) {
  if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = r * .08; ctx.strokeStyle = 'rgba(255,230,120,.9)'; ctx.stroke(); ctx.restore();
}
