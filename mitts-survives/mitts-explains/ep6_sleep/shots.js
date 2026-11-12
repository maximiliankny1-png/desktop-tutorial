// Mitts Explains Ep 6: "What happens to your body when you stop sleeping?" (landscape 1920x1080, V2 + detail pass, the user's voice)
// Plan: PLAN.md. Everything is drawn directly in frame pixels (W x H); worlds use the kit's landscape versions.
const Wd = (id, re, n) => { const v = WT(id, re, n); if (v > 1e8) console.error('no word', id, String(re)); return v; };
const LT = (id, i) => { const s = SC(id); return s.lines[Math.min(i, s.lines.length - 1)].start; };
const num = v => Math.round(v).toLocaleString('en');
// pills/bubbles in landscape are already 16% bigger in the kit
const LAMP = [1430, 470], WIN = [520, 330, 190];
function room(t, o = {}) { const day = o.day || 0;
  // wall: deep night indigo, warmer near the lamp
  fillBg([mixK('#1C1650', '#6A8AE8', day), mixK('#2A1F6E', '#8AA8F0', day), mixK('#31257A', '#A8C0F4', day)]);
  radial(LAMP[0], LAMP[1] + 40, 900, 'rgba(255,170,90,.32)');
  c.save(); c.beginPath(); c.rect(0, 0, W, 760); c.clip();
  for (let y = 40; y < 760; y += 64) for (let x = (y / 64 % 2) * 40; x < W; x += 80) { circle(c, x, y, 5); c.fillStyle = 'rgba(160,140,255,.08)'; c.fill(); }
  texFill('#0A0630', .2, 1.2); c.restore();
  // round window: night sky with the Moon and stars, a far city skyline, frame and sill
  const [wx, wy, wr] = WIN; c.save(); circle(c, wx, wy, wr); c.clip();
  fillBg([mixK('#0B0A3E', '#1FB8F0', day), mixK('#1B1068', '#7FDAFF', day), mixK('#3A1E7A', '#FFD8A0', day)]); starField(t, 1 - day);
  if (day > .5) sunDisc(wx - 60, wy + 60, 40, .2, { rays: 0 }); else { sunDisc(wx + 80, wy - 70, 34, 0, { rays: 0 }); circle(c, wx + 80, wy - 70, 34); c.fillStyle = '#EDEBFF'; c.fill(); circle(c, wx + 92, wy - 78, 30); c.fillStyle = '#3A2A8A'; c.fill(); }
  for (let i = 0; i < 12; i++) { const R = rng(70 + i), bx = wx - wr + i * 34, bh = 40 + R() * 90; cap(bx, wy + wr, bx, wy + wr - bh, 26, '#120C40'); if (R() < .7) for (let k = 0; k < 3; k++) { circle(c, bx - 4 + (k % 2) * 8, wy + wr - bh + 18 + k * 20, 3); c.fillStyle = `rgba(255,220,130,${.5 + R() * .5})`; c.fill(); } }
  c.restore();
  circle(c, wx, wy, wr); c.lineWidth = 26; c.strokeStyle = '#4A3FA8'; c.stroke(); circle(c, wx, wy, wr - 12); c.lineWidth = 6; c.strokeStyle = '#6E62D0'; c.stroke();
  cap(wx - wr + 10, wy, wx + wr - 10, wy, 12, '#4A3FA8'); cap(wx, wy - wr + 10, wx, wy + wr - 10, 12, '#4A3FA8');
  cap(wx - wr - 40, wy + wr + 18, wx + wr + 40, wy + wr + 18, 30, '#5B4FC0'); cap(wx - wr - 40, wy + wr + 10, wx + wr + 40, wy + wr + 10, 8, '#7A6EE0');
  // moonlight shaft falling across the room toward the bed
  c.save(); c.globalCompositeOperation = 'screen'; c.beginPath(); c.moveTo(wx - wr * .6, wy + wr * .5); c.lineTo(wx + wr * .7, wy + wr * .6); c.lineTo(1250, 1080); c.lineTo(560, 1080); c.closePath();
  const sg = c.createLinearGradient(0, wy, 0, 1080); sg.addColorStop(0, 'rgba(150,170,255,.22)'); sg.addColorStop(1, 'rgba(150,170,255,0)'); c.fillStyle = sg; c.fill(); c.restore();
  // shelf: a rounded plank with books (capsules), a round plant pot and a little trophy-free globe
  cap(1680, 300, 1900, 300, 18, '#5A3F9A'); [[1700, '#F0264E', 78], [1726, '#FFC42E', 92], [1750, '#2A9BF0', 70], [1772, '#4CD964', 86]].forEach(([x, col, h]) => { cap(x, 290, x, 290 - h, 22, col); cap(x - 4, 284, x - 4, 296 - h, 5, 'rgba(255,255,255,.3)'); });
  c.beginPath(); c.ellipse(1850, 270, 30, 26, 0, 0, Math.PI); c.closePath(); c.fillStyle = '#E0562E'; c.fill(); [[-.6, 70], [0, 84], [.6, 66], [-.25, 60], [.3, 74]].forEach(([a, l], i) => leafR(1850, 262, l, 18, a, i % 2 ? '#1FA83E' : '#27B845', '#137A3A'));
  // wall clock: 3:14 a.m.
  const [cx, cy, cr] = [1010, 220, 92]; circle(c, cx + 6, cy + 8, cr); c.fillStyle = 'rgba(10,6,40,.35)'; c.fill(); circle(c, cx, cy, cr); c.fillStyle = '#F4F1FF'; c.fill(); circle(c, cx, cy, cr); c.lineWidth = 14; c.strokeStyle = '#F01FB8'; c.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cap(cx + Math.cos(a) * cr * .74, cy + Math.sin(a) * cr * .74, cx + Math.cos(a) * cr * .82, cy + Math.sin(a) * cr * .82, i % 3 ? 4 : 8, '#2A0A5E'); }
  const hA = (3 + 14 / 60) / 12 * TAU - Math.PI / 2, mA = 14 / 60 * TAU - Math.PI / 2 + t * .02, sA = t * 1.05 - Math.PI / 2;
  cap(cx, cy, cx + Math.cos(hA) * cr * .45, cy + Math.sin(hA) * cr * .45, 12, '#2A0A5E'); cap(cx, cy, cx + Math.cos(mA) * cr * .66, cy + Math.sin(mA) * cr * .66, 8, '#2A0A5E'); cap(cx, cy, cx + Math.cos(sA) * cr * .7, cy + Math.sin(sA) * cr * .7, 3, '#F0264E'); circle(c, cx, cy, 9); c.fillStyle = '#F0264E'; c.fill();
  // floor + rug
  c.beginPath(); c.moveTo(0, 760); c.lineTo(W, 760); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); const fg = c.createLinearGradient(0, 760, 0, H); fg.addColorStop(0, '#3A2A70'); fg.addColorStop(1, '#22184E'); c.fillStyle = fg; c.fill();
  c.save(); c.beginPath(); c.rect(0, 760, W, 320); c.clip(); for (let i = 0; i < 9; i++) cap(-40, 790 + i * 34, W + 40, 790 + i * 34, 3, 'rgba(10,6,40,.25)'); texFill('#0A0630', .2, 1); c.restore();
  cap(0, 762, W, 762, 10, '#4A3A90');
  ellipse(c, 900, 960, 620, 92); c.fillStyle = '#5B2BE8'; c.fill(); ellipse(c, 900, 956, 560, 74); c.fillStyle = '#7A4BFF'; c.fill(); c.beginPath(); c.ellipse(900, 956, 470, 56, 0, 0, TAU); c.lineWidth = 10; c.strokeStyle = '#B59BFF'; c.stroke();
  // lamp: a round shade on a capsule stem; warm light cone and a light pool on the floor
  if (o.lamp !== 0) radial(LAMP[0], LAMP[1] + 30, 420, 'rgba(255,200,120,.35)');
  if (o.lamp !== 'none') {   // lamp: 'none' leaves it out (debt scene)
  c.save(); c.globalCompositeOperation = 'screen'; c.beginPath(); c.moveTo(LAMP[0] - 70, LAMP[1] + 40); c.lineTo(LAMP[0] + 70, LAMP[1] + 40); c.lineTo(LAMP[0] + 260, 900); c.lineTo(LAMP[0] - 260, 900); c.closePath();
  const lg = c.createLinearGradient(0, LAMP[1], 0, 900); lg.addColorStop(0, 'rgba(255,200,120,.28)'); lg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = lg; c.fill(); c.restore();
  ellipse(c, LAMP[0], 930, 300, 46); c.fillStyle = 'rgba(255,190,110,.18)'; c.fill();
  cap(LAMP[0], LAMP[1] + 30, LAMP[0], 900, 14, '#2A1F6E'); ellipse(c, LAMP[0], 905, 70, 16); c.fillStyle = '#2A1F6E'; c.fill();
  c.beginPath(); c.moveTo(LAMP[0] - 60, LAMP[1] - 60); c.quadraticCurveTo(LAMP[0], LAMP[1] - 84, LAMP[0] + 60, LAMP[1] - 60); c.lineTo(LAMP[0] + 96, LAMP[1] + 40); c.quadraticCurveTo(LAMP[0], LAMP[1] + 62, LAMP[0] - 96, LAMP[1] + 40); c.closePath(); c.fillStyle = '#FFB85A'; c.fill();
  ellipse(c, LAMP[0], LAMP[1] + 44, 92, 16); c.fillStyle = '#FFF0C0'; c.fill(); glow(c, LAMP[0], LAMP[1] + 50, 120, 'rgba(255,240,200,.7)'); }
}
function bed(t) {
  // headboard (rounded), frame, mattress, a wavy duvet with folds and a lit edge, two round pillows
  c.beginPath(); c.moveTo(380, 860); c.lineTo(380, 520); c.quadraticCurveTo(380, 440, 470, 440); c.lineTo(560, 440); c.quadraticCurveTo(640, 440, 640, 520); c.lineTo(640, 860); c.closePath(); c.fillStyle = '#4A2FA8'; c.fill();
  c.beginPath(); c.moveTo(410, 840); c.lineTo(410, 530); c.quadraticCurveTo(410, 470, 480, 470); c.lineTo(550, 470); c.quadraticCurveTo(610, 470, 610, 530); c.lineTo(610, 840); c.closePath(); c.fillStyle = '#5B3FC0'; c.fill();
  cap(400, 880, 1240, 880, 70, '#3A2490'); cap(420, 820, 1220, 820, 80, '#EDE8FF');
  [[520, 690], [600, 700]].forEach(([x, y], i) => { ellipse(c, x, y, 90, 56, -.15); c.fillStyle = i ? '#FFE3F0' : '#F4EFFF'; c.fill(); ellipse(c, x - 20, y - 18, 40, 16, -.15); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); });
  c.beginPath(); c.moveTo(560, 760); c.bezierCurveTo(700, 700, 900, 760, 1000, 730); c.bezierCurveTo(1120, 700, 1220, 760, 1250, 800); c.lineTo(1250, 870); c.bezierCurveTo(1000, 900, 700, 890, 560, 870); c.closePath(); c.fillStyle = '#FF8F1F'; c.fill();
  c.save(); c.clip(); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(620 + i * 130, 750); c.quadraticCurveTo(650 + i * 130, 810, 610 + i * 130, 880); c.lineWidth = 12; c.strokeStyle = 'rgba(180,80,10,.35)'; c.stroke(); }
  for (let y = 770; y < 880; y += 34) for (let x = 600; x < 1250; x += 60) { circle(c, x + (y % 2) * 30, y, 6); c.fillStyle = 'rgba(255,220,150,.45)'; c.fill(); } c.restore();
  c.beginPath(); c.moveTo(560, 762); c.bezierCurveTo(700, 702, 900, 762, 1000, 732); c.bezierCurveTo(1120, 702, 1220, 762, 1250, 802); c.lineWidth = 8; c.strokeStyle = '#FFC27A'; c.stroke();
}
function mugs(t) {   // the growing pile of coffee mugs on a round bedside table
  ellipse(c, 1180, 900, 120, 24); c.fillStyle = 'rgba(10,6,40,.35)'; c.fill(); cap(1180, 900, 1180, 720, 24, '#4A3A90'); ellipse(c, 1180, 715, 130, 30); c.fillStyle = '#6E5AD0'; c.fill(); ellipse(c, 1180, 708, 130, 26); c.fillStyle = '#8A78E8'; c.fill();
  const M = [[1110, 700, '#F0264E'], [1180, 700, '#2A9BF0'], [1250, 702, '#FFC42E'], [1145, 640, '#4CD964'], [1215, 642, '#FF7AB8'], [1180, 582, '#FF8F1F']];
  M.forEach(([x, y, col], i) => { c.beginPath(); c.arc(x + 32, y - 30, 16, -1.2, 1.4); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); cap(x, y - 52, x, y - 8, 56, col); ellipse(c, x, y - 58, 28, 8); c.fillStyle = '#5A2A10'; c.fill(); cap(x - 16, y - 46, x - 16, y - 18, 6, 'rgba(255,255,255,.35)'); });
  for (let i = 0; i < 2; i++) { const st = (t * .5 + i * .5) % 1; c.beginPath(); c.moveTo(1176 + i * 14, 520 - st * 80); c.quadraticCurveTo(1160 + i * 14, 490 - st * 80, 1180 + i * 14, 460 - st * 80); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = `rgba(255,255,255,${.5 * Math.sin(st * Math.PI)})`; c.stroke(); }
}
function basket(t) {   // Biscuit asleep in a round basket, snoring
  const bx = 1640, by = 960; ellipse(c, bx, by + 6, 190, 34); c.fillStyle = 'rgba(10,6,40,.4)'; c.fill();
  c.beginPath(); c.ellipse(bx, by - 30, 180, 80, 0, 0, Math.PI); c.closePath(); c.fillStyle = '#C97F34'; c.fill(); for (let i = -4; i <= 4; i++) cap(bx + i * 38, by - 28, bx + i * 34, by + 40, 6, 'rgba(120,60,10,.35)');
  ellipse(c, bx, by - 34, 170, 40); c.fillStyle = '#5B2BE8'; c.fill();
  // curled-up Biscuit: body blob, tail around, head resting, closed eyes
  ellipse(c, bx - 10, by - 70, 120, 56); c.fillStyle = '#D58A3C'; c.fill(); ellipse(c, bx - 40, by - 90, 70, 26); c.fillStyle = 'rgba(255,200,130,.3)'; c.fill();
  cap(bx - 110, by - 50, bx - 40, by - 30, 26, '#A8591E'); circle(c, bx - 40, by - 30, 13); c.fillStyle = '#F7D9A8'; c.fill();
  circle(c, bx + 80, by - 74, 52); c.fillStyle = '#D58A3C'; c.fill(); ellipse(c, bx + 116, by - 62, 30, 22); c.fillStyle = '#F7D9A8'; c.fill(); ellipse(c, bx + 138, by - 64, 10, 8); c.fillStyle = '#2A0A5E'; c.fill();
  cap(bx + 60, by - 108, bx + 30, by - 50, 30, '#8A4A1E'); ellipse(c, bx + 52, by - 34, 26, 8, -.6); c.fillStyle = '#F0264E'; c.fill(); circle(c, bx + 62, by - 26, 8); c.fillStyle = '#FFC928'; c.fill();
  [[bx + 80, by - 80], [bx + 104, by - 84]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 9, .15 * Math.PI, .85 * Math.PI); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#2A0A5E'; c.stroke(); });
  const br = 1 + .03 * Math.sin(t * 2.4); c.save(); c.translate(bx - 10, by - 70); c.scale(br, br); c.restore();
  ['Z', 'z', 'z'].forEach((ch, i) => { const ph = (t * .4 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(ph * Math.PI); c.font = `800 ${46 - i * 8}px Outfit`; c.fillStyle = '#C9B8FF'; c.textAlign = 'center'; c.fillText(ch, bx + 150 + ph * 50 + i * 10, by - 150 - ph * 120 - i * 26); c.restore(); });
}
// ---------- shared pieces ----------
function zzz(x, y, t, a = 1, s = 1) { ['Z', 'z', 'z'].forEach((ch, i) => { const ph = (t * .4 + i / 3) % 1; c.save(); c.globalAlpha = a * Math.sin(ph * Math.PI); c.font = `800 ${(46 - i * 8) * s}px Outfit`; c.fillStyle = '#C9B8FF'; c.textAlign = 'center'; c.fillText(ch, x + ph * 50 * s + i * 10, y - ph * 120 * s - i * 26 * s); c.restore(); }); }
// Mitts lying asleep in the bed: head on the pillow, the duvet over him
function sleepingMitts(t, o = {}) {
  c.save(); c.translate(560, 700); c.rotate(-1.45 + (o.face ? .3 : 0)); mittsR({ x: 0, y: 0, s: 440, t, eyes: o.eyes || 'shut', mouth: o.mouth || 'flat', noShadow: true, look: o.look || [0, 0], arms: { L: .2, R: .2 } }); c.restore();
  c.beginPath(); c.moveTo(500, 750); c.bezierCurveTo(700, 680, 900, 740, 1000, 712); c.bezierCurveTo(1120, 690, 1220, 750, 1250, 800); c.lineTo(1250, 870); c.bezierCurveTo(1000, 900, 700, 890, 500, 870); c.closePath(); c.fillStyle = '#FF8F1F'; c.fill();
  c.save(); c.clip(); for (let y = 740; y < 880; y += 34) for (let x = 520; x < 1250; x += 60) { circle(c, x + (y % 2) * 30, y + Math.sin(t * 1.4) * 3, 6); c.fillStyle = 'rgba(255,220,150,.45)'; c.fill(); } c.restore();
}
function bedroom(t, o = {}) { room(t, o); bed(t); if (o.mugs !== 0) mugs(t); }
// a brain seen from the side (front = right): two tones of rounded folds, cerebellum, brainstem. glow: {scn, hippo, all}
function brainR(x, y, r, t, o = {}) { c.save(); c.translate(x, y);
  glow(c, 0, 0, r * 1.6, 'rgba(255,120,200,.3)');
  cap(-r * .2, r * .45, -r * .1, r * 1.05, r * .22, '#E86AA8'); ellipse(c, -r * .62, r * .42, r * .36, r * .24); c.fillStyle = '#E86AA8'; c.fill();
  ellipse(c, 0, 0, r, r * .72); c.fillStyle = '#FF8AC0'; c.fill();
  c.save(); ellipse(c, 0, 0, r, r * .72); c.clip(); for (let i = 0; i < 26; i++) { const R = rng(60 + i), a = R() * TAU, d = Math.sqrt(R()) * r * .9; c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d * .72, r * (.12 + R() * .12), a, a + 2.4); c.lineWidth = r * .045; c.lineCap = 'round'; c.strokeStyle = 'rgba(200,60,130,.5)'; c.stroke(); }
  ellipse(c, -r * .2, -r * .3, r * .6, r * .24, -.2); c.fillStyle = 'rgba(255,255,255,.18)'; c.fill(); c.restore();
  for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-r * .62, r * .42, r * (.08 + i * .06), Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = r * .03; c.strokeStyle = 'rgba(160,40,100,.45)'; c.stroke(); }
  if (o.scn) { const k = o.scn; glow(c, r * .25, r * .28, r * .35 * k, 'rgba(255,240,120,.9)'); circle(c, r * .25, r * .28, r * .06 * k); c.fillStyle = '#FFF6B0'; c.fill(); }
  if (o.hippo) { const k = o.hippo; glow(c, -r * .05, r * .2, r * .35 * k, 'rgba(120,230,255,.8)'); ellipse(c, -r * .05, r * .2, r * .16 * k, r * .07 * k, .4); c.fillStyle = '#B8F4FF'; c.fill(); }
  c.restore(); }
function molecule(x, y, s, kind, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const col = kind === 'aden' ? ['#FFE24A', '#E8B020'] : kind === 'caf' ? ['#B8783A', '#8A5222'] : ['#C9B8FF', '#9A86F0'];
  [[-14, 0, 14], [10, -9, 12], [12, 12, 11]].forEach(([dx, dy, r]) => { circle(c, dx, dy, r); c.fillStyle = col[0]; c.fill(); circle(c, dx - r * .3, dy - r * .3, r * .35); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); });
  cap(-14, 0, 10, -9, 6, col[1]); cap(10, -9, 12, 12, 6, col[1]); c.restore(); }
function germ(x, y, s, t, col = '#7FD84A') { c.save(); c.translate(x, y + Math.sin(t * 4 + x) * 6); c.scale(s, s); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t; cap(Math.cos(a) * 30, Math.sin(a) * 30, Math.cos(a) * 46, Math.sin(a) * 46, 8, col); circle(c, Math.cos(a) * 48, Math.sin(a) * 48, 7); c.fillStyle = col; c.fill(); }
  circle(c, 0, 0, 34); c.fillStyle = col; c.fill(); circle(c, -10, -8, 9); circle(c, 12, -8, 9); c.fillStyle = '#fff'; c.fill(); circle(c, -8, -7, 4.5); circle(c, 14, -7, 4.5); c.fillStyle = '#1A1050'; c.fill(); c.beginPath(); c.arc(2, 8, 10, .2, Math.PI - .2); c.lineWidth = 4; c.strokeStyle = '#1A1050'; c.stroke(); c.restore(); }
// a day/night dial: half day sky with a Sun, half night with a Moon, turning; o.shift (hours) rotates it
function dayDial(x, y, r, t, o = {}) { c.save(); c.translate(x, y); c.rotate((o.ang || 0)); c.beginPath(); c.arc(0, 0, r, Math.PI, 0); c.closePath(); c.fillStyle = '#2FB8F0'; c.fill(); c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.closePath(); c.fillStyle = '#1A1260'; c.fill();
  circle(c, 0, -r * .6, r * .16); c.fillStyle = '#FFD23A'; c.fill(); circle(c, 0, r * .6, r * .14); c.fillStyle = '#EDEBFF'; c.fill(); circle(c, r * .05, r * .56, r * .12); c.fillStyle = '#1A1260'; c.fill();
  for (let i = 0; i < 6; i++) { const R = rng(i + 3); circle(c, (R() - .5) * r * 1.4, r * (.2 + R() * .6), 3); c.fillStyle = '#fff'; c.fill(); } c.restore();
  circle(c, x, y, r); c.lineWidth = 14; c.strokeStyle = '#EDEAFF'; c.stroke(); c.beginPath(); c.moveTo(x, y - r - 30); c.lineTo(x - 18, y - r - 58); c.lineTo(x + 18, y - r - 58); c.closePath(); c.fillStyle = '#F01FB8'; c.fill(); }

// ================= SCENES =================
function shotTitle(t, z = 1, fade = 1) {
  space(t, 960, 470, { sun: 0, glow: 0, rocks: 0 }); radial(960, 470, 700, 'rgba(160,80,255,.45)'); radial(960, 470, 380, 'rgba(255,120,220,.3)');
  const fl = Math.sin(t * 2) * 5; c.save(); c.globalAlpha = fade; c.translate(960, 470); c.scale(z, z); c.translate(-960, -470);
  gradText('Stop sleeping?', 960, 150 + fl, 90, ['#3BE4FF', '#57F5A8'], 9, '#1E3FC8', 800, pop(t, .1), false); c.restore();
  if (z <= 1.0001) { const sh = Math.sin(t * 40) * (t % 2 < .5 ? 6 : 0); c.save(); c.translate(960 + sh, 450); radial(0, 0, 260, 'rgba(255,90,200,.5)');
    [-1, 1].forEach(sd => { circle(c, sd * 120, -150, 62); c.fillStyle = '#FFC42E'; c.fill(); }); cap(-60, 160, -100, 210, 26, '#C81E8A'); cap(60, 160, 100, 210, 26, '#C81E8A');
    circle(c, 0, 0, 200); c.fillStyle = '#F01FB8'; c.fill(); circle(c, 0, 0, 165); c.fillStyle = '#F4F1FF'; c.fill();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cap(Math.cos(a) * 130, Math.sin(a) * 130, Math.cos(a) * 145, Math.sin(a) * 145, i % 3 ? 6 : 12, '#2A0A5E'); }
    cap(0, 0, Math.cos(-1.1) * 90, Math.sin(-1.1) * 90, 16, '#2A0A5E'); cap(0, 0, Math.cos(-.3 + t * .5) * 120, Math.sin(-.3 + t * .5) * 120, 10, '#2A0A5E'); circle(c, 0, 0, 14); c.fillStyle = '#F0264E'; c.fill(); ellipse(c, -80, -110, 50, 20, -.6); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.restore(); }
  c.save(); c.globalAlpha = fade; c.translate(960, 470); c.scale(z, z); c.translate(-960, -470); gradText('SLEEP', 960, 770 - fl * .5, 260, ['#FFE84A', '#FF8A2A', '#F02AC8'], 18, '#5A1AA8', 800, pop(t, .25)); c.restore();
}
function shotIntro(t) { const l = i => LT('intro', i); bedroom(t);
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip(); mittsR({ x: 760, y: 900, s: 560, t, light: 1, eyes: t >= l(1) ? 'happy' : 'open', mouth: 'smile', look: [.3, .1], arms: { L: .35, R: 1.5 }, hold: (hx, hy) => { c.save(); c.translate(hx + .02, hy - .03); cap(0, -.05, 0, .03, .1, '#2A9BF0'); ellipse(c, 0, -.075, .05, .014); c.fillStyle = '#5A2A10'; c.fill(); c.restore(); } }); c.restore();
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore();
  basket(t); fgLeaves(t, { col: '#120C40', rib: '#2A1F6E' });
  pill(1300, 110, 'Hours awake: 0', '#2A33E0', 40, pop(t, S0('intro') + .4)); bubble(860, 360, ['Sleep is a', 'waste of time.'], vis(t, l(0) + .4, l(2)), [-.25, 1]);
  bubble(1640, 760, ['…'], pop(t, l(2) + .2), [.2, 1]); }
function lifeRing(x, y, r, k) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = r * .35; c.strokeStyle = '#3A9AF5'; c.stroke(); c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU / 3 * k); c.lineWidth = r * .35; c.strokeStyle = '#1A1260'; c.stroke(); if (k > .9) { circle(c, x + Math.cos(-Math.PI / 2 + TAU / 6) * r, y + Math.sin(-Math.PI / 2 + TAU / 6) * r, r * .1); c.fillStyle = '#FFF6B0'; c.fill(); } }
function fly(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); ellipse(c, -20, -30, 30, 16, -.5); ellipse(c, 20, -30, 30, 16, .5); c.fillStyle = 'rgba(220,240,255,.7)'; c.fill(); ellipse(c, 0, 0, 34, 24); c.fillStyle = '#5A3A2A'; c.fill(); circle(c, 30, -6, 18); c.fill(); circle(c, 38, -10, 9); c.fillStyle = '#F0264E'; c.fill(); c.beginPath(); c.arc(38, -10, 6, .2, Math.PI - .2); c.lineWidth = 3; c.strokeStyle = '#2A0A5E'; c.stroke(); c.restore(); }
function jelly(x, y, s, t) { c.save(); c.translate(x, y + Math.sin(t * 1.5) * 10); c.scale(s, s); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-40 + i * 20, 10); c.quadraticCurveTo(-50 + i * 20 + Math.sin(t * 2 + i) * 10, 80, -40 + i * 20, 140); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,150,220,.7)'; c.stroke(); }
  c.beginPath(); c.arc(0, 10, 60, Math.PI, 0); c.closePath(); c.fillStyle = 'rgba(255,140,220,.85)'; c.fill(); ellipse(c, -20, -20, 20, 10, -.4); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); [-1, 1].forEach(sd => { c.beginPath(); c.arc(sd * 18, -6, 7, .15 * Math.PI, .85 * Math.PI); c.lineWidth = 4; c.strokeStyle = '#5A1A6A'; c.stroke(); }); c.restore(); }
function shotWhy(t) { const l = i => LT('why', i), e = SE('why'); space(t, 960, 520);
  const k0 = vis(t, l(0), l(2)); if (k0 > .001) { c.save(); c.translate(960, 520); c.scale(k0, k0); lifeRing(0, 0, 240, ease(clamp((t - l(0) - .5) / 1.5))); c.restore(); pill(960, 110, '~30 years asleep', '#5B2BE8', 44, k0); }
  const k1 = vis(t, l(2), e + .3); if (k1 > .001) { c.save(); c.translate(620, 520); c.scale(k1, k1); fly(0, 0, 2.2, t); c.restore(); zzz(700, 400, t, k1); c.save(); c.translate(1300, 480); c.scale(k1, k1); jelly(0, 0, 2, t); c.restore(); zzz(1380, 360, t, k1);
    pill(620, 760, 'Fruit flies', '#FF8F1F', 40, k1); pill(1300, 820, 'Jellyfish', '#F01FB8', 40, k1); }
  pill(960, 110, 'Too risky to be optional', '#F0264E', 44, vis(t, l(3), e + .3)); }
function shotForces(t) { const l = i => LT('forces', i), e = SE('forces'); space(t, 960, 520);
  brainR(760, 520, 300, t, { scn: fin(t, l(1), .6) });
  if (t >= l(1) && t < l(3)) { pill(1000, 210, 'Body clock', '#FF8F1F', 40, pop(t, l(1) + .4)); dayDial(1450, 470, 170, t, { ang: t * .3 }); }
  if (t >= l(2) && t < l(3)) { for (let i = 0; i < 6; i++) molecule(1300 + Math.cos(t + i) * 220, 760 + Math.sin(t * 1.3 + i) * 60, 1.4, 'mel', t + i); pill(1450, 900, 'Melatonin', '#5B2BE8', 38, pop(t, Wd('forces', /melatonin/))); }
  if (t >= l(3)) { const fill = ease(clamp((t - l(3) - .3) / (e - l(3) - 1))); c.save(); c.translate(1450, 520); circle(c, 0, 0, 210); c.fillStyle = 'rgba(200,220,255,.25)'; c.fill(); c.save(); circle(c, 0, 0, 196); c.clip(); c.fillStyle = 'rgba(255,226,74,.55)'; c.fillRect(-210, 196 - 392 * fill, 420, 400); for (let i = 0; i < 18 * fill; i++) { const R = rng(i + 9); molecule((R() - .5) * 300, 160 - R() * 360 * fill, 1.2, 'aden', R() * 6 + t); } c.restore(); cap(-60, -210, 60, -210, 40, '#EDEAFF'); c.restore();
    pill(1450, 180, 'Adenosine', '#FFB020', 44, pop(t, Wd('forces', /adenosine/)), '#3A2400'); pill(1450, 860, 'Sleep pressure', '#F01FB8', 40, pop(t, l(3) + 1.2)); } }
function shotCoffee(t) { const l = i => LT('coffee', i), e = SE('coffee'); fillBg(['#3A0A40', '#6A1A6A', '#8A2A70']); texFill('#FFB0E0', .1, 1.2); radial(960, 540, 700, 'rgba(255,120,200,.3)');
  const T = (x, y, r, rot) => { c.save(); c.translate(x, y); c.rotate(rot); ellipse(c, 0, 0, r * 1.4, r); c.fillStyle = '#FF8AC0'; c.fill(); c.save(); ellipse(c, 0, 0, r * 1.4, r); c.clip(); texFill('#C0306A', .2, 1); c.restore(); c.restore(); };
  T(960, -60, 300, 0); T(960, 1140, 300, 0);
  const caf = fin(t, l(1), .8), crash = fin(t, l(3), .8);
  for (let i = 0; i < 5; i++) { const x = 720 + i * 120, y = 880; c.beginPath(); c.arc(x, y, 34, Math.PI, 0); c.lineWidth = 14; c.strokeStyle = '#F01FB8'; c.stroke(); const blocked = caf > (i + 1) / 6 && crash < .5; if (blocked) molecule(x, y - 16, 1.3, 'caf'); }
  for (let i = 0; i < 10; i++) { const R = rng(70 + i), ph = (t * .4 + R()) % 1, x = 650 + R() * 620, y = 300 + ph * 520 + (crash > .5 ? 0 : 0); molecule(x, y, 1.2, 'aden', t * (1 + R())); }
  pill(960, 110, 'Adenosine docks', '#FFB020', 42, vis(t, S0('coffee') + .3, l(1)), '#3A2400'); pill(960, 110, 'Caffeine blocks it', '#B8783A', 42, vis(t, l(1) + .3, l(3)));
  pill(960, 110, 'Then: the crash', '#F0264E', 46, pop(t, l(3) + .2)); if (crash > 0) { radial(960, 540, 600 * crash, `rgba(255,226,74,${.25 * crash})`); } }
function hypnogram(x, y, w, h, k) { const st = [0, 1, 3, 2, 4, 2, 3, 1, 4, 2, 1, 4, 1, 0], n = st.length, lv = v => y + v * h / 4; c.lineCap = 'round';
  for (let i = 0; i < n - 1 && i / (n - 1) < k; i++) { const x0 = x + i * w / (n - 1), x1 = x + (i + 1) * w / (n - 1); cap(x0, lv(st[i]), x1, lv(st[i]), 12, st[i] === 1 ? '#F01FB8' : '#7FE0FF'); cap(x1, lv(st[i]), x1, lv(st[i + 1]), 12, '#7FE0FF'); } }
function shotCycles(t) { const l = i => LT('cycles', i), e = SE('cycles'); bedroom(t, { mugs: 0 }); sleepingMitts(t, { eyes: t >= l(2) ? 'open' : 'shut', look: [Math.sin(t * 12) * (t >= l(2) ? 1 : 0), 0] });
  c.save(); ellipse(c, 960, 200, 770, 140); c.fillStyle = 'rgba(10,6,50,.93)'; c.fill(); ellipse(c, 960, 200, 770, 140); c.lineWidth = 4; c.strokeStyle = 'rgba(150,130,255,.35)'; c.stroke(); c.restore(); hypnogram(320, 130, 1280, 140, fin(t, l(0), 3));
  pill(240, 300, '~90 min cycles', '#2A33E0', 38, pop(t, l(0) + .4)); pill(960, 360, 'Deep sleep: repair', '#2FAE4A', 38, vis(t, l(1), l(2)));
  if (t >= l(1) && t < l(2)) for (let i = 0; i < 8; i++) { const R = rng(i + 30), ph = (t * .6 + R()) % 1; star4(500 + R() * 700, 760 - ph * 200, 14, '#B8FF9A', Math.sin(ph * Math.PI)); }
  pill(960, 360, 'REM: dreams', '#F01FB8', 38, vis(t, l(2), l(3))); pill(960, 360, 'Muscles switched off', '#5B2BE8', 38, pop(t, l(3) + .3)); basket(t); }
function shotDreams(t) { const l = i => LT('dreams', i); bedroom(t, { mugs: 0 }); sleepingMitts(t); basket(t);
  const k = fin(t, S0('dreams') + .3, .6) * (1 - fin(t, l(1) + 1, .8) * .7); if (k > 0) { c.save(); c.globalAlpha = k; [[760, 520, 20], [800, 470, 30], [870, 400, 44]].forEach(([x, y, r]) => { circle(c, x, y, r); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); });
    [[-150, 0, 120], [0, -50, 150], [150, 0, 120], [0, 60, 120]].forEach(([dx, dy, r]) => { circle(c, 1050 + dx, 260 + dy, r); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); });
    const ph = (t * .5) % 1; c.save(); c.beginPath(); c.ellipse(1050, 260, 260, 150, 0, 0, TAU); c.clip(); c.translate(1050, 300); circle(c, lerp(200, -200, ph) + 90, -10, 40); c.fillStyle = '#E8A350'; c.fill(); c.beginPath(); c.arc(lerp(200, -200, ph) + 90, -10, 28, 0, TAU); c.lineWidth = 18; c.strokeStyle = '#FF7AB8'; c.stroke(); biscuitR({ x: lerp(200, -200, ph) - 60, y: 60, s: 120, t, flip: -1, wag: 1.5, tongue: true }); c.restore(); c.restore(); }
  pill(1500, 110, 'Most dreams: forgotten in minutes', '#5B2BE8', 36, pop(t, l(1) + .3)); }
function shotParalysis(t) { const l = i => LT('paralysis', i); bedroom(t, { mugs: 0, lamp: 0 }); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(80,110,230,.55)'; c.fillRect(0, 0, W, H); c.restore();
  sleepingMitts(t, { eyes: t >= l(0) + .5 ? 'wide' : 'shut', mouth: 'o', look: [1, -.5] }); basket(t);
  const ks = fin(t, l(1) + .5, 1.2); if (ks > 0) { c.save(); c.globalAlpha = ks * .85; c.translate(1450, 700); ellipse(c, 0, 0, 110, 280); c.fillStyle = '#0A0628'; c.fill(); circle(c, 0, -230, 90); c.fill(); [-1, 1].forEach(sd => { glow(c, sd * 30, -240, 26, 'rgba(255,90,120,.9)'); }); c.restore(); }
  pill(960, 110, "Can't move", '#5B2BE8', 44, vis(t, l(0) + .4, l(2))); pill(960, 110, 'Harmless · ~1 in 13 people', '#2A33E0', 40, pop(t, l(3) + .2)); }
function shotClean(t) { const l = i => LT('clean', i), e = SE('clean'); space(t, 960, 520); brainR(960, 520, 380, t, { hippo: t >= l(3) ? fin(t, l(3), .6) : 0 });
  const flow = fin(t, l(1), .6); c.save(); c.beginPath(); c.ellipse(960, 520, 380, 274, 0, 0, TAU); c.clip();
  for (let i = 0; i < 9; i++) { c.beginPath(); for (let x = 560; x <= 1360; x += 20) { const y = 300 + i * 50 + Math.sin(x / 70 + t * 2 + i) * 14; x === 560 ? c.moveTo(x, y) : c.lineTo(x, y); } c.setLineDash([40, 30]); c.lineDashOffset = -t * 120; c.lineWidth = 10; c.strokeStyle = `rgba(120,200,255,${.7 * flow})`; c.stroke(); } c.setLineDash([]);
  for (let i = 0; i < 16; i++) { const R = rng(i + 50), x = 600 + ((R() * 800 + t * 90 * flow) % 900), y = 320 + R() * 400; circle(c, x, y, 10 + R() * 8); c.fillStyle = 'rgba(230,200,60,.8)'; c.fill(); } c.restore();
  pill(960, 110, 'Flushing out waste', '#18A8E8', 44, vis(t, l(1), l(3))); pill(1500, 820, 'linked to Alzheimer\'s', '#F0264E', 36, vis(t, l(2), l(3))); pill(960, 110, 'Sorting memories', '#2FAE4A', 44, pop(t, l(3) + .2)); }
function shotYawn(t) { const l = i => LT('yawn', i); bedroom(t);
  const y1 = Math.max(0, Math.sin(clamp((t - l(0)) / 2.4) * Math.PI)), y2 = Math.max(0, Math.sin(clamp((t - l(1) - .5) / 2.2) * Math.PI));
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip(); mittsR({ x: 760, y: 900, s: 560, t, eyes: y1 > .3 ? 'shut' : 'tired', lid: .3, mouth: y1 > .3 ? 'o' : 'flat', arms: { L: .3 + y1 * 2, R: .3 + y1 * 2 } }); c.restore();
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore(); basket(t);
  if (y2 > 0) { for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(1200, 600, 120 + k * 80 + y2 * 60, -.4, .4); c.lineWidth = 10; c.strokeStyle = `rgba(255,220,150,${.6 * y2})`; c.stroke(); } }
  pill(960, 110, 'Yawns are contagious', '#F01FB8', 42, pop(t, l(1) + .3)); pill(960, 110, 'Maybe to cool the brain?', '#2A33E0', 40, vis(t, l(2), l(3))); }
function shotH16(t) { const l = i => LT('h16', i), e = SE('h16'); bedroom(t);
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip(); mittsR({ x: 760, y: 900, s: 560, t, eyes: 'tired', lid: .3 + .3 * clamp((t - l(2)) / 3), mouth: 'flat', arms: { L: .35, R: 1.5 } }); c.restore();
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore(); basket(t);
  const hrs = t < l(1) ? 16 : t < l(2) ? Math.round(lerp(16, 17, fin(t, l(1), 1))) : Math.round(lerp(17, 24, fin(t, l(2), 1.5))); pill(1300, 110, `Hours awake: ${hrs}`, '#2A33E0', 40, 1);
  const kg = vis(t, l(1), l(3)); if (kg > .001) { c.save(); c.translate(1640, 420); c.scale(kg, kg); gauge(0, 0, 130, .35 + .5 * fin(t, l(2), 1.2), t >= l(2) + .6 ? '≈ drunk' : 'tipsy'); c.restore(); pill(1640, 560, 'Reaction time', '#F01FB8', 34, kg); }
  bubble(860, 360, ['What was', 'I saying?'], pop(t, l(3) + .3), [-.25, 1]); }
function shotMicro(t) { const l = i => LT('micro', i), e = SE('micro'); bedroom(t);
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip(); const nod = Math.max(0, Math.sin(t * 1.3)) > .9 ? 1 : 0; c.translate(760, 900); c.rotate(nod * .12); mittsR({ x: 0, y: 0, s: 560, t, eyes: nod ? 'shut' : 'tired', lid: .6, mouth: 'flat', arms: { L: 1.2, R: 1.2 } }); c.restore();
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore(); basket(t);
  const blink = t > l(0) + 1 ? Math.max(0, Math.sin((t - l(0)) * 1.3)) > .93 ? 1 : 0 : 0; if (blink) { c.fillStyle = 'rgba(0,0,10,.85)'; c.fillRect(0, 0, W, H); }
  pill(960, 110, 'Microsleeps', '#F01FB8', 46, pop(t, l(1) + .2)); pill(960, 110, 'Tired driving: a huge cause of crashes', '#F0264E', 38, pop(t, l(3) + .2)); }
function shotH36(t) { const l = i => LT('h36', i), e = SE('h36'); bedroom(t);
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip(); mittsR({ x: 760, y: 900, s: 560, t, eyes: 'tired', lid: .55, mouth: t >= l(3) ? 'o' : 'flat', arms: { L: .35, R: 1.5 }, hold: t >= l(3) ? (hx, hy) => { circle(c, hx, hy - .04, .07); c.fillStyle = '#E8A350'; c.fill(); c.beginPath(); c.arc(hx, hy - .04, .05, 0, TAU); c.lineWidth = .035; c.strokeStyle = '#FF7AB8'; c.stroke(); } : null }); c.restore();
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore(); basket(t);
  pill(1300, 110, 'Hours awake: 36', '#2A33E0', 40, 1);
  if (t >= l(1) && t < l(2)) { for (let i = 0; i < 5; i++) germ(300 + i * 60 + ((t - l(1)) * 60) % 200, 300 + (i % 2) * 120, .9, t + i); pill(400, 560, '4× more colds', '#2FAE4A', 38, pop(t, l(1) + .6)); }
  if (t >= l(2)) { [[1500, 'Hunger ↑', .85], [1760, 'Full ↓', .15]].forEach(([x, nm, v], i) => { const k = pop(t, l(2) + .3 + i * .4); c.save(); c.translate(x, 430); c.scale(k, k); gauge(0, 0, 110, lerp(.5, v, fin(t, l(2) + .6, 1)), ''); c.restore(); pill(x, 560, nm, i ? '#5B2BE8' : '#FF8F1F', 32, k); }); } }
function shotH72(t) { const l = i => LT('h72', i), e = SE('h72'), w = fin(t, l(1), 1.2);
  c.save(); c.filter = `hue-rotate(${Math.sin(t * .8) * 40 * w}deg) saturate(${1 + .4 * w})`; c.translate(960, 540); c.rotate(Math.sin(t * .7) * .015 * w); c.scale(1 + .02 * w * Math.sin(t), 1); c.translate(-960, -540); bedroom(t);
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip(); mittsR({ x: 760, y: 900, s: 560, t, eyes: 'wide', mouth: 'o', look: [Math.sin(t * 2), -.3], arms: { L: .35, R: .35 } }); c.restore();
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore(); basket(t); c.restore();
  if (w > 0) { c.save(); c.globalAlpha = w; [-1, 1].forEach(sd => { circle(c, LAMP[0] + sd * 30, LAMP[1] - 20, 14); c.fillStyle = '#2A0A5E'; c.fill(); }); c.beginPath(); c.arc(LAMP[0], LAMP[1] + 10, 22, .2, Math.PI - .2); c.lineWidth = 8; c.strokeStyle = '#2A0A5E'; c.stroke(); c.restore(); }
  pill(1300, 110, 'Hours awake: 72', '#2A33E0', 40, 1); pill(960, 200, 'Hallucinations', '#F01FB8', 44, vis(t, l(2), e + .3)); }
function medal(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-60, -260); c.lineTo(-20, -100); c.lineTo(20, -100); c.lineTo(60, -260); c.closePath(); c.fillStyle = '#F0264E'; c.fill();
  radial(0, 0, 260, 'rgba(255,220,100,.4)'); circle(c, 0, 0, 170); c.fillStyle = '#E8A21E'; c.fill(); circle(c, 0, 0, 140); const g = c.createRadialGradient(-40, -50, 10, 0, 0, 150); g.addColorStop(0, '#FFF2A0'); g.addColorStop(1, '#E8A21E'); c.fillStyle = g; c.fill();
  c.font = '800 92px Outfit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#8A5A00'; c.fillText('11', 0, -14); c.font = '700 40px Outfit'; c.fillText('DAYS', 0, 56); c.restore(); }
function shotRecord(t) { const l = i => LT('record', i), e = SE('record'); space(t, 960, 520);
  const k = pop(t, l(0) + .4); if (k > .01) medal(960, 520, k, t);
  for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + i / 11 * TAU, on = fin(t, l(0) + .8 + i * .2, .2); circle(c, 960 + Math.cos(a) * 300, 520 + Math.sin(a) * 300, 22); c.fillStyle = on > .5 ? '#FFD23A' : 'rgba(255,255,255,.2)'; c.fill(); }
  pill(960, 110, '1964 · Randy Gardner', '#2A33E0', 42, pop(t, l(1) + .2)); pill(1500, 820, 'Then slept ~14 hours', '#5B2BE8', 36, pop(t, l(3) + .2)); pill(420, 820, 'Too dangerous now', '#F0264E', 36, pop(t, l(4) + .2)); }
function shotDie(t) { const l = i => LT('die', i), e = SE('die'); space(t, 960, 520);
  if (t < l(1)) { const wr = 220, a = t * 3; circle(c, 960, 520, wr); c.lineWidth = 20; c.strokeStyle = '#9A86F0'; c.stroke(); for (let i = 0; i < 12; i++) { const b = a + i / 12 * TAU; cap(960, 520, 960 + Math.cos(b) * wr, 520 + Math.sin(b) * wr, 5, 'rgba(200,190,255,.6)'); } cap(960, 520, 960, 820, 20, '#6E5AD0');
    c.save(); c.translate(960, 520 + wr - 40); ellipse(c, 0, 0, 60, 34); c.fillStyle = '#C8C0D8'; c.fill(); circle(c, 50, -12, 24); c.fill(); circle(c, 58, -18, 6); c.fillStyle = '#1A1050'; c.fill(); circle(c, 40, -34, 12); c.fillStyle = '#FFB0C0'; c.fill(); c.restore(); pill(960, 110, 'Rats: 2–3 weeks', '#F0264E', 44, pop(t, l(0) + .3)); }
  else { for (let i = 0; i < 26; i++) { const x = 360 + i * 46, ph = i * .5 + t * 1.2, y1 = 520 + Math.sin(ph) * 120, y2 = 520 - Math.sin(ph) * 120, bad = i === 13; cap(x, y1, x, y2, 8, 'rgba(200,190,255,.5)'); circle(c, x, y1, 16); c.fillStyle = bad ? '#F0264E' : '#2A9BF0'; c.fill(); circle(c, x, y2, 16); c.fillStyle = bad ? '#F0264E' : '#F01FB8'; c.fill(); if (bad) glow(c, x, 520, 90, 'rgba(255,60,80,.5)'); }
    pill(960, 110, 'Fatal familial insomnia', '#F0264E', 44, pop(t, l(1) + .3)); pill(960, 860, 'Extremely rare', '#2A33E0', 38, pop(t, l(3) + .2)); } }
function debtIcon(i, x, y, k) {   // white glyphs inside the risk bubbles: heart, blood drop, sad face, memory (brain blob)
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineCap = 'round';
  if (i === 0) { c.beginPath(); c.moveTo(0, 34); c.bezierCurveTo(-60, -4, -34, -52, 0, -22); c.bezierCurveTo(34, -52, 60, -4, 0, 34); c.fill(); }
  else if (i === 1) { c.beginPath(); c.moveTo(0, -44); c.bezierCurveTo(14, -20, 34, 0, 34, 16); c.arc(0, 16, 34, 0, Math.PI); c.bezierCurveTo(-34, 0, -14, -20, 0, -44); c.fill(); }
  else if (i === 2) { circle(c, -18, -12, 8); c.fill(); circle(c, 18, -12, 8); c.fill(); c.beginPath(); c.arc(0, 34, 26, -Math.PI * .8, -Math.PI * .2); c.lineWidth = 9; c.stroke(); }
  else { [[-20, -8, 22], [2, -20, 24], [22, -4, 20], [-6, 12, 22], [16, 16, 16]].forEach(([a, b, r]) => { circle(c, a, b, r); c.fill(); }); }
  c.restore(); }
function shotDebt(t) { const l = i => LT('debt', i), e = SE('debt'); room(t, { lamp: 'none' });   // 12 Nov: in Mitts's room (was coins on empty space)
  c.save(); c.fillStyle = 'rgba(10,6,50,.22)'; c.fillRect(0, 0, W, H); c.restore();
  const n = Math.round(14 * fin(t, l(0) + .3, 3)); ellipse(c, 720, 962, 150, 28); c.fillStyle = 'rgba(20,10,60,.3)'; c.fill();
  for (let i = 0; i < n; i++) { const y = 945 - i * 30, dx = Math.sin(i * 2.3) * 6; ellipse(c, 720 + dx, y + 8, 110, 28); c.fillStyle = '#B8801A'; c.fill(); ellipse(c, 720 + dx, y, 110, 28); c.fillStyle = '#FFD23A'; c.fill(); ellipse(c, 690 + dx, y - 6, 44, 8); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); }
  if (n < 14) { const ph = (t * 2) % 1; c.save(); c.globalAlpha = 1 - ph; ellipse(c, 720, lerp(380, 945 - n * 30, ph), 110, 28); c.fillStyle = '#FFD23A'; c.fill(); c.restore(); }
  mittsR({ x: 360, y: 990, s: 560, t, eyes: 'tired', lid: .2 + .6 * fin(t, l(0), 6), mouth: 'flat', look: [1, .2], light: 1 });
  pill(720, 340, 'Sleep debt', '#FF8F1F', 44, pop(t, l(1) + .2));
  ['Heart', 'Diabetes', 'Mood', 'Memory'].forEach((nm, i) => { const k = pop(t, l(2) + .3 + i * .35), x = 1260 + (i % 2) * 320, y = 450 + Math.floor(i / 2) * 290; c.save(); c.translate(x, y); c.scale(k, k);
    glow(c, 0, 0, 150, ['rgba(240,38,78,.35)', 'rgba(42,155,240,.35)', 'rgba(91,43,232,.35)', 'rgba(47,174,74,.35)'][i]); circle(c, 6, 10, 92); c.fillStyle = 'rgba(10,6,40,.35)'; c.fill();
    circle(c, 0, 0, 92); c.fillStyle = ['#F0264E', '#2A9BF0', '#5B2BE8', '#2FAE4A'][i]; c.fill(); circle(c, -28, -32, 24); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.restore();
    debtIcon(i, x, y, k); pill(x, y + 128, nm, '#2A33E0', 32, k); });
  pill(1420, 110, 'Adults: 7–9 hours', '#2FAE4A', 44, pop(t, l(3) + .2)); }
function dolphin(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t) * .05); ellipse(c, 0, 0, 170, 60); c.fillStyle = '#5A8AE8'; c.fill(); ellipse(c, 10, 22, 130, 28); c.fillStyle = '#D8E8FF'; c.fill(); c.beginPath(); c.moveTo(-20, -50); c.quadraticCurveTo(10, -110, 40, -50); c.closePath(); c.fillStyle = '#5A8AE8'; c.fill();
  cap(150, 6, 210, 14, 26, '#5A8AE8'); c.beginPath(); c.moveTo(-160, 0); c.lineTo(-230, -40); c.lineTo(-220, 0); c.lineTo(-230, 40); c.closePath(); c.fill(); circle(c, 110, -10, 9); c.fillStyle = '#1A1050'; c.fill(); c.restore(); }
function shotAnimals(t) { const l = i => LT('animals', i), e = SE('animals');
  fillBg(['#0FB0F0', '#58DCFF', '#B4F6FF']); sunDisc(1700, 150, 56, 0, { t }); cloudR(400, 160, .7); cloudR(1200, 230, .55);
  const sg = c.createLinearGradient(0, 520, 0, H); sg.addColorStop(0, '#3BA4F5'); sg.addColorStop(1, '#1040B0'); c.fillStyle = sg; c.fillRect(0, 520, W, 600); for (let r = 0; r < 6; r++) { c.beginPath(); for (let x = -40; x <= W + 40; x += 30) { const y = 540 + r * 90 + Math.sin(x / 90 + t * 1.4 + r) * 8; x === -40 ? c.moveTo(x, y) : c.lineTo(x, y); } c.lineWidth = 6; c.strokeStyle = 'rgba(160,225,255,.35)'; c.stroke(); }
  if (t < l(2)) { dolphin(960, 760, 1.6, t); const g = fin(t, l(1), .6); if (g > 0) { c.save(); c.translate(960 + 160, 740); c.beginPath(); c.arc(0, 0, 50, -Math.PI / 2, Math.PI / 2); c.closePath(); glow(c, 0, 0, 90 * g, 'rgba(255,240,120,.7)'); c.fillStyle = `rgba(255,240,140,${g})`; c.fill(); c.restore(); }
    pill(960, 110, 'Dolphins: half a brain at a time', '#2A33E0', 40, pop(t, l(1) + .3)); }
  else if (t < l(3)) { birdR(960, 360, 300, t, { glide: 1, col: ['#2A2A40', '#121220', '#F0264E'], blink: 1 }); zzz(1100, 300, t); pill(960, 110, 'Frigatebirds nap while flying', '#2A33E0', 40, pop(t, l(2) + .3)); }
  else if (t < l(4)) { c.save(); c.translate(960, 720); ellipse(c, 0, 0, 220, 150); c.fillStyle = '#9A9AB8'; c.fill(); circle(c, 200, -60, 110); c.fill(); ellipse(c, 150, -40, 90, 120); c.fillStyle = '#8A8AA8'; c.fill(); cap(280, -10, 330, 160, 34, '#9A9AB8'); circle(c, 230, -90, 10); c.fillStyle = '#1A1050'; c.fill(); [-140, -40, 60, 150].forEach(x => cap(x, 100, x, 220, 50, '#8A8AA8')); c.restore(); pill(960, 110, 'Wild elephants: ~2 hours', '#2A33E0', 40, pop(t, l(3) + .3)); }
  else { c.save(); c.translate(960, 300); cap(-300, -120, 300, -120, 20, '#6B3A1F'); c.translate(0, 40); c.rotate(Math.PI); ellipse(c, 0, 0, 50, 70); c.fillStyle = '#5A3A2A'; c.fill(); c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(-120, -20, -100, 60); c.quadraticCurveTo(-60, 30, -40, 40); c.closePath(); c.fill(); c.scale(-1, 1); c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(-120, -20, -100, 60); c.quadraticCurveTo(-60, 30, -40, 40); c.closePath(); c.fill(); c.restore(); zzz(1040, 380, t); pill(960, 110, 'Brown bats: ~20 hours', '#5B2BE8', 40, pop(t, l(4) + .3)); bubble(1300, 300, ['Relatable.'], pop(t, l(4) + 1.6), [-.3, 1]); } }
function shotNap(t) { const l = i => LT('nap', i), e = SE('nap');
  meadow(t, 0, { mid: gy => { const tx = 1300, ty = gy(tx); cap(tx, ty + 40, tx, ty - 240, 60, '#8A4A1E'); [[-90, -280, 150, '#128A3A'], [60, -320, 170, '#1FA83E'], [-20, -420, 140, '#27B845']].forEach(([dx, dy, r, col]) => { circle(c, tx + dx, ty + dy, r); c.fillStyle = col; c.fill(); });
    c.save(); c.translate(1180, gy(1180) + 30); c.rotate(-.25); mittsR({ x: 0, y: 0, s: 420, t, eyes: t >= l(3) ? 'tired' : 'shut', lid: .5, mouth: 'flat', noShadow: true }); c.restore(); zzz(1260, gy(1180) - 330, t, t < l(3) ? 1 : 0); } });
  const kg = vis(t, l(1), l(3)); if (kg > .001) { c.save(); c.translate(500, 420); c.scale(kg, kg); gauge(0, 0, 150, .55 * fin(t, l(1) + .3, 1.2), `${Math.round(26 * fin(t, l(1) + .3, 1.2))} min`); c.restore(); pill(500, 570, 'Alertness ↑', '#2FAE4A', 36, kg); }
  pill(500, 200, 'Keep it under 20 min', '#2A33E0', 40, vis(t, l(2), e + .3)); pill(500, 300, 'Too long = groggy', '#F0264E', 36, pop(t, l(3) + .3)); }
function shotTeens(t) { const l = i => LT('teens', i), e = SE('teens'); space(t, 960, 520);
  dayDial(620, 520, 200, t, { ang: 0 }); dayDial(1300, 520, 200, t, { ang: -TAU / 12 * fin(t, l(1), 1.2) });
  pill(620, 820, 'Adult', '#2A33E0', 40, pop(t, l(0) + .3)); pill(1300, 820, 'Teenager', '#F01FB8', 40, pop(t, l(0) + .6)); pill(1300, 200, '+2 hours later', '#FF8F1F', 40, pop(t, l(1) + .6)); pill(960, 110, 'Later school start = better grades', '#2FAE4A', 38, pop(t, l(3) + .3)); }
function icon(i, x, y, k, t) { if (k <= .01) return; c.save(); c.translate(x, y); c.scale(k, k); circle(c, 0, 0, 130); c.fillStyle = ['#FFD23A', '#B8783A', '#2A1F6E', '#5B2BE8'][i]; c.fill();
  if (i === 0) { sunDisc(0, 0, 60, 0, { rays: 0 }); }
  if (i === 1) { cap(-30, 40, -30, -30, 80, '#F4F1FF'); c.beginPath(); c.arc(30, 0, 22, -1.2, 1.4); c.lineWidth = 12; c.strokeStyle = '#F4F1FF'; c.stroke(); cap(-90, -90, 90, 90, 18, '#F0264E'); }
  if (i === 2) { circle(c, 0, 0, 60); c.fillStyle = '#EDEBFF'; c.fill(); circle(c, 24, -16, 54); c.fillStyle = '#2A1F6E'; c.fill(); for (let k2 = 0; k2 < 3; k2++) star4(-60 + k2 * 50, 60, 12, '#fff', 1); }
  if (i === 3) { c.rotate(.5); cap(0, -60, 0, 60, 70, '#1A1050'); cap(0, -50, 0, 50, 54, '#3A2A8A'); c.rotate(-.5); cap(-90, -90, 90, 90, 18, '#F0264E'); }
  c.restore(); }
function shotTips(t) { const l = i => LT('tips', i); space(t, 960, 520);
  ['Morning light', 'No late coffee', 'Dark, cool room', 'Phone down'].forEach((nm, i) => { const k = pop(t, l(0) + .6 + i * .5); icon(i, 330 + i * 420, 500, k, t); pill(330 + i * 420, 720, nm, '#2A33E0', 34, k); });
  pill(960, 110, 'Sleep better', '#2FAE4A', 46, pop(t, l(0) + .2)); }
function shotEnd(t) { const l = i => LT('end', i), e = SE('end'); bedroom(t, { day: fin(t, l(1), 1.5), mugs: 1 });
  sleepingMitts(t, { face: 1 }); zzz(640, 560, t, t >= l(1) ? 1 : 0);
  const bx = 1640, by = 960; if (t < l(2)) basket(t); else { c.save(); ellipse(c, bx, by + 6, 190, 34); c.fillStyle = 'rgba(10,6,40,.4)'; c.fill(); c.beginPath(); c.ellipse(bx, by - 30, 180, 80, 0, 0, Math.PI); c.closePath(); c.fillStyle = '#C97F34'; c.fill(); ellipse(c, bx, by - 34, 170, 40); c.fillStyle = '#5B2BE8'; c.fill(); c.restore(); biscuitR({ x: bx, y: by - 30, s: 260, t, flip: -1, wag: 1.5, tongue: true }); }
  pill(1300, 110, t >= l(1) ? `Slept: ${Math.round(14 * fin(t, l(1), 2))} h` : 'Hours awake: 72+', '#2A33E0', 40, 1); pill(1640, 640, 'Biscuit wins', '#FF8F1F', 40, pop(t, l(2) + .8)); }

// ================= compositor =================
const SCN = [['hook', t => shotTitle(t), null], ['intro', shotIntro, 'iris'], ['why', shotWhy, 'push'], ['forces', shotForces, 'push'], ['coffee', shotCoffee, 'iris'], ['cycles', shotCycles, 'iris'],
  ['dreams', shotDreams, 'fade'], ['paralysis', shotParalysis, 'fade'], ['clean', shotClean, 'iris'], ['yawn', shotYawn, 'iris'], ['h16', shotH16, 'fade'], ['micro', shotMicro, 'fade'], ['h36', shotH36, 'fade'],
  ['h72', shotH72, 'fade'], ['record', shotRecord, 'iris'], ['die', shotDie, 'push'], ['debt', shotDebt, 'push'], ['animals', shotAnimals, 'iris'], ['nap', shotNap, 'pan'], ['teens', shotTeens, 'iris'], ['tips', shotTips, 'push'], ['end', shotEnd, 'iris']];
const SUBS = { why: [2], animals: [2, 3, 4], die: [1] };
const TD = .5;
function push(t, t0, A, B, fade) { const k = ease(clamp((t - t0) / TD)); if (fade) { A(); c.save(); c.globalAlpha = k; B(); c.restore(); return; }
  c.save(); c.translate(CW, CH2); const sb = lerp(.86, 1, k); c.scale(sb, sb); c.translate(-CW, -CH2); B(); c.restore(); c.save(); c.globalAlpha = 1 - k; c.translate(CW, CH2); const sa = 1 + k * 1.4; c.scale(sa, sa); c.translate(-CW, -CH2); A(); c.restore(); }
const DARK = ['hook', 'why', 'forces', 'coffee', 'clean', 'record', 'die', 'debt', 'teens', 'tips'];
function fgBokeh(t) { c.save(); for (let i = 0; i < 12; i++) { const R = rng(4300 + i), r = 18 + R() * 46, sp = 18 + R() * 30, x = ((R() * (W + 400) - t * sp) % (W + 400) + W + 400) % (W + 400) - 200, y = R() * H; if (x > W * .2 && x < W * .8 && y > H * .2 && y < H * .8) continue;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(190,200,255,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.restore(); }
function renderFrame(f) {
  const t = f / FPS; resetCtx();
  let i = SCN.findIndex(s => t < S0(s[0]) + SC(s[0]).dur); if (i < 0) i = SCN.length - 1;
  const [id, draw, tr] = SCN[i], s0 = S0(id), nxt = SCN[i + 1];
  if (nxt && nxt[2] === 'iris' && t >= S0(nxt[0]) - .6) { const n0 = S0(nxt[0]); insetGrow(t, { t0: n0 - .6, t1: n0 - .3, t2: n0 + .38, at: [CW, CH2 - 80], under: () => draw(Math.min(t, n0 + .3)), inside: () => nxt[1](t) }); }
  else if (tr === 'iris' && t < s0 + .4) { const p = SCN[i - 1]; insetGrow(t, { t0: s0 - .6, t1: s0 - .3, t2: s0 + .38, at: [CW, CH2 - 80], under: () => p[1](Math.min(t, s0 + .3)), inside: () => draw(t) }); }
  else if (tr === 'pan' && t < s0 + .8) pan(t, s0, .8, () => SCN[i - 1][1](t), () => draw(t), -1);
  else if ((tr === 'push' || tr === 'fade') && t < s0 + TD) push(t, s0, () => SCN[i - 1][1](t), () => draw(t), tr === 'fade');
  else { const cut = (SUBS[id] || []).map(j => LT(id, j)).filter(tc => t >= tc && t < tc + TD).pop(); if (cut != null) push(t, cut, () => draw(cut - 1 / FPS), () => draw(t)); else draw(t); }
  resetCtx(); if (DARK.includes(id)) fgBokeh(t); postFx(t, { bloom: DARK.includes(id) ? .3 : .16 }); captions(t, S0('intro'));
}
window.renderFrame = renderFrame;
