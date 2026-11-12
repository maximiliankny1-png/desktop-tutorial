// Mitts Explains short: "How do birds actually fly?" (~70 s, vertical 1080x1920, V2 + detail pass, the user's voice)
const Wd = (id, re, n) => { const v = WT(id, re, n); if (v > 1e8) console.error('no word', id, String(re)); return v; };
const LT = (id, i) => { const s = SC(id); return s.lines[Math.min(i, s.lines.length - 1)].start; };

// ---------- the sky world: cyan sky, sun, two depths of clouds, far hazy hills, a meadow strip, birds far away ----------
function sky(t, o = {}) {
  const dr = driftX(t);
  fillBg(['#0FB0F0', '#58DCFF', '#B4F6FF']);
  sunDisc(170, 300, 58, 0, { t, rays: 1 });
  [[300, 520, .5, 7, .2], [900, 760, .42, 6, .2], [600, 1100, .36, 5, .15]].forEach(([x0, y, s, sp, d]) => cloudR(((x0 + t * sp) % 1500) - 230 - dr * d, y, s, { col: '#FFFFFF', under: '#C8EEFF', a: .85 }));
  [[150, 260, .95, 16, .5], [880, 420, .78, 13, .45], [560, 1280, .7, 11, .4]].forEach(([x0, y, s, sp, d]) => cloudR(((x0 + t * sp) % 1600) - 260 - dr * d, y, s));
  if (o.ground !== 0) { const gy = o.gy || 1700;
    c.save(); c.translate(-dr * .25, 0); c.beginPath(); c.moveTo(-100, gy); for (let x = -100; x <= 1200; x += 40) c.lineTo(x, gy - 70 - 40 * Math.sin(x / 260) - 20 * Math.sin(x / 90)); c.lineTo(1200, 2000); c.lineTo(-100, 2000); c.closePath(); c.fillStyle = '#8FE3C8'; c.fill(); c.restore();
    c.beginPath(); c.moveTo(-60, gy + 40); c.quadraticCurveTo(540, gy - 60, 1140, gy + 30); c.lineTo(1140, 2000); c.lineTo(-60, 2000); c.closePath(); const mg = c.createLinearGradient(0, gy - 40, 0, 1920); mg.addColorStop(0, '#35C650'); mg.addColorStop(1, '#0E7A3A'); c.fillStyle = mg; c.fill();
    c.save(); c.clip(); texFill('#0A5A2A', .2); c.restore();
    blades(t, { h: 170 }); }
  for (let i = 0; i < 4; i++) { const bx = ((200 + i * 220 + t * 30) % 1300) - 100, by = 700 + i * 90 + Math.sin(t + i) * 20, f = Math.sin(t * 9 + i) * 8; c.beginPath(); c.moveTo(bx - 14, by - f); c.quadraticCurveTo(bx - 5, by - 6, bx, by); c.quadraticCurveTo(bx + 5, by - 6, bx + 14, by - f); c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = 'rgba(20,60,140,.45)'; c.stroke(); }
  airMotes(t, .6);
}
// chevrons in a direction (for air pushed down, lift up)
function chev(x, y, ang, s, col, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(-s * .6, -s * .7); c.lineTo(s * .3, 0); c.lineTo(-s * .6, s * .7); c.lineWidth = s * .42; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 16; c.stroke(); c.restore(); }

// ---------- hook: the title card ----------
function shotTitle(t, z = 1, fade = 1) {
  space(t, 540, 640, { sun: 0, glow: 0, rocks: 0 });
  radial(540, 640, 720, 'rgba(60,160,255,.45)'); radial(540, 640, 400, 'rgba(120,220,255,.4)');
  c.save(); c.globalAlpha = fade; c.translate(540, 640); c.scale(z, z); c.translate(-540, -640);
  const fl = Math.sin(t * 2) * 6;
  gradText('How do they', 540, 330 + fl, 100, ['#3BE4FF', '#57F5A8'], 9, '#1E3FC8', 800, pop(t, .1), false);
  c.restore();
  if (z <= 1.0001) { cloudR(380, 760, .55, { a: .9 }); cloudR(760, 720, .45, { a: .9 }); birdR(540, 640 + Math.sin(t * 3) * 14, 400, t, { wing: Math.sin(t * 7) }); }
  c.save(); c.globalAlpha = fade; c.translate(540, 640); c.scale(z, z); c.translate(-540, -640);
  gradText('FLY?', 540, 930 - fl * .5, 300, ['#FFE84A', '#FF8A2A', '#F02AC8'], 18, '#5A1AA8', 800, pop(t, .25));
  c.restore();
  // Mitts peeks in from the bottom, looking up
  const k = backOut(clamp((t - .7) / .5)); c.save(); c.globalAlpha = fade; mittsR({ x: 820, y: lerp(2400, 2160, k), s: 900, t, eyes: 'wide', mouth: 'o', look: [-.4, -1], arms: { L: .3, R: 2.4 }, noShadow: true }); c.restore();
}

// ---------- wing: the airfoil, air pushed down, lift up, a jumbo jet ----------
function airfoil(x, y, s, tilt) { c.save(); c.translate(x, y); c.rotate(-tilt); c.scale(s, s);
  c.beginPath(); c.moveTo(-200, 10); c.bezierCurveTo(-200, -60, -40, -78, 80, -52); c.bezierCurveTo(160, -36, 220, -8, 240, 6); c.bezierCurveTo(160, 6, 40, 18, -120, 34); c.bezierCurveTo(-190, 40, -200, 26, -200, 10); c.closePath();
  const g = c.createLinearGradient(0, -70, 0, 40); g.addColorStop(0, '#5FB0FF'); g.addColorStop(1, '#1A5AC8'); c.fillStyle = g; c.fill();
  for (let i = 0; i < 5; i++) cap(-150 + i * 70, -40 + Math.abs(i - 2) * 6, -110 + i * 70, 20, 6, 'rgba(10,40,140,.25)');
  ellipse(c, -60, -50, 90, 12, -.08); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); c.restore(); }
function streamlines(t, x, y, s, tilt, k) {   // air flows over and under, and leaves the trailing edge bent downward
  if (k <= 0) return; c.save(); c.globalAlpha *= k; c.lineCap = 'round';
  for (let i = -4; i <= 4; i++) { if (i === 0) continue; const off = i * 60 * s, ph = (t * .9 + i * .13) % 1; c.beginPath();
    for (let u = 0; u <= 1.001; u += .02) { const X = x + (u - .5) * 1100 * s, near = Math.exp(-Math.pow((X - x) / (330 * s), 2)), bend = u > .5 ? (u - .5) * 2 * 260 * s * Math.exp(-Math.abs(i) * .18) : 0, Y = y + off - near * 70 * s * Math.sign(i) * .6 + bend;
      u ? c.lineTo(X, Y) : c.moveTo(X, Y); }
    c.setLineDash([60 * s, 40 * s]); c.lineDashOffset = -ph * 100 * s; c.lineWidth = 9 * s; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); }
  c.setLineDash([]); c.restore(); }
function jumbo(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s);
  cap(-230, 0, 230, 0, 90, '#F4F1FF'); cap(-230, 20, 230, 20, 50, '#DCD6F2'); ellipse(c, 250, -4, 44, 40); c.fillStyle = '#F4F1FF'; c.fill();
  for (let i = 0; i < 9; i++) { circle(c, -150 + i * 38, -10, 8); c.fillStyle = '#2A9BF0'; c.fill(); } ellipse(c, 266, -16, 18, 12); c.fillStyle = '#1A5AC8'; c.fill();
  c.beginPath(); c.moveTo(-200, -10); c.quadraticCurveTo(-250, -120, -280, -150); c.lineTo(-240, -150); c.quadraticCurveTo(-200, -60, -150, -10); c.closePath(); c.fillStyle = '#F0264E'; c.fill();
  c.beginPath(); c.moveTo(-20, 20); c.lineTo(-140, 110); c.lineTo(-90, 110); c.lineTo(60, 30); c.closePath(); c.fillStyle = '#C8C2EE'; c.fill(); cap(-70, 70, -30, 70, 34, '#9A92D8'); c.restore(); }
function shotWing(t) {
  const l = i => LT('wing', i), e = SE('wing');
  sky(t, { gy: 1780 });
  const tilt = .12 + .03 * Math.sin(t * 1.2), wx = 540, wy = 960;
  streamlines(t, wx, wy, 1, tilt, fin(t, l(0) + .6, .6));
  airfoil(wx, wy, 1.5, tilt);
  pill(540, 260, 'Curved + tilted', '#2A33E0', 46, vis(t, l(0) + .4, l(1)));
  const kd = fin(t, l(1) + .3, .4) * (1 - fin(t, e - .3, .3)); for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; chev(760, 1060 + ph * 120, Math.PI / 2, 40, '#FFFFFF', kd * Math.sin(ph * Math.PI)); }
  pill(800, 1220, 'Air pushed down', '#5B2BE8', 40, vis(t, l(1) + .4, e + .3));
  const ku = fin(t, Wd('wing', /pushes/, 1), .4) * (1 - fin(t, e - .3, .3)); for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; chev(440, 760 - ph * 220, -Math.PI / 2, 46, '#FFD23A', ku * Math.sin(ph * Math.PI)); }
  pill(380, 470, 'Lift', '#FF8F1F', 56, vis(t, l(2), e + .3));
  const kj = fin(t, Wd('wing', /jumbo/) - .3, 1.6); if (kj > 0 && kj < 1) jumbo(lerp(-500, 1600, kj), 560 - kj * 120, .7, t);
}

// ---------- flap: downstroke and upstroke, slow motion ----------
function shotFlap(t) {
  const l = i => LT('flap', i), e = SE('flap');
  sky(t, { gy: 1800 });
  const slow = t >= l(1) ? .35 : 1, ph = t >= l(1) ? (t - l(1)) * 3.2 * slow + 1 : t * 8, wg = Math.sin(ph), down = Math.cos(ph) < 0;   // wing moving down when cos < 0
  const fold = t >= l(2) ? (down ? 0 : clamp(Math.cos(ph))) : 0, by = 940 - (t >= l(1) ? Math.sin(ph) * 30 : 0);
  birdR(540, by, 420, t, { wing: wg, fold });
  if (t >= l(1)) { const k = down ? 1 : .2; for (let i = 0; i < 3; i++) { const p = (t * 1.4 + i / 3) % 1; chev(470 - p * 80, by + 200 + p * 160, Math.PI / 2 + .5, 40, '#FFFFFF', k * Math.sin(p * Math.PI)); }
    pill(300, 600, 'Downstroke', '#2A33E0', 44, vis(t, l(1) + .2, e + .3)); pill(300, 690, '↓ air  ↑ bird  → forward', '#5B2BE8', 34, vis(t, l(1) + 1.2, l(2))); }
  if (t >= l(2)) { pill(780, 600, 'Upstroke', '#F01FB8', 44, pop(t, l(2) + .2)); pill(780, 690, 'feathers part', '#FF8F1F', 34, pop(t, Wd('flap', /feathers/))); }
  if (t < l(1)) bubble(760, 600, ['No engine?'], vis(t, l(0) + .4, l(1)), [-.2, 1]);
}

// ---------- body: x-ray bird (diagram mode), hollow bone, chest muscle, one-way lungs ----------
function xbird(x, y, s, t, part) { c.save(); c.translate(x, y); c.scale(s, s);
  glow(c, 0, 0, 380, 'rgba(160,120,255,.35)');
  ellipse(c, 0, 0, 260, 170); c.fillStyle = 'rgba(120,90,230,.55)'; c.fill(); circle(c, 210, -110, 110); c.fill();
  c.beginPath(); c.moveTo(310, -130); c.quadraticCurveTo(420, -100, 316, -70); c.closePath(); c.fillStyle = 'rgba(255,190,80,.7)'; c.fill();
  [[-60, 40, 120, 60], [60, -40, 160, 40]].forEach(([bx, by, w, h]) => { cap(bx - w, by, bx + w, by, 18, 'rgba(240,240,255,.6)'); });
  c.save(); c.globalAlpha = part === 'muscle' ? 1 : .35; ellipse(c, 90, 40, 120, 90, -.3); c.fillStyle = '#F0264E'; c.fill(); for (let i = 0; i < 6; i++) cap(20 + i * 24, -20, 40 + i * 24, 110, 6, 'rgba(255,170,180,.6)'); c.restore();
  c.save(); c.globalAlpha = part === 'lungs' ? 1 : .35; ellipse(c, -20, -50, 70, 40); c.fillStyle = '#FF7AB8'; c.fill(); [[-160, -30, 60, 40], [-140, 60, 70, 46], [120, -90, 50, 34], [40, 110, 56, 36]].forEach(([ax, ay, w, h]) => { ellipse(c, ax, ay, w, h); c.fillStyle = 'rgba(160,220,255,.6)'; c.fill(); }); c.restore();
  ellipse(c, 230, -125, 26, 26); c.fillStyle = '#fff'; c.fill(); circle(c, 236, -125, 14); c.fillStyle = '#1A1050'; c.fill();
  c.restore(); }
function hollowBone(x, y, r, t) { c.save(); c.translate(x, y);
  circle(c, 0, 0, r); c.fillStyle = '#F2E6CC'; c.fill(); circle(c, 0, 0, r * .82); c.fillStyle = '#3A1E7A'; c.fill();
  c.save(); circle(c, 0, 0, r * .82); c.clip(); for (let i = -4; i <= 4; i++) { cap(i * r * .3 - r, -r, i * r * .3 + r, r, r * .07, '#E8D8B8'); cap(i * r * .3 + r, -r, i * r * .3 - r, r, r * .07, '#E8D8B8'); } c.restore();
  circle(c, 0, 0, r); c.lineWidth = r * .04; c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke(); c.restore(); }
function shotBody(t) {
  const l = i => LT('body', i), e = SE('body');
  space(t, 540, 940);
  const part = t >= l(3) ? 'lungs' : t >= l(2) ? 'muscle' : null;
  xbird(500, 960, 1.15, t, part);
  pill(540, 260, 'Built for flight', '#2A33E0', 50, vis(t, l(0) + .3, l(1)));
  const kb = vis(t, l(1), l(2)); if (kb > .001) { c.save(); c.translate(540, 520); c.scale(kb, kb); hollowBone(0, 0, 170, t); c.restore(); pill(540, 260, 'Hollow bones', '#FF8F1F', 50, kb); pill(540, 740, 'braced like a bridge', '#5B2BE8', 36, kb); }
  const km = vis(t, l(2), l(3)); if (km > .001) { pill(540, 260, 'Chest muscles', '#F0264E', 50, km); c.save(); c.translate(540, 500); c.scale(km, km); gauge(0, 0, 150, .25 * ease(clamp((t - l(2) - .2) / 1.2)), `${Math.round(25 * ease(clamp((t - l(2) - .2) / 1.2)))}%`); c.restore(); pill(540, 620, 'of body weight', '#2A33E0', 34, km); }
  const kl = vis(t, l(3), e + .3); if (kl > .001) { pill(540, 260, 'One-way lungs', '#F01FB8', 50, kl);
    c.save(); c.globalAlpha = kl; c.lineCap = 'round'; const R = 330, ph = (t * .6) % 1; for (let k = 0; k < 10; k++) { const a = (k / 10 + ph) * TAU; chev(500 + Math.cos(a) * R, 960 + Math.sin(a) * R * .6, a + Math.PI / 2, 30, '#7FE0FF', .9); } c.restore(); }
}

// ---------- masters: hummingbird (wing counter), albatross over the sea ----------
function flower(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); cap(0, 0, 0, 380, 20, '#1FA83E'); leafR(0, 220, 120, 40, .9, '#27B845', '#137A3A');
  for (let i = 0; i < 6; i++) { c.save(); c.rotate(i / 6 * TAU + Math.sin(t) * .05); ellipse(c, 0, -60, 34, 66); c.fillStyle = i % 2 ? '#FF5AC8' : '#FF7AD8'; c.fill(); c.restore(); } circle(c, 0, 0, 30); c.fillStyle = '#FFD23A'; c.fill(); c.restore(); }
function sea(t) { fillBg(['#0FB0F0', '#58DCFF', '#B4F6FF']); sunDisc(860, 280, 56, 0, { t }); [[200, 420, .8], [700, 600, .6]].forEach(([x0, y, s2], i) => cloudR(((x0 + t * (10 + i * 4)) % 1500) - 230, y, s2));
  const sg = c.createLinearGradient(0, 1100, 0, 1920); sg.addColorStop(0, '#3BA4F5'); sg.addColorStop(1, '#1040B0'); c.fillStyle = sg; c.fillRect(0, 1100, W, 900);
  for (let r = 0; r < 9; r++) { const y = 1150 + r * 90, a = 1 + r * .5; c.beginPath(); for (let x = -40; x <= 1120; x += 20) { const yy = y + Math.sin(x / (80 + r * 10) + t * (1.5 - r * .08) + r) * (6 + r * 4); x === -40 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.lineWidth = 6 + r * 2; c.lineCap = 'round'; c.strokeStyle = `rgba(160,225,255,${.35 - r * .02})`; c.stroke();
    for (let k = 0; k < 4; k++) { const x = ((k * 330 + r * 90 + t * 20 * a) % 1300) - 100; cap(x, y - 8, x + 40 + r * 6, y - 8, 6 + r, 'rgba(255,255,255,.7)'); } } }
function shotMasters(t) {
  const l = i => LT('masters', i), e = SE('masters');
  if (t < l(2)) { sky(t, { gy: 1820 }); flower(720, 1000, 1.4, t);
    const back = t >= Wd('masters', /backwards/) ? fin(t, Wd('masters', /backwards/), 1.5) : 0, hx = 400 + Math.sin(t * 2) * 20 - back * 120, hy = 860 + Math.sin(t * 3.1) * 16;
    c.save(); c.globalAlpha = .45; birdR(hx, hy, 300, t, { wing: 1, col: ['#2FD8A0', '#139A70', '#E8FFF4'], beak: '#2A0A5E' }); birdR(hx, hy, 300, t, { wing: -1, col: ['#2FD8A0', '#139A70', '#E8FFF4'], beak: '#2A0A5E' }); c.restore();
    birdR(hx, hy, 300, t, { wing: Math.sin(t * 60), col: ['#2FD8A0', '#139A70', '#E8FFF4'], beak: '#2A0A5E' });
    pill(540, 260, 'Some birds perfected it', '#2A33E0', 44, vis(t, l(0) + .2, l(1)));
    const kg = vis(t, l(1), l(2)); if (kg > .001) { const g = ease(clamp((t - l(1) - .2) / 1.4)); c.save(); c.translate(540, 470); c.scale(kg, kg); gauge(0, 0, 160, g * .9, `${Math.round(80 * g)} / s`); c.restore(); pill(540, 260, 'Hummingbird', '#2FAE4A', 50, kg); pill(300, 1500, 'Backwards!', '#F01FB8', 44, pop(t, Wd('masters', /backwards/))); }
  } else { sea(t); const gx = 540 + Math.sin(t * .4) * 200, gy = 800 + Math.sin(t * .7) * 60, bank = Math.cos(t * .4) * .15;
    c.save(); c.translate(gx, gy); c.rotate(bank); cap(-420, -10, 420, -10, 34, '#F4F1FF'); cap(-420, 0, -200, 0, 30, '#3A3A5A'); cap(200, 0, 420, 0, 30, '#3A3A5A'); c.restore();
    birdR(gx, gy, 220, t, { wing: 0, glide: 1, col: ['#F4F1FF', '#C8C2EE', '#FFFFFF'], beak: '#FFB8C8' });
    pill(540, 260, 'Albatross', '#2A33E0', 50, pop(t, l(2) + .2)); pill(540, 360, 'hours of gliding', '#FF8F1F', 40, pop(t, l(2) + 1.4)); }
}

// ---------- end: Mitts flapping in the meadow, Biscuit watching ----------
function shotEnd(t) {
  const l = i => LT('end', i);
  screenMeadow(t);
  const fl = Math.sin(t * 9);
  mittsR({ x: 460, y: 1640, s: 760, t, arms: { L: 1.4 + fl * .9, R: 1.4 + fl * .9 }, eyes: t >= l(1) ? 'tired' : 'wide', lid: .2, mouth: t >= l(1) ? 'flat' : 'o', look: [0, -1] });
  biscuitR({ x: 860, y: 1640, s: 290, t, flip: -1, wag: 0 });
  const mins = Math.min(20, Math.round(20 * ease(clamp((t - l(0) - .2) / 1.6)))); pill(540, 260, `Flapping: ${mins} min`, '#2A33E0', 46, pop(t, l(0) + .2));
  bubble(820, 1180, ['…'], pop(t, l(1) + .6), [-.2, 1]);
}
function screenMeadow(t) { meadow(t, 0, { mid: () => {} }); }

// ---------- compositor ----------
const SCN = [['hook', t => shotTitle(t), null], ['wing', shotWing, 'zoom'], ['flap', shotFlap, 'iris'], ['body', shotBody, 'iris'], ['masters', shotMasters, 'push'], ['end', shotEnd, 'iris']];
const TD = .5;
function push(t, t0, A, B) { const k = ease(clamp((t - t0) / TD)); c.save(); c.translate(540, 960); const sb = lerp(.86, 1, k); c.scale(sb, sb); c.translate(-540, -960); B(); c.restore(); c.save(); c.globalAlpha = 1 - k; c.translate(540, 960); const sa = 1 + k * 1.4; c.scale(sa, sa); c.translate(-540, -960); A(); c.restore(); }
function renderFrame(f) {
  const t = f / FPS; resetCtx();
  let i = SCN.findIndex(s => t < S0(s[0]) + SC(s[0]).dur); if (i < 0) i = SCN.length - 1;
  const [id, draw, tr] = SCN[i], s0 = S0(id), nxt = SCN[i + 1];
  if (nxt && nxt[2] === 'iris' && t >= S0(nxt[0]) - .6) { const n0 = S0(nxt[0]); insetGrow(t, { t0: n0 - .6, t1: n0 - .3, t2: n0 + .38, at: [540, 820], under: () => draw(Math.min(t, n0 + .3)), inside: () => nxt[1](t) }); }
  else if (tr === 'iris' && t < s0 + .4) { const p = SCN[i - 1]; insetGrow(t, { t0: s0 - .6, t1: s0 - .3, t2: s0 + .38, at: [540, 820], under: () => p[1](Math.min(t, s0 + .3)), inside: () => draw(t) }); }
  else if (tr === 'zoom' && t < s0 + .62) zoomThrough(t, s0 - .1, .62, { a: (z, fade) => shotTitle(t, z, fade), b: () => shotWing(t), zoom: 2.6 });
  else if (tr === 'push' && t < s0 + TD) push(t, s0, () => SCN[i - 1][1](t), () => draw(t));
  else {   // sub-shot change in "masters" (hummingbird -> albatross): the old shot pushes away
    const cut = id === 'masters' && t >= LT('masters', 2) && t < LT('masters', 2) + TD ? LT('masters', 2) : null;
    if (cut != null) push(t, cut, () => draw(cut - 1 / FPS), () => draw(t)); else draw(t); }
  resetCtx(); if (['body'].includes(id)) fgBokeh(t); postFx(t, { bloom: ['hook', 'body'].includes(id) ? .3 : .14 }); captions(t, S0('wing'));
}
function fgBokeh(t) { c.save(); for (let i = 0; i < 10; i++) { const R = rng(4300 + i), r = 18 + R() * 46, x = ((R() * 1480 - t * (18 + R() * 30)) % 1480 + 1480) % 1480 - 200, y = R() * 1920; if (x > 220 && x < 860 && y > 380 && y < 1540) continue; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(190,200,255,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.restore(); }
