// Mitts Explains Ep 3: "What if the Earth suddenly spun twice as fast?" (~90 s, Ref 3 house style, kit: engine/r3.js)
// title card + remote are the approved preview's (ref3_whatif)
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


// ---------- timing helpers ----------
const vis = (t, t0, t1, d = .3) => Math.min(pop(t, t0, d), 1 - fin(t, t1 - .25, .25));   // pop in at t0, shrink away by t1
const ramp = (u, d = .8) => u <= 0 ? 0 : (u < d ? u * u / (2 * d) : u - d / 2);          // integral of a 0->1 ramp over d seconds
// ---------- the spin: degrees of longitude. Title: speeds up on "twice". Today: 1x. Switch: 2x on "double". ----------
const R1 = 14;   // visual rate for 1x (deg/s)
function lonAt(t) {
  const tw = WT('hook', /twice/), td = WT('switch', /double/), t0 = S0('today') - .35;
  if (t < t0) return 20 - R1 * t - R1 * 1.2 * ramp(t - tw);
  const L0 = 20 - R1 * t0 - R1 * 1.2 * ramp(t0 - tw);
  if (t < S0('ocean') - .4) return L0 - R1 * (t - t0) - R1 * ramp(t - td);
  const sd = S0('day'), Lo = -38 - 5 * (Math.min(t, sd) - S0('ocean'));           // ocean: the Atlantic faces us, turning slowly
  return t < sd ? Lo : Lo - 5 * (t - sd) - 23 * ramp(t - sd);                       // day: back to 2x
}
function airLon(t) { const td = WT('switch', /double/); return t < td ? lonAt(t) : lonAt(td) - R1 * (t - td); }

// ---------- space backdrop shared by the globe shots ----------
const E2 = [540, 960, 330];
function space(t, gx = E2[0], gy = E2[1]) {
  fillBg(['#0C0A44', '#1B1068', '#140C55', '#0B0B3A']);
  radial(gx, gy, 900, 'rgba(120,40,220,.6)'); radial(gx, gy, 560, 'rgba(70,120,255,.35)');
  specks(t, 80, 11, .8);
  radial(150, 300, 170, 'rgba(255,150,40,.6)'); circle(c, 150, 300, 46); c.fillStyle = '#FFB431'; c.fill(); circle(c, 150, 300, 34); c.fillStyle = '#FFDA5A'; c.fill();
  [[880, 260], [960, 620], [120, 760], [930, 1260], [200, 1180], [990, 1700], [90, 1600]].forEach(([x, y], i) => star4(x, y, 16 + (i % 3) * 6, '#fff', .55 + .45 * Math.sin(t * 2 + i)));
}
// a latitude line on the globe (visible half only)
function latLine(x, y, r, lon0, lat, col, lw, dash, lat0 = 18) {
  c.save(); c.translate(x, y); c.beginPath(); let pen = false;
  for (let lo = -180; lo <= 180; lo += 3) { const p = ortho(lo, lat, lon0, lat0); if (p[2] <= .01) { pen = false; continue; } pen ? c.lineTo(p[0] * r, p[1] * r) : c.moveTo(p[0] * r, p[1] * r); pen = true; }
  c.setLineDash(dash || []); c.lineWidth = lw; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); c.setLineDash([]); c.restore();
}
// air: white streaks riding along latitudes at the air's own spin
function airStreaks(x, y, r, lonA, a) {
  if (a <= 0) return; c.save(); c.translate(x, y); c.lineCap = 'round';
  [-40, -20, 5, 25, 45].forEach((lat, i) => [0, 90, 180, 270].forEach((o, j) => {
    const base = lonA + o + i * 37 + j * 11; let pen = false; c.beginPath();
    for (let k = 0; k <= 10; k++) { const p = ortho(base + k * 3, lat, lonAt.cur, 18); if (p[2] <= .08) { pen = false; continue; } pen ? c.lineTo(p[0] * r * 1.01, p[1] * r * 1.01) : c.moveTo(p[0] * r * 1.01, p[1] * r * 1.01); pen = true; }
    c.lineWidth = r * .028; c.strokeStyle = `rgba(255,255,255,${.75 * a})`; c.stroke(); }));
  c.restore();
}
// the spin direction: a ring around the equator plane, front half below the globe, arrow pointing east (right)
function spinRing(x, y, r, a, behind) {
  if (a <= 0) return; const rx = r + 70, ry = (r + 70) * Math.sin(18 * D2R), ph = (performance.now ? 0 : 0);
  c.save(); c.globalAlpha *= a; c.lineCap = 'round';
  if (behind) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.lineWidth = 16; c.strokeStyle = 'rgba(255,196,46,.35)'; c.stroke(); c.restore(); return; }
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); c.lineWidth = 16; c.strokeStyle = '#FFC42E'; c.stroke();
  c.beginPath(); c.moveTo(x + rx + 26, y - 18); c.lineTo(x + rx - 2, y + 30); c.lineTo(x + rx - 34, y - 14); c.closePath(); c.fillStyle = '#FFC42E'; c.fill();
  c.restore();
}

// ---------- SHOT: today / switch (one continuous globe shot) ----------
function shotSpin(t, earthOn = true) {
  space(t);
  const [x, y, r] = E2, lon = lonAt(t); lonAt.cur = lon;
  const sT = S0('today'), sW = S0('switch'), eW = SE('switch');
  const ringA = vis(t, WT('today', /once/), sW);
  spinRing(x, y, r, ringA, true);
  if (earthOn) earthR(x, y, r, lon);
  latLine(x, y, r, lon, 0, 'rgba(255,214,90,.95)', 7, [18, 14]);
  const tAir = WT('today', /air/), tKeep = WT('switch', /keep/);
  airStreaks(x, y, r, airLon(t), fin(t, tAir, .4) * (1 - fin(t, eW - .3, .3)));
  spinRing(x, y, r, ringA, false);
  pill(540, 220, 'Once every 24 h', '#2A33E0', 46, vis(t, WT('today', /twenty/), sW));
  // equator speed
  const tEq = WT('today', /equator/), tSev = WT('today', /seventeen/), tD = WT('switch', /double/), tThree = WT('switch', /three/);
  pill(225, 1150, 'Equator', '#FFB020', 40, vis(t, tEq, eW), '#3A2400');
  const g = clamp((t - tD) / Math.max(.3, tThree + .3 - tD)), sp = Math.round(1670 + 1670 * ease(g));
  pill(810, 1160, `${sp.toLocaleString('en')} km/h`, '#FF8F1F', 46, vis(t, tSev, eW));
  // air, oceans, you
  [['Air', '#18A8E8', /air/], ['Oceans', '#2A33E0', /oceans/], ['You', '#F01FB8', /you/]].forEach(([s, col, re], i) => {
    const tt = WT('today', re, re.source === 'you' ? 1 : 0); pill(250 + i * 290, 420, s, col, 50, vis(t, tt, sW)); });
  // switch: ground-speed gauge doubles; the air keeps its old speed
  const kg = vis(t, tD, eW);
  if (kg > .001) { c.save(); c.translate(540, 470); c.scale(kg, kg); gauge(0, 0, 175, .2 + .6 * ease(g), sp.toLocaleString('en')); c.restore(); }
  pill(540, 215, 'Ground speed', '#2A33E0', 46, vis(t, tD, eW));
  pill(300, 1250, 'Air: 1,670 km/h', '#18A8E8', 42, vis(t, tKeep - .3, eW));
}

// ---------- garden (world scene) with a Sun that moves along a real arc and lights the sky ----------
const mixK = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };
const sunXY = a => ({ x: 540 + Math.cos(a) * 560, y: 1010 + Math.sin(a) * 820 });
function garden(t, a, o = {}) {   // a: Sun angle (pi = left horizon, 1.5pi = top, 2pi = right horizon; beyond = below ground)
  const { x: sx, y: sy } = sunXY(a), alt = (1010 - sy) / 820;
  const day = clamp(alt / .35), night = clamp(-alt / .12);
  const top = alt >= 0 ? mixK('#5A3BC8', '#1FC8F2', day) : mixK('#5A3BC8', '#1A1260', night), bot = alt >= 0 ? mixK('#FF8A5A', '#9EF2FF', day) : mixK('#FF8A5A', '#3A2390', night);
  fillBg([top, bot]); specks(t, 60, 21, night);
  const dusk = 1 - day, wind = o.wind || 0;
  [[200, 330, 1.0], [760, 470, .8], [480, 620, .65]].forEach(([x0, y, s], i) => {
    const x = (((x0 + t * (70 + i * 25) * (wind ? -14 : 1)) % 1500) + 1500) % 1500 - 230; c.save(); c.globalAlpha = .92 - night * .6; c.translate(x, y); c.scale(s * (1 + wind * .3), s);
    [[-90, 10, 60], [-20, -25, 85], [70, 0, 65], [130, 20, 45]].forEach(([cx, cy, r]) => { circle(c, cx, cy, r); c.fillStyle = mixK('#FFFFFF', '#FFC3D8', dusk); c.fill(); });
    rrect(c, -150, 20, 330, 45, 22); c.fill(); rrect(c, -140, 45, 310, 22, 11); c.fillStyle = mixK('#CFF3FF', '#E79AC8', dusk); c.fill(); c.restore(); });
  if (alt > -.15) { const sc = mixK('#FF5A2A', '#FFE04A', day);
    radial(sx, sy, 230, `rgba(255,${Math.round(lerp(120, 220, day))},80,.55)`); circle(c, sx, sy, 62); c.fillStyle = sc; c.fill(); circle(c, sx, sy, 46); c.fillStyle = mixK('#FF8A3A', '#FFF6B0', day); c.fill(); }
  const shade = 1 - .45 * night - .2 * dusk;
  c.save(); c.filter = `brightness(${shade})`;
  c.beginPath(); c.moveTo(-50, 1000); [[120, 820], [260, 900], [430, 760], [600, 880], [760, 800], [920, 900], [1130, 780], [1130, 1100], [-50, 1100]].forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = '#2E8EE8'; c.fill();
  c.beginPath(); c.moveTo(430, 760); c.lineTo(520, 830); c.lineTo(470, 840); c.closePath(); c.fillStyle = '#5DB4FF'; c.fill();
  c.beginPath(); c.moveTo(-50, 1060); c.quadraticCurveTo(300, 930, 640, 1010); c.quadraticCurveTo(900, 1070, 1130, 980); c.lineTo(1130, 1300); c.lineTo(-50, 1300); c.closePath(); c.fillStyle = '#1F9E5A'; c.fill();
  c.beginPath(); c.moveTo(-50, 1180); c.quadraticCurveTo(540, 1060, 1130, 1170); c.lineTo(1130, 1920); c.lineTo(-50, 1920); c.closePath(); const mg = c.createLinearGradient(0, 1100, 0, 1920); mg.addColorStop(0, '#5CD35A'); mg.addColorStop(1, '#2FA348'); c.fillStyle = mg; c.fill();
  if (o.blanket) { c.save(); c.translate(560, 1640); c.scale(1, .32); rrect(c, -420, -300, 840, 600, 60); c.fillStyle = '#8A3BE0'; c.fill(); rrect(c, -380, -260, 760, 520, 50); c.fillStyle = '#9D52F0'; c.fill(); c.restore(); }
  if (o.mid) o.mid(shade);
  c.restore();
  c.save(); c.filter = `brightness(${shade})`;
  for (let i = 0; i < 26; i++) { const R = rng(70 + i), x = -40 + i * 45 + R() * 20, h = 120 + R() * 170, sw = Math.sin(t * 1.6 + i) * 10 - wind * (60 + 30 * Math.sin(t * 9 + i));
    c.beginPath(); c.moveTo(x - 18, 1940); c.quadraticCurveTo(x - 6 + sw * .5, 1920 - h * .6, x + 8 + sw, 1920 - h); c.quadraticCurveTo(x + 8, 1920 - h * .5, x + 22, 1940); c.closePath(); c.fillStyle = i % 2 ? '#0E5A3E' : '#137A4A'; c.fill(); }
  c.restore();
  if (night > 0) [[140, 220], [380, 150], [700, 260], [930, 180], [860, 430], [260, 470]].forEach(([x, y], i) => star4(x, y, 14 + (i % 2) * 8, '#fff', night * (.6 + .4 * Math.sin(t * 3 + i))));
  return { shade, night, day };
}
function mug(x, y) { rrect(c, x - 38, y - 86, 76, 86, 16); c.fillStyle = '#FF5A7A'; c.fill(); c.beginPath(); c.arc(x + 43, y - 46, 22, -1.3, 1.3); c.lineWidth = 12; c.strokeStyle = '#FF5A7A'; c.stroke(); ellipse(c, x, y - 82, 32, 9); c.fillStyle = '#6B3A1F'; c.fill(); }
function toastS(x, y, rot, s = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rrect(c, -42, -42, 84, 84, 20); c.fillStyle = '#D9893A'; c.fill(); rrect(c, -34, -34, 68, 68, 16); c.fillStyle = '#F6C979'; c.fill(); c.restore(); }
const toastProp = (cx, hx, hy) => { cx.save(); cx.translate(hx, hy + .045); cx.rotate(-.2); rrect(cx, -.05, -.07, .1, .1, .025); cx.fillStyle = '#D9893A'; cx.fill(); rrect(cx, -.04, -.06, .08, .08, .02); cx.fillStyle = '#F6C979'; cx.fill(); cx.restore(); };

// ---------- SHOT: wind (the whole sky rushes west) ----------
function shotWind(t) {
  const sW = S0('wind'), tB = WT('wind', /bolted/), gust = fin(t, sW + .2, .6);
  garden(t, Math.PI * 1.32, { wind: gust, mid: () => {
    // signpost, leaning Mitts holding on, Biscuit hugging his leg
    rrect(c, 840, 1000, 34, 650, 14); c.fillStyle = '#8A5A3C'; c.fill(); rrect(c, 720, 990, 280, 96, 24); c.fillStyle = '#F6C24A'; c.fill();
    c.font = '800 46px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#5A3A10'; c.fillText('EQUATOR', 860, 1040);
    c.save(); c.translate(540, 1660); c.rotate(.16 * gust + Math.sin(t * 13) * .015 * gust); c.translate(-540, -1660);
    vMitts(c, { x: 540, y: 1660, s: 820, t, pose: { L: [.5 + gust * .6, .4], R: [1.95, .15] }, face: { eyes: 'wide', mouth: 'o', brows: .9 * gust, look: [.6, 0] } });
    c.restore();
    biscuit(c, { x: 300, y: 1665, s: 250, t, flip: 1, wag: .2 });
  } });
  // speed lines streaking left
  const R = rng(5); c.save(); c.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const yy = 150 + R() * 1500, spd = 1800 + R() * 1400, len = 160 + R() * 260, x = 1300 - ((t * spd + R() * 3000) % 1700);
    c.beginPath(); c.moveTo(x, yy); c.lineTo(x + len, yy); c.lineWidth = 4 + R() * 6; c.strokeStyle = `rgba(255,255,255,${.35 * gust})`; c.stroke(); }
  c.restore();
  // everything not bolted down flies west
  const kb = clamp((t - tB + .1) / 1.6);
  if (kb > 0) [[toastS, 980, 1500, 1.0], [(x, y, r) => { c.save(); c.translate(x, y); c.rotate(r); mug(0, 40); c.restore(); }, 1050, 1320, .7], [(x, y, r) => { c.save(); c.translate(x, y); c.rotate(r); rrect(c, -150, -60, 300, 120, 30); c.fillStyle = '#9D52F0'; c.fill(); c.restore(); }, 1150, 1050, .5],
    [(x, y, r) => { c.save(); c.translate(x, y); c.rotate(r); circle(c, 0, 0, 40); c.fillStyle = '#F0264E'; c.fill(); ellipse(c, -12, -14, 12, 8); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); rrect(c, -4, -56, 8, 20, 4); c.fillStyle = '#6B3A1F'; c.fill(); c.restore(); }, 1100, 1600, 1.2]]
    .forEach(([fn, x0, y0, d], i) => { const k = clamp(kb * 1.3 - i * .12); if (k <= 0 || k >= 1) return; fn(lerp(x0, -250, easeIn(k) * .6 + k * .4), y0 - Math.sin(k * Math.PI) * 220 - i * 30, k * 9 * (i % 2 ? -1 : 1), 1); });
  // labels: wind speed, then the hurricane comparison
  const tS = WT('wind', /seventeen/), tF = WT('wind', /five/), tH = WT('wind', /hurricane/);
  pill(540, 230, 'Wind: 1,670 km/h', '#F0264E', 50, vis(t, tS - .2, SE('wind') + .3));
  const kc = vis(t, tF - .3, SE('wind') + .3);
  if (kc > .001) { c.save(); c.translate(540, 470); c.scale(kc, kc);
    rrect(c, -470, -120, 940, 250, 40); c.fillStyle = 'rgba(16,12,80,.82)'; c.fill();
    const bar = (yy, frac, col, txt, k) => { rrect(c, -420, yy - 26, 840 * frac * k, 52, 26); c.fillStyle = col; c.fill(); c.font = '700 34px Poppins'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(txt, -400, yy - 52 + 0); };
    bar(-35, 345 / 1670, '#FFB020', 'Strongest hurricane winds: ~345 km/h', fin(t, tH, .5));
    bar(78, 1, '#F0264E', 'This wind: 1,670 km/h', fin(t, tF, .7));
    c.font = '800 64px Poppins'; c.textAlign = 'right'; c.fillStyle = '#FFE24A'; c.globalAlpha = fin(t, tF + .4, .3); c.fillText('×5', 440, -40); c.restore(); }
  bubble(250, 1010, ['!?'], pop(t, tB + .2, .3), [.1, 1]);
}

// ---------- SHOT: ocean (Atlantic arrows push west into east-facing coasts) ----------
const inLand = (lo, la) => LAND.some(p => { let ins = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) ins = !ins; } return ins; });
const SEA = []; for (let lo = -60; lo <= -15; lo += 9) for (let la = -38; la <= 45; la += 10) if (!inLand(lo, la) && !inLand(lo - 5, la)) SEA.push([lo, la]);
const CITIES = { York: [-74, 40.7, 'New York'], Rio: [-43.2, -22.9, 'Rio'] };
function shotOcean(t, earthOn = true) {
  space(t); const [x, y, r] = E2, lon = lonAt(t), sO = S0('ocean'), eO = SE('ocean');
  if (earthOn) earthR(x, y, r, lon);
  // westward chevrons over the Atlantic, riding the globe (they slide west relative to the land)
  const ka = fin(t, sO + .3, .5) * (1 - fin(t, eO - .3, .3));
  if (ka > 0) { c.save(); c.translate(x, y);
    SEA.forEach(([lo, la], i) => { const lo2 = lo + 4 - ((t * 6 + i * 1.7) % 8); const p = ortho(lo2, la, lon, 18), q = ortho(lo2 - 3, la, lon, 18); if (p[2] < .15) return;
      const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), s = r * .035 * (.6 + .4 * p[2]);
      c.save(); c.translate(p[0] * r, p[1] * r); c.rotate(ang); c.beginPath(); c.moveTo(-s, -s); c.lineTo(s * .4, 0); c.lineTo(-s, s); c.lineWidth = s * .55; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = `rgba(255,255,255,${.85 * ka})`; c.stroke(); c.restore(); });
    c.restore(); }
  pill(540, 220, 'Oceans rush west', '#2A33E0', 48, vis(t, sO + .3, eO));
  // city markers + names, popping on their words, stuck to the globe
  Object.entries(CITIES).forEach(([k, [lo, la, nm]], i) => { const tt = WT('ocean', new RegExp(k)), kp = vis(t, tt, eO); if (kp <= .001) return;
    const p = ortho(lo, la, lon, 18); if (p[2] <= 0) return; const px = x + p[0] * r, py = y + p[1] * r, pulse = (t - tt) % 1;
    circle(c, px, py, 16 + pulse * 40); c.lineWidth = 6; c.strokeStyle = `rgba(240,38,78,${(1 - pulse) * kp})`; c.stroke();
    circle(c, px, py, 14 * kp); c.fillStyle = '#F0264E'; c.fill(); circle(c, px, py, 6 * kp); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.moveTo(px, py); c.lineTo(px + 150 * kp, py - 70 * kp); c.lineWidth = 5; c.strokeStyle = '#F0264E'; c.stroke();
    pill(px + 230, py - 80, nm, '#F0264E', 40, kp); });
  // "walls of water": a wave inset bursting in at the top-right
  const tw = WT('ocean', /walls/), kw = vis(t, tw - .1, eO + .2);
  if (kw > .001) { c.save(); c.translate(800, 520); c.scale(kw, kw); circle(c, 0, 0, 170); c.fillStyle = '#9EF2FF'; c.fill(); c.save(); circle(c, 0, 0, 170); c.clip();
    [[-120, 40, 70, 140], [-30, 10, 60, 170], [50, 50, 55, 120], [110, 20, 50, 150]].forEach(([bx, by, bw, bh]) => { rrect(c, bx - bw / 2, by - bh / 2 + 60, bw, bh + 100, 6); c.fillStyle = '#7A86B8'; c.fill(); for (let wy = 0; wy < 4; wy++) { rrect(c, bx - bw / 2 + 10, by - bh / 2 + 75 + wy * 32, bw - 20, 14, 4); c.fillStyle = '#C8D2F0'; c.fill(); } });
    const wv = fin(t, tw, .8); c.beginPath(); c.moveTo(-200, 200); c.lineTo(-200, -10 + 60 * (1 - wv)); c.quadraticCurveTo(-60 + 120 * wv, -140, 60 + 120 * wv, -40); c.quadraticCurveTo(20 + 120 * wv, -70, 0 + 120 * wv, 10); c.quadraticCurveTo(80 + 120 * wv, 40, 200, 60); c.lineTo(200, 200); c.closePath();
    const wg = c.createLinearGradient(0, -140, 0, 200); wg.addColorStop(0, '#5FD4FF'); wg.addColorStop(1, '#1747C2'); c.fillStyle = wg; c.fill();
    for (let i = 0; i < 6; i++) { circle(c, -40 + i * 30 + 120 * wv, -110 + Math.sin(i) * 14, 12); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
    c.restore(); circle(c, 0, 0, 170); c.lineWidth = 12; c.strokeStyle = '#2A33E0'; c.stroke(); c.restore(); }
}

// ---------- SHOT: day length (the approved preview's gauge shot, now after the oceans) ----------
function shotDayLen(t, earthOn = true) {
  space(t); const [x, y, r] = E2;
  if (earthOn) earthR(x, y, r, lonAt(t));
  const sD = S0('day'), eD = SE('day'), tS = WT('day', /day/), tT = WT('day', /twelve/), k = clamp((t - tS) / (tT - tS));
  pill(540, 215, 'Day length', '#2A33E0', 44, vis(t, sD + .15, eD + 1));
  const kg = vis(t, sD + .3, eD + 1);
  if (kg > .001) { c.save(); c.translate(540, 470); c.scale(kg, kg); gauge(0, 0, 175, .82 - .55 * ease(k), `${Math.round(24 - 12 * ease(k))} h`); c.restore(); }
  const tL = WT('day', /sunlight/), tN = WT('day', /night/), base = Math.atan2(-.55, -.75);
  const ring = (t0, a0, col) => { const p = fin(t, t0, .45); if (p <= 0) return; c.beginPath(); c.arc(x, y, r + 42, a0, a0 + Math.PI * p); c.lineWidth = 24; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); };
  ring(tL - .05, base - Math.PI / 2 + .06, '#FFC42E'); ring(tN - .05, base + Math.PI / 2 + .06, '#7B4BFF');
  pill(225, 880, '6 h day', '#FF8F1F', 44, pop(t, tL)); pill(860, 1170, '6 h night', '#5B2BE8', 44, pop(t, tN));
}
// ocean -> day: one globe shot; labels hand over
function shotOceanDay(t) { if (t < S0('day')) shotOcean(t); else { shotDayLen(t); } }

// ---------- SHOT: breakfast (Sun races across) -> weight (next sunrise, Mitts on a scale) ----------
function sunAngle(t) {
  const P = Math.PI;
  return kf(t, [[S0('mitts'), 1.06 * P], [WT('mitts', /breakfast/) - .2, 1.06 * P], [WT('mitts', /again/) + .25, 2.02 * P], [SE('mitts') + .2, 2.75 * P, t => t],
    [S0('weight') + 1.4, 3.42 * P, easeOut], [SE('weight'), 3.5 * P]]);
}
function shotGarden(t) {
  const a = sunAngle(t), { x: sx } = sunXY(a), sM = S0('mitts'), sWg = S0('weight');
  const wgt = t >= sWg - .2, hop = fin(t, sWg + .15, .55), sc = pop(t, sWg + .25, .3);
  const u = clamp((a / Math.PI - 1.06) / .96), shock = t < sWg ? clamp((u - .7) / .12) : 1 - fin(t, sWg + .2, .4);
  garden(t, a, { blanket: true, mid: () => {
    ellipse(c, 330, 1620, 95, 24); c.fillStyle = '#F4F1FF'; c.fill(); ellipse(c, 330, 1612, 70, 15); c.fillStyle = '#E2DCF8'; c.fill();
    rrect(c, 295, 1570, 70, 40, 12); c.fillStyle = '#E8A350'; c.fill(); rrect(c, 302, 1576, 56, 28, 8); c.fillStyle = '#F7D08A'; c.fill();
    mug(203, 1626);
    // bathroom scale pops in under him mid-hop
    if (sc > .001) { c.save(); c.translate(560, 1650); c.scale(sc, sc); rrect(c, -170, -60, 340, 70, 26); c.fillStyle = '#E9E6FF'; c.fill(); rrect(c, -170, -60, 340, 22, 11); c.fillStyle = '#FFFFFF'; c.fill();
      rrect(c, -62, -36, 124, 34, 10); c.fillStyle = '#1D3B4C'; c.fill(); c.restore(); }
    const my = 1660 - (wgt ? Math.sin(hop * Math.PI) * 150 + hop * 50 : 0), mx = wgt ? lerp(470, 560, hop) : 470;
    const look = t < sWg ? [clamp((sx - 470) / 500, -1, 1) * .9, -.8] : [-.3, -.4];
    vMitts(c, { x: mx, y: my, s: 840, t, pose: wgt ? { L: [.35, .25], R: [.35, .25] } : { L: [.25 + shock * .3, .2 + shock * .5], R: [1.4 - shock * .15, 1.15] }, prop: wgt ? null : toastProp,
      face: { eyes: shock > .5 ? 'wide' : 'open', mouth: shock > .5 ? 'o' : 'smile', brows: shock * .8, look } });
    biscuit(c, { x: 860, y: 1665, s: 290, t, flip: -1, wag: 1 - shock * .7 });
  } });
  bubble(560, 520, ['Night', 'AGAIN?!'], vis(t, SE('mitts') - 1.25, sWg + .2), [-.2, 1]);
  if (t >= sWg - .3) {   // weight labels
    const tO = WT('weight', /outward/), tE = WT('weight', /equator/), tP = WT('weight', /percent/), kw = vis(t, tO - .2, SE('weight') + 1);
    for (let i = 0; i < 3; i++) { const ph = ((t * 1.4 + i / 3) % 1); c.save(); c.globalAlpha = kw * Math.sin(ph * Math.PI); c.translate(560, 690 - ph * 140);
      c.beginPath(); c.moveTo(-60, 30); c.lineTo(0, -20); c.lineTo(60, 30); c.lineWidth = 22; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.shadowColor = '#F01FB8'; c.shadowBlur = 24; c.stroke(); c.restore(); }
    pill(540, 220, 'At the equator', '#2A33E0', 46, vis(t, tE - .1, SE('weight') + 1));
    const kr = vis(t, tE, SE('weight') + 1), w = (70 - .7 * ease(clamp((t - tE) / Math.max(.4, tP - tE + .3)))).toFixed(1);
    if (kr > .001) { c.save(); c.translate(540, 400); c.scale(kr, kr); rrect(c, -200, -70, 400, 140, 34); c.fillStyle = '#1D3B4C'; c.fill(); rrect(c, -184, -54, 368, 108, 24); c.fillStyle = '#2C8B5E'; c.fill();
      c.font = '800 84px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#B8FF6A'; c.shadowColor = '#B8FF6A'; c.shadowBlur = 14; c.fillText(`${w} kg`, 0, 6); c.restore(); }
    pill(850, 560, '−1%', '#F01FB8', 54, pop(t, tP));
  }
}

// ---------- SHOT: the ocean bulge (side view, axis upright) ----------
const HUR = [-50, 22];
function hurricane(x, y, r, rot, a = 1) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); glow(c, 0, 0, r * 1.3, 'rgba(255,255,255,.35)'); circle(c, 0, 0, r * .95); c.fillStyle = 'rgba(235,245,255,.55)'; c.fill();
  c.lineCap = 'round';
  for (let k = 0; k < 4; k++) { c.beginPath(); for (let i = 0; i <= 40; i++) { const rho = r * (.14 + i / 40 * .86), an = rot + k * Math.PI / 2 + (rho / r) * 2.6; i ? c.lineTo(Math.cos(an) * rho, Math.sin(an) * rho) : c.moveTo(Math.cos(an) * rho, Math.sin(an) * rho); }
    c.lineWidth = r * .16; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); }
  circle(c, 0, 0, r * .17); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); circle(c, 0, 0, r * .1); c.fillStyle = '#1F5FD0'; c.fill();
  c.restore();
}
const EB = [540, 900, 340];
function shotBulge(t, z = 1, fade = 1) {
  space(t, EB[0], EB[1]);
  const sB = S0('bulge'), eB = SE('bulge'), lon = 10 - 6 * (t - sB), kb = ease(clamp((t - WT('bulge', /pile/)) / 1.6));
  const hp = ortho(HUR[0], HUR[1], lon, 0);
  c.save(); c.globalAlpha = fade; c.translate(...hpScreen(hp)); c.scale(z, z); c.translate(...hpScreen(hp).map(v => -v));
  const [x, y, r] = EB;
  // the water bulge: a sea layer swelling at the equator (exaggerated), drawn around and over the globe
  c.save(); c.beginPath(); c.ellipse(x, y, r * (1 + .1 * kb), r * (1 - .02 * kb), 0, 0, TAU); const wg = c.createRadialGradient(x, y, r * .9, x, y, r * 1.12); wg.addColorStop(0, '#3FA2FF'); wg.addColorStop(1, '#1D63D8'); c.fillStyle = wg; c.globalAlpha *= .9 * kb; c.fill(); c.restore();
  earthR(x, y, r, lon, { lat0: 0 });
  if (kb > 0) { c.save(); c.translate(x, y); circle(c, 0, 0, r); c.clip();
    c.fillStyle = `rgba(40,140,240,${.75 * kb})`; c.fillRect(-r, -r * Math.sin(16 * D2R) * kb - 2, 2 * r, 2 * r * Math.sin(16 * D2R) * kb + 4);
    const kn = ease(clamp((t - WT('bulge', /drain/)) / 1.2));
    [-1, 1].forEach(sd => { c.beginPath(); c.ellipse(0, sd * r * .93, r * .45 * kn, r * .13 * kn, 0, 0, TAU); c.fillStyle = '#C9A46A'; c.fill(); c.beginPath(); c.ellipse(0, sd * r * .95, r * .3 * kn, r * .08 * kn, 0, 0, TAU); c.fillStyle = '#7FC46A'; c.fill(); });
    c.restore(); }
  // arrows: water flowing from the poles toward the equator along both sides
  const ka = vis(t, WT('bulge', /pile/), eB + .5);
  if (ka > .001) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { c.save(); c.translate(x, y); c.globalAlpha *= ka;
    const a0 = sy < 0 ? -Math.PI / 2 : Math.PI / 2, a1 = sx < 0 ? Math.PI + sy * -.15 : -sy * .15 * -1, R2 = r + 60, ph = (t * .8) % 1;
    const aa = (sx < 0 ? (sy < 0 ? -1.35 : 1.35) : (sy < 0 ? -1.79 : 1.79)), A0 = sx < 0 ? Math.PI - aa * 0 : 0;
    const start = sx < 0 ? (sy < 0 ? -Math.PI * .62 : Math.PI * .62) : (sy < 0 ? -Math.PI * .38 : Math.PI * .38), end = sx < 0 ? Math.PI * (sy < 0 ? -.92 : .92) : Math.PI * (sy < 0 ? -.08 : .08);
    c.beginPath(); c.arc(0, 0, R2, start, end, sx < 0 ? sy > 0 ? false : true : sy < 0 ? false : true); c.lineWidth = 18; c.lineCap = 'round'; c.strokeStyle = '#7FE0FF'; c.stroke();
    const ex = Math.cos(end) * R2, ey = Math.sin(end) * R2, tg = end + (sx < 0 ? (sy < 0 ? -1 : 1) : (sy < 0 ? 1 : -1)) * Math.PI / 2;
    c.translate(ex, ey); c.rotate(tg); c.beginPath(); c.moveTo(22, 0); c.lineTo(-14, -24); c.lineTo(-14, 24); c.closePath(); c.fillStyle = '#7FE0FF'; c.fill(); c.restore(); });
  // a hurricane sitting on the globe (it will carry us into the next shot)
  const hs = hpScreen(hp); if (hp[2] > .1 && z <= 1.0001) hurricane(hs[0], hs[1], r * .13, -t * 2.2, .95);
  c.restore();
  pill(540, 260, 'Oceans pile up at the equator', '#2A33E0', 42, vis(t, WT('bulge', /pile/), eB) * fade);
  pill(880, 1150, 'Tropics flood', '#18A8E8', 42, vis(t, WT('bulge', /flood/), eB) * fade);
  pill(780, 470, 'New land', '#2FA348', 42, vis(t, WT('bulge', /land/), eB) * fade);
}
const hpScreen = hp => [EB[0] + hp[0] * EB[2], EB[1] + hp[1] * EB[2]];

// ---------- SHOT: storm (top-down hurricane, Coriolis doubles) ----------
const HS = [540, 980, 470];
function shotStorm(t, heroOn = true) {
  fillBg(['#0E3FA8', '#1660D8', '#0E3FA8']);
  c.save(); for (let i = 0; i < 40; i++) { const R = rng(300 + i), x = R() * W, y = (R() * H + t * 20) % H; ellipse(c, x, y, 50 + R() * 60, 6); c.fillStyle = 'rgba(120,200,255,.18)'; c.fill(); } c.restore();
  radial(HS[0], HS[1], 760, 'rgba(160,220,255,.35)');
  if (heroOn) hurricane(HS[0], HS[1], HS[2], stormRot(t), 1);
  const tD = WT('storm', /double/), tC = WT('storm', /Coriolis/), eS = SE('storm');
  pill(540, 220, 'Spin force', '#2A33E0', 46, vis(t, S0('storm') + .3, eS + .3));
  const kg = vis(t, S0('storm') + .45, eS + .3), g = ease(clamp((t - tD + .2) / .7));
  if (kg > .001) { c.save(); c.translate(540, 470); c.scale(kg, kg); gauge(0, 0, 170, .3 + .5 * g, g < .5 ? '1×' : '2×'); c.restore(); }
  pill(540, 1640, 'Coriolis effect ×2', '#F01FB8', 50, vis(t, tC, eS + .3));
}
function stormRot(t) { const tD = WT('storm', /double/); return -1.4 * t - 1.4 * ramp(t - tD, .7); }   // counterclockwise (northern hemisphere)

// ---------- SHOT: satellites (view from above the North Pole, geostationary orbit to scale) ----------
const ES = [540, 900, 70];
function shotSat(t) {
  space(t, ES[0], ES[1]);
  const [x, y, r] = ES, R = r * 6.6, sS = S0('sat'), tDr = WT('sat', /drift/), tL = WT('sat', /hover/) - .3;
  const lonE = 75 - 40 * (t - sS), lonSatBase = 75 - 20 * (t - sS);       // Earth now turns twice as fast as the satellite's orbit
  c.beginPath(); c.arc(x, y, R, 0, TAU); c.setLineDash([14, 16]); c.lineWidth = 5; c.strokeStyle = 'rgba(160,190,255,.55)'; c.stroke(); c.setLineDash([]);
  earthR(x, y, r, lonE, { lat0: 90 });
  // ground spot under the satellite: lon -75 on the equator (the limb in this view), turning with the Earth
  const gp = ortho(-75, 0, lonE, 90), ga = Math.atan2(gp[1], gp[0]);
  const sa = Math.atan2(ortho(-75, 0, lonSatBase, 90)[1], ortho(-75, 0, lonSatBase, 90)[0]);
  const sx = x + Math.cos(sa) * R, sy = y + Math.sin(sa) * R, gx = x + Math.cos(ga) * r, gy = y + Math.sin(ga) * r;
  c.beginPath(); c.moveTo(gx, gy); c.lineTo(sx, sy); c.setLineDash([10, 12]); c.lineWidth = 4; c.strokeStyle = 'rgba(255,230,120,.8)'; c.stroke(); c.setLineDash([]);
  circle(c, gx, gy, 12); c.fillStyle = '#F0264E'; c.fill(); circle(c, gx, gy, 5); c.fillStyle = '#fff'; c.fill();
  // the satellite (icon-sized; the orbit and the Earth are to scale)
  c.save(); c.translate(sx, sy); c.rotate(sa + Math.PI / 2); rrect(c, -110, -22, 70, 44, 8); c.fillStyle = '#2F5BEA'; c.fill(); rrect(c, 40, -22, 70, 44, 8); c.fill();
  [-75, 75].forEach(px => { for (let i = -1; i <= 1; i++) { rrect(c, px - 30 + (i + 1) * 20, -18, 16, 36, 3); c.fillStyle = '#5FA0FF'; c.fill(); } });
  rrect(c, -40, -34, 80, 68, 16); c.fillStyle = '#F2B83A'; c.fill(); rrect(c, -40, -34, 80, 22, 11); c.fillStyle = '#FFD86A'; c.fill(); circle(c, 0, -46, 14); c.fillStyle = '#E9E6FF'; c.fill(); c.restore();
  pill(540, 220, 'Geostationary orbit', '#2A33E0', 46, vis(t, sS + .3, SE('sat') + .3));
  pill(540, 330, 'Drifting!', '#F01FB8', 46, vis(t, tDr, SE('sat') + .3));
  // "Say goodbye to satellite TV": a TV with static
  const tG = WT('sat', /goodbye/), kt = pop(t, tG - .1);
  if (kt > .001) { c.save(); c.translate(780, 1640); c.scale(kt, kt); rrect(c, -150, -105, 300, 210, 34); c.fillStyle = '#5B2BE8'; c.fill(); rrect(c, -125, -82, 250, 164, 22); c.fillStyle = '#ddd'; c.fill();
    c.save(); rrect(c, -125, -82, 250, 164, 22); c.clip(); const Rn = rng(Math.floor(t * 20)); for (let i = 0; i < 140; i++) { c.fillStyle = Rn() > .5 ? '#555' : '#fff'; c.fillRect(-125 + Rn() * 250, -82 + Rn() * 164, 14, 6); } c.restore();
    rrect(c, -60, 105, 18, 40, 8); c.fillStyle = '#3A1A9A'; c.fill(); rrect(c, 42, 105, 18, 40, 8); c.fill(); c.restore(); }
  bubble(560, 1560, ['No signal'], pop(t, tG + .3, .3), [.35, 1]);
}

// ---------- SHOT: end (Biscuit's two dinners) ----------
function shotEnd(t) {
  const sE = S0('end'), tD = WT('end', /dinner/), tT = WT('end', /twice/);
  garden(t, Math.PI * (1.83 + .03 * clamp((t - sE) / 4)), { mid: () => {
    vMitts(c, { x: 340, y: 1660, s: 840, t, pose: { L: [.25, .2], R: [.25, .2] }, face: { eyes: 'open', mouth: 'flat', brows: 0, look: [.6, .3] } });
    biscuit(c, { x: 720, y: 1640, s: 270, t, flip: -1, wag: 1.2 });
    [[600, tD], [850, tT]].forEach(([bx, tt]) => { const k = pop(t, tt, .3); if (k <= .001) return; c.save(); c.translate(bx, 1700); c.scale(k, k);
      ellipse(c, 0, -40, 80, 22); c.fillStyle = '#8A3A1A'; c.fill(); c.beginPath(); c.moveTo(-90, -42); c.lineTo(90, -42); c.lineTo(70, 0); c.lineTo(-70, 0); c.closePath(); c.fillStyle = '#F0264E'; c.fill();
      for (let i = 0; i < 9; i++) { circle(c, -55 + i * 14, -48 - (i % 3) * 6, 12); c.fillStyle = i % 2 ? '#B5652E' : '#9A5226'; c.fill(); } c.restore(); });
  } });
  pill(540, 220, 'Dinner ×2', '#FF8F1F', 50, pop(t, tT));
  bubble(800, 1180, ['Yum.'], pop(t, SE('end') - 1.6, .3), [-.2, 1]);
}

// ---------- compositor ----------
function renderFrame(f) {
  const t = f / FPS; resetCtx();
  const z0 = S0('today') - .32, i0 = SE('switch') - .6, p0 = S0('ocean') - .4, i1 = SE('day') - .62, p1 = S0('bulge') - .4, z1 = S0('storm') - .35, i2 = SE('storm') - .55, i3 = SE('sat') - .55;
  if (t < z0) shotTitle(t);
  else if (t < z0 + .62) zoomThrough(t, z0, .62, { a: (z, fade) => shotTitle(t, z, fade), b: () => shotSpin(t, false), hero: (x, y, r) => earthR(x, y, r, lonAt(t)), from: [540, 640, 165], to: E2 });
  else if (t < i0) shotSpin(t);
  else if (t < p0) insetGrow(t, { t0: i0, t1: i0 + .3, t2: S0('wind') + .35, at: [540, 820], under: () => shotSpin(Math.min(t, SE('switch') + .3)), inside: () => shotWind(t) });
  else if (t < p0 + .8) pan(t, p0, .8, () => shotWind(t), () => shotOcean(t), -1);
  else if (t < i1) shotOceanDay(t);
  else if (t < S0('mitts') + .4) insetGrow(t, { t0: i1, t1: i1 + .3, t2: S0('mitts') + .38, at: [560, 760], under: () => shotDayLen(Math.min(t, SE('day') + .4)), inside: () => shotGarden(t) });
  else if (t < p1) shotGarden(t);
  else if (t < p1 + .8) pan(t, p1, .8, () => shotGarden(t), () => shotBulge(t), -1);
  else if (t < z1) shotBulge(t);
  else if (t < z1 + .7) { const hp = ortho(HUR[0], HUR[1], 10 - 6 * (t - S0('bulge')), 0), hs = hpScreen(hp);
    zoomThrough(t, z1, .7, { a: (z, fade) => shotBulge(t, z, fade), b: () => shotStorm(t, false), hero: (x, y, r) => hurricane(x, y, r, stormRot(t)), from: [hs[0], hs[1], EB[2] * .13], to: HS, zoom: 4 }); }
  else if (t < i2) shotStorm(t);
  else if (t < S0('sat') + .4) insetGrow(t, { t0: i2, t1: i2 + .3, t2: S0('sat') + .38, at: [540, 980], under: () => shotStorm(Math.min(t, SE('storm') + .3)), inside: () => shotSat(t), ring: '#F01FB8' });
  else if (t < i3) shotSat(t);
  else insetGrow(t, { t0: i3, t1: i3 + .3, t2: S0('end') + .38, at: [540, 900], under: () => shotSat(Math.min(t, SE('sat') + .3)), inside: () => shotEnd(t) });
  resetCtx(); captions(t, S0('today'));
}
