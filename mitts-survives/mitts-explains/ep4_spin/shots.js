// Mitts Explains Ep 4: "Let's make the Earth spin twice as fast." (~90 s). 1:1 Ref 3 style on the V2 kit (engine/r3.js):
// circles, capsules and blobs only (user, 11 Nov: "don't use square shaped objects"), Outfit type, outlined captions.
const Wd = (id, re, n) => { const v = WT(id, re, n); if (v > 1e8) console.error('no word', id, String(re)); return v; };
// ---------- SHOT: the title card (approved preview): mitten on the remote, 1x -> 2x ----------
function remote(t, label, press) {
  // mint handheld remote with an LCD, tilted like the reference, held in Mitts's knitted mitten (olive hoodie sleeve)
  c.save(); c.translate(745, 1515); c.rotate(-.5);
  // sleeve from the bottom-right corner
  c.save(); c.rotate(.5); rrect(c, 40, 120, 520, 330, 160); c.fillStyle = '#5C6650'; c.fill(); rrect(c, 40, 120, 520, 120, 60); c.fillStyle = '#6E7A60'; c.globalAlpha = .6; c.fill(); c.restore();
  // remote body: side (extrusion), face, screen, buttons
  rrect(c, -150, -205, 300, 440, 96); c.fillStyle = '#2FAF98'; c.fill();
  rrect(c, -150, -225, 300, 430, 96); const g = c.createLinearGradient(-150, -225, 150, 205); g.addColorStop(0, '#9CFBE4'); g.addColorStop(1, '#5FE3C6'); c.fillStyle = g; c.fill();
  rrect(c, -108, -185, 216, 150, 62); c.fillStyle = '#1D5B4C'; c.fill(); rrect(c, -96, -173, 192, 126, 52); c.fillStyle = '#2C8B5E'; c.fill();
  c.font = '800 84px Outfit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#B8FF6A'; c.shadowColor = '#B8FF6A'; c.shadowBlur = 14; c.fillText(label, 0, -106); c.shadowBlur = 0;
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
  space(t, 540, 640, { sun: 0, glow: 0, rocks: 0 });
  radial(540, 640, 720, 'rgba(190,40,230,.7)'); radial(540, 640, 420, 'rgba(255,90,220,.5)');
  c.save(); c.globalAlpha = fade; c.translate(540, 640); c.scale(z, z); c.translate(-540, -640);
  const fl = Math.sin(t * 2) * 6;
  gradText('2× Faster', 540, 360 + fl, 112, ['#3BE4FF', '#57F5A8'], 9, '#1E3FC8', 800, pop(t, .1), false);
  c.restore();
  // the hero Earth (drawn here only before the zoom; during the zoom it is drawn by the transition)
  if (z <= 1.0001) earthR(540, 640, 165, lonAt(t));
  // sparkles streaking past on the speed-up
  const sp = clamp((t - Wd('hook', /twice/)) / .7);
  if (sp > 0 && sp < 1.6) for (let i = 0; i < 6; i++) { const R = rng(40 + i); const a = sp * 1.4 - R() * .4; if (a < 0 || a > 1) continue;
    star4(lerp(250, 830, a) + R() * 40, 640 + (R() - .5) * 360, 18 + R() * 16, '#fff', Math.sin(a * Math.PI)); }
  c.save(); c.globalAlpha = fade; c.translate(540, 640); c.scale(z, z); c.translate(-540, -640);
  gradText('EARTH', 540, 905 - fl * .5, 250, ['#FFE84A', '#FF8A2A', '#F02AC8'], 18, '#5A1AA8', 800, pop(t, .25));
  c.restore();
  c.save(); c.globalAlpha = fade; const rk = 1 - easeOut(clamp(t / .5)); c.translate(rk * 200 + (z - 1) * 300, rk * 400 + (z - 1) * 500);
  const press = clamp((t - (Wd('hook', /twice/) - .15)) / .12) * (1 - clamp((t - (Wd('hook', /twice/) + .45)) / .15));
  remote(t, t < Wd('hook', /twice/) ? '1×' : '2×', press); c.restore();
}


// ---------- the spin (degrees of longitude). Title: speeds up on "twice". Today: 1x. Switch: 2x from "Double". ----------
const R1 = 14, E2 = [540, 960, 330];
function lonAt(t) {
  const tw = Wd('hook', /twice/), td = Wd('switch', /double/i), t0 = S0('today') - .35;
  if (t < t0) return 20 - R1 * t - R1 * 1.2 * ramp(t - tw);
  const L0 = 20 - R1 * t0 - R1 * 1.2 * ramp(t0 - tw);
  if (t < S0('ocean') - .5) return L0 - R1 * (t - t0) - R1 * ramp(t - td);
  const sd = S0('day'), Lo = -38 - 5 * (Math.min(t, sd) - S0('ocean'));           // ocean: the Atlantic faces us, turning slowly
  return t < sd ? Lo : Lo - 5 * (t - sd) - 23 * ramp(t - sd);                       // day: spinning fast again
}
const airLon = t => { const td = Wd('switch', /double/i); return t < td ? lonAt(t) : lonAt(td) - R1 * (t - td); };   // the air keeps the old speed
function spinRing(x, y, r, a, behind) {   // spin direction: a ring in the equator's plane, arrow pointing east
  if (a <= 0) return; const rx = r + 70, ry = (r + 70) * Math.sin(18 * D2R);
  c.save(); c.globalAlpha *= a; c.lineCap = 'round';
  if (behind) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.lineWidth = 16; c.strokeStyle = 'rgba(255,196,46,.35)'; c.stroke(); c.restore(); return; }
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); c.lineWidth = 16; c.strokeStyle = '#FFC42E'; c.stroke();
  c.beginPath(); c.moveTo(x + rx + 26, y - 18); c.lineTo(x + rx - 2, y + 30); c.lineTo(x + rx - 34, y - 14); c.closePath(); c.fillStyle = '#FFC42E'; c.fill(); c.restore();
}
const num = v => Math.round(v).toLocaleString('en');

// ---------- SHOT: today + the switch (one continuous globe shot) ----------
function shotSpin(t, earthOn = true) {
  space(t);
  const [x, y, r] = E2, lon = lonAt(t), sW = S0('switch'), eW = SE('switch');
  const ringA = vis(t, S0('today') + .3, eW);
  spinRing(x, y, r, ringA, true);
  if (earthOn) earthR(x, y, r, lon, { cloudShift: lon - airLon(t) });   // the clouds are the air: after the switch they slip west
  latLine(x, y, r, lon, 0, 'rgba(255,230,120,.95)', 7, [18, 14]);
  airStreaks(x, y, r, airLon(t), lon, fin(t, Wd('today', /air/), .4) * (1 - fin(t, eW - .3, .3)));
  spinRing(x, y, r, ringA, false);
  const tD = Wd('switch', /double/i), g = ease(clamp((t - tD) / 1.3)), sp = 1670 + 1670 * g;
  pill(235, 1150, 'Equator', '#FFC42E', 42, vis(t, Wd('today', /equator/), eW), '#3A2400');
  pill(800, 1165, `${num(sp)} km/h`, '#FF8F1F', 48, vis(t, Wd('today', /seventeen/), eW));
  pill(380, 400, 'Air', '#18A8E8', 52, vis(t, Wd('today', /air/), sW));
  pill(690, 400, 'Oceans', '#2A33E0', 52, vis(t, Wd('today', /oceans/), sW));
  pill(540, 215, 'Ground speed', '#2A33E0', 46, vis(t, tD, eW));
  const kg = vis(t, tD, eW); if (kg > .001) { c.save(); c.translate(540, 480); c.scale(kg, kg); gauge(0, 0, 175, .2 + .6 * g, num(sp)); c.restore(); }
  pill(540, 1300, 'Air & oceans: still 1,670 km/h', '#18A8E8', 42, vis(t, Wd('switch', /keep/), eW));
}

// ---------- SHOT: the wind (the whole sky rushes west = screen left) ----------
const TREE = [860, 1060];
function flyers(t, k) {   // round things that were not bolted down
  const items = [
    (r) => { circle(c, 0, 0, 62); c.fillStyle = '#FFFFFF'; c.fill(); c.save(); circle(c, 0, 0, 62); c.clip(); c.rotate(r); ['#F0264E', '#FFC928', '#2A33E0'].forEach((col, i) => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 70, i * 2.094, i * 2.094 + 1.05); c.closePath(); c.fillStyle = col; c.fill(); }); c.restore(); circle(c, -20, -22, 14); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); },
    (r) => { c.rotate(r); circle(c, 0, 0, 46); c.fillStyle = '#E8A350'; c.fill(); c.beginPath(); c.arc(0, 0, 33, 0, TAU); c.lineWidth = 22; c.strokeStyle = '#FF7AB8'; c.stroke(); circle(c, 0, 0, 14); c.fillStyle = '#12BDF5'; c.fill(); },
    (r) => { c.rotate(r * .3); ellipse(c, 0, 14, 84, 24); c.fillStyle = '#FFC928'; c.fill(); c.beginPath(); c.arc(0, 10, 46, Math.PI, 0); c.closePath(); c.fillStyle = '#FFD95A'; c.fill(); cap(-40, 6, 40, 6, 12, '#F0264E'); },
    (r) => { c.rotate(r); ellipse(c, 0, 0, 44, 18); c.fillStyle = '#27B845'; c.fill(); }, (r) => { c.rotate(-r); ellipse(c, 0, 0, 36, 15); c.fillStyle = '#1FA83E'; c.fill(); },
    (r) => { c.rotate(r); cap(-16, 0, 16, 0, 20, '#FF9AD5'); }, (r) => { c.rotate(-r); cap(-16, 0, 16, 0, 20, '#FFFFFF'); }, (r) => { c.rotate(r); cap(-14, 0, 14, 0, 18, '#FF9AD5'); }];
  items.forEach((fn, i) => { const R = rng(31 + i), spd = 1500 + R() * 900, x = 1320 - ((t * spd + R() * 2600) % 2600), y = 620 + R() * 780 + Math.sin(t * 5 + i) * 40;
    c.save(); c.globalAlpha = k; c.translate(x, y); fn(t * (6 + i)); c.restore(); });
}
function shotWind(t) {
  const sWd = S0('wind'), eWd = SE('wind');
  meadow(t, 1, { sky: () => { const R = rng(5); c.save(); c.lineCap = 'round';
      for (let i = 0; i < 24; i++) { const yy = 180 + R() * 1250, spd = 2000 + R() * 1400, len = 180 + R() * 280, x = 1350 - ((t * spd + R() * 3000) % 1800); cap(x, yy, x + len, yy, 5 + R() * 7, 'rgba(255,255,255,.4)'); }
      c.restore(); },
    mid: gy => {
      // a bending tree (trunk capsule + round canopy); Mitts hangs on to it like a flag
      const sway = Math.sin(t * 7) * 10, [tx, ty] = TREE, by = gy(tx + 40) + 20;
      c.beginPath(); c.moveTo(tx + 60, by); c.quadraticCurveTo(tx + 60, ty + 150, tx - 40 + sway, ty - 300); c.lineWidth = 64; c.lineCap = 'round'; c.strokeStyle = '#8A4A1E'; c.stroke();
      c.beginPath(); c.moveTo(tx + 76, by); c.quadraticCurveTo(tx + 78, ty + 150, tx - 22 + sway, ty - 300); c.lineWidth = 22; c.strokeStyle = '#A8622A'; c.stroke();
      for (let k = 1; k < 7; k++) { const u = k / 7, px = (1 - u) * (1 - u) * (tx + 60) + 2 * (1 - u) * u * (tx + 60) + u * u * (tx - 40 + sway), py = (1 - u) * (1 - u) * by + 2 * (1 - u) * u * (ty + 150) + u * u * (ty - 300); cap(px - 26, py + 4, px + 22, py - 4, 6, 'rgba(80,36,8,.4)'); }
      const CAN = [[-70, -250, 130, '#128A3A'], [60, -300, 150, '#1FA83E'], [-160, -320, 105, '#1FA83E'], [-30, -390, 125, '#27B845']], cxy = (dx, dy, i) => [tx + dx + sway * 1.6 + Math.sin(t * 9 + i) * 8, ty + dy];
      CAN.forEach(([dx, dy, rr], i) => { const [cx, cy] = cxy(dx, dy, i); circle(c, cx + 12, cy + 16, rr); c.fillStyle = '#0B6A32'; c.fill(); });
      CAN.forEach(([dx, dy, rr, col], i) => { const [cx, cy] = cxy(dx, dy, i); circle(c, cx, cy, rr); c.fillStyle = col; c.fill(); });
      CAN.forEach(([dx, dy, rr], i) => { const [cx, cy] = cxy(dx, dy, i); circle(c, cx - rr * .3, cy - rr * .32, rr * .5); c.fillStyle = 'rgba(160,245,115,.38)'; c.fill();
        for (let k = 0; k < 6; k++) { const R = rng(i * 9 + k + 1), a = R() * TAU, d = rr * (.15 + R() * .65); ellipse(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 18, 9, a + t * 2); c.fillStyle = k % 2 ? 'rgba(8,84,36,.4)' : 'rgba(180,250,125,.5)'; c.fill(); } });
      biscuitR({ x: 975, y: gy(975) + 34, s: 230, t, flip: -1, wag: 0, wind: 0 });
      const s = 540, rot = Math.PI / 2 - .1 + Math.sin(t * 8) * .06;
      mittsR({ x: tx - 30 - Math.cos(rot - Math.PI / 2) * 1.16 * s, y: ty - Math.sin(rot - Math.PI / 2) * 1.16 * s, s, t, rot, noShadow: true, armsBehind: true, hands: { L: [-.07, -1.16], R: [.07, -1.13] }, tailA: Math.PI / 2, eyes: 'wide', mouth: 'o', look: [0, -1] });
    } });
  flyers(t, fin(t, sWd + .2, .4));
  const tR = Wd('wind', /rushes/), tS = Wd('wind', /seventeen/), tF = Wd('wind', /five/), tH = Wd('wind', /hurricane/);
  pill(540, 215, 'Wind speed', '#2A33E0', 46, vis(t, tR - .2, eWd + .3));
  const kg = vis(t, tR - .1, eWd + .3), g = ease(clamp((t - tR) / Math.max(.6, tS + .5 - tR)));
  if (kg > .001) { c.save(); c.translate(540, 480); c.scale(kg, kg); gauge(0, 0, 175, .1 + .78 * g, num(1670 * g)); c.restore(); }
  pill(290, 690, 'Hurricane record: 345 km/h', '#FF8F1F', 38, vis(t, tH - .6, eWd + .3));
  pill(190, 800, '×5', '#F01FB8', 76, vis(t, tF, eWd + .3));
  bubble(440, 870, ['!?'], vis(t, Wd('wind', /bolted/), eWd + .3), [.25, 1]);
}

// ---------- SHOT: the oceans (the Atlantic slides west into east-facing coasts) ----------
const inLand = (lo, la) => LAND.some(p => { let ins = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) ins = !ins; } return ins; });
const SEA = []; for (let lo = -60; lo <= -15; lo += 9) for (let la = -38; la <= 45; la += 10) if (!inLand(lo, la) && !inLand(lo - 5, la)) SEA.push([lo, la]);
const CITIES = [[-74, 40.7, 'New York', /York/], [-43.2, -22.9, 'Rio', /Rio/]];
function shotOcean(t, earthOn = true) {
  space(t); const [x, y, r] = E2, lon = lonAt(t), sO = S0('ocean'), eO = SE('ocean');
  if (earthOn) earthR(x, y, r, lon);
  const ka = fin(t, sO + .3, .5) * (1 - fin(t, eO - .3, .3));
  if (ka > 0) { c.save(); c.translate(x, y);
    SEA.forEach(([lo, la], i) => { const lo2 = lo + 4 - ((t * 6 + i * 1.7) % 8); const p = ortho(lo2, la, lon, 18), q = ortho(lo2 - 3, la, lon, 18); if (p[2] < .15) return;
      const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), s = r * .035 * (.6 + .4 * p[2]);
      c.save(); c.translate(p[0] * r, p[1] * r); c.rotate(ang); c.beginPath(); c.moveTo(-s, -s); c.lineTo(s * .4, 0); c.lineTo(-s, s); c.lineWidth = s * .55; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = `rgba(255,255,255,${.9 * ka})`; c.stroke(); c.restore(); });
    c.restore(); }
  pill(540, 220, 'Oceans rush west', '#2A33E0', 48, vis(t, sO + .3, eO));
  CITIES.forEach(([lo, la, nm, re]) => { const tt = Wd('ocean', re), kp = vis(t, tt, eO); if (kp <= .001) return;
    const p = ortho(lo, la, lon, 18); if (p[2] <= 0) return; const px = x + p[0] * r, py = y + p[1] * r, pulse = (t - tt) % 1;
    circle(c, px, py, 16 + pulse * 40); c.lineWidth = 6; c.strokeStyle = `rgba(240,38,78,${(1 - pulse) * kp})`; c.stroke();
    circle(c, px, py, 14 * kp); c.fillStyle = '#F0264E'; c.fill(); circle(c, px, py, 6 * kp); c.fillStyle = '#fff'; c.fill();
    cap(px, py, px + 130 * kp, py - 62 * kp, 6, '#F0264E'); pill(px + 215, py - 76, nm, '#F0264E', 42, kp); });
  // "smash": a round inset of a coast town (dome and capsule houses, a palm) as the wave arrives
  const tw = Wd('ocean', /smash/), kw = vis(t, tw - .1, eO + .2);
  if (kw > .001) { c.save(); c.translate(840, 490); c.scale(kw, kw); circle(c, 0, 0, 180); const ig = c.createLinearGradient(0, -180, 0, 120); ig.addColorStop(0, '#22BCF5'); ig.addColorStop(1, '#B4F6FF'); c.fillStyle = ig; c.fill(); c.save(); circle(c, 0, 0, 180); c.clip();
    sunDisc(96, -112, 22, 0, { rays: 0 }); cloudR(20, -96, .3); palmR(128, 150, .42, t);
    ellipse(c, 60, 190, 260, 110); c.fillStyle = '#FFA42E'; c.fill();
    [[30, 70, 40, 120, '#FF7AB8'], [92, 50, 46, 160, '#9D52F0'], [150, 86, 34, 90, '#FFC928']].forEach(([bx, by, bw, bh, col]) => { cap(bx, by + bh / 2, bx, by - bh / 2 + bw / 2, bw, col); for (let k = 0; k < 3; k++) { circle(c, bx, by - bh / 2 + bw / 2 + 6 + k * 34, 8); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); } });
    const wv = fin(t, tw, .9), wx = -190 + 110 * wv; c.beginPath(); c.moveTo(-220, 220); c.lineTo(-220, 30 - 60 * wv); c.quadraticCurveTo(wx - 40, -190 * wv - 10, wx + 90, -110 * wv); c.quadraticCurveTo(wx + 50, -110 * wv - 30, wx + 20, -30 * wv + 20); c.quadraticCurveTo(wx + 90, 110, 220, 130); c.lineTo(220, 220); c.closePath();
    const wg = c.createLinearGradient(0, -160, 0, 200); wg.addColorStop(0, '#5FD4FF'); wg.addColorStop(1, '#1747C2'); c.fillStyle = wg; c.fill();
    for (let i = 0; i < 5; i++) { circle(c, wx - 20 + i * 26, -150 * wv - 4 + Math.sin(i * 1.7) * 14 + 30 * (1 - wv), 13 * wv); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); }
    c.restore(); circle(c, 0, 0, 180); c.lineWidth = 13; c.strokeStyle = '#2A33E0'; c.stroke(); c.restore(); }
}

// ---------- SHOT: day length (the approved preview's gauge shot) ----------
function shotDayLen(t, earthOn = true) {
  space(t); const [x, y, r] = E2;
  if (earthOn) earthR(x, y, r, lonAt(t));
  const sD = S0('day'), eD = SE('day'), tS = Wd('day', /day/), tT = Wd('day', /twelve/), k = ease(clamp((t - tS) / (tT + .15 - tS)));
  pill(540, 215, 'Day length', '#2A33E0', 46, vis(t, sD + .15, eD + 1));
  const kg = vis(t, sD + .3, eD + 1); if (kg > .001) { c.save(); c.translate(540, 480); c.scale(kg, kg); gauge(0, 0, 175, .82 - .55 * k, `${Math.round(24 - 12 * k)} h`); c.restore(); }
  const tL = Wd('day', /sunlight/), tN = Wd('day', /night/), base = Math.atan2(-.55, -.75);
  const ring = (t0, a0, col) => { const p = fin(t, t0, .45); if (p <= 0) return; c.beginPath(); c.arc(x, y, r + 42, a0, a0 + Math.PI * p); c.lineWidth = 24; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); };
  ring(tL - .05, base - Math.PI / 2 + .06, '#FFC42E'); ring(tN - .05, base + Math.PI / 2 + .06, '#7B4BFF');
  pill(225, 880, '6 h day', '#FF8F1F', 44, pop(t, tL)); pill(860, 1170, '6 h night', '#5B2BE8', 44, pop(t, tN));
}
const shotOceanDay = t => t < S0('day') ? shotOcean(t) : shotDayLen(t);

// ---------- SHOT: breakfast on the beach (the Sun races over) -> the next sunrise (Mitts on a round scale) ----------
function sunAngle(t) { const P = Math.PI;
  return kf(t, [[S0('mitts'), 1.2 * P], [Wd('mitts', /breakfast/) - .2, 1.26 * P], [Wd('mitts', /again/) + .25, 2.03 * P], [SE('mitts') + .2, 2.7 * P, u => u], [S0('weight') + 1.4, 3.15 * P, easeOut], [SE('weight'), 3.2 * P]]); }
const donut = (x, y, r) => { circle(c, x, y, r); c.fillStyle = '#E8A350'; c.fill(); c.beginPath(); c.arc(x, y, r * .7, 0, TAU); c.lineWidth = r * .46; c.strokeStyle = '#FF7AB8'; c.stroke();
  c.beginPath(); c.arc(x, y, r * .78, Math.PI * 1.05, Math.PI * 1.5); c.lineWidth = r * .1; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
  [[.6, .3, '#FFFFFF'], [2.2, 1.1, '#6FE8FF'], [3.6, 2.4, '#FFE24A'], [5.1, .2, '#FFFFFF'], [4.3, 1.9, '#9D52F0']].forEach(([a, rot, col]) => { const px = x + Math.cos(a) * r * .7, py = y + Math.sin(a) * r * .7; cap(px - Math.cos(rot) * r * .09, py - Math.sin(rot) * r * .09, px + Math.cos(rot) * r * .09, py + Math.sin(rot) * r * .09, r * .09, col); }); };
function shotBeach(t) {
  const a = sunAngle(t), sx = sunXY(a).x, sWg = S0('weight'), wgt = t >= sWg - .2, hop = fin(t, sWg + .15, .55), sc = pop(t, sWg + .25, .3);
  const u = clamp((a / Math.PI - 1.26) / .77), shock = t < sWg ? clamp((u - .7) / .12) : 1 - fin(t, sWg + .2, .4);
  beach(t, a, { towel: true, top: true, mid: (shade, sun) => {
    // breakfast: a round plate with a donut, a round cup with steam
    ellipse(c, 300, 1648, 100, 26); c.fillStyle = '#F4F1FF'; c.fill(); ellipse(c, 300, 1642, 72, 16); c.fillStyle = '#DDD6FA'; c.fill(); c.save(); c.translate(300, 1622); c.scale(1, .5); donut(0, 0, 52); c.restore();
    c.beginPath(); c.arc(175, 1588, 46, 0, Math.PI); c.closePath(); c.fillStyle = '#FF5A7A'; c.fill(); ellipse(c, 175, 1588, 46, 12); c.fillStyle = '#7A3A1F'; c.fill(); c.beginPath(); c.arc(226, 1602, 20, -1.2, 1.4); c.lineWidth = 11; c.lineCap = 'round'; c.strokeStyle = '#FF5A7A'; c.stroke();
    for (let i = 0; i < 2; i++) { const st = (t * .7 + i * .5) % 1; c.beginPath(); c.moveTo(165 + i * 20, 1570 - st * 90); c.quadraticCurveTo(150 + i * 20, 1540 - st * 90, 170 + i * 20, 1510 - st * 90); c.lineWidth = 8; c.strokeStyle = `rgba(255,255,255,${.55 * Math.sin(st * Math.PI)})`; c.stroke(); }
    if (sc > .001) { c.save(); c.translate(560, 1668); c.scale(sc, sc); ellipse(c, 0, 8, 200, 44); c.fillStyle = '#B9B2F0'; c.fill(); ellipse(c, 0, -6, 200, 42); c.fillStyle = '#EDEAFF'; c.fill(); ellipse(c, 0, -8, 70, 15); c.fillStyle = '#1D3B4C'; c.fill(); c.restore(); }
    const my = (wgt ? 1652 : 1668) - (wgt ? Math.sin(hop * Math.PI) * 150 : 0), mx = wgt ? lerp(500, 560, hop) : 500;
    mittsR({ x: mx, y: my, s: 720, t, sun, light: sun.sx < mx ? -1 : 1, arms: wgt ? { L: .5, R: .5 } : { L: .3 + shock * .9, R: 1.75 - shock * .2 }, eyes: shock > .5 ? 'wide' : (wgt && hop >= 1 ? 'happy' : 'open'), mouth: shock > .5 ? 'o' : 'smile',
      look: t < sWg ? [clamp((sx - 500) / 420, -1, 1), -.9] : [0, -.3], hold: wgt ? null : (hx, hy) => donut(hx + .01, hy - .02, .07) });
    biscuitR({ x: 935, y: 1668, s: 290, t, sun, flip: -1, wag: 1 - shock * .8, tongue: shock < .5 });
  } });
  bubble(560, 560, ['Night', 'AGAIN?!'], vis(t, SE('mitts') - 1.3, sWg + .2), [-.2, 1]);
  if (t >= sWg - .3) {
    const tO = Wd('weight', /outward/), tE = Wd('weight', /equator/), tP = Wd('weight', /percent/), eWg = SE('weight') + 1, kw = vis(t, tO - .5, eWg);
    for (let i = 0; i < 3; i++) { const ph = ((t * 1.4 + i / 3) % 1); c.save(); c.globalAlpha = kw * Math.sin(ph * Math.PI); c.translate(560, 780 - ph * 150);
      c.beginPath(); c.moveTo(-64, 32); c.lineTo(0, -22); c.lineTo(64, 32); c.lineWidth = 24; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.shadowColor = '#F01FB8'; c.shadowBlur = 26; c.stroke(); c.restore(); }
    pill(540, 215, 'At the equator', '#2A33E0', 46, vis(t, tE - .1, eWg));
    const kr = vis(t, tE, eWg), w = (70 - .7 * ease(clamp((t - tE) / Math.max(.4, tP - tE + .3)))).toFixed(1);
    if (kr > .001) { c.save(); c.translate(540, 390); c.scale(kr, kr); rrect(c, -205, -72, 410, 144, 72); c.fillStyle = '#123B4A'; c.fill(); rrect(c, -187, -54, 374, 108, 54); c.fillStyle = '#1F8A5E'; c.fill();
      c.font = '800 84px Outfit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#B8FF6A'; c.shadowColor = '#B8FF6A'; c.shadowBlur = 14; c.fillText(`${w} kg`, 0, 4); c.restore(); }
    pill(850, 545, '−1%', '#F01FB8', 60, pop(t, tP));
  }
}

// ---------- SHOT: the ocean bulge (side view, axis upright; the swelling is exaggerated so you can see it) ----------
const HUR = [-50, 22], EB = [540, 900, 340];
const hpScr = hp => [EB[0] + hp[0] * EB[2], EB[1] + hp[1] * EB[2]];
const bulgeLon = t => 10 - 6 * (t - S0('bulge'));
function shotBulge(t, z = 1, fade = 1) {
  space(t, EB[0], EB[1]);
  const eB = SE('bulge'), lon = bulgeLon(t), tP = Wd('bulge', /pile/), kb = ease(clamp((t - tP + .2) / 1.6)), hs = hpScr(ortho(HUR[0], HUR[1], lon, 0)), [x, y, r] = EB;
  c.save(); c.globalAlpha = fade; c.translate(hs[0], hs[1]); c.scale(z, z); c.translate(-hs[0], -hs[1]);
  c.save(); c.beginPath(); c.ellipse(x, y, r * (1 + .1 * kb), r * (1 - .02 * kb), 0, 0, TAU); c.fillStyle = '#2A78E8'; c.globalAlpha *= .92 * kb; c.fill(); c.restore();
  earthR(x, y, r, lon, { lat0: 0 });
  if (kb > 0) { c.save(); c.translate(x, y); circle(c, 0, 0, r); c.clip();
    c.beginPath(); c.ellipse(0, 0, r * 1.2, r * .27 * kb, 0, 0, TAU); c.fillStyle = `rgba(40,140,240,${.8 * kb})`; c.fill();
    const kn = ease(clamp((t - Wd('bulge', /new/) + .3) / 1.2));
    [-1, 1].forEach(sd => { c.beginPath(); c.ellipse(0, sd * r * .93, r * .45 * kn, r * .13 * kn, 0, 0, TAU); c.fillStyle = '#8ECB38'; c.fill(); c.beginPath(); c.ellipse(0, sd * r * .96, r * .28 * kn, r * .07 * kn, 0, 0, TAU); c.fillStyle = '#DCCF2C'; c.fill(); });
    c.restore(); }
  const ka = vis(t, tP, eB + .5);   // water flows from both poles toward the equator
  if (ka > .001) [[-1.57 + .38, -.2, false], [-1.57 - .38, -Math.PI + .2, true], [1.57 - .38, .2, true], [1.57 + .38, Math.PI - .2, false]].forEach(([a0, a1, ccw], i) => {
    const ph = ease(clamp((t - tP) / .9)), ae = lerp(a0, a1, ph), R2 = r + 62; c.save(); c.translate(x, y); c.globalAlpha *= ka;
    c.beginPath(); c.arc(0, 0, R2, a0, ae, ccw); c.lineWidth = 18; c.lineCap = 'round'; c.strokeStyle = '#7FE0FF'; c.stroke();
    c.translate(Math.cos(ae) * R2, Math.sin(ae) * R2); c.rotate(ae + (ccw ? -1 : 1) * Math.PI / 2); c.beginPath(); c.moveTo(26, 0); c.lineTo(-14, -26); c.lineTo(-14, 26); c.closePath(); c.fillStyle = '#7FE0FF'; c.fill(); c.restore(); });
  if (z <= 1.0001) hurricane(hs[0], hs[1], r * .13, stormRot(t), .95);
  c.restore();
  pill(540, 250, 'Water piles up at the equator', '#2A33E0', 42, vis(t, tP, eB) * fade);
  pill(850, 1010, 'Tropics drown', '#18A8E8', 44, vis(t, Wd('bulge', /drown/), eB) * fade);
  pill(790, 480, 'New land', '#2FAE4A', 44, vis(t, Wd('bulge', /new/), eB) * fade);
}

// ---------- SHOT: the storm from above (the Coriolis force doubles, the hurricane spins up) ----------
const HS = [540, 1000, 450];
function stormRot(t) { return -1.4 * t - 1.6 * ramp(t - Wd('storm', /doubles/), .7); }
function shotStorm(t, heroOn = true) {
  fillBg(['#0A3596', '#1257CC', '#0E46B4', '#0A3596']);
  texFill('#5FB4FF', .16, 1.4); texFill('#062A80', .22, 2.2);
  radial(120, 200, 900, 'rgba(255,255,255,.1)');
  for (let i = 0; i < 30; i++) { const R = rng(300 + i), rho = HS[2] * (1.16 + R() * 1.6), a0 = R() * TAU + stormRot(t) * (.22 + .2 * R()), len = .25 + R() * .45; c.beginPath(); c.arc(HS[0], HS[1], rho, a0, a0 + len); c.lineWidth = 5 + R() * 6; c.lineCap = 'round'; c.strokeStyle = `rgba(140,205,255,${.14 + R() * .14})`; c.stroke(); }
  for (let i = 0; i < 18; i++) { const R = rng(340 + i), rho = HS[2] * (1.14 + R() * 1.15), an = R() * TAU + stormRot(t) * (.5 - .18 * R()), x = HS[0] + Math.cos(an) * rho, y = HS[1] + Math.sin(an) * rho, s = 13 + R() * 20;
    c.fillStyle = 'rgba(8,20,90,.2)'; [[-s, 0, s * .8], [0, -s * .3, s], [s, 0, s * .7]].forEach(([dx, dy, rr]) => { circle(c, x + dx + 9, y + dy + 12, rr); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,.92)'; [[-s, 0, s * .8], [0, -s * .3, s], [s, 0, s * .7]].forEach(([dx, dy, rr]) => { circle(c, x + dx, y + dy, rr); c.fill(); }); }
  radial(HS[0], HS[1], 780, 'rgba(160,220,255,.3)');
  if (heroOn) hurricane(HS[0], HS[1], HS[2], stormRot(t), 1);
  const tD = Wd('storm', /doubles/), eS = SE('storm'), g = ease(clamp((t - tD + .25) / .7));
  pill(540, 215, 'Coriolis force', '#2A33E0', 46, vis(t, S0('storm') + .3, eS + .3));
  const kg = vis(t, S0('storm') + .45, eS + .3); if (kg > .001) { c.save(); c.translate(540, 480); c.scale(kg, kg); gauge(0, 0, 175, .3 + .5 * g, g < .5 ? '1×' : '2×'); c.restore(); }
  pill(540, 1620, 'Storms spin harder', '#F01FB8', 50, vis(t, tD, eS + .3));
}

// ---------- SHOT: satellites (from above the North Pole; the orbit and the Earth are to scale) ----------
const ES = [540, 900, 70];
function shotSat(t) {
  space(t, ES[0], ES[1], { rocks: 0 });
  const [x, y, r] = ES, RO = r * 6.6, sS = S0('sat'), eS = SE('sat'), tH = Wd('sat', /hover/), tD = Wd('sat', /drift/);
  const dt = Math.max(0, t - tH), lonE = 75 - 40 * dt, lonS = 75 - 20 * dt;      // the Earth now turns twice as fast as the satellite orbits
  c.beginPath(); c.arc(x, y, RO, 0, TAU); c.setLineDash([14, 16]); c.lineWidth = 5; c.strokeStyle = 'rgba(160,190,255,.55)'; c.stroke(); c.setLineDash([]);
  earthR(x, y, r, lonE, { lat0: 90 });
  const gp = ortho(-75, 0, lonE, 90), ga = Math.atan2(gp[1], gp[0]), sp = ortho(-75, 0, lonS, 90), sa = Math.atan2(sp[1], sp[0]);
  const sx = x + Math.cos(sa) * RO, sy = y + Math.sin(sa) * RO, gx = x + Math.cos(ga) * r, gy = y + Math.sin(ga) * r;
  c.beginPath(); c.moveTo(gx, gy); c.lineTo(sx, sy); c.setLineDash([10, 12]); c.lineWidth = 4; c.strokeStyle = 'rgba(255,230,120,.8)'; c.stroke(); c.setLineDash([]);
  circle(c, gx, gy, 13); c.fillStyle = '#F0264E'; c.fill(); circle(c, gx, gy, 5); c.fillStyle = '#fff'; c.fill();
  c.save(); c.translate(sx, sy); c.rotate(sa + Math.PI / 2); cap(-120, 0, -52, 0, 46, '#2F5BEA'); cap(52, 0, 120, 0, 46, '#2F5BEA'); [-104, -86, -68, 68, 86, 104].forEach(px => cap(px, -10, px, 10, 9, '#7FB4FF'));
  circle(c, 0, 0, 44); c.fillStyle = '#FFC928'; c.fill(); circle(c, -12, -14, 14); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); cap(0, -40, 0, -64, 8, '#E9E6FF'); circle(c, 0, -68, 12); c.fillStyle = '#E9E6FF'; c.fill(); c.restore();
  pill(540, 215, 'Satellite orbit', '#2A33E0', 46, vis(t, sS + .3, eS + .3));
  pill(540, 320, 'Drifting!', '#F01FB8', 48, vis(t, tD, eS + .3));
  // the night ground (nearest layer): a hill with round trees and a dome house with a lit window; the dish stands on it
  c.save(); c.translate(-driftX(t) * .6, 0);
  const hillP = () => { c.moveTo(-90, 1790); c.quadraticCurveTo(300, 1700, 620, 1760); c.quadraticCurveTo(900, 1810, 1170, 1730); };
  c.beginPath(); c.moveTo(-90, 1900); c.quadraticCurveTo(500, 1640, 1170, 1840); c.lineTo(1170, 1940); c.lineTo(-90, 1940); c.closePath(); c.fillStyle = '#241670'; c.fill();
  c.beginPath(); hillP(); c.lineTo(1170, 1940); c.lineTo(-90, 1940); c.closePath(); c.fillStyle = '#160D52'; c.fill();
  c.save(); c.beginPath(); hillP(); c.lineTo(1170, 1940); c.lineTo(-90, 1940); c.closePath(); c.clip(); texFill('#3A2A9A', .25, 1.3); c.restore();
  c.beginPath(); hillP(); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = 'rgba(150,130,255,.4)'; c.stroke();
  [[80, 1778, 1], [190, 1752, .75], [1030, 1752, 1.1], [945, 1774, .7]].forEach(([x, y, k]) => { cap(x, y, x, y - 60 * k, 14 * k, '#1E1466'); circle(c, x, y - 96 * k, 52 * k); c.fillStyle = '#261A7C'; c.fill(); circle(c, x - 14 * k, y - 110 * k, 24 * k); c.fillStyle = '#34259A'; c.fill(); });
  c.beginPath(); c.arc(360, 1722, 74, Math.PI, 0); c.closePath(); c.fillStyle = '#261A7C'; c.fill(); radial(360, 1690, 60, 'rgba(255,210,110,.45)'); circle(c, 360, 1690, 17); c.fillStyle = '#FFD86A'; c.fill(); cap(408, 1690, 408, 1660, 12, '#261A7C');
  const tG = Wd('sat', /goodbye/), kd = vis(t, tG - .15, eS + .3);
  if (kd > .001) { c.save(); c.translate(790, 1662); c.scale(kd, kd); ellipse(c, 0, 118, 90, 20); c.fillStyle = '#3A2A9A'; c.fill(); cap(0, 20, 0, 110, 26, '#5B2BE8');
    c.save(); c.rotate(-.45); ellipse(c, 0, -30, 130, 96); c.fillStyle = '#B9B2F0'; c.fill(); ellipse(c, 0, -38, 112, 78); c.fillStyle = '#EDEAFF'; c.fill();
    [-1, 1].forEach(sd => { c.beginPath(); c.arc(sd * 36, -38, 16, 1.15 * Math.PI, 1.85 * Math.PI); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = '#2A0A5E'; c.stroke(); }); ellipse(c, 0, -4, 14, 9); c.fillStyle = '#2A0A5E'; c.fill(); c.restore(); c.restore(); }
  c.restore();
  fgLeaves(t, { col: '#0C0838', rib: '#1E1670' });
  bubble(560, 1500, ['No signal'], vis(t, tG + .35, eS + .3), [.3, 1]);
}

// ---------- SHOT: the end (Biscuit's two dinners) ----------
function shotEnd(t) {
  const sE = S0('end'), tD = Wd('end', /dinner/), tT = Wd('end', /twice/);
  beach(t, Math.PI * (1.8 + .03 * clamp((t - sE) / 4)), { top: true, mid: (shade, sun) => {
    mittsR({ x: 330, y: 1668, s: 720, t, sun, light: 1, arms: { L: .3, R: .45 }, eyes: 'open', mouth: 'flat', look: [.9, .6] });
    biscuitR({ x: 720, y: 1640, s: 300, t, sun, flip: -1, wag: 1.3, tongue: true });
    [[590, tD], [850, tT]].forEach(([bx, tt]) => { const k = pop(t, tt, .3); if (k <= .001) return; c.save(); c.translate(bx, 1720); c.scale(k, k);
      for (let i = 0; i < 8; i++) { circle(c, -56 + i * 16, -66 - (i % 3) * 7, 14); c.fillStyle = i % 2 ? '#B5652E' : '#9A5226'; c.fill(); }
      c.beginPath(); c.ellipse(0, -60, 96, 70, 0, 0, Math.PI); c.closePath(); c.fillStyle = '#F0264E'; c.fill(); c.beginPath(); c.ellipse(0, -60, 96, 70, 0, .25, .9); c.lineTo(0, -60); c.closePath(); c.fillStyle = '#FF5A7A'; c.fill(); ellipse(c, 0, -60, 96, 12); c.fillStyle = 'rgba(120,0,40,.35)'; c.fill(); ellipse(c, 0, 14, 80, 12); c.fillStyle = 'rgba(190,84,6,.35)'; c.fill(); c.restore(); });
  } });
  pill(540, 215, 'Dinner ×2', '#FF8F1F', 52, pop(t, tT));
  bubble(820, 1230, ['Yum.'], pop(t, SE('end') - 1.7, .3), [-.2, 1]);
}

// bloom is strong in the dark space shots and gentle under the bright daytime skies; it eases across scene changes
const BLv = id => ['wind', 'mitts', 'weight', 'end'].includes(id) ? .14 : .34;
const bloomAt = t => { let v = BLv(TL.scenes[0].id); for (let i = 1; i < TL.scenes.length; i++) v = lerp(v, BLv(TL.scenes[i].id), ease(clamp((t - TL.scenes[i].start + .3) / .6))); return v; };
// ---------- compositor: every join is one of the kit's smooth transitions ----------
function renderFrame(f) {
  const t = f / FPS; resetCtx();
  const z0 = S0('today') - .32, i0 = SE('switch') - .6, p0 = S0('ocean') - .4, i1 = SE('day') - .62, p1 = S0('bulge') - .4, z1 = S0('storm') - .35, i2 = SE('storm') - .55, i3 = SE('sat') - .55;
  if (t < z0) shotTitle(t);
  else if (t < z0 + .62) zoomThrough(t, z0, .62, { a: (z, fade) => shotTitle(t, z, fade), b: () => shotSpin(t, false), hero: (x, y, r) => earthR(x, y, r, lonAt(t)), from: [540, 640, 165], to: E2 });
  else if (t < i0) shotSpin(t);
  else if (t < p0) insetGrow(t, { t0: i0, t1: i0 + .3, t2: S0('wind') + .35, at: [540, 820], zoom: 1.1, under: () => shotSpin(Math.min(t, SE('switch') + .3)), inside: () => shotWind(t) });
  else if (t < p0 + .8) pan(t, p0, .8, () => shotWind(t), () => shotOcean(t), -1);
  else if (t < i1) shotOceanDay(t);
  else if (t < S0('mitts') + .4) insetGrow(t, { t0: i1, t1: i1 + .3, t2: S0('mitts') + .38, at: [560, 760], under: () => shotDayLen(Math.min(t, SE('day') + .4)), inside: () => shotBeach(t) });
  else if (t < p1) shotBeach(t);
  else if (t < p1 + .8) pan(t, p1, .8, () => shotBeach(t), () => shotBulge(t), -1);
  else if (t < z1) shotBulge(t);
  else if (t < z1 + .7) { const hs = hpScr(ortho(HUR[0], HUR[1], bulgeLon(t), 0));
    zoomThrough(t, z1, .7, { a: (z, fade) => shotBulge(t, z, fade), b: () => shotStorm(t, false), hero: (x, y, r) => hurricane(x, y, r, stormRot(t)), from: [hs[0], hs[1], EB[2] * .13], to: HS, zoom: 4 }); }
  else if (t < i2) shotStorm(t);
  else if (t < S0('sat') + .4) insetGrow(t, { t0: i2, t1: i2 + .3, t2: S0('sat') + .38, at: [540, 1000], under: () => shotStorm(Math.min(t, SE('storm') + .3)), inside: () => shotSat(t), ring: '#F01FB8' });
  else if (t < i3) shotSat(t);
  else insetGrow(t, { t0: i3, t1: i3 + .3, t2: S0('end') + .38, at: [540, 900], under: () => shotSat(Math.min(t, SE('sat') + .3)), inside: () => shotEnd(t) });
  resetCtx(); postFx(t, { bloom: bloomAt(t), vig: lerp(.42, .26, (.34 - bloomAt(t)) / .2) }); captions(t, S0('today'));
}
