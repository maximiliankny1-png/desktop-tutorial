// Ref 3 style test: "What if the Earth spun twice as fast?" (10 s preview)
// Reference read frame by frame (11 Nov): flat vector with NO outlines, deep navy/violet backgrounds with big soft glows,
// saturated gradients, glossy round characters with big eyes, gradient 3D title type, solid pill labels, white speech
// bubbles, small sentence-case captions with a soft shadow, a gauge that counts, an inset circle that grows into the
// next scene, and a zoom-through on the hero object.
// shared kit (canvas, timing, backgrounds, Earth, pills, bubbles, gradient type, gauge, captions, transitions): engine/r3.js

function spinDeg(t) {
  const base = 24, t0 = WT('hook', /twice/), t1 = t0 + .8;              // title: speeds up 1x -> 2x on "twice"
  const u0 = WT('day', /single/), u1 = WT('day', /twelve/);              // gauge: counts the day down with it
  const rate = tt => tt < S0('day') - .3 ? base * (1 + clamp((tt - t0) / (t1 - t0)) * .9) : base * (1 + clamp((tt - u0) / (u1 - u0)));
  let a = 0; for (let tt = 0; tt < t; tt += 1 / 60) a += rate(tt) / 60; return a;
}
const lonAt = t => 20 - spinDeg(t);

// ---------- SHOT 1: the title (reference: "30% Cooler / SUN" with a hand on a remote) ----------
function remote(t, label, press) {
  // mint handheld remote with an LCD, tilted like the reference, held in Mitts's knitted mitten (olive hoodie sleeve)
  c.save(); c.translate(745, 1515); c.rotate(-.5);
  // sleeve from the bottom-right corner
  c.save(); c.rotate(.5); rrect(c, 40, 120, 520, 330, 160); c.fillStyle = '#5C6650'; c.fill(); rrect(c, 40, 120, 520, 120, 60); c.fillStyle = '#6E7A60'; c.globalAlpha = .6; c.fill(); c.restore();
  // remote body: side (extrusion), face, screen, buttons
  rrect(c, -150, -205, 300, 440, 46); c.fillStyle = '#2FAF98'; c.fill();
  rrect(c, -150, -225, 300, 430, 46); const g = c.createLinearGradient(-150, -225, 150, 205); g.addColorStop(0, '#9CFBE4'); g.addColorStop(1, '#5FE3C6'); c.fillStyle = g; c.fill();
  rrect(c, -108, -185, 216, 150, 22); c.fillStyle = '#1D5B4C'; c.fill(); rrect(c, -96, -173, 192, 126, 16); c.fillStyle = '#2C8B5E'; c.fill();
  c.font = '800 84px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#B8FF6A'; c.shadowColor = '#B8FF6A'; c.shadowBlur = 14; c.fillText(label, 0, -106); c.shadowBlur = 0;
  // d-pad (up arrow lights on press) + round buttons
  const up = press > 0 ? '#FFFFFF' : '#C9B8FF';
  c.beginPath(); c.moveTo(0, -12); c.lineTo(36, 34); c.lineTo(-36, 34); c.closePath(); c.fillStyle = up; c.fill();
  c.beginPath(); c.moveTo(0, 124); c.lineTo(36, 78); c.lineTo(-36, 78); c.closePath(); c.fillStyle = '#C9B8FF'; c.fill();
  [[-68, 56], [68, 56]].forEach(([bx, by]) => { circle(c, bx, by, 22); c.fillStyle = '#AE9BFF'; c.fill(); });
  circle(c, 0, 56, 20); c.fillStyle = '#8F7BF0'; c.fill();
  [[-60, 160], [60, 160]].forEach(([bx, by]) => { circle(c, bx, by, 16); c.fillStyle = '#AE9BFF'; c.fill(); });
  // the mitten wraps the lower half; the thumb reaches the up button
  rrect(c, -175, 70, 350, 240, 110); c.fillStyle = '#F2C62E'; c.fill();
  c.save(); rrect(c, -175, 70, 350, 240, 110); c.clip(); c.fillStyle = '#D9A91E'; c.fillRect(70, 60, 140, 260); for (let i = -6; i <= 6; i++) { rrect(c, i * 30 - 4, 80, 8, 230, 4); c.fillStyle = 'rgba(160,110,10,.18)'; c.fill(); } c.restore();
  rrect(c, -190, 250, 380, 80, 30); c.fillStyle = '#C9472F'; c.fill(); for (let i = -5; i <= 5; i++) { rrect(c, i * 32 - 6, 258, 12, 64, 6); c.fillStyle = '#A8382A'; c.fill(); }
  const th = press * 26;
  c.save(); c.translate(120, 60 - th); c.rotate(-.85); rrect(c, -40, -120, 80, 175, 40); c.fillStyle = '#F2C62E'; c.fill(); ellipse(c, -10, -80, 12, 26); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill(); c.restore();
  ellipse(c, -100, 130, 26, 44, .3); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
  c.restore();
}
function shotTitle(t, z = 1, fade = 1) {
  fillBg(['#0B0A3E', '#1A0F6A', '#120A4E', '#0A0B38']);
  radial(540, 640, 720, 'rgba(190,40,230,.75)'); radial(540, 640, 420, 'rgba(255,90,220,.55)');
  specks(t, 50, 3, .7);
  c.save(); c.globalAlpha = fade; c.translate(540, 640); c.scale(z, z); c.translate(-540, -640);
  const fl = Math.sin(t * 2) * 6;
  gradText('2× Faster', 540, 360 + fl, 112, ['#3BE4FF', '#57F5A8'], 9, '#1E3FC8', 800, pop(t, .1), false);
  c.restore();
  // the hero Earth (drawn here only before the zoom; during the zoom it is drawn by the transition)
  if (z <= 1.0001) earthR(540, 640, 165, lonAt(t));
  // sparkles streaking past on the speed-up
  const sp = clamp((t - WT('hook', /twice/)) / .7);
  if (sp > 0 && sp < 1.6) for (let i = 0; i < 6; i++) { const R = rng(40 + i); const a = sp * 1.4 - R() * .4; if (a < 0 || a > 1) continue;
    star4(lerp(250, 830, a) + R() * 40, 640 + (R() - .5) * 360, 18 + R() * 16, '#fff', Math.sin(a * Math.PI)); }
  c.save(); c.globalAlpha = fade; c.translate(540, 640); c.scale(z, z); c.translate(-540, -640);
  gradText('EARTH', 540, 905 - fl * .5, 250, ['#FFE84A', '#FF8A2A', '#F02AC8'], 18, '#5A1AA8', 800, pop(t, .25));
  c.restore();
  c.save(); c.globalAlpha = fade; const rk = 1 - easeOut(clamp(t / .5)); c.translate(rk * 200 + (z - 1) * 300, rk * 400 + (z - 1) * 500);
  const press = clamp((t - (WT('hook', /twice/) - .15)) / .12) * (1 - clamp((t - (WT('hook', /twice/) + .45)) / .15));
  remote(t, t < WT('hook', /twice/) ? '1×' : '2×', press); c.restore();
}

// ---------- SHOT 2: day length (reference: the Sun with the temperature gauge) ----------
const E2 = [540, 940, 330];
function shotDay(t, earthOn = true) {
  fillBg(['#0C0A44', '#1B1068', '#140C55', '#0B0B3A']);
  radial(E2[0], E2[1], 900, 'rgba(120,40,220,.6)'); radial(E2[0], E2[1], 560, 'rgba(70,120,255,.35)');
  specks(t, 80, 11, .8);
  // the Sun, small and far (top-left), lighting the day side
  radial(150, 300, 170, 'rgba(255,150,40,.6)'); circle(c, 150, 300, 46); c.fillStyle = '#FFB431'; c.fill(); circle(c, 150, 300, 34); c.fillStyle = '#FFDA5A'; c.fill();
  [[880, 260], [960, 620], [120, 760], [930, 1260], [200, 1180]].forEach(([x, y], i) => star4(x, y, 16 + (i % 3) * 6, '#fff', .55 + .45 * Math.sin(t * 2 + i)));
  const tS = WT('day', /single/), tT = WT('day', /twelve/);
  const k = clamp((t - tS) / (tT - tS));
  const ks = pop(t, S0('day') + .15), kg = pop(t, S0('day') + .3);
  pill(540, 215, 'Day length', '#2A33E0', 44, ks);
  if (kg > .001) { c.save(); c.translate(540, 520); c.scale(kg, kg); gauge(0, 0, 190, .82 - .55 * ease(k), `${Math.round(24 - 12 * ease(k))} h`); c.restore(); }
  if (earthOn) earthR(E2[0], E2[1], E2[2], lonAt(t), { sun: [-.75, -.55] });
  // six hours of light, six of dark: two half-rings around the globe (day side faces the Sun)
  const tL = WT('day', /sunlight/), tN = WT('day', /night/), base = Math.atan2(-.55, -.75);
  const ring = (t0, a0, col) => { const p = fin(t, t0, .45); if (p <= 0) return; c.beginPath(); c.arc(E2[0], E2[1], E2[2] + 42, a0, a0 + Math.PI * p); c.lineWidth = 24; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); };
  ring(tL - .05, base - Math.PI / 2 + .06, '#FFC42E'); ring(tN - .05, base + Math.PI / 2 + .06, '#7B4BFF');
  pill(225, 860, '6 h day', '#FF8F1F', 44, pop(t, tL));
  pill(860, 1150, '6 h night', '#5B2BE8', 44, pop(t, tN));
}

// ---------- SHOT 3: Mitts at breakfast while the Sun races across the sky (reference: the beach scene) ----------
function sunPath(t) {
  const t0 = WT('mitts', /breakfast/) - .2, t1 = WT('mitts', /again/) + .25, u = ease(clamp((t - t0) / (t1 - t0)));
  const a = lerp(Math.PI * 1.06, Math.PI * 2.02, u);           // rises left, peaks, sets behind the right hills
  return { x: 540 + Math.cos(a) * 560, y: 1010 + Math.sin(a) * 820, u };
}
function shotMitts(t) {
  const { x: sx, y: sy, u } = sunPath(t);
  const dusk = clamp((u - .62) / .3), night = clamp((u - .86) / .14);
  // sky: cyan day -> pink/orange sunset -> violet night (the reference's palette)
  const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
  const top = night > 0 ? mix('#5A3BC8', '#1A1260', night) : mix('#1FC8F2', '#5A3BC8', dusk), bot = night > 0 ? mix('#FF8A5A', '#3A2390', night) : mix('#9EF2FF', '#FF8A5A', dusk);
  fillBg([top, bot]);
  specks(t, 60, 21, night);
  // flat clouds racing by (the day is twice as fast)
  [[200, 330, 1.0], [760, 470, .8], [480, 620, .65]].forEach(([x0, y, s], i) => {
    const x = ((x0 + t * (70 + i * 25)) % 1500) - 230; c.save(); c.globalAlpha = .92 - night * .6; c.translate(x, y); c.scale(s, s);
    [[-90, 10, 60], [-20, -25, 85], [70, 0, 65], [130, 20, 45]].forEach(([cx, cy, r]) => { circle(c, cx, cy, r); c.fillStyle = mix('#FFFFFF', '#FFC3D8', dusk); c.fill(); });
    rrect(c, -150, 20, 330, 45, 22); c.fill(); rrect(c, -140, 45, 310, 22, 11); c.fillStyle = mix('#CFF3FF', '#E79AC8', dusk); c.fill(); c.restore(); });
  // the Sun (behind the hills)
  const sc = mix('#FFE04A', '#FF5A2A', dusk);
  radial(sx, sy, 230, `rgba(255,${Math.round(lerp(220, 120, dusk))},80,.55)`); circle(c, sx, sy, 62); c.fillStyle = sc; c.fill(); circle(c, sx, sy, 46); c.fillStyle = mix('#FFF6B0', '#FF8A3A', dusk); c.fill();
  // far mountains (blue, flat tones), mid hills, meadow
  const shade = 1 - .45 * night - .2 * dusk;
  c.save(); c.filter = `brightness(${shade})`;
  c.beginPath(); c.moveTo(-50, 1000); [[120, 820], [260, 900], [430, 760], [600, 880], [760, 800], [920, 900], [1130, 780], [1130, 1100], [-50, 1100]].forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = '#2E8EE8'; c.fill();
  c.beginPath(); c.moveTo(430, 760); c.lineTo(520, 830); c.lineTo(470, 840); c.closePath(); c.fillStyle = '#5DB4FF'; c.fill();
  c.beginPath(); c.moveTo(-50, 1060); c.quadraticCurveTo(300, 930, 640, 1010); c.quadraticCurveTo(900, 1070, 1130, 980); c.lineTo(1130, 1300); c.lineTo(-50, 1300); c.closePath(); c.fillStyle = '#1F9E5A'; c.fill();
  c.beginPath(); c.moveTo(-50, 1180); c.quadraticCurveTo(540, 1060, 1130, 1170); c.lineTo(1130, 1920); c.lineTo(-50, 1920); c.closePath(); const mg = c.createLinearGradient(0, 1100, 0, 1920); mg.addColorStop(0, '#5CD35A'); mg.addColorStop(1, '#2FA348'); c.fillStyle = mg; c.fill();
  // picnic blanket (purple, like the reference towel) + mug + plate of toast
  c.save(); c.translate(560, 1640); c.scale(1, .32); rrect(c, -420, -300, 840, 600, 60); c.fillStyle = '#8A3BE0'; c.fill(); rrect(c, -380, -260, 760, 520, 50); c.fillStyle = '#9D52F0'; c.fill(); c.restore();
  ellipse(c, 330, 1620, 95, 24); c.fillStyle = '#F4F1FF'; c.fill(); ellipse(c, 330, 1612, 70, 15); c.fillStyle = '#E2DCF8'; c.fill();
  rrect(c, 295, 1570, 70, 40, 12); c.fillStyle = '#E8A350'; c.fill(); rrect(c, 302, 1576, 56, 28, 8); c.fillStyle = '#F7D08A'; c.fill();
  rrect(c, 165, 1540, 76, 86, 16); c.fillStyle = '#FF5A7A'; c.fill(); c.beginPath(); c.arc(246, 1580, 22, -1.3, 1.3); c.lineWidth = 12; c.strokeStyle = '#FF5A7A'; c.stroke(); ellipse(c, 203, 1544, 32, 9); c.fillStyle = '#6B3A1F'; c.fill();
  for (let i = 0; i < 2; i++) { const st = (t * .7 + i * .5) % 1; c.beginPath(); c.moveTo(195 + i * 16, 1530 - st * 90); c.quadraticCurveTo(180 + i * 16, 1500 - st * 90, 200 + i * 16, 1470 - st * 90); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = `rgba(255,255,255,${.5 * Math.sin(st * Math.PI)})`; c.stroke(); }
  // Mitts (front view, flat vector), toast in his right mitten; looks up at the racing Sun
  const shock = clamp((u - .7) / .12);
  const look = [clamp((sx - 470) / 500, -1, 1) * .9, -.8];
  const toast = (cx, hx, hy) => { cx.save(); cx.translate(hx, hy + .045); cx.rotate(-.2); rrect(cx, -.05, -.07, .1, .1, .025); cx.fillStyle = '#D9893A'; cx.fill(); rrect(cx, -.04, -.06, .08, .08, .02); cx.fillStyle = '#F6C979'; cx.fill(); if (u < .5) { ellipse(cx, .05, -.05, .025, .02); cx.fillStyle = '#9D52F0'; cx.fill(); } cx.restore(); };
  const lift = shock * .5;
  vMitts(c, { x: 470, y: 1660, s: 840, t, pose: { L: [.25 + lift * .6, .2 + lift], R: [1.4 - lift * .3, 1.15] }, prop: toast,
    face: { eyes: shock > .5 ? 'wide' : 'open', mouth: shock > .5 ? 'o' : (u > .05 ? 'smile' : 'smile'), brows: shock * .8, look } });
  biscuit(c, { x: 830, y: 1665, s: 290, t, flip: -1, wag: 1 - shock * .7 });
  c.restore();
  // foreground grass blades (dark green, like the reference)
  c.save(); c.filter = `brightness(${shade})`;
  for (let i = 0; i < 26; i++) { const R = rng(70 + i), x = -40 + i * 45 + R() * 20, h = 120 + R() * 170, sw = Math.sin(t * 1.6 + i) * 10;
    c.beginPath(); c.moveTo(x - 18, 1940); c.quadraticCurveTo(x - 6 + sw * .5, 1920 - h * .6, x + 8 + sw, 1920 - h); c.quadraticCurveTo(x + 8, 1920 - h * .5, x + 22, 1940); c.closePath(); c.fillStyle = i % 2 ? '#0E5A3E' : '#137A4A'; c.fill(); }
  c.restore();
  // night overlay + first stars
  if (night > 0) { [[140, 220], [380, 150], [700, 260], [930, 180], [860, 430], [260, 470]].forEach(([x, y], i) => star4(x, y, 14 + (i % 2) * 8, '#fff', night * (.6 + .4 * Math.sin(t * 3 + i)))); }
  bubble(560, 520, ['Night', 'AGAIN?!'], pop(t, SE('mitts') - 1.05, .3), [-.2, 1]);
}

// ---------- compositor: title -> zoom-through into the globe -> day gauge -> inset circle grows into Mitts's garden ----------
function renderFrame(f) {
  const t = f / FPS; resetCtx();
  const z0 = S0('day') - .32, i0 = SE('day') - .62;
  if (t < z0) shotTitle(t);
  else if (t < z0 + .62) zoomThrough(t, z0, .62, { a: (z, fade) => shotTitle(t, z, fade), b: () => shotDay(t, false),
    hero: (x, y, r) => earthR(x, y, r, lonAt(t)), from: [540, 640, 165], to: E2 });
  else if (t < i0) shotDay(t);
  else insetGrow(t, { t0: i0, t1: i0 + .3, t2: S0('mitts') + .38, at: [560, 760], under: () => shotDay(Math.min(t, SE('day') + .4)), inside: () => shotMitts(t) });
  resetCtx(); captions(t, S0('day'));
}
