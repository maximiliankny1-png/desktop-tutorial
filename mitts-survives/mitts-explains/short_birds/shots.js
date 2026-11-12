// Mitts Explains short: "How do birds actually fly?" (vertical 1080x1920, V2 + detail pass, the user's voice)
// ART PASS 12 Nov: real bird anatomy (layered feathers, hovering hummingbird, long-winged albatross), deep sky / forest / ocean worlds.
const Wd = (id, re, n) => { const v = WT(id, re, n); if (v > 1e8) console.error('no word', id, String(re)); return v; };
const LT = (id, i) => { const s = SC(id); return s.lines[Math.min(i, s.lines.length - 1)].start; };
function chev(x, y, ang, s, col, a) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(-s * .6, -s * .7); c.lineTo(s * .3, 0); c.lineTo(-s * .6, s * .7); c.lineWidth = s * .42; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 16; c.stroke(); c.restore(); }
const chevs = (x, y, ang, s, col, a, t, len = 130, n = 3) => { for (let i = 0; i < n; i++) { const ph = (t * 1.2 + i / n) % 1; chev(x + Math.cos(ang) * ph * len, y + Math.sin(ang) * ph * len, ang, s, col, a * Math.sin(ph * Math.PI)); } };
function dots(pts, col, a, r = 7) { if (a <= 0) return; c.save(); c.globalAlpha *= a; pts.forEach(([x, y]) => { circle(c, x, y, r); c.fillStyle = col; c.fill(); }); c.restore(); }
const qpts = (a, b, d, n) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), v = 1 - u; return [v * v * a[0] + 2 * v * u * b[0] + u * u * d[0], v * v * a[1] + 2 * v * u * b[1] + u * u * d[1]]; });

// ---------- hook: the title card ----------
function shotTitle(t, z = 1, fade = 1) {
  fillBg(['#0A1E8C', '#1560D8', '#35B8F5']); radial(540, 660, 760, 'rgba(120,230,255,.5)'); radial(540, 660, 400, 'rgba(255,255,255,.3)');
  c.save(); c.translate(540, 660); c.rotate(t * .04); c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); c.beginPath(); c.moveTo(0, 0); c.lineTo(1400, -150); c.lineTo(1400, 150); c.closePath(); c.fill(); } c.restore();
  [[160, 1250, .9, 1], [930, 1120, .8, 2], [520, 1560, 1.3, 3], [60, 420, .6, 4], [1000, 380, .55, 5]].forEach(([x, y, s, sd]) => cumulus(x + Math.sin(t * .3 + sd) * 16, y, s, sd, { a: .92 }));
  c.save(); c.globalAlpha = fade; c.translate(540, 640); c.scale(z, z); c.translate(-540, -640);
  const fl = Math.sin(t * 2) * 6;
  gradText('How do they', 540, 300 + fl, 100, ['#C8FBFF', '#57F5A8'], 9, '#1E3FC8', 800, pop(t, .1), false);
  c.restore();
  if (z <= 1.0001) { const ph = t * 6.5; birdA(520, 640 + Math.cos(ph) * 16, 430, t, { wing: Math.cos(ph), fold: clamp(-Math.sin(ph)) * .35, tilt: -.08 }); }
  c.save(); c.globalAlpha = fade; c.translate(540, 640); c.scale(z, z); c.translate(-540, -640);
  gradText('FLY?', 540, 1010 - fl * .5, 300, ['#FFE84A', '#FF8A2A', '#F02AC8'], 18, '#5A1AA8', 800, pop(t, .25));
  c.restore();
  const k = backOut(clamp((t - .7) / .5)); c.save(); c.globalAlpha = fade; mittsR({ x: 820, y: lerp(2400, 2160, k), s: 900, t, eyes: 'wide', mouth: 'o', look: [-.4, -1], arms: { L: .3, R: 2.4 }, noShadow: true }); c.restore();
}

// ---------- wing: a slice through the wing, air bent down, lift, a jumbo jet ----------
// the cut through a bird's wing: thick rounded front with the hollow bone and muscle, a thin feathered back edge, covert scallops on top
function wingSlice(x, y, s, tilt) { c.save(); c.translate(x, y); c.rotate(-tilt); c.scale(s, s);
  const P = () => { c.beginPath(); c.moveTo(-200, 10); c.bezierCurveTo(-200, -62, -40, -80, 80, -52); c.bezierCurveTo(160, -34, 220, -6, 244, 8); c.bezierCurveTo(160, 4, 40, 16, -120, 36); c.bezierCurveTo(-190, 42, -200, 26, -200, 10); c.closePath(); };
  c.save(); c.translate(10, 26); P(); c.fillStyle = 'rgba(10,40,120,.22)'; c.fill(); c.restore();
  P(); const g = c.createLinearGradient(0, -76, 0, 40); g.addColorStop(0, '#4E9BFA'); g.addColorStop(.55, '#2A6CE0'); g.addColorStop(1, '#C9DCFF'); c.fillStyle = g; c.fill();
  c.save(); P(); c.clip();
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const fx = -190 + i * 37 + r * 14, fy = -62 + r * 17 + Math.pow((fx + 40) / 240, 2) * 46; ellipse(c, fx, fy, 24, 13, .16); c.fillStyle = (i + r) % 2 ? 'rgba(120,185,255,.55)' : 'rgba(20,70,190,.35)'; c.fill(); }
  c.beginPath(); c.moveTo(-200, 30); c.bezierCurveTo(-120, 18, 40, 2, 244, 2); c.lineTo(244, 60); c.lineTo(-200, 60); c.closePath(); c.fillStyle = '#E4EEFF'; c.fill();
  ellipse(c, -120, -6, 74, 36, -.06); c.fillStyle = '#F28AA0'; c.fill(); for (let i = 0; i < 6; i++) cap(-176 + i * 22, -24, -168 + i * 22, 14, 3, 'rgba(255,220,225,.6)');
  circle(c, -138, -8, 23); c.fillStyle = '#FFF3D6'; c.fill(); circle(c, -138, -8, 15); c.fillStyle = '#7A4A8A'; c.fill(); cap(-150, -16, -126, 0, 3, '#FFF3D6'); cap(-150, 0, -126, -16, 3, '#FFF3D6');
  c.restore();
  c.beginPath(); c.moveTo(-170, -46); c.bezierCurveTo(-90, -74, 20, -68, 110, -44); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke();
  for (let i = 0; i < 5; i++) cap(120 + i * 24, -30 + i * 7, 146 + i * 22, -18 + i * 6, 3, 'rgba(255,255,255,.3)');
  c.restore(); }
function streamlines(t, x, y, s, tilt, k) {   // air follows the curve over and under the wing and leaves the back edge bent downward
  if (k <= 0) return; c.save(); c.globalAlpha *= k; c.lineCap = 'round';
  for (let i = -4; i <= 4; i++) { if (i === 0) continue; const off = (i * 62 + (i > 0 ? 18 : -34)) * s, ph = (t * .9 + i * .13) % 1; c.beginPath();
    for (let u = 0; u <= 1.001; u += .02) { const X = x + (u - .5) * 1150 * s, near = Math.exp(-Math.pow((X - x + 40) / (330 * s), 2)), bend = u > .5 ? Math.pow((u - .5) * 2, 1.3) * 250 * s * Math.exp(-Math.abs(i) * .2) : 0, Y = y + off - near * 74 * s * (i < 0 ? 1 : -.45) * Math.exp(-(Math.abs(i) - 1) * .3) + bend;
      u ? c.lineTo(X, Y) : c.moveTo(X, Y); }
    c.setLineDash([70 * s, 46 * s]); c.lineDashOffset = -ph * 116 * s; c.lineWidth = (10 - Math.abs(i)) * s; c.strokeStyle = `rgba(255,255,255,${.85 - Math.abs(i) * .1})`; c.stroke(); }
  c.setLineDash([]); c.restore(); }
// a believable 747: long tube with the upper-deck hump, swept wing with two engines, tall swept fin, all rounded
function jumbo(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 2; i++) cap(-330 - i * 30, 30 + i * 30, -900, 44 + i * 34, 16, 'rgba(255,255,255,.4)');
  c.beginPath(); c.moveTo(-250, 20); c.quadraticCurveTo(-330, -70, -372, -150); c.quadraticCurveTo(-330, -160, -300, -146); c.quadraticCurveTo(-240, -70, -170, -30); c.closePath(); c.fillStyle = '#F0264E'; c.fill();
  cap(-300, 8, -388, -14, 22, '#D8D2F0');
  c.beginPath(); c.moveTo(-330, 4); c.bezierCurveTo(-250, -40, 150, -48, 250, -44); c.bezierCurveTo(330, -40, 372, -6, 372, 14); c.bezierCurveTo(360, 44, 240, 52, 150, 52); c.bezierCurveTo(-60, 54, -240, 44, -330, 4); c.closePath(); c.fillStyle = '#F7F5FF'; c.fill();
  c.save(); c.clip(); c.fillStyle = '#D5CEF0'; c.fillRect(-400, 26, 800, 40); c.fillStyle = '#2A33E0'; c.fillRect(-400, 14, 800, 9); c.restore();
  ellipse(c, 210, -42, 110, 26); c.fillStyle = '#F7F5FF'; c.fill();
  for (let i = 0; i < 15; i++) { circle(c, -230 + i * 33, -2, 6); c.fillStyle = '#2A9BF0'; c.fill(); } for (let i = 0; i < 5; i++) { circle(c, 150 + i * 26, -42, 5.5); c.fillStyle = '#2A9BF0'; c.fill(); }
  c.beginPath(); c.moveTo(318, -30); c.quadraticCurveTo(346, -26, 354, -10); c.lineTo(322, -12); c.closePath(); c.fillStyle = '#1A5AC8'; c.fill();
  c.beginPath(); c.moveTo(60, 24); c.quadraticCurveTo(-60, 90, -200, 150); c.quadraticCurveTo(-170, 156, -130, 148); c.quadraticCurveTo(40, 90, 150, 34); c.closePath(); c.fillStyle = '#BDB5E4'; c.fill();
  [[-30, 92], [-112, 128]].forEach(([ex, ey]) => { cap(ex, ey, ex + 62, ey, 34, '#8E86D0'); circle(c, ex + 70, ey, 13); c.fillStyle = '#3A2E7A'; c.fill(); });
  ellipse(c, 60, -30, 220, 7); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
  c.restore(); }
function shotWing(t) {
  const l = i => LT('wing', i), e = SE('wing');
  skyW(t, { gy: 1690, sunX: 880, sunY: 250, noBlades: 1 });
  const tilt = .13 + .025 * Math.sin(t * 1.2), wx = 560, wy = 1010, bx = 300 + Math.sin(t * .8) * 24, by = 500 + Math.sin(t * 1.5) * 18;
  const kj = clamp((t - Wd('wing', /jumbo/) + .5) / 3.4); if (kj > 0 && kj < 1) jumbo(lerp(-420, 1560, kj), 700 - kj * 110, .8, t);
  streamlines(t, wx, wy, 1, tilt, fin(t, Wd('wing', /moves/) - .2, .6));
  for (let i = 0; i < 14; i++) { const R = rng(880 + i), u = wrapN(R() + t * (.35 + R() * .2), 1), X = -40 + u * 1160, yy = 760 + R() * 520, d = Math.abs(yy - wy); if (d < 70) continue; circle(c, X, yy + (u > .5 ? (u - .5) * 300 * Math.exp(-d / 250) : 0), 4 + R() * 4); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); }
  wingSlice(wx, wy, 1.75, tilt);
  // the gliding bird the slice comes from, with a marker ring on its wing and a dotted leader down to the slice
  const kb = pop(t, l(0) + .15);
  if (kb > .001) { c.save(); c.translate(bx, by); c.scale(kb, kb); c.translate(-bx, -by); birdA(bx, by, 250, t, { wing: .62 + Math.sin(t * 1.5) * .05, look: kj > .25 && kj < .95 ? [1, .6] : [.3, 0] }); c.restore();
    const km = fin(t, Wd('wing', /curved/) - .3, .4); dots(qpts([bx - 30, by - 40], [bx - 150, by + 240], [wx - 190, wy - 170], 9), '#F01FB8', km, 8);
    c.save(); c.globalAlpha = km; ellipse(c, bx - 26, by - 78, 50, 16, .25); c.lineWidth = 8; c.strokeStyle = '#F01FB8'; c.stroke(); c.restore(); }
  pill(540, 150, 'Curved', '#2A33E0', 50, vis(t, Wd('wing', /curved/), l(1))); pill(540, 240, '+ tilted up', '#5B2BE8', 47, vis(t, Wd('wing', /tilted/), l(1)));
  const kd = fin(t, Wd('wing', /down/), .4) * (1 - fin(t, e - .3, .3)); chevs(930, 1130, Math.PI / 2 - .25, 40, '#FFFFFF', kd, t, 120);
  pill(820, 1290, 'Air pushed down', '#5B2BE8', 45, vis(t, Wd('wing', /down/) + .1, e + .3));
  const ku = fin(t, Wd('wing', /pushes/, 1), .4) * (1 - fin(t, e - .3, .3)); chevs(470, 830, -Math.PI / 2, 50, '#FFD23A', ku, t, 170);
  pill(700, 700, 'Lift', '#FF8F1F', 60, vis(t, Wd('wing', /lift/), e + .3));
  bubble(520, 330, ['Copycat.'], vis(t, Wd('wing', /jumbo/) + 1, e + .2), [-.5, 1]);
  mittsR({ x: 190, y: 1880, s: 400, t, eyes: 'wide', mouth: t > l(1) ? 'o' : 'smile', look: [.5, -1], arms: { L: .3, R: t > l(2) ? 2.5 : .4 } }); biscuitR({ x: 420, y: 1890, s: 170, t, wag: 1 });
  blades(t, { h: 150, cols: ['#0E5A3E', '#137A4A', '#0B4A38'], hi: 'rgba(90,200,120,.5)' });
}

// ---------- flap: downstroke and upstroke in slow motion, the camera flying alongside ----------
function shotFlap(t) {
  const l = i => LT('flap', i), e = SE('flap'), s0 = S0('flap');
  skyW(t, { gy: 1750, scroll: (t - s0) * 190, sunX: 200, sunY: 230, bladeH: 110 });
  for (let i = 0; i < 9; i++) { const R = rng(660 + i), x = wrapN(R() * 1500 - t * (500 + R() * 300), 1500) - 200, y = 300 + R() * 1300; cap(x, y, x + 90 + R() * 120, y, 4, 'rgba(255,255,255,.3)'); }
  const slow = t >= l(1), ph = slow ? (t - l(1)) * 3.4 : t * 9, wg = Math.cos(ph), down = Math.sin(ph) > 0, up2 = t >= l(2);
  const upK = up2 && !down ? Math.sin(ph % TAU - Math.PI) : 0, by = 930 + (slow ? Math.cos(ph) * 26 : Math.sin(t * 3) * 10), bx = 520;
  // air pushed down and back on each downstroke
  if (slow) { const a = wrapN(ph, TAU) / TAU, k = (up2 ? .7 : 1) * (1 - fin(t, e - .3, .3)); for (let i = 0; i < 4; i++) { const u = clamp(a * 1.5 - i * .1), R = rng(40 + i); if (u > 0 && u < 1) { ellipse(c, bx - 60 - u * 200 - i * 34, by + 120 + u * 300 + R() * 40, 40 + u * 60, 22 + u * 30, .4); c.fillStyle = `rgba(255,255,255,${.5 * (1 - u) * k})`; c.fill(); } }
    if (!up2) chevs(bx - 130, by + 240, Math.PI / 2 + .5, 42, '#FFFFFF', down ? 1 : .15, t, 150); }
  // air slipping through the parted feathers on the upstroke
  if (upK > 0) for (let i = 0; i < 5; i++) { const u = (t * 1.6 + i / 5) % 1; cap(bx - 150 + i * 44, by - 330 + u * 420, bx - 150 + i * 44, by - 290 + u * 420, 7, `rgba(140,235,255,${.8 * upK * Math.sin(u * Math.PI)})`); }
  birdA(bx, by, 470, t, { wing: wg, fold: upK * .55, gap: upK, tilt: -.06 + (slow ? Math.sin(ph) * .03 : 0) });
  bubble(800, 520, ['No engine', 'needed!'], vis(t, l(0) + .5, l(1)), [-.4, 1]);
  pill(540, 170, 'Downstroke', '#2A33E0', 54, vis(t, l(1) + .2, l(2))); pill(540, 265, 'air goes down + back', '#5B2BE8', 45, vis(t, Wd('flap', /pushes/), l(2)));
  const kl = vis(t, Wd('flap', /lifting/), l(2)), kf = vis(t, Wd('flap', /driving/), l(2));
  chevs(200, 800, -Math.PI / 2, 46, '#FFD23A', kl, t, 160); pill(200, 880, 'Lift', '#FF8F1F', 44, kl);
  chevs(900, 1210, 0, 44, '#57F5A8', kf, t, 110); pill(880, 1290, 'Forward', '#2FAE4A', 47, kf);
  pill(540, 170, 'Upstroke', '#F01FB8', 54, vis(t, l(2) + .2, e + .3)); pill(300, 265, 'wing folds in', '#FF8F1F', 45, vis(t, Wd('flap', /folds/), e + .3)); pill(780, 265, 'feathers part', '#5B2BE8', 45, vis(t, Wd('flap', /feathers/), e + .3));
  pill(540, 1290, 'air slips through', '#2A33E0', 47, vis(t, Wd('flap', /slips/), e + .3));
}

// ---------- body: the bird on a branch in the forest, an x-ray lens over it: skeleton, hollow bone, flight muscle, one-way lungs ----------
function forest(t) {
  const dr = driftX(t);
  fillBg(['#BFF5E0', '#6FDCA8', '#1F9A6A', '#0B5A48']);
  radial(260, 260, 700, 'rgba(255,250,190,.55)');
  for (let i = 0; i < 16; i++) { const R = rng(3100 + i), x = R() * 1080 - dr * .2, y = R() * 900, r = 40 + R() * 90; circle(c, x, y, r); c.fillStyle = i % 2 ? 'rgba(255,255,220,.16)' : 'rgba(40,160,110,.25)'; c.fill(); }
  c.save(); c.translate(260, 200); c.rotate(.5); for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(255,255,220,.07)'; c.beginPath(); c.moveTo(-60 + i * 90, 0); c.lineTo(20 + i * 90, 0); c.lineTo(260 + i * 150, 1900); c.lineTo(60 + i * 150, 1900); c.closePath(); c.fill(); } c.restore();
  [[120, 150, '#7CCFA6', .15], [760, 110, '#63BE94', .2], [960, 190, '#4FAE86', .3], [-40, 220, '#3F9E7A', .4]].forEach(([x, w, col, d]) => { cap(x - dr * d, -50, x - dr * d + 30, 2000, w, col); for (let k = 0; k < 9; k++) { const R = rng(x + k); ellipse(c, x - dr * d + (R() - .5) * w * .6, 100 + k * 210, w * .1, 40 + R() * 40); c.fillStyle = 'rgba(0,60,50,.15)'; c.fill(); } });
  for (let i = 0; i < 26; i++) { const R = rng(3200 + i), x = R() * 1200 - 60 - dr * .6, y = (i < 13 ? R() * 520 : 1250 + R() * 700), r = 70 + R() * 80; circle(c, x, y, r); c.fillStyle = ['#1E8A5E', '#177550', '#27A06C'][i % 3]; c.fill(); circle(c, x - r * .25, y - r * .3, r * .45); c.fillStyle = 'rgba(140,235,150,.3)'; c.fill(); }
  // the branch: thick, bark patches, moss, twigs with leaves
  const yb = 1150, bp = () => { c.beginPath(); c.moveTo(-60, yb + 40); c.bezierCurveTo(300, yb - 30, 700, yb + 30, 1140, yb - 40); c.lineTo(1140, yb + 60); c.bezierCurveTo(700, yb + 130, 300, yb + 80, -60, yb + 170); c.closePath(); };
  c.save(); c.translate(-dr * .9, 0); bp(); const g = c.createLinearGradient(0, yb - 40, 0, yb + 150); g.addColorStop(0, '#B07A4E'); g.addColorStop(.5, '#7E5236'); g.addColorStop(1, '#4E2F2A'); c.fillStyle = g; c.fill();
  c.save(); bp(); c.clip(); texFill('#3A1E1E', .3); for (let i = 0; i < 14; i++) { const R = rng(3300 + i); ellipse(c, R() * 1200 - 60, yb + R() * 110, 50 + R() * 60, 7 + R() * 6, -.05); c.fillStyle = i % 2 ? 'rgba(60,30,30,.3)' : 'rgba(230,180,130,.25)'; c.fill(); }
  [[180, 60], [640, 80], [930, 50]].forEach(([x, w]) => { ellipse(c, x, yb + (x > 500 ? 4 : 14), w, 18); c.fillStyle = '#4FBF5A'; c.fill(); ellipse(c, x - 10, yb + (x > 500 ? -2 : 8), w * .6, 8); c.fillStyle = '#8FE07A'; c.fill(); }); c.restore();
  [[150, yb + 10, -.5], [900, yb - 20, .5], [990, yb - 10, 1.1], [80, yb + 20, -1.2]].forEach(([x, y, a], i) => { c.save(); c.translate(x, y); c.rotate(a + Math.sin(t * 1.3 + i) * .03); cap(0, 0, 0, -150, 16, '#7E5236'); leafR(0, -140, 130, 46, .1, '#2FB45A', '#178A44'); leafR(0, -90, 110, 40, -.9, '#27A050', '#178A44'); leafR(0, -60, 100, 36, .9, '#3CC466', '#178A44'); c.restore(); });
  c.restore();
}
// the skeleton of the perched bird, in birdA() units (body centre at 0,0): real layout, drawn in cream capsules
function skeleton(part, t) {
  const B = '#FFF3D6', b2 = '#E3D2B0'; c.lineCap = 'round';
  // air sacs + lungs (behind the bones)
  const la = part === 'lungs' ? 1 : .22; c.save(); c.globalAlpha *= la; const br = 1 + (part === 'lungs' ? Math.sin(t * 2.6) * .08 : 0);
  [[-30, 12, 17, 12], [-14, 14, 13, 10]].forEach(([x, y, w, h]) => { ellipse(c, x, y, w * br, h * br, .2); c.fillStyle = 'rgba(120,225,255,.75)'; c.fill(); });
  [[18, 4, 11, 9], [28, -4, 8, 7]].forEach(([x, y, w, h]) => { ellipse(c, x, y, w / br, h / br, -.3); c.fillStyle = 'rgba(190,150,255,.75)'; c.fill(); });
  ellipse(c, -2, -9, 16, 8, .08); c.fillStyle = '#FF7AB8'; c.fill(); for (let i = 0; i < 5; i++) cap(-12 + i * 5.5, -14, -12 + i * 5.5, -4, 1.4, 'rgba(255,220,235,.7)');
  c.beginPath(); c.moveTo(54, -18); c.quadraticCurveTo(40, -2, 22, -8); c.quadraticCurveTo(12, -10, 8, -6); c.lineWidth = 3.4; c.strokeStyle = 'rgba(200,240,255,.8)'; c.stroke(); c.restore();
  // flight muscle on the keel
  c.save(); c.globalAlpha *= part === 'muscle' ? 1 : .2; c.beginPath(); c.moveTo(18, -8); c.bezierCurveTo(40, 0, 36, 26, 14, 30); c.bezierCurveTo(-4, 30, -14, 18, -10, 8); c.bezierCurveTo(0, 4, 10, -2, 18, -8); c.closePath(); c.fillStyle = '#F0264E'; c.fill();
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(17, -6); c.quadraticCurveTo(14 + i * 3, 10, -6 + i * 6, 26 - Math.abs(i - 4) * 1.5); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,180,190,.75)'; c.stroke(); } c.restore();
  // skull, beak, neck
  circle(c, 40, -24, 15); c.fillStyle = B; c.fill(); circle(c, 45, -26, 6.5); c.fillStyle = '#2A1A6A'; c.fill();
  c.beginPath(); c.moveTo(52, -31); c.quadraticCurveTo(70, -28, 80, -22); c.lineTo(54, -19); c.closePath(); c.fillStyle = b2; c.fill();
  qpts([29, -14], [26, -2], [15, -11], 7).forEach(([x, y]) => { circle(c, x, y, 3.3); c.fillStyle = B; c.fill(); });
  // spine, pelvis, tail bone, ribs, keel, wishbone
  cap(14, -12, -30, -5, 5, B); cap(-20, -3, -40, 3, 9, B); cap(-40, 3, -50, 1, 4, b2);
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(8 - i * 6, -11 + i * .8); c.quadraticCurveTo(14 - i * 5, 6, 10 - i * 4, 16); c.lineWidth = 2; c.strokeStyle = B; c.stroke(); }
  c.beginPath(); c.moveTo(22, 2); c.quadraticCurveTo(26, 22, 6, 31); c.quadraticCurveTo(-8, 22, -14, 12); c.lineWidth = 3.6; c.strokeStyle = B; c.stroke(); cap(16, -8, 23, 4, 2.6, b2);
  // folded wing: upper arm, two forearm bones, hand
  cap(14, -11, -12, -1, 4.6, B); cap(-12, -1, 16, 3, 2.6, B); cap(-12, 2, 15, 6, 2.2, b2); cap(16, 4, -8, 13, 3, B); cap(-8, 13, -22, 15, 2, b2);
  // leg
  cap(-12, 6, 0, 18, 4, B); cap(0, 18, -7, 33, 3.2, B); cap(-7, 33, -4, 45, 2.8, B); [-9, 0, 9].forEach(d => cap(-4, 46, -1 + d, 50, 2.2, b2));
}
function boneInset(x, y, r, k, t) { if (k <= .001) return; c.save(); c.translate(x, y); c.scale(k, k);
  circle(c, 0, 8, r + 10); c.fillStyle = 'rgba(0,0,40,.3)'; c.fill(); circle(c, 0, 0, r); c.fillStyle = '#1A1470'; c.fill(); c.save(); circle(c, 0, 0, r); c.clip(); glow(c, 0, 0, r * 1.2, 'rgba(120,90,255,.6)');
  c.save(); c.rotate(-.5); const g = c.createLinearGradient(0, -r * .42, 0, r * .42); g.addColorStop(0, '#FFF8E6'); g.addColorStop(1, '#D9C29A'); c.fillStyle = g; c.fillRect(-r * 1.6, -r * .42, r * 1.75, r * .84); texFill('#B89A70', .2);
  ellipse(c, r * .15, 0, r * .2, r * .42); c.fillStyle = '#FFF3D6'; c.fill(); ellipse(c, r * .15, 0, r * .15, r * .34); c.fillStyle = '#4A2A8A'; c.fill();
  c.save(); ellipse(c, r * .15, 0, r * .15, r * .34); c.clip(); for (let i = -3; i <= 3; i++) { cap(r * .15 - r * .2, i * r * .16 - r * .12, r * .15 + r * .2, i * r * .16 + r * .12, r * .028, '#FFF3D6'); cap(r * .15 + r * .2, i * r * .16 - r * .12, r * .15 - r * .2, i * r * .16 + r * .12, r * .028, '#E3D2B0'); } c.restore();
  ellipse(c, -r * .6, -r * .26, r * .5, r * .05); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); c.restore();
  c.restore(); circle(c, 0, 0, r); c.lineWidth = 10; c.strokeStyle = '#FFFFFF'; c.stroke(); c.restore(); }
function shotBody(t) {
  const l = i => LT('body', i), e = SE('body');
  forest(t);
  const bx = 540, by = 905, S = 500, part = t >= l(3) ? 'lungs' : t >= l(2) ? 'muscle' : t >= l(1) ? 'bone' : null;
  ellipse(c, bx, by + 256, 150, 14); c.fillStyle = 'rgba(40,10,30,.3)'; c.fill();
  birdA(bx, by, S, t, { perch: 1, look: [Math.sin(t * .8) > 0 ? .6 : -.6, 0] });
  const kx = pop(t, Wd('body', /inside/) - .25, .45), R = 380 * kx;
  if (kx > .001) { c.save(); circle(c, bx, by - 10, R); c.clip(); c.fillStyle = 'rgba(14,10,80,.86)'; c.fillRect(0, 0, W, H); glow(c, bx, by, 520, 'rgba(90,70,255,.5)');
    for (let i = 0; i < 24; i++) { const Rr = rng(3500 + i); circle(c, bx - 380 + Rr() * 760, by - 380 + Rr() * 760 + Math.sin(t + i) * 6, 2 + Rr() * 3); c.fillStyle = 'rgba(160,200,255,.4)'; c.fill(); }
    c.save(); c.translate(bx, by); c.scale(S / 100, S / 100); skeleton(part, t);
    if (part === 'lungs') { const path = [[58, -18], [40, -2], [22, -8], [4, 4], [-26, 12], [-18, -4], [-8, -9], [6, -9], [16, 0], [26, -6], [42, -6], [58, -20]]; for (let k = 0; k < 9; k++) { const u = wrapN(t * .22 + k / 9, 1) * (path.length - 1), i = Math.floor(u), f = u - i, p = path[i], q = path[Math.min(i + 1, path.length - 1)]; circle(c, lerp(p[0], q[0], f), lerp(p[1], q[1], f), 2.6); c.fillStyle = i < 6 ? '#8FF0FF' : '#D0A8FF'; c.fill(); } }
    if (part === 'bone') { const pu = .5 + .5 * Math.sin(t * 6); cap(14, -11, -12, -1, 6.5, `rgba(255,170,60,${.5 + pu * .4})`); }
    c.restore(); c.restore();
    circle(c, bx, by - 10, R); c.lineWidth = 16; c.strokeStyle = '#EAF6FF'; c.stroke(); circle(c, bx, by - 10, R + 12); c.lineWidth = 5; c.strokeStyle = 'rgba(120,220,255,.7)'; c.stroke();
    c.beginPath(); c.arc(bx, by - 10, R - 22, -2.4, -1.7); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.4)'; c.stroke(); }
  pill(540, 180, 'Built for flight', '#2A33E0', 52, vis(t, l(0) + .3, l(1)));
  const kb = vis(t, l(1) + .1, l(2)); pill(540, 180, 'Hollow bones', '#FF8F1F', 54, kb); dots(qpts([520, 880], [380, 1320], [470, 1500], 8), '#FFB040', kb * fin(t, l(1) + .5), 7);
  boneInset(540, 1680, 185, vis(t, l(1) + .4, l(2)), t); pill(820, 1560, 'tiny struts', '#5B2BE8', 45, vis(t, Wd('body', /struts/), l(2))); pill(250, 1800, 'like a bridge', '#2A33E0', 45, vis(t, Wd('body', /bridge/), l(2)));
  const km = vis(t, l(2) + .1, l(3)); pill(540, 180, 'Flight muscles', '#F0264E', 54, km);
  if (km > .001) { const g = ease(clamp((t - Wd('body', /quarter/) + .5) / 1.2)); c.save(); c.translate(540, 1740); c.scale(km * 1.15, km * 1.15); gauge(0, 0, 150, .25 * g, `${Math.round(25 * g)}%`); c.restore(); pill(540, 1500, 'of its body weight', '#2A33E0', 45, vis(t, Wd('body', /weight/) - .3, l(3))); }
  const kl = vis(t, l(3) + .1, e + .3); pill(540, 180, 'One-way lungs', '#F01FB8', 54, kl);
  pill(270, 1540, 'air sacs', '#2A9BF0', 47, vis(t, Wd('body', /sacs/), e + .3)); pill(760, 1640, 'fresh air, in and out', '#5B2BE8', 45, vis(t, Wd('body', /fresh/), e + .3));
  bubble(840, 400, ['Rude.'], vis(t, l(0) + 2.3, l(1) + .6), [-.5, 1]);
  fgLeaves(t, { top: 1, col: '#06402E', rib: '#0E6A44' });
}

// ---------- masters: a hummingbird at a trumpet flower, an albatross soaring over the swell ----------
function trumpet(x, y, s, t, ang) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 1.1) * .02);
  c.beginPath(); c.moveTo(40, 30); c.bezierCurveTo(120, 200, 60, 500, 140, 900); c.lineWidth = 22; c.lineCap = 'round'; c.strokeStyle = '#1C9A44'; c.stroke(); c.lineWidth = 6; c.strokeStyle = 'rgba(150,240,130,.5)'; c.stroke();
  leafR(88, 260, 190, 60, 1.1, '#27B845', '#137A3A'); leafR(84, 420, 220, 66, -1.0, '#1FA83E', '#137A3A'); leafR(104, 600, 200, 60, 1.2, '#2CC050', '#137A3A');
  c.rotate(ang || 0);
  c.beginPath(); c.moveTo(60, 10); c.bezierCurveTo(20, -30, -60, -34, -120, -62); c.bezierCurveTo(-150, -30, -150, 30, -120, 62); c.bezierCurveTo(-60, 36, 20, 40, 60, 30); c.closePath(); const g = c.createLinearGradient(60, 0, -130, 0); g.addColorStop(0, '#FF8A3C'); g.addColorStop(1, '#F0264E'); c.fillStyle = g; c.fill();
  [-1, 0, 1].forEach(i => { c.save(); c.translate(-122, i * 44); ellipse(c, 0, 0, 30, 30); c.fillStyle = i ? '#FF4E6E' : '#FF6E86'; c.fill(); c.restore(); });
  ellipse(c, -128, 0, 16, 40); c.fillStyle = '#B0123C'; c.fill(); [-12, 0, 12].forEach(d => { cap(-128, d, -160, d * 1.6, 3, '#FFE08A'); circle(c, -162, d * 1.6, 5); c.fillStyle = '#FFD23A'; c.fill(); });
  ellipse(c, -30, -16, 50, 7, .2); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); ellipse(c, 60, 20, 22, 20); c.fillStyle = '#1C9A44'; c.fill();
  c.restore(); }
function shotHummer(t) {
  const l = i => LT('masters', i), tb = Wd('masters', /backwards/);
  skyW(t, { gy: 1620, sunX: 900, sunY: 230, noBlades: 1 });
  trumpet(1010, 700, 1.25, t + 2, -.5); trumpet(860, 980, 1.5, t, 0); trumpet(1090, 1250, 1.2, t + 4, .2);
  const arr = easeOut(clamp((t - l(0)) / 1.1)), back = ease(clamp((t - tb + .2) / 1.3)), hx = lerp(-200, 330, arr) - back * 170 + Math.sin(t * 2.3) * 6, hy = 960 + Math.sin(t * 3.1) * 10 + (1 - arr) * 160;
  hummerR(hx, hy, 470, t);
  // the wing tip's figure of eight
  const k8 = vis(t, Wd('masters', /beats/), tb); if (k8 > 0) { c.save(); c.globalAlpha = k8 * .9; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; circle(c, hx - 60 + Math.sin(a) * 270, hy - 330 + Math.sin(a * 2) * 44, 5); c.fillStyle = '#FFFFFF'; c.fill(); } c.restore(); }
  pill(540, 150, 'Flight masters', '#2A33E0', 50, vis(t, l(0) + .15, l(1)));
  const kg = vis(t, l(1), LT('masters', 2) + .4); pill(540, 150, 'Hummingbird', '#2FAE4A', 54, kg);
  if (kg > .001) { const g = ease(clamp((t - Wd('masters', /beats/)) / 1.6)); c.save(); c.translate(300, 440); c.scale(kg, kg); gauge(0, 0, 150, g * .9, `${Math.round(80 * g)}`); c.restore(); pill(300, 510, 'wingbeats / second', '#5B2BE8', 41, kg * fin(t, Wd('masters', /beats/) + .3)); }
  const kbk = pop(t, tb); chevs(hx - 250, hy + 60, Math.PI, 40, '#F01FB8', kbk > 0 ? 1 : 0, t, 110); pill(300, 1280, 'Backwards!', '#F01FB8', 46, kbk);
  bubble(250, 700, ['Sip.'], vis(t, l(0) + 1.2, l(1) + .9), [.6, 1]);
  blades(t, { h: 190, cols: ['#0E5A3E', '#137A4A', '#0B4A38'], hi: 'rgba(90,200,120,.5)' }); fgLeaves(t, { col: '#06402E', rib: '#0E6A44' });
}
function shotAlba(t) {
  const l2 = LT('masters', 2), u = t - l2;
  seaW(t, { hy: 930, sunX: 860 });
  // dynamic soaring: climbing into the wind, then sliding down along the wave, banking with every turn
  const gx = 540 + Math.sin(u * .75) * 150, gy = 760 + Math.cos(u * .75) * 170, bank = -Math.cos(u * .75) * .3;
  for (let i = 0; i < 3; i++) albatrossR(wrapN(200 + i * 420 + t * 26, 1400) - 150, 800 - i * 50 + Math.sin(t + i) * 12, 70 - i * 14, Math.sin(t * .6 + i) * .2, t);
  c.save(); c.globalAlpha = .28; ellipse(c, gx - 60, 1500 + (gy - 760) * .25, 300 - (gy - 760) * .2, 20, bank * .3); c.fillStyle = '#041A5A'; c.fill(); c.restore();
  const kw = fin(t, Wd('masters', /wind/) - .3, .5); if (kw > 0) for (let i = 0; i < 7; i++) { const R = rng(770 + i), x = wrapN(R() * 1500 + t * 520, 1500) - 300, y = 520 + R() * 620; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 110, y - 26, x + 230, y); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = `rgba(255,255,255,${.5 * kw})`; c.stroke(); }
  albatrossR(gx, gy, 880, bank, t);
  pill(540, 150, 'Albatross', '#2A33E0', 54, pop(t, l2 + .2)); pill(540, 245, 'wings 3 m across', '#5B2BE8', 45, pop(t, l2 + .9));
  const fk = pop(t, Wd('masters', /barely/)); pill(300, 1250, 'Flaps: 0', '#FF8F1F', 46, fk); pill(790, 1250, 'riding the wind', '#F01FB8', 47, pop(t, Wd('masters', /riding/)));
  const hrs = 1 + Math.floor(clamp((t - Wd('masters', /hours/)) / 2.4) * 11); pill(540, 340, `Gliding: ${hrs} h`, '#2FAE4A', 40, pop(t, Wd('masters', /hours/)));
}
function shotMasters(t) { (t < LT('masters', 2) ? shotHummer : shotAlba)(t); }

// ---------- end: Mitts flapping in the meadow, Biscuit (and a bird) watching ----------
function shotEnd(t) {
  const l = i => LT('end', i), tired = t >= l(1);
  meadow(t, 0, { mid: () => {} });
  const fl = Math.sin(t * (tired ? 5 : 10)), mx = 440, my = 1640 - (tired ? 0 : Math.abs(Math.sin(t * 5)) * 26);
  ellipse(c, mx, 1648, 150, 20); c.fillStyle = 'rgba(10,60,30,.3)'; c.fill();
  [-1, 1].forEach(sd => { for (let i = 0; i < 3; i++) { const a = (t * 2 + i / 3) % 1; cap(mx + sd * (250 + a * 60), my - 420 + fl * 60 * 0 - i * 50, mx + sd * (290 + a * 80), my - 420 - i * 50, 8, `rgba(255,255,255,${.6 * (1 - a) * (tired ? .4 : 1)})`); } });
  mittsR({ x: mx, y: my, s: 760, t, arms: { L: 1.5 + fl * .8, R: 1.5 + fl * .8 }, eyes: tired ? 'tired' : 'wide', lid: .3, mouth: tired ? 'flat' : 'o', look: [0, -1], noShadow: true });
  if (tired) for (let i = 0; i < 3; i++) { const a = (t * 1.1 + i / 3) % 1; c.beginPath(); c.ellipse(mx + 170 + i * 26, my - 640 + a * 90, 9, 13, 0, 0, TAU); c.fillStyle = `rgba(150,230,255,${.9 * (1 - a)})`; c.fill(); }
  biscuitR({ x: 850, y: 1640, s: 290, t, flip: -1, wag: 0 });
  birdA(866, 1366 + Math.sin(t * 2) * 2, 110, t, { perch: 1, flip: -1, look: [1, .3] });
  const mins = Math.min(20, Math.round(20 * ease(clamp((t - l(0) - .2) / 1.6)))); pill(540, 180, `Flapping: ${mins} min`, '#2A33E0', 50, pop(t, l(0) + .2)); pill(540, 275, 'Altitude: 0 m', '#F0264E', 42, pop(t, l(1) + .3));
  bubble(760, 1130, ['…'], pop(t, l(1) + .8), [.3, 1]);
}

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
    if (cut != null) push(t, cut, () => shotHummer(t), () => draw(t)); else draw(t); }
  resetCtx(); postFx(t, { bloom: id === 'hook' ? .26 : id === 'body' ? .2 : .14 }); captions(t, S0('wing'));
}
