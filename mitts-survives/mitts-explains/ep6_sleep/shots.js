// Mitts Explains Ep 6: "What happens to your body when you stop sleeping?" (landscape 1920x1080, V2 + detail pass, the user's voice)
// Plan: PLAN.md. Everything is drawn directly in frame pixels (W x H); worlds use the kit's landscape versions.
const Wd = (id, re, n) => { const v = WT(id, re, n); if (v > 1e8) console.error('no word', id, String(re)); return v; };
const LT = (id, i) => { const s = SC(id); return s.lines[Math.min(i, s.lines.length - 1)].start; };
const num = v => Math.round(v).toLocaleString('en');
// pills/bubbles in landscape are already 16% bigger in the kit
const LAMP = [1430, 470], WIN = [520, 330, 190];
let ROOMF = false;
function room(t, o = {}) { const day = o.day || 0; ROOMF = true;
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
  // curtains tied back at both sides of the window, a round picture, a string of fairy lights
  [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(wx + sd * (wr + 50), wy - wr - 60); c.bezierCurveTo(wx + sd * (wr - 60), wy - wr + 60, wx + sd * (wr + 10), wy + 40, wx + sd * (wr + 70), wy + 70); c.bezierCurveTo(wx + sd * (wr + 30), wy + 160, wx + sd * (wr + 60), wy + wr + 60, wx + sd * (wr + 120), wy + wr + 90); c.lineTo(wx + sd * (wr + 150), wy - wr - 60); c.closePath(); c.fillStyle = mixK('#6A3FC8', '#B89AF0', day * .5); c.fill();
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(wx + sd * (wr + 70 + i * 26), wy - wr - 50); c.quadraticCurveTo(wx + sd * (wr + 30 + i * 22), wy - 40, wx + sd * (wr + 76 + i * 8), wy + 66); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = 'rgba(30,10,90,.3)'; c.stroke(); } cap(wx + sd * (wr + 60), wy + 70, wx + sd * (wr + 110), wy + 74, 16, '#FFC42E'); });
  cap(wx - wr - 190, wy - wr - 66, wx + wr + 190, wy - wr - 66, 22, '#3A2A90'); circle(c, wx - wr - 190, wy - wr - 66, 18); circle(c, wx + wr + 190, wy - wr - 66, 18); c.fillStyle = '#FFC42E'; c.fill();
  [[1250, 250, 66, 0], [150, 420, 80, 1]].forEach(([px, py, pr, kind]) => { circle(c, px + 5, py + 7, pr + 10); c.fillStyle = 'rgba(10,6,40,.35)'; c.fill(); circle(c, px, py, pr + 10); c.fillStyle = '#F4D9A8'; c.fill(); c.save(); circle(c, px, py, pr); c.clip(); c.fillStyle = kind ? '#FF9A6A' : '#35C0F0'; c.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    if (kind) { circle(c, px, py + 10, pr * .42); c.fillStyle = '#FFE08A'; c.fill(); ellipse(c, px, py + pr * .9, pr * 1.3, pr * .5); c.fillStyle = '#7A3A8A'; c.fill(); } else { ellipse(c, px - 20, py + pr * .8, pr, pr * .7); c.fillStyle = '#2E8EE8'; c.fill(); ellipse(c, px + 30, py + pr * .9, pr, pr * .55); c.fillStyle = '#35B44A'; c.fill(); circle(c, px + 22, py - 24, 13); c.fillStyle = '#FFF6B0'; c.fill(); } c.restore(); });
  c.beginPath(); for (let x = -20; x <= W + 20; x += 20) { const y = 50 + 34 * Math.sin(x / 300 * Math.PI) ** 2; x === -20 ? c.moveTo(x, y) : c.lineTo(x, y); } c.lineWidth = 4; c.strokeStyle = '#120A40'; c.stroke();
  for (let i = 0; i < 20; i++) { const x = 40 + i * 97, y = 50 + 34 * Math.sin(x / 300 * Math.PI) ** 2 + 12, col = ['255,200,90', '255,120,200', '120,220,255', '150,255,170'][i % 4], tw = .65 + .35 * Math.sin(t * 2 + i * 1.7); glow(c, x, y, 46, `rgba(${col},${.5 * tw * (1 - day * .7)})`); ellipse(c, x, y, 8, 11); c.fillStyle = `rgb(${col})`; c.fill(); }
  // moonlight shaft falling across the room toward the bed
  c.save(); c.globalCompositeOperation = 'screen'; c.beginPath(); c.moveTo(wx - wr * .6, wy + wr * .5); c.lineTo(wx + wr * .7, wy + wr * .6); c.lineTo(1250, 1080); c.lineTo(560, 1080); c.closePath();
  const sg = c.createLinearGradient(0, wy, 0, 1080); sg.addColorStop(0, 'rgba(150,170,255,.22)'); sg.addColorStop(1, 'rgba(150,170,255,0)'); c.fillStyle = sg; c.fill(); c.restore();
  // shelf: a rounded plank with books (capsules), a round plant pot and a little trophy-free globe
  cap(1680, 300, 1900, 300, 18, '#5A3F9A'); [[1700, '#F0264E', 78], [1726, '#FFC42E', 92], [1750, '#2A9BF0', 70], [1772, '#4CD964', 86]].forEach(([x, col, h]) => { cap(x, 290, x, 290 - h, 22, col); cap(x - 4, 284, x - 4, 296 - h, 5, 'rgba(255,255,255,.3)'); });
  c.beginPath(); c.ellipse(1850, 270, 30, 26, 0, 0, Math.PI); c.closePath(); c.fillStyle = '#E0562E'; c.fill(); [[-.6, 70], [0, 84], [.6, 66], [-.25, 60], [.3, 74]].forEach(([a, l], i) => leafR(1850, 262, l, 18, a, i % 2 ? '#1FA83E' : '#27B845', '#137A3A'));
  // wall clock: 3:14 a.m.
  const [cx, cy, cr] = [1010, 262, 92]; circle(c, cx + 6, cy + 8, cr); c.fillStyle = 'rgba(10,6,40,.35)'; c.fill(); circle(c, cx, cy, cr); c.fillStyle = '#F4F1FF'; c.fill(); circle(c, cx, cy, cr); c.lineWidth = 14; c.strokeStyle = '#F01FB8'; c.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cap(cx + Math.cos(a) * cr * .74, cy + Math.sin(a) * cr * .74, cx + Math.cos(a) * cr * .82, cy + Math.sin(a) * cr * .82, i % 3 ? 4 : 8, '#2A0A5E'); }
  const hA = (3 + 14 / 60) / 12 * TAU - Math.PI / 2, mA = 14 / 60 * TAU - Math.PI / 2 + t * .02, sA = t * 1.05 - Math.PI / 2;
  cap(cx, cy, cx + Math.cos(hA) * cr * .45, cy + Math.sin(hA) * cr * .45, 12, '#2A0A5E'); cap(cx, cy, cx + Math.cos(mA) * cr * .66, cy + Math.sin(mA) * cr * .66, 8, '#2A0A5E'); cap(cx, cy, cx + Math.cos(sA) * cr * .7, cy + Math.sin(sA) * cr * .7, 3, '#F0264E'); circle(c, cx, cy, 9); c.fillStyle = '#F0264E'; c.fill();
  // floor + rug
  c.beginPath(); c.moveTo(0, 760); c.lineTo(W, 760); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); const fg = c.createLinearGradient(0, 760, 0, H); fg.addColorStop(0, '#3A2A70'); fg.addColorStop(1, '#22184E'); c.fillStyle = fg; c.fill();
  c.save(); c.beginPath(); c.rect(0, 760, W, 320); c.clip(); for (let i = 0; i < 9; i++) cap(-40, 790 + i * 34, W + 40, 790 + i * 34, 3, 'rgba(10,6,40,.25)'); texFill('#0A0630', .2, 1); c.restore();
  cap(0, 762, W, 762, 10, '#4A3A90');
  ellipse(c, 900, 960, 620, 92); c.fillStyle = '#5B2BE8'; c.fill(); ellipse(c, 900, 956, 560, 74); c.fillStyle = '#7A4BFF'; c.fill(); c.beginPath(); c.ellipse(900, 956, 470, 56, 0, 0, TAU); c.lineWidth = 10; c.strokeStyle = '#B59BFF'; c.stroke(); c.beginPath(); c.ellipse(900, 956, 360, 40, 0, 0, TAU); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke(); c.save(); ellipse(c, 900, 960, 620, 92); c.clip(); texFill('#2A0A8A', .25, .9); c.restore(); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; cap(900 + Math.cos(a) * 610, 960 + Math.sin(a) * 90, 900 + Math.cos(a) * 640, 960 + Math.sin(a) * 96, 7, '#7A4BFF'); }
  [[330, 955, -.2], [392, 972, .1]].forEach(([sx, sy, a]) => { ellipse(c, sx, sy + 8, 44, 12); c.fillStyle = 'rgba(10,6,40,.35)'; c.fill(); ellipse(c, sx, sy, 42, 18, a); c.fillStyle = '#F01FB8'; c.fill(); ellipse(c, sx + 14, sy - 3, 26, 14, a); c.fillStyle = '#FF7AD8'; c.fill(); circle(c, sx + 22, sy - 6, 7); c.fillStyle = '#fff'; c.fill(); });
  ellipse(c, 830, 912, 460, 30); c.fillStyle = 'rgba(10,6,40,.4)'; c.fill();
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
function bed(t, o = {}) {
  // headboard (rounded), frame, mattress, a wavy duvet with folds and a lit edge, two round pillows
  c.beginPath(); c.moveTo(380, 860); c.lineTo(380, 520); c.quadraticCurveTo(380, 440, 470, 440); c.lineTo(560, 440); c.quadraticCurveTo(640, 440, 640, 520); c.lineTo(640, 860); c.closePath(); c.fillStyle = '#4A2FA8'; c.fill();
  c.beginPath(); c.moveTo(410, 840); c.lineTo(410, 530); c.quadraticCurveTo(410, 470, 480, 470); c.lineTo(550, 470); c.quadraticCurveTo(610, 470, 610, 530); c.lineTo(610, 840); c.closePath(); c.fillStyle = '#5B3FC0'; c.fill();
  cap(400, 880, 1240, 880, 70, '#3A2490'); cap(420, 820, 1220, 820, 80, '#EDE8FF');
  [[520, 690], [600, 700]].forEach(([x, y], i) => { ellipse(c, x, y, 90, 56, -.15); c.fillStyle = i ? '#FFE3F0' : '#F4EFFF'; c.fill(); ellipse(c, x - 20, y - 18, 40, 16, -.15); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); });
  if (o.sleep) return;
  c.beginPath(); c.moveTo(560, 760); c.bezierCurveTo(700, 700, 900, 760, 1000, 730); c.bezierCurveTo(1120, 700, 1220, 760, 1250, 800); c.lineTo(1250, 870); c.bezierCurveTo(1000, 900, 700, 890, 560, 870); c.closePath(); c.fillStyle = '#FF8F1F'; c.fill();
  c.save(); c.clip(); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(620 + i * 130, 750); c.quadraticCurveTo(650 + i * 130, 810, 610 + i * 130, 880); c.lineWidth = 12; c.strokeStyle = 'rgba(180,80,10,.35)'; c.stroke(); }
  for (let y = 770; y < 880; y += 34) for (let x = 600; x < 1250; x += 60) { circle(c, x + (y % 2) * 30, y, 6); c.fillStyle = 'rgba(255,220,150,.45)'; c.fill(); } c.restore();
  c.beginPath(); c.moveTo(560, 762); c.bezierCurveTo(700, 702, 900, 762, 1000, 732); c.bezierCurveTo(1120, 702, 1220, 762, 1250, 802); c.lineWidth = 8; c.strokeStyle = '#FFC27A'; c.stroke();
}
function mugs(t) {   // the pile of coffee mugs on a round side table, standing on the rug in front of the foot of the bed
  c.save(); c.translate(60, 52);
  ellipse(c, 1180, 900, 120, 24); c.fillStyle = 'rgba(10,6,40,.35)'; c.fill(); cap(1180, 900, 1180, 720, 24, '#4A3A90'); ellipse(c, 1180, 715, 130, 30); c.fillStyle = '#6E5AD0'; c.fill(); ellipse(c, 1180, 708, 130, 26); c.fillStyle = '#8A78E8'; c.fill();
  const M = [[1110, 700, '#F0264E'], [1180, 700, '#2A9BF0'], [1250, 702, '#FFC42E'], [1145, 640, '#4CD964'], [1215, 642, '#FF7AB8'], [1180, 582, '#FF8F1F']];
  M.forEach(([x, y, col], i) => { c.beginPath(); c.arc(x + 32, y - 30, 16, -1.2, 1.4); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); cap(x, y - 52, x, y - 8, 56, col); ellipse(c, x, y - 58, 28, 8); c.fillStyle = '#5A2A10'; c.fill(); cap(x - 16, y - 46, x - 16, y - 18, 6, 'rgba(255,255,255,.35)'); });
  for (let i = 0; i < 2; i++) { const st = (t * .5 + i * .5) % 1; c.beginPath(); c.moveTo(1176 + i * 14, 520 - st * 80); c.quadraticCurveTo(1160 + i * 14, 490 - st * 80, 1180 + i * 14, 460 - st * 80); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = `rgba(255,255,255,${.5 * Math.sin(st * Math.PI)})`; c.stroke(); }
  c.restore();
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
// Mitts asleep IN the bed (12 Nov fix: he used to hover beside it): lying along the mattress, head on a big pillow, the duvet a mound over his body, pulled up to the chin
const SLP = { x: 920, y: 672, s: 500 };
function sleepingMitts(t, o = {}) {
  ellipse(c, 545, 754, 154, 54); c.fillStyle = 'rgba(10,6,40,.25)'; c.fill(); ellipse(c, 545, 744, 150, 54); c.fillStyle = '#F4EFFF'; c.fill(); ellipse(c, 640, 770, 46, 12, .1); c.fillStyle = 'rgba(200,180,240,.45)'; c.fill();
  c.save(); c.translate(SLP.x, SLP.y); c.rotate(-Math.PI / 2); mittsR({ x: 0, y: 0, s: SLP.s, t, eyes: o.eyes || 'shut', mouth: o.mouth || 'flat', noShadow: true, look: o.look || [0, 0], arms: { L: .2, R: .2 }, tailA: 1.45, still: true }); c.restore();
  const br = Math.sin(t * 1.4) * 3, D = () => { c.beginPath(); c.moveTo(684, 606); c.quadraticCurveTo(684, 562 - br, 734, 558 - br); c.bezierCurveTo(820, 546 - br, 900, 550 - br, 962, 566 - br); c.bezierCurveTo(1064, 592, 1092, 742, 1250, 800); c.lineTo(1250, 870); c.bezierCurveTo(1000, 900, 800, 892, 684, 872); c.closePath(); };
  D(); c.fillStyle = '#FF8F1F'; c.fill(); c.save(); D(); c.clip();
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(800 + i * 120, 540); c.quadraticCurveTo(840 + i * 120, 720, 790 + i * 120, 890); c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = 'rgba(180,80,10,.3)'; c.stroke(); }
  for (let y = 580; y < 880; y += 34) for (let x = 740; x < 1250; x += 60) { circle(c, x + (y % 2) * 30, y, 6); c.fillStyle = 'rgba(255,220,150,.45)'; c.fill(); }
  ellipse(c, 960, 900, 330, 50); c.fillStyle = 'rgba(150,50,0,.22)'; c.fill();
  c.beginPath(); c.moveTo(702, 560); c.quadraticCurveTo(688, 710, 698, 872); c.lineWidth = 34; c.lineCap = 'round'; c.strokeStyle = '#FFB45A'; c.stroke(); c.restore();
  c.beginPath(); c.moveTo(734, 560 - br); c.bezierCurveTo(820, 548 - br, 900, 552 - br, 962, 568 - br); c.bezierCurveTo(1064, 594, 1092, 744, 1250, 802); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#FFC27A'; c.stroke();
}
function bedroom(t, o = {}) { room(t, o); bed(t, o); if (o.mugs !== 0) mugs(t); }
// a brain seen from the side (front = right): two tones of rounded folds, cerebellum, brainstem. glow: {scn, hippo, all}
function roomFg(t) { fgLeaves(t, { col: '#0E0838', rib: '#2A1F7A' }); c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 16; i++) { const R = rng(4700 + i), x = LAMP[0] - 240 + R() * 480 + Math.sin(t * .5 + i) * 20, y = wrapN(R() * 460 - t * (8 + R() * 10), 460) + 480; circle(c, x, y, 2 + R() * 3); c.fillStyle = `rgba(255,225,160,${.25 + .3 * Math.sin(t * 2 + i)})`; c.fill(); } c.restore(); }
const brainPath = r => { c.beginPath(); c.moveTo(-r, r * .08); c.bezierCurveTo(-r, -r * .45, -r * .5, -r * .76, 0, -r * .74); c.bezierCurveTo(r * .55, -r * .74, r, -r * .42, r * .98, r * .02); c.bezierCurveTo(r * .97, r * .25, r * .8, r * .36, r * .6, r * .3); c.bezierCurveTo(r * .5, r * .52, r * .2, r * .64, -r * .05, r * .52); c.bezierCurveTo(-r * .3, r * .42, -r * .5, r * .44, -r * .7, r * .38); c.bezierCurveTo(-r * .9, r * .34, -r, r * .25, -r, r * .08); c.closePath(); };
function brainR(x, y, r, t, o = {}) { c.save(); c.translate(x, y); c.lineCap = 'round';
  glow(c, 0, 0, r * 1.7, 'rgba(255,120,200,.32)'); ellipse(c, r * .04, r * .98, r * .7, r * .08); c.fillStyle = 'rgba(20,0,50,.3)'; c.fill();
  // brainstem, then the striped cerebellum tucked under the back
  c.beginPath(); c.moveTo(-r * .3, r * .3); c.bezierCurveTo(-r * .32, r * .7, -r * .2, r * .9, -r * .16, r * 1.02); c.lineTo(r * .02, r * 1.0); c.bezierCurveTo(-r * .04, r * .8, -r * .04, r * .6, 0, r * .3); c.closePath(); c.fillStyle = '#F29AC0'; c.fill(); cap(-r * .2, r * .5, -r * .12, r * .96, r * .04, 'rgba(255,255,255,.3)');
  const cb = () => ellipse(c, -r * .6, r * .47, r * .36, r * .23, .12); cb(); c.fillStyle = '#D85A9C'; c.fill(); c.save(); cb(); c.clip(); for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(-r * .5, r * .2 + i * r * .07, r * .5, r * .1, .1, .2, Math.PI - .2); c.lineWidth = r * .022; c.strokeStyle = 'rgba(140,30,90,.5)'; c.stroke(); } ellipse(c, -r * .7, r * .36, r * .2, r * .06, .1); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); c.restore();
  // cerebrum: frontal lobe on the right, occipital at the back, the temporal lobe bulging below
  const P = () => { c.beginPath(); c.moveTo(-r, r * .08); c.bezierCurveTo(-r, -r * .45, -r * .5, -r * .76, 0, -r * .74); c.bezierCurveTo(r * .55, -r * .74, r, -r * .42, r * .98, r * .02); c.bezierCurveTo(r * .97, r * .25, r * .8, r * .36, r * .6, r * .3); c.bezierCurveTo(r * .5, r * .52, r * .2, r * .64, -r * .05, r * .52); c.bezierCurveTo(-r * .3, r * .42, -r * .5, r * .44, -r * .7, r * .38); c.bezierCurveTo(-r * .9, r * .34, -r, r * .25, -r, r * .08); c.closePath(); };
  P(); const g = c.createLinearGradient(0, -r * .74, 0, r * .6); g.addColorStop(0, '#FFA6D0'); g.addColorStop(.6, '#FF86BE'); g.addColorStop(1, '#E868A8'); c.fillStyle = g; c.fill();
  c.save(); P(); c.clip();
  c.beginPath(); c.moveTo(r * .62, r * .3); c.bezierCurveTo(r * .5, r * .56, r * .2, r * .66, -r * .05, r * .54); c.bezierCurveTo(-r * .3, r * .44, -r * .4, r * .3, -r * .3, r * .14); c.bezierCurveTo(0, r * .2, r * .3, r * .3, r * .62, r * .3); c.closePath(); c.fillStyle = 'rgba(255,190,225,.45)'; c.fill();
  for (let i = 0; i < 46; i++) { const R = rng(60 + i), a = R() * TAU, d = Math.sqrt(R()) * r * .95, gx = Math.cos(a) * d, gy = Math.sin(a) * d * .7 - r * .06, rr = r * (.07 + R() * .09), a0 = R() * TAU; c.beginPath(); c.arc(gx, gy, rr, a0, a0 + 2 + R() * 1.6); c.lineWidth = r * .034; c.strokeStyle = 'rgba(196,56,128,.5)'; c.stroke(); c.beginPath(); c.arc(gx - r * .012, gy - r * .014, rr, a0, a0 + 1.6); c.lineWidth = r * .012; c.strokeStyle = 'rgba(255,220,240,.35)'; c.stroke(); }
  c.beginPath(); c.moveTo(r * .6, r * .29); c.bezierCurveTo(r * .3, r * .3, 0, r * .2, -r * .32, r * .1); c.lineWidth = r * .045; c.strokeStyle = 'rgba(170,40,110,.6)'; c.stroke();
  c.beginPath(); c.moveTo(r * .02, -r * .74); c.bezierCurveTo(r * .12, -r * .5, -r * .02, -r * .3, r * .1, r * .02); c.lineWidth = r * .04; c.strokeStyle = 'rgba(170,40,110,.55)'; c.stroke();
  ellipse(c, -r * .15, -r * .46, r * .62, r * .16, -.12); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); ellipse(c, 0, r * .62, r * 1.1, r * .2); c.fillStyle = 'rgba(120,10,90,.18)'; c.fill(); texFill('#B03080', .1, .8); c.restore();
  c.save(); P(); c.lineWidth = r * .018; c.strokeStyle = 'rgba(255,225,240,.4)'; c.stroke(); c.restore();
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
  nightSkyW(t, { seed: 0, moon: 0 }); radial(960, 470, 700, 'rgba(160,80,255,.45)'); radial(960, 470, 380, 'rgba(255,120,220,.3)');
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
function lifeRing(x, y, r, k) { radial(x, y, r * 1.9, 'rgba(120,160,255,.3)'); c.lineCap = 'butt';
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = r * .36; c.strokeStyle = '#35B8F5'; c.stroke(); c.beginPath(); c.arc(x, y, r * 1.1, 0, TAU); c.lineWidth = r * .06; c.strokeStyle = '#8FE0FF'; c.stroke();
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + TAU / 3 + (i + .5) / 9 * TAU * 2 / 3; circle(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * .05); c.fillStyle = '#FFE24A'; c.fill(); }
  const a1 = -Math.PI / 2 + TAU / 3 * k; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, a1); c.lineWidth = r * .36; c.strokeStyle = '#1A1260'; c.stroke(); c.beginPath(); c.arc(x, y, r * 1.1, -Math.PI / 2, a1); c.lineWidth = r * .06; c.strokeStyle = '#4A3FC0'; c.stroke();
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i + .5) / 7 * TAU / 3; if (a < a1) star4(x + Math.cos(a) * r * (.9 + (i % 2) * .2), y + Math.sin(a) * r * (.9 + (i % 2) * .2), r * .06, '#fff', .9); }
  if (k > .9) { const a = -Math.PI / 2 + TAU / 6; circle(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * .11); c.fillStyle = '#FFF6B0'; c.fill(); circle(c, x + Math.cos(a) * r + r * .05, y + Math.sin(a) * r - r * .03, r * .1); c.fillStyle = '#1A1260'; c.fill(); }
  c.font = `800 ${r * .42}px Outfit`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('⅓', x, y + r * .02); }
// a fruit fly: red compound eyes, tan thorax, striped abdomen, six legs, two clear veined wings
function fly(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  [[-14, 16, -30, 44], [0, 18, -4, 48], [14, 16, 26, 44]].forEach(([x1, y1, x2, y2]) => { cap(x1, y1, x2, y2 - 12, 3.5, '#3A2418'); cap(x2, y2 - 12, x2 + 8, y2, 3, '#3A2418'); });
  [[-.5, '#DDF2FF'], [-.28, '#F2FAFF']].forEach(([a, col], i) => { c.save(); c.translate(-6, -14); c.rotate(a - 1.2); ellipse(c, 0, -34, 15, 38); c.fillStyle = col; c.globalAlpha = .75; c.fill(); cap(0, -4, 0, -66, 1.5, 'rgba(60,90,140,.5)'); cap(0, -20, 9, -52, 1.2, 'rgba(60,90,140,.4)'); cap(0, -20, -9, -50, 1.2, 'rgba(60,90,140,.4)'); c.restore(); });
  ellipse(c, -30, 4, 30, 19, .1); c.fillStyle = '#C9903A'; c.fill(); c.save(); ellipse(c, -30, 4, 30, 19, .1); c.clip(); for (let i = 0; i < 4; i++) cap(-52 + i * 13, -18, -50 + i * 13, 26, 5, '#3A2418'); c.restore();
  ellipse(c, 4, 0, 22, 20); c.fillStyle = '#D9A04A'; c.fill(); ellipse(c, 0, -8, 12, 6, -.3); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
  circle(c, 30, -2, 17); c.fillStyle = '#C9903A'; c.fill(); ellipse(c, 37, -7, 11, 13, .2); c.fillStyle = '#E0263E'; c.fill(); ellipse(c, 34, -11, 4, 5, .2); c.fillStyle = 'rgba(255,200,200,.7)'; c.fill();
  c.beginPath(); c.arc(37, -6, 7, .2, Math.PI - .2); c.lineWidth = 3; c.strokeStyle = '#5A0A1A'; c.stroke(); cap(44, 6, 50, 14, 3, '#3A2418'); c.restore(); }
// a jellyfish: translucent bell with a rim and spots, frilly arms and thin trailing tentacles, pulsing
function jelly(x, y, s, t) { c.save(); c.translate(x, y + Math.sin(t * 1.5) * 10); c.scale(s, s); const pu = 1 + .06 * Math.sin(t * 3); c.lineCap = 'round';
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-54 + i * 18, 10); c.bezierCurveTo(-64 + i * 18 + Math.sin(t * 2 + i) * 12, 70, -44 + i * 18 + Math.sin(t * 2.4 + i) * 12, 120, -56 + i * 18 + Math.sin(t * 1.6 + i) * 14, 170); c.lineWidth = 3.5; c.strokeStyle = 'rgba(255,170,230,.6)'; c.stroke(); }
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-30 + i * 20, 10); for (let k = 1; k <= 6; k++) c.lineTo(-30 + i * 20 + Math.sin(t * 2 + i + k * 1.3) * 9, 10 + k * 16); c.lineWidth = 13 - i % 2 * 3; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,120,210,.8)'; c.stroke(); }
  c.save(); c.scale(pu, 2 - pu); c.beginPath(); c.moveTo(-66, 12); c.bezierCurveTo(-70, -70, 70, -70, 66, 12); c.quadraticCurveTo(0, 30, -66, 12); c.closePath(); const g = c.createLinearGradient(0, -60, 0, 20); g.addColorStop(0, 'rgba(255,170,235,.95)'); g.addColorStop(1, 'rgba(240,90,200,.85)'); c.fillStyle = g; c.fill();
  ellipse(c, 0, 12, 66, 10); c.fillStyle = 'rgba(255,210,245,.8)'; c.fill(); [[-30, -20], [0, -36], [30, -20], [-14, -6], [18, -4]].forEach(([dx, dy]) => { circle(c, dx, dy, 7); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); }); ellipse(c, -26, -38, 18, 8, -.5); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
  [-1, 1].forEach(sd => { c.beginPath(); c.arc(sd * 18, -4, 7, .15 * Math.PI, .85 * Math.PI); c.lineWidth = 4; c.strokeStyle = '#5A1A6A'; c.stroke(); }); c.restore(); c.restore(); }
function rabbit(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); const br = 1 + .03 * Math.sin(t * 2.2); ellipse(c, 0, 4, 120, 16); c.fillStyle = 'rgba(8,4,40,.4)'; c.fill();
  circle(c, -84, -30, 22); c.fillStyle = '#fff'; c.fill(); c.save(); c.scale(br, br); ellipse(c, 0, -46, 92, 56); c.fillStyle = '#D8CCF0'; c.fill(); ellipse(c, -10, -66, 60, 22); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); c.restore();
  cap(52, -96, 20, -150, 26, '#D8CCF0'); cap(50, -100, 24, -144, 10, '#FFB0D0'); cap(72, -92, 62, -150, 24, '#C8BCE8');
  circle(c, 76, -56, 42); c.fillStyle = '#E4DAF8'; c.fill(); ellipse(c, 108, -46, 12, 9); c.fillStyle = '#FF9AC0'; c.fill(); c.beginPath(); c.arc(84, -62, 9, .15 * Math.PI, .85 * Math.PI); c.lineWidth = 4.5; c.lineCap = 'round'; c.strokeStyle = '#2A0A5E'; c.stroke(); ellipse(c, 60, -6, 34, 14); c.fillStyle = '#E4DAF8'; c.fill(); c.restore(); }
function nightHill(t) { const f = x => 800 - 60 * Math.sin((x + 300) / 620) - 16 * Math.sin(x / 140); c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 30) c.lineTo(x, f(x)); c.lineTo(W + 20, H + 20); c.closePath(); const g = c.createLinearGradient(0, 720, 0, H); g.addColorStop(0, '#2A6A8A'); g.addColorStop(1, '#0E2A5A'); c.fillStyle = g; c.fill(); c.save(); c.clip(); texFill('#06143A', .25); texFill('#9AF0E0', .1, 1.5); c.restore(); return f; }
function shotWhy(t) { const l = i => LT('why', i), e = SE('why'); nightSkyW(t, { seed: 1, moonX: 1650 });
  const k0 = vis(t, l(0), l(1)); if (k0 > .001) { c.save(); c.translate(960, 500); c.scale(k0, k0); lifeRing(0, 0, 250, ease(clamp((t - l(0) - .5) / 1.5))); c.restore(); pill(960, 110, 'A third of your life', '#2A33E0', 44, k0); const ky = pop(t, Wd('why', /thirty/) - .2) * k0; pill(1420, 500, '~30 years asleep', '#5B2BE8', 44, ky);
    cumulus(420, 640, 1.3, 77, { under: '#5A48C0', col: '#8A7AE8', hi: '#B8ACFF' }); c.save(); c.translate(600, 505); c.rotate(-Math.PI / 2); mittsR({ x: 0, y: 0, s: 300, t, eyes: 'shut', mouth: 'flat', noShadow: true, arms: { L: .2, R: .2 }, tailA: 1.45, still: true }); c.restore(); cumulus(450, 690, 1, 78, { under: '#4A3AB0', col: '#7A6AE0', hi: '#A89CFF' }); zzz(400, 400, t, k0); }
  const k1 = vis(t, l(1), l(2)); if (k1 > .001) { c.save(); c.globalAlpha = k1; const f = nightHill(t);
    [[1380, 0], [1500, 1], [1620, 2], [1440, 3], [1570, 4]].forEach(([bx, i]) => { circle(c, bx, f(bx) - 60 - (i > 2 ? 60 : 0), 110 - i * 6); c.fillStyle = i % 2 ? '#0E2A4A' : '#0A2040'; c.fill(); });
    const pk = fin(t, Wd('why', /predators/) - 1.2, .5), blink = (t * .9) % 2.6 < .12 ? .1 : 1; [-1, 1].forEach(sd => { ellipse(c, 1490 + sd * 34, f(1490) - 150, 20 * pk, 13 * pk * blink, sd * .2); c.fillStyle = '#FFE24A'; c.fill(); ellipse(c, 1490 + sd * 34, f(1490) - 150, 5 * pk, 12 * pk * blink); c.fillStyle = '#1A0A30'; c.fill(); }); glow(c, 1490, f(1490) - 150, 120 * pk, 'rgba(255,220,80,.25)');
    rabbit(700, f(700) + 6, 1.7, t); zzz(880, f(700) - 260, t, 1); blades(t, { h: 150, cols: ['#06143A', '#0A1E4A', '#081838'], hi: 'rgba(120,200,255,.3)' }); c.restore();
    pill(960, 110, 'Asleep = helpless', '#F0264E', 44, k1 * pop(t, Wd('why', /helpless/) - .2)); bubble(1500, 430, ['Dinner?'], k1 * pop(t, Wd('why', /predators/) - .3), [0, 1]); }
  const k2 = vis(t, l(2), e + .3); if (k2 > .001) { c.save(); c.globalAlpha = Math.min(1, k2 * 1.5);
    // left: the fly dozing on a leaf beside a peach; right: the jellyfish in a round glass bowl
    c.save(); c.translate(560, 560); c.scale(k2, k2); radial(0, 0, 420, 'rgba(120,255,170,.18)'); leafR(-330, 190, 620, 190, 1.25, '#1FA85A', '#0E7A44'); leafR(-250, 250, 500, 150, 1.5, '#27B868', '#0E7A44'); circle(c, 210, 96, 110); c.fillStyle = '#FF9A5A'; c.fill(); circle(c, 180, 66, 80); c.fillStyle = '#FFB87A'; c.fill(); cap(214, -12, 226, -44, 12, '#6B3A1F'); leafR(226, -40, 90, 30, 1, '#27B868', '#0E7A44'); ellipse(c, 150, 40, 30, 16, -.6); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
    fly(-40, 70, 2.3, t); c.restore(); zzz(640, 470, t, k2);
    c.save(); c.translate(1360, 520); c.scale(k2, k2); radial(0, 0, 460, 'rgba(90,200,255,.25)'); circle(c, 0, 0, 290); c.fillStyle = 'rgba(190,230,255,.22)'; c.fill(); c.save(); circle(c, 0, 0, 274); c.clip(); const wg = c.createLinearGradient(0, -200, 0, 280); wg.addColorStop(0, '#3AB8F0'); wg.addColorStop(1, '#1440B0'); c.fillStyle = wg; c.fillRect(-300, -190 + Math.sin(t * 1.3) * 5, 600, 500); ellipse(c, 0, -190, 300, 16); c.fillStyle = 'rgba(200,245,255,.6)'; c.fill();
    ellipse(c, 0, 270, 300, 50); c.fillStyle = '#E8C88A'; c.fill(); [[-150, 240, 26], [-90, 252, 16], [170, 244, 22]].forEach(([px, py, pr]) => { circle(c, px, py, pr); c.fillStyle = '#9A8AC8'; c.fill(); circle(c, px - 5, py - 6, pr * .5); c.fillStyle = '#B8ACE0'; c.fill(); }); [[-200, 1], [200, -1]].forEach(([px, sd]) => { for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(px + i * 16 * sd, 250); c.quadraticCurveTo(px + i * 16 * sd + Math.sin(t * 1.4 + i) * 22, 120, px + i * 10 * sd, 20 + i * 40); c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = i % 2 ? '#1FA85A' : '#27B868'; c.stroke(); } });
    for (let i = 0; i < 8; i++) { const R = rng(880 + i), u = wrapN(R() + t * (.12 + R() * .1), 1); circle(c, -200 + R() * 400 + Math.sin(t * 2 + i) * 6, 240 - u * 420, 4 + R() * 6); c.strokeStyle = 'rgba(220,245,255,.7)'; c.lineWidth = 2.5; c.stroke(); }
    jelly(0, -40, 1.5, t); c.restore(); circle(c, 0, 0, 282); c.lineWidth = 16; c.strokeStyle = 'rgba(235,248,255,.75)'; c.stroke(); c.beginPath(); c.arc(0, 0, 250, -2.5, -1.8); c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); c.restore(); zzz(1500, 330, t, k2); c.restore();
    pill(560, 860, 'Fruit flies', '#FF8F1F', 40, k2); pill(1360, 870, 'Jellyfish', '#F01FB8', 40, k2); }
  pill(960, 110, 'Too risky to be optional', '#F0264E', 44, vis(t, l(3), e + .3)); }
function shotForces(t) { const l = i => LT('forces', i), e = SE('forces'); neuroW(t);
  brainR(760, 520, 300, t, { scn: fin(t, l(1), .6) });
  if (t >= l(1) && t < l(3)) { pill(1000, 210, 'Body clock', '#FF8F1F', 40, pop(t, l(1) + .4)); dayDial(1450, 470, 170, t, { ang: t * .3 }); }
  if (t >= l(2) && t < l(3)) { for (let i = 0; i < 6; i++) molecule(1300 + Math.cos(t + i) * 220, 760 + Math.sin(t * 1.3 + i) * 60, 1.4, 'mel', t + i); pill(1450, 876, 'Melatonin', '#5B2BE8', 38, pop(t, Wd('forces', /melatonin/))); }
  if (t >= l(3)) { const fill = ease(clamp((t - l(3) - .3) / (e - l(3) - 1))); c.save(); c.translate(1450, 520); circle(c, 0, 0, 210); c.fillStyle = 'rgba(200,220,255,.25)'; c.fill(); c.save(); circle(c, 0, 0, 196); c.clip(); c.fillStyle = 'rgba(255,226,74,.55)'; c.fillRect(-210, 196 - 392 * fill, 420, 400); for (let i = 0; i < 18 * fill; i++) { const R = rng(i + 9); molecule((R() - .5) * 300, 160 - R() * 360 * fill, 1.2, 'aden', R() * 6 + t); } c.restore(); circle(c, 0, 0, 203); c.lineWidth = 12; c.strokeStyle = 'rgba(235,245,255,.55)'; c.stroke(); c.beginPath(); c.arc(0, 0, 176, -2.6, -1.9); c.lineWidth = 10; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke(); cap(-60, -206, 60, -206, 40, '#EDEAFF'); c.restore();
    pill(1450, 180, 'Adenosine', '#FFB020', 44, pop(t, Wd('forces', /adenosine/)), '#3A2400'); pill(1450, 860, 'Sleep pressure', '#F01FB8', 40, pop(t, l(3) + 1.2)); } }
function shotCoffee(t) { const l = i => LT('coffee', i), e = SE('coffee'); fillBg(['#3A0A40', '#6A1A6A', '#8A2A70']); texFill('#FFB0E0', .1, 1.2); radial(960, 540, 700, 'rgba(255,120,200,.3)');
  const T = (x, y, r, rot) => { c.save(); c.translate(x, y); c.rotate(rot); ellipse(c, 0, 0, r * 1.4, r); c.fillStyle = '#FF8AC0'; c.fill(); c.save(); ellipse(c, 0, 0, r * 1.4, r); c.clip(); texFill('#C0306A', .2, 1); c.restore(); c.restore(); };
  T(960, -60, 300, 0); T(960, 1140, 300, 0);
  const caf = fin(t, l(1), .8), crash = fin(t, l(3), .8);
  for (let i = 0; i < 5; i++) { const x = 720 + i * 120, y = 880; c.beginPath(); c.arc(x, y, 34, Math.PI, 0); c.lineWidth = 14; c.strokeStyle = '#F01FB8'; c.stroke(); const blocked = caf > (i + 1) / 6 && crash < .5; if (blocked) molecule(x, y - 16, 1.3, 'caf'); }
  for (let i = 0; i < 10; i++) { const R = rng(70 + i), ph = (t * .4 + R()) % 1, x = 650 + R() * 620, y = 300 + ph * 520 + (crash > .5 ? 0 : 0); molecule(x, y, 1.2, 'aden', t * (1 + R())); }
  pill(960, 110, 'Adenosine docks', '#FFB020', 42, vis(t, S0('coffee') + .3, l(1)), '#3A2400'); pill(960, 110, 'Caffeine blocks it', '#B8783A', 42, vis(t, l(1) + .3, l(3)));
  pill(960, 110, 'Then: the crash', '#F0264E', 46, pop(t, l(3) + .2)); if (crash > 0) { radial(960, 540, 600 * crash, `rgba(255,226,74,${.25 * crash})`); } }
function hypnogram(x, y, w, h, k) { const st = [0, 2, 3, 4, 4, 3, 1, 2, 3, 4, 3, 1, 2, 3, 3, 1, 1, 2, 3, 1, 1, 2, 1, 1, 1, 0], n = st.length, lv = v => y + v * h / 4; c.lineCap = 'round';
  c.font = '600 26px Outfit'; c.textAlign = 'right'; c.textBaseline = 'middle'; [['Awake', 0, '#EDEAFF'], ['REM', 1, '#FF7AD8'], ['Light', 2.5, '#9FE6FF'], ['Deep', 4, '#9FE6FF']].forEach(([nm, v, col]) => { c.fillStyle = col; c.fillText(nm, x - 26, lv(v)); });
  for (let i = 0; i < n - 1 && i / (n - 1) < k; i++) { const x0 = x + i * w / (n - 1), x1 = x + (i + 1) * w / (n - 1); cap(x0, lv(st[i]), x1, lv(st[i]), 10, st[i] === 1 ? '#F01FB8' : '#7FE0FF'); if (st[i + 1] !== st[i]) cap(x1, lv(st[i]), x1, lv(st[i + 1]), 10, '#7FE0FF'); } }
function shotCycles(t) { const l = i => LT('cycles', i), e = SE('cycles'), rem = t >= l(2) && t < l(3); bedroom(t, { mugs: 0, sleep: 1 }); sleepingMitts(t, { look: rem ? [Math.sin(t * 12) * 1.6, Math.sin(t * 7) * .8] : [0, 0] });
  c.save(); c.shadowColor = 'rgba(8,4,60,.45)'; c.shadowBlur = 26; c.shadowOffsetY = 10; rrect(c, 210, 84, 1500, 246, 123); c.fillStyle = '#0D0838'; c.fill(); c.restore(); rrect(c, 210, 84, 1500, 246, 123); c.lineWidth = 5; c.strokeStyle = 'rgba(150,130,255,.5)'; c.stroke(); hypnogram(450, 128, 1150, 158, fin(t, l(0), 3));
  pill(960, 334, '~90 min cycles', '#2A33E0', 36, pop(t, l(0) + .4)); pill(960, 432, 'Deep sleep: repair', '#2FAE4A', 38, vis(t, l(1), l(2)));
  if (t >= l(1) && t < l(2)) for (let i = 0; i < 8; i++) { const R = rng(i + 30), ph = (t * .6 + R()) % 1; star4(720 + R() * 460, 740 - ph * 200, 14, '#B8FF9A', Math.sin(ph * Math.PI)); }
  pill(960, 432, 'REM: dreams', '#F01FB8', 38, vis(t, l(2), l(3))); pill(960, 432, 'Muscles switched off', '#5B2BE8', 38, pop(t, l(3) + .3)); basket(t); }
function shotDreams(t) { const l = i => LT('dreams', i); bedroom(t, { mugs: 0, sleep: 1 }); sleepingMitts(t); basket(t);
  const k = fin(t, S0('dreams') + .3, .5) * (1 - fin(t, l(1) + 1.2, .4)) + fin(t, l(2) + .4, .5); if (k > .01) { c.save(); c.globalAlpha = Math.min(1, k * 1.6); [[650, 512, 18], [704, 452, 28], [782, 392, 40]].forEach(([x, y, r], i) => { if (k > (i + 1) * .2) { circle(c, x, y, r); c.fillStyle = '#F7F4FF'; c.fill(); } });
    c.translate(1000, 290); c.scale(.5 + .5 * k, .5 + .5 * k); c.translate(-1000, -290); [[-150, 0, 120], [0, -50, 150], [150, 0, 120], [0, 60, 120]].forEach(([dx, dy, r]) => { circle(c, 1000 + dx, 290 + dy, r); c.fillStyle = '#F7F4FF'; c.fill(); });
    const ph = (t * .3) % 1, dxx = lerp(370, -390, ph); c.save(); c.beginPath(); c.ellipse(1000, 290, 258, 150, 0, 0, TAU); c.clip(); c.translate(1000, 330); circle(c, dxx - 90, -10, 40); c.fillStyle = '#E8A350'; c.fill(); c.beginPath(); c.arc(dxx - 90, -10, 28, 0, TAU); c.lineWidth = 18; c.strokeStyle = '#FF7AB8'; c.stroke(); biscuitR({ x: dxx + 70, y: 60, s: 120, t, flip: -1, wag: 1.5, tongue: true }); c.restore(); c.restore(); }
  pill(1500, 110, 'Most dreams: forgotten in minutes', '#5B2BE8', 36, vis(t, l(1) + .3, l(2) + .2)); }
function shotParalysis(t) { const l = i => LT('paralysis', i); bedroom(t, { mugs: 0, lamp: 0, sleep: 1 }); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(80,110,230,.55)'; c.fillRect(0, 0, W, H); c.restore();
  const ks = fin(t, l(1) + .5, 1.2); if (ks > 0) { c.save(); c.globalAlpha = ks * .9; c.translate(1340, 690); ellipse(c, 0, 286, 150, 22); c.fillStyle = 'rgba(4,2,20,.5)'; c.fill(); ellipse(c, 0, 0, 110, 280); c.fillStyle = '#0A0628'; c.fill(); circle(c, 0, -230, 90); c.fill(); [-1, 1].forEach(sd => { glow(c, sd * 30, -240, 26, 'rgba(255,90,120,.9)'); }); c.restore(); }
  sleepingMitts(t, { eyes: t >= l(0) + .5 ? 'wide' : 'shut', mouth: 'o', look: [.3, 1] }); basket(t);
  pill(960, 110, "Can't move", '#5B2BE8', 44, vis(t, l(0) + .4, l(2))); pill(960, 110, 'Harmless · ~1 in 13 people', '#2A33E0', 40, pop(t, l(3) + .2)); }
function shotClean(t) { const l = i => LT('clean', i), e = SE('clean'); neuroW(t, { cols: ['#160A56', '#3A1480', '#7A2A8A'] }); brainR(960, 520, 380, t, { hippo: t >= l(3) ? fin(t, l(3), .6) : 0 });
  const flow = fin(t, l(1), .6); c.save(); c.translate(960, 520); brainPath(380); c.translate(-960, -520); c.clip();
  for (let i = 0; i < 9; i++) { c.beginPath(); for (let x = 560; x <= 1360; x += 20) { const y = 300 + i * 50 + Math.sin(x / 70 + t * 2 + i) * 14; x === 560 ? c.moveTo(x, y) : c.lineTo(x, y); } c.setLineDash([40, 30]); c.lineDashOffset = -t * 120; c.lineWidth = 10; c.strokeStyle = `rgba(120,200,255,${.7 * flow})`; c.stroke(); } c.setLineDash([]);
  for (let i = 0; i < 16; i++) { const R = rng(i + 50), x = 600 + ((R() * 800 + t * 90 * flow) % 900), y = 320 + R() * 400; circle(c, x, y, 10 + R() * 8); c.fillStyle = 'rgba(230,200,60,.8)'; c.fill(); } c.restore();
  pill(960, 110, 'Flushing out waste', '#18A8E8', 44, vis(t, l(1), l(3))); pill(1500, 820, 'linked to Alzheimer\'s', '#F0264E', 36, vis(t, l(2), l(3))); pill(960, 110, 'Sorting memories', '#2FAE4A', 44, pop(t, l(3) + .2)); }
function shotYawn(t) { const l = i => LT('yawn', i); bedroom(t);
  const y1 = Math.max(0, Math.sin(clamp((t - l(0)) / 2.4) * Math.PI)), y2 = Math.max(0, Math.sin(clamp((t - l(1) - .5) / 2.2) * Math.PI));
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip(); mittsR({ x: 760, y: 900, s: 560, t, eyes: y1 > .3 ? 'shut' : 'tired', lid: .3, mouth: y1 > .3 ? 'o' : 'flat', arms: { L: .3 + y1 * 2, R: .3 + y1 * 2 } }); c.restore();
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore(); basket(t);
  if (y2 > 0) { for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(760, 505, 190 + k * 48 + y2 * 34, -.32, .32); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = `rgba(255,220,150,${.6 * y2})`; c.stroke(); } }
  pill(960, 110, 'Yawns are contagious', '#F01FB8', 42, pop(t, l(1) + .3)); pill(960, 110, 'Maybe to cool the brain?', '#2A33E0', 40, vis(t, l(2), l(3))); }
function shotH16(t) { const l = i => LT('h16', i), e = SE('h16'); bedroom(t);
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip(); mittsR({ x: 760, y: 900, s: 560, t, eyes: 'tired', lid: .3 + .3 * clamp((t - l(2)) / 3), mouth: 'flat', arms: { L: .35, R: 1.5 } }); c.restore();
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore(); basket(t);
  const hrs = t < l(1) ? 16 : t < l(2) ? Math.round(lerp(16, 17, fin(t, l(1), 1))) : Math.round(lerp(17, 24, fin(t, l(2), 1.5))); pill(1300, 110, `Hours awake: ${hrs}`, '#2A33E0', 40, 1);
  const kg = vis(t, l(1), l(3)); if (kg > .001) { c.save(); c.translate(1715, 570); c.scale(kg, kg); gauge(0, 0, 160, .35 + .5 * fin(t, l(2), 1.2), t >= l(2) + .6 ? 'drunk' : 'tipsy'); c.restore(); pill(1715, 652, 'Reaction time', '#F01FB8', 34, kg); }
  bubble(860, 360, ['What was', 'I saying?'], pop(t, l(3) + .3), [-.25, 1]); }
function shotMicro(t) { const l = i => LT('micro', i), e = SE('micro'); bedroom(t);
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip(); const nod = ease(clamp((Math.max(0, Math.sin(t * 1.3)) - .8) / .14)); c.translate(760, 900); c.rotate(nod * .1); mittsR({ x: 0, y: 0, s: 560, t, eyes: nod > .5 ? 'shut' : 'tired', lid: .6, mouth: 'flat', arms: { L: .4, R: .4 } }); c.restore();
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore(); basket(t);
  const blink = t > l(0) + 1 ? ease(clamp((Math.max(0, Math.sin((t - l(0)) * 1.3)) - .88) / .07)) : 0; if (blink > 0) { c.fillStyle = `rgba(0,0,10,${.85 * blink})`; c.fillRect(0, 0, W, H); }
  pill(960, 110, 'Microsleeps', '#F01FB8', 46, pop(t, l(1) + .2)); pill(960, 110, 'Tired driving: a huge cause of crashes', '#F0264E', 38, pop(t, l(3) + .2)); }
function shotH36(t) { const l = i => LT('h36', i), e = SE('h36'); bedroom(t);
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip(); mittsR({ x: 760, y: 900, s: 560, t, eyes: 'tired', lid: .55, mouth: t >= l(3) ? 'o' : 'flat', arms: { L: .35, R: 1.5 }, hold: t >= l(3) ? (hx, hy) => { circle(c, hx, hy - .04, .07); c.fillStyle = '#E8A350'; c.fill(); c.beginPath(); c.arc(hx, hy - .04, .05, 0, TAU); c.lineWidth = .035; c.strokeStyle = '#FF7AB8'; c.stroke(); } : null }); c.restore();
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore(); basket(t);
  pill(1300, 110, 'Hours awake: 36', '#2A33E0', 40, 1);
  if (t >= l(1) && t < l(2)) { for (let i = 0; i < 5; i++) germ(300 + i * 60 + ((t - l(1)) * 60) % 200, 300 + (i % 2) * 120, .9, t + i); pill(400, 560, '4× more colds', '#2FAE4A', 38, pop(t, l(1) + .6)); }
  if (t >= l(2)) { [[1598, 'Hunger ↑', .85], [1826, 'Full ↓', .15]].forEach(([x, nm, v], i) => { const k = pop(t, l(2) + .3 + i * .4); c.save(); c.translate(x, 540); c.scale(k, k); gauge(0, 0, 76, lerp(.5, v, fin(t, l(2) + .6, 1)), ''); c.restore(); pill(x, 606, nm, i ? '#5B2BE8' : '#FF8F1F', 28, k); }); } }
function shotH72(t) { const l = i => LT('h72', i), e = SE('h72'), w = fin(t, l(1), 1.2);
  c.save(); c.filter = `hue-rotate(${Math.sin(t * .8) * 40 * w}deg) saturate(${1 + .4 * w})`; c.translate(960, 540); c.rotate(Math.sin(t * .7) * .015 * w); c.scale(1 + .02 * w * Math.sin(t), 1); c.translate(-960, -540); bedroom(t);
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip(); mittsR({ x: 760, y: 900, s: 560, t, eyes: 'wide', mouth: 'o', look: [Math.sin(t * 2), -.3], arms: { L: .35, R: .35 } }); c.restore();
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore(); basket(t); c.restore();
  if (w > 0) { c.save(); c.globalAlpha = w; [-1, 1].forEach(sd => { circle(c, LAMP[0] + sd * 30, LAMP[1] - 20, 14); c.fillStyle = '#2A0A5E'; c.fill(); }); c.beginPath(); c.arc(LAMP[0], LAMP[1] + 10, 22, .2, Math.PI - .2); c.lineWidth = 8; c.strokeStyle = '#2A0A5E'; c.stroke(); c.restore(); }
  pill(1300, 110, 'Hours awake: 72', '#2A33E0', 40, 1); pill(1700, 400, 'Hallucinations', '#F01FB8', 40, vis(t, l(2), e + .3)); }
function medal(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-60, -260); c.lineTo(-20, -100); c.lineTo(20, -100); c.lineTo(60, -260); c.closePath(); c.fillStyle = '#F0264E'; c.fill();
  radial(0, 0, 260, 'rgba(255,220,100,.4)'); circle(c, 0, 0, 170); c.fillStyle = '#E8A21E'; c.fill(); circle(c, 0, 0, 140); const g = c.createRadialGradient(-40, -50, 10, 0, 0, 150); g.addColorStop(0, '#FFF2A0'); g.addColorStop(1, '#E8A21E'); c.fillStyle = g; c.fill();
  c.font = '800 92px Outfit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#8A5A00'; c.fillText('11', 0, -14); c.font = '700 40px Outfit'; c.fillText('DAYS', 0, 56); c.restore(); }
function shotRecord(t) { const l = i => LT('record', i), e = SE('record'); nightSkyW(t, { seed: 2, moonX: 1700 });
  const k = pop(t, l(0) + .4); if (k > .01) medal(960, 520, k, t);
  for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + i / 11 * TAU, on = fin(t, l(0) + .8 + i * .2, .2); const mx = 960 + Math.cos(a) * 310, my = 520 + Math.sin(a) * 310; if (on > .5) glow(c, mx, my, 70, 'rgba(255,220,120,.5)'); circle(c, mx, my, 30); c.fillStyle = on > .5 ? '#FFE9A0' : 'rgba(255,255,255,.18)'; c.fill(); c.save(); circle(c, mx, my, 30); c.clip(); circle(c, mx + 14, my - 8, 28); c.fillStyle = on > .5 ? '#E8B84A' : 'rgba(20,10,80,.4)'; c.fill(); c.restore(); }
  mittsR({ x: 330, y: 1130, s: 560, t, eyes: 'tired', lid: .6, mouth: 'flat', look: [.8, -.4], noShadow: true }); bubble(520, 560, ['11 days?!'], vis(t, Wd('record', /eleven/), l(2) + .5), [-.5, 1]);
  pill(960, 110, '1964 · Randy Gardner', '#2A33E0', 42, pop(t, l(1) + .2)); pill(1500, 820, 'Then slept ~14 hours', '#5B2BE8', 36, pop(t, l(3) + .2)); pill(1500, 700, 'Too dangerous now', '#F0264E', 36, pop(t, l(4) + .2)); }
function shotDie(t) { const l = i => LT('die', i), e = SE('die'); nightSkyW(t, { seed: 3, moon: 0, stops: ['#0A0526', '#2A0A4A', '#4A1260', '#7A1E5A'] });
  if (t < l(1)) { const wr = 220, a = t * 3; [600, 1320].forEach(x => cap(x, 900, x, 1110, 46, '#241C66')); cap(440, 876, 1480, 876, 70, '#2E2478'); cap(456, 852, 1464, 852, 14, '#5A4CC0'); circle(c, 960, 520, wr); c.lineWidth = 20; c.strokeStyle = '#9A86F0'; c.stroke(); for (let i = 0; i < 12; i++) { const b = a + i / 12 * TAU; cap(960, 520, 960 + Math.cos(b) * wr, 520 + Math.sin(b) * wr, 5, 'rgba(200,190,255,.6)'); } cap(960, 520, 960, 838, 20, '#6E5AD0');
    ellipse(c, 960, 846, 240, 16); c.fillStyle = 'rgba(8,4,40,.45)'; c.fill(); cap(860, 838, 960, 520, 18, '#6E5AD0'); cap(1060, 838, 960, 520, 18, '#5A48C0'); circle(c, 960, 520, 26); c.fillStyle = '#EDEAFF'; c.fill();
    c.save(); c.translate(960, 520 + wr - 44); c.scale(1.5, 1.5); const st = Math.sin(t * 9); c.beginPath(); c.moveTo(-58, 4); c.bezierCurveTo(-110, 10, -130, -30, -150, -20); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = '#FFB0C0'; c.stroke(); [[-34, 1], [30, -1]].forEach(([lx, sd]) => { cap(lx, 16, lx + st * 12 * sd, 34, 9, '#FFB0C0'); });
    c.beginPath(); c.moveTo(-64, 6); c.bezierCurveTo(-60, -40, 10, -46, 44, -30); c.bezierCurveTo(70, -22, 92, -6, 100, 4); c.bezierCurveTo(70, 22, -40, 30, -64, 6); c.closePath(); c.fillStyle = '#D6CEE6'; c.fill(); ellipse(c, -10, 14, 50, 10); c.fillStyle = '#F4F0FF'; c.fill(); ellipse(c, -20, -28, 34, 9, -.1); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill();
    circle(c, 46, -36, 17); c.fillStyle = '#C6BCDA'; c.fill(); circle(c, 47, -35, 10); c.fillStyle = '#FFB0C0'; c.fill(); circle(c, 100, 3, 6); c.fillStyle = '#FF8AB0'; c.fill(); cap(92, 6, 116, -2, 1.6, '#fff'); cap(92, 8, 116, 12, 1.6, '#fff'); c.beginPath(); c.arc(72, -12, 7, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 3.5; c.strokeStyle = '#1A1050'; c.stroke(); ellipse(c, 72, -3, 8, 4); c.fillStyle = 'rgba(120,80,180,.5)'; c.fill(); c.restore(); pill(960, 110, 'Rats: 2–3 weeks', '#F0264E', 44, pop(t, l(0) + .3)); }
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
  const NC = 12, CX = 900, n = Math.round(NC * fin(t, l(0) + .3, 3)); ellipse(c, CX, 962, 150, 28); c.fillStyle = 'rgba(20,10,60,.3)'; c.fill();
  for (let i = 0; i < n; i++) { const y = 945 - i * 30, dx = Math.sin(i * 2.3) * 6; ellipse(c, CX + dx, y + 8, 110, 28); c.fillStyle = '#B8801A'; c.fill(); ellipse(c, CX + dx, y, 110, 28); c.fillStyle = '#FFD23A'; c.fill(); ellipse(c, CX - 30 + dx, y - 6, 44, 8); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); }
  if (n < NC && t > l(0) + .3) { const ph = (t * 2) % 1, ty = 945 - n * 30; c.save(); c.globalAlpha = Math.min(1, ph * 4); ellipse(c, CX, lerp(ty - 300, ty, ph * ph) + 8, 110, 28); c.fillStyle = '#B8801A'; c.fill(); ellipse(c, CX, lerp(ty - 300, ty, ph * ph), 110, 28); c.fillStyle = '#FFD23A'; c.fill(); c.restore(); }
  mittsR({ x: 560, y: 990, s: 560, t, eyes: 'tired', lid: .2 + .6 * fin(t, l(0), 6), mouth: 'flat', look: [1, .2], light: 1 });
  pill(CX, 478, 'Sleep debt', '#FF8F1F', 44, pop(t, l(1) + .2));
  ['Heart', 'Diabetes', 'Mood', 'Memory'].forEach((nm, i) => { const k = pop(t, l(2) + .3 + i * .35), x = 1260 + (i % 2) * 320, y = 450 + Math.floor(i / 2) * 290; c.save(); c.translate(x, y); c.scale(k, k);
    glow(c, 0, 0, 150, ['rgba(240,38,78,.35)', 'rgba(42,155,240,.35)', 'rgba(91,43,232,.35)', 'rgba(47,174,74,.35)'][i]); circle(c, 6, 10, 92); c.fillStyle = 'rgba(10,6,40,.35)'; c.fill();
    circle(c, 0, 0, 92); c.fillStyle = ['#F0264E', '#2A9BF0', '#5B2BE8', '#2FAE4A'][i]; c.fill(); circle(c, -28, -32, 24); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.restore();
    debtIcon(i, x, y, k); pill(x, y + 128, nm, '#2A33E0', 32, k); });
  pill(1420, 110, 'Adults: 7–9 hours', '#2FAE4A', 44, pop(t, l(3) + .2)); }
// a bottlenose dolphin in profile: rostrum, melon, curved dorsal fin, flukes, flipper, pale belly; o.shut closes the eye on this side
function dolphin(x, y, s, t, o = {}) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t) * .04 + (o.rot || 0));
  const tw = Math.sin(t * 2.2) * 10; c.beginPath(); c.moveTo(-186, -6); c.quadraticCurveTo(-240, -50 + tw, -276, -56 + tw); c.quadraticCurveTo(-252, -10 + tw, -266, 42 + tw); c.quadraticCurveTo(-230, 20, -190, 8); c.closePath(); c.fillStyle = '#2A48AA'; c.fill();
  c.beginPath(); c.moveTo(-6, -60); c.quadraticCurveTo(-26, -128, -72, -138); c.quadraticCurveTo(-58, -92, -70, -56); c.closePath(); c.fillStyle = '#2A48AA'; c.fill();
  const P = () => { c.beginPath(); c.moveTo(236, 12); c.bezierCurveTo(204, -4, 172, -34, 140, -46); c.bezierCurveTo(60, -76, -80, -68, -190, -12); c.lineTo(-198, 6); c.bezierCurveTo(-90, 52, 60, 72, 150, 38); c.bezierCurveTo(182, 32, 212, 24, 236, 12); c.closePath(); };
  P(); const g = c.createLinearGradient(0, -70, 0, 70); g.addColorStop(0, '#4A6FD8'); g.addColorStop(.55, '#2E4FB8'); g.addColorStop(1, '#263F9A'); c.fillStyle = g; c.fill();
  c.save(); P(); c.clip(); c.beginPath(); c.moveTo(240, 18); c.bezierCurveTo(150, 26, 20, 30, -200, 10); c.lineTo(-200, 90); c.lineTo(240, 90); c.closePath(); c.fillStyle = '#E4EEFF'; c.fill(); ellipse(c, 0, -52, 150, 12, -.03); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); texFill('#1A3A9A', .1, .8); c.restore();
  c.beginPath(); c.moveTo(74, 38); c.quadraticCurveTo(46, 96, 8, 104); c.quadraticCurveTo(40, 66, 34, 44); c.closePath(); c.fillStyle = '#22388E'; c.fill();
  c.beginPath(); c.moveTo(232, 14); c.quadraticCurveTo(196, 22, 166, 14); c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = '#1E3A90'; c.stroke();
  if (o.shut) { c.beginPath(); c.arc(150, -10, 8, .15 * Math.PI, .85 * Math.PI); c.lineWidth = 4; c.strokeStyle = '#122070'; c.stroke(); } else { circle(c, 150, -10, 8); c.fillStyle = '#122070'; c.fill(); circle(c, 148, -13, 2.6); c.fillStyle = '#fff'; c.fill(); }
  if (o.spout > 0) for (let i = 0; i < 7; i++) { const R = rng(i + 2), u = (t * 2 + i / 7) % 1; circle(c, 112 + (R() - .5) * 40 * u, -60 - u * 110, 6 + R() * 6); c.fillStyle = `rgba(255,255,255,${.8 * (1 - u) * o.spout})`; c.fill(); }
  c.restore(); }
function elephant(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; const br = Math.sin(t * 1.2) * 3;
  ellipse(c, 20, 236, 330, 26); c.fillStyle = 'rgba(30,10,40,.35)'; c.fill();
  c.beginPath(); c.moveTo(-222, -60); c.quadraticCurveTo(-262, 0, -246, 80); c.lineWidth = 9; c.strokeStyle = '#6E6A90'; c.stroke(); ellipse(c, -246, 92, 9, 18); c.fillStyle = '#4A4668'; c.fill();
  [[-150, '#77739A'], [90, '#77739A']].forEach(([lx, col]) => { cap(lx, 60, lx, 196, 78, col); });
  ellipse(c, 0, -10 + br, 240, 150); const g = c.createLinearGradient(0, -160, 0, 150); g.addColorStop(0, '#B4B0D0'); g.addColorStop(1, '#8A86AC'); c.fillStyle = g; c.fill(); ellipse(c, -40, -110 + br, 150, 30, -.05); c.fillStyle = 'rgba(255,240,230,.25)'; c.fill();
  [[-80, '#9A96BA'], [170, '#9A96BA']].forEach(([lx, col]) => { cap(lx, 70, lx, 198, 84, col); [-24, 0, 24].forEach(d => { ellipse(c, lx + d, 230, 11, 8); c.fillStyle = '#E8E0D0'; c.fill(); }); });
  circle(c, 226, -64, 118); c.fillStyle = '#A6A2C6'; c.fill(); ellipse(c, 200, -120, 70, 22, -.3); c.fillStyle = 'rgba(255,240,230,.22)'; c.fill();
  c.beginPath(); c.moveTo(300, -20); c.bezierCurveTo(350, 40, 330, 150, 318, 190); c.bezierCurveTo(312, 226, 270, 224, 276, 196); c.lineWidth = 46; c.strokeStyle = '#A6A2C6'; c.stroke(); c.lineWidth = 46; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(306 + i * 3, 20 + i * 30, 24, .1, 1.2); c.lineWidth = 3; c.strokeStyle = 'rgba(90,86,130,.5)'; c.stroke(); }
  c.beginPath(); c.moveTo(268, 26); c.quadraticCurveTo(300, 80, 350, 70); c.lineWidth = 20; c.strokeStyle = '#F8F2E2'; c.stroke();
  const ef = Math.sin(t * 1.5) * .05; c.save(); c.translate(160, -90); c.rotate(ef); c.beginPath(); c.moveTo(20, -70); c.bezierCurveTo(-100, -110, -130, 30, -60, 110); c.bezierCurveTo(-10, 150, 40, 90, 44, 20); c.closePath(); c.fillStyle = '#8A86AC'; c.fill(); c.beginPath(); c.moveTo(10, -44); c.bezierCurveTo(-70, -70, -92, 30, -46, 86); c.bezierCurveTo(-10, 110, 20, 70, 24, 16); c.closePath(); c.fillStyle = '#C8A8C8'; c.fill(); c.restore();
  c.beginPath(); c.arc(268, -84, 12, .15 * Math.PI, .85 * Math.PI); c.lineWidth = 6; c.strokeStyle = '#2A2450'; c.stroke(); ellipse(c, 262, -52, 16, 9); c.fillStyle = 'rgba(255,150,170,.35)'; c.fill();
  c.restore(); }
function savanna(t) { const dr = driftX(t);
  fillBg(['#1A1260', '#5A2A8A', '#D8607A', '#FFB060'], 0, 0, 0, 660); starField(t, .7, 300); sunDisc(430, 560, 110, .7, { t, rays: .6 });
  for (let i = 0; i < 5; i++) { const x = wrapN(i * 480 + t * 5, 2400) - 240; cap(x, 300 + (i % 3) * 70, x + 320, 300 + (i % 3) * 70, 24, 'rgba(255,170,150,.3)'); }
  const band = (y0, amp, wl, col, d) => { c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 30) c.lineTo(x, y0 - amp * Math.sin((x + d * dr * 8 + y0) / wl)); c.lineTo(W + 20, H + 20); c.closePath(); c.fillStyle = col; c.fill(); };
  band(640, 30, 420, '#8A3A7A', .2); band(680, 22, 300, '#6A2A6A', .4);
  const acacia = (x, y, s2, col) => { c.save(); c.translate(x, y); c.scale(s2, s2); c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -120, -30, -200); c.lineWidth = 22; c.strokeStyle = col; c.stroke(); c.beginPath(); c.moveTo(4, -110); c.quadraticCurveTo(50, -160, 90, -196); c.lineWidth = 14; c.stroke(); [[-40, -220, 190, 40], [80, -214, 150, 34], [10, -250, 150, 30]].forEach(([ex, ey, w, h]) => { ellipse(c, ex, ey, w, h); c.fillStyle = col; c.fill(); }); c.restore(); };
  acacia(1560 - dr * .5, 700, 1.5, '#3A1650'); acacia(240 - dr * .5, 690, 1.1, '#44195A'); acacia(1180 - dr * .4, 680, .7, '#5A2468');
  c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 30) c.lineTo(x, 720 - 14 * Math.sin((x + 100) / 380)); c.lineTo(W + 20, H + 20); c.closePath(); const g = c.createLinearGradient(0, 700, 0, H); g.addColorStop(0, '#C87A3A'); g.addColorStop(1, '#5A2E3A'); c.fillStyle = g; c.fill(); c.save(); c.clip(); texFill('#3A1420', .22); texFill('#FFD890', .14, 1.6);
  for (let i = 0; i < 40; i++) { const R = rng(7300 + i), x = R() * W, y = 740 + R() * 320, hh = 20 + R() * 30; for (let k = -1; k <= 1; k++) cap(x, y, x + k * 10, y - hh, 5, i % 2 ? '#E8A850' : '#A85A30'); } c.restore(); }
function bat(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 1.1) * .04); c.lineCap = 'round';
  cap(-12, 0, -12, 30, 7, '#3A2418'); cap(12, 0, 12, 30, 7, '#3A2418'); ellipse(c, 0, 110, 56, 84); c.fillStyle = '#8A5A3A'; c.fill(); ellipse(c, 0, 120, 30, 56); c.fillStyle = '#B88A5A'; c.fill();
  [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(sd * 20, 30); c.bezierCurveTo(sd * 90, 60, sd * 80, 180, sd * 8, 214); c.bezierCurveTo(sd * 30, 150, sd * 20, 90, sd * 20, 30); c.closePath(); c.fillStyle = sd < 0 ? '#4A2E22' : '#5A3828'; c.fill(); c.beginPath(); c.moveTo(sd * 22, 34); c.quadraticCurveTo(sd * 70, 110, sd * 12, 208); c.lineWidth = 3; c.strokeStyle = 'rgba(255,200,150,.25)'; c.stroke(); });
  circle(c, 0, 226, 44); c.fillStyle = '#8A5A3A'; c.fill(); [-1, 1].forEach(sd => { c.beginPath(); c.moveTo(sd * 14, 256); c.quadraticCurveTo(sd * 30, 316, sd * 44, 240); c.closePath(); c.fillStyle = '#6A4028'; c.fill(); c.beginPath(); c.moveTo(sd * 22, 258); c.quadraticCurveTo(sd * 30, 296, sd * 38, 248); c.closePath(); c.fillStyle = '#E8A0A0'; c.fill(); c.beginPath(); c.arc(sd * 16, 224, 8, 1.15 * Math.PI, 1.85 * Math.PI); c.lineWidth = 4; c.strokeStyle = '#2A1410'; c.stroke(); });
  ellipse(c, 0, 206, 12, 9); c.fillStyle = '#4A2E22'; c.fill(); ellipse(c, -14, 244, 16, 8, -.4); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); c.restore(); }
function shotAnimals(t) { const l = i => LT('animals', i), e = SE('animals');
  if (t < l(2)) { seaW(t, { hy: 430, sunX: 1560 }); const up = fin(t, Wd('animals', /breathe/) - 1.2, .8), dx = 900 + Math.sin(t * .5) * 60, dy = 650 - up * 60 + Math.sin(t * 1.3) * 8;
    dolphin(dx, dy, 1.9, t, { shut: t >= l(1), spout: up, rot: -up * .12 });
    c.save(); const wg = c.createLinearGradient(0, 690, 0, H); wg.addColorStop(0, 'rgba(40,130,235,.4)'); wg.addColorStop(1, 'rgba(8,36,114,.75)'); c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 30) c.lineTo(x, 700 + Math.sin(x / 130 + t * 1.6) * 10); c.lineTo(W + 20, H + 20); c.closePath(); c.fillStyle = wg; c.fill();
    c.beginPath(); for (let x = -20; x <= W + 20; x += 30) { const yy = 700 + Math.sin(x / 130 + t * 1.6) * 10; x === -20 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = 'rgba(210,245,255,.75)'; c.stroke(); for (let i = 0; i < 9; i++) { const R = rng(660 + i); ellipse(c, dx - 300 + R() * 600, 700 + R() * 20, 30 + R() * 40, 5); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); } c.restore();
    // the brain from above: one half asleep, one awake, and they take turns
    const kb = pop(t, l(1) + .5); if (kb > .01) { const sw = Math.floor((t - l(1)) / 2.2) % 2, bx = 1480, by = 300; dots(qpts([dx + 250, dy - 40], [1300, 520], [bx - 110, by + 120], 7), '#fff', kb);
      c.save(); c.translate(bx, by); c.scale(kb, kb); circle(c, 0, 8, 172); c.fillStyle = 'rgba(8,4,60,.35)'; c.fill(); circle(c, 0, 0, 165); c.fillStyle = '#1A1470'; c.fill(); circle(c, 0, 0, 165); c.lineWidth = 10; c.strokeStyle = '#fff'; c.stroke();
      [-1, 1].forEach(sd => { const awake = (sd > 0) === !sw; c.save(); c.beginPath(); c.rect(sd > 0 ? 5 : -200, -200, 195, 400); c.clip(); if (awake) glow(c, sd * 60, 0, 150, 'rgba(255,230,110,.7)'); ellipse(c, 0, 0, 108, 126); c.fillStyle = awake ? '#FFB8D8' : '#7A5AA8'; c.fill(); for (let i = 0; i < 10; i++) { const R = rng(30 + i); c.beginPath(); c.arc(sd * (20 + R() * 70), -100 + R() * 200, 16 + R() * 14, R() * 6, R() * 6 + 2.4); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = awake ? 'rgba(200,60,130,.55)' : 'rgba(40,20,90,.5)'; c.stroke(); } c.restore();
        c.font = '800 46px Outfit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = awake ? '#FFE24A' : '#C9B8FF'; c.fillText(awake ? '!' : 'z', sd * 60, 0); }); c.restore(); }
    pill(960, 110, 'Dolphins: half a brain at a time', '#2A33E0', 40, pop(t, l(1) + .3)); pill(430, 300, 'Clever sleepers', '#5B2BE8', 40, vis(t, l(0) + .2, l(1))); pill(500, 560, 'up for air', '#18A8E8', 36, pop(t, Wd('animals', /breathe/) - .4)); }
  else if (t < l(3)) { seaW(t, { hy: 760, sunX: 400 }); const gx = 960 + Math.sin(t * .6) * 120, gy = 460 + Math.cos(t * .6) * 50; albatrossR(gx, gy, 900, -Math.cos(t * .6) * .12, t, { asleep: 1, col: { wing: '#1E1C34', edge: '#34305A', patch: '#2A2848', body: '#262440', bill: '#8A90B0', tip: '#6A7090', pouch: '#F0264E' } }); zzz(gx + 150, gy - 60, t, 1, 1.3);
    pill(960, 110, 'Frigatebirds nap while flying', '#2A33E0', 40, pop(t, l(2) + .3)); pill(1480, 300, 'a few seconds at a time', '#FF8F1F', 36, pop(t, Wd('animals', /seconds/) - .5)); }
  else if (t < l(4)) { savanna(t); elephant(960, 640, 1.25, t); zzz(1330, 470, t, 1, 1.4); pill(960, 110, 'Wild elephants: ~2 hours', '#2A33E0', 40, pop(t, l(3) + .3)); pill(1560, 330, 'asleep on their feet', '#FF8F1F', 36, pop(t, l(3) + 2.2)); blades(t, { h: 130, cols: ['#3A1428', '#4A1A30', '#2E1020'], hi: 'rgba(255,170,110,.3)' }); }
  else { nightSkyW(t, { seed: 6, moonX: 420, moonY: 420, moonR: 130 }); c.save(); c.translate(-driftX(t), 0); c.beginPath(); c.moveTo(-60, 150); c.bezierCurveTo(500, 60, 1300, 220, 2000, 110); c.lineWidth = 90; c.lineCap = 'round'; c.strokeStyle = '#5A3420'; c.stroke(); c.lineWidth = 20; c.strokeStyle = 'rgba(255,190,130,.2)'; c.stroke();
    [[300, 150, .4], [620, 130, -.5], [1300, 190, .6], [1640, 160, -.3], [1100, 170, 2.6], [760, 120, 3.4]].forEach(([lx, ly, a], i) => leafR(lx, ly, 150, 50, a + Math.sin(t * 1.2 + i) * .04, i % 2 ? '#1E6A5A' : '#27806A', '#0E4A44')); c.restore();
    c.save(); c.translate(-driftX(t), 0); bat(930, 142, 1.7, t); c.restore(); zzz(1060, 560, t, 1, 1.3); pill(500, 760, 'Brown bats: ~20 hours', '#5B2BE8', 40, pop(t, l(4) + .3)); bubble(1380, 420, ['Relatable.'], pop(t, Wd('animals', /relatable/) - .2), [-.5, 1]); } }
const dots = (pts, col, a, r = 7) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; pts.forEach(([x, y]) => { circle(c, x, y, r); c.fillStyle = col; c.fill(); }); c.restore(); };
const qpts = (a, b, d, n) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), v = 1 - u; return [v * v * a[0] + 2 * v * u * b[0] + u * u * d[0], v * v * a[1] + 2 * v * u * b[1] + u * u * d[1]]; });
function shotNap(t) { const l = i => LT('nap', i), e = SE('nap');
  meadow(t, 0, { mid: gy => { const tx = 1300, ty = gy(tx); cap(tx, ty + 40, tx, ty - 240, 60, '#8A4A1E'); [[-90, -280, 150, '#128A3A'], [60, -320, 170, '#1FA83E'], [-20, -420, 140, '#27B845']].forEach(([dx, dy, r, col]) => { circle(c, tx + dx, ty + dy, r); c.fillStyle = col; c.fill(); });
    const ny = gy(1050) + 26; ellipse(c, 1060, ny + 78, 270, 26); c.fillStyle = 'rgba(6,70,30,.35)'; c.fill(); c.save(); c.translate(852, ny); c.rotate(Math.PI / 2); mittsR({ x: 0, y: 0, s: 420, t, eyes: t >= l(3) ? 'tired' : 'shut', lid: .5, mouth: 'flat', noShadow: true, arms: { L: .2, R: .2 }, tailA: 1.67, still: true }); c.restore(); zzz(1180, ny - 150, t, t < l(3) ? 1 : 0); } });
  const kg = vis(t, l(1), l(3)); if (kg > .001) { c.save(); c.translate(480, 560); c.scale(kg, kg); gauge(0, 0, 165, .55 * fin(t, l(1) + .3, 1.2), `${Math.round(26 * fin(t, l(1) + .3, 1.2))} min`); c.restore(); pill(480, 640, 'Alertness ↑', '#2FAE4A', 36, kg); }
  pill(560, 300, 'Keep it under 20 min', '#2A33E0', 40, vis(t, l(2), e + .3)); pill(560, 400, 'Too long = groggy', '#F0264E', 36, pop(t, l(3) + .3)); }
function shotTeens(t) { const l = i => LT('teens', i), e = SE('teens'); nightSkyW(t, { seed: 4, moon: 0 });
  dayDial(620, 570, 200, t, { ang: 0 }); dayDial(1300, 570, 200, t, { ang: -TAU / 12 * fin(t, l(1), 1.2) });
  pill(620, 858, 'Adult', '#2A33E0', 40, pop(t, l(0) + .3)); pill(1300, 858, 'Teenager', '#F01FB8', 40, pop(t, l(0) + .6)); pill(1300, 236, '+2 hours later', '#FF8F1F', 40, pop(t, l(1) + .6)); pill(960, 110, 'Later school start = better grades', '#2FAE4A', 38, pop(t, l(3) + .3)); }
function icon(i, x, y, k, t) { if (k <= .01) return; c.save(); c.translate(x, y); c.scale(k, k); circle(c, 0, 0, 130); c.fillStyle = ['#FFD23A', '#B8783A', '#2A1F6E', '#5B2BE8'][i]; c.fill();
  if (i === 0) { sunDisc(0, 0, 60, 0, { rays: 0 }); }
  if (i === 1) { cap(-30, 40, -30, -30, 80, '#F4F1FF'); c.beginPath(); c.arc(30, 0, 22, -1.2, 1.4); c.lineWidth = 12; c.strokeStyle = '#F4F1FF'; c.stroke(); cap(-90, -90, 90, 90, 18, '#F0264E'); }
  if (i === 2) { circle(c, 0, 0, 60); c.fillStyle = '#EDEBFF'; c.fill(); circle(c, 24, -16, 54); c.fillStyle = '#2A1F6E'; c.fill(); for (let k2 = 0; k2 < 3; k2++) star4(-60 + k2 * 50, 60, 12, '#fff', 1); }
  if (i === 3) { c.rotate(.5); cap(0, -60, 0, 60, 70, '#1A1050'); cap(0, -50, 0, 50, 54, '#3A2A8A'); c.rotate(-.5); cap(-90, -90, 90, 90, 18, '#F0264E'); }
  c.restore(); }
function shotTips(t) { const l = i => LT('tips', i); nightSkyW(t, { seed: 5, moon: 0 });
  ['Morning light', 'No late coffee', 'Dark, cool room', 'Phone down'].forEach((nm, i) => { const k = pop(t, l(0) + .6 + i * .5); icon(i, 330 + i * 420, 500, k, t); pill(330 + i * 420, 720, nm, '#2A33E0', 34, k); });
  pill(960, 110, 'Sleep better', '#2FAE4A', 46, pop(t, l(0) + .2)); }
function shotEnd(t) { const l = i => LT('end', i), e = SE('end'); bedroom(t, { day: fin(t, l(1), 1.5), mugs: 0, sleep: 1 });
  sleepingMitts(t, { mouth: t >= l(1) ? 'smile' : 'flat' }); mugs(t); zzz(620, 500, t, t >= l(1) ? 1 : 0);
  const bx = 1640, by = 960; if (t < l(2)) basket(t); else { c.save(); ellipse(c, bx, by + 6, 190, 34); c.fillStyle = 'rgba(10,6,40,.4)'; c.fill(); c.beginPath(); c.ellipse(bx, by - 30, 180, 80, 0, 0, Math.PI); c.closePath(); c.fillStyle = '#C97F34'; c.fill(); ellipse(c, bx, by - 34, 170, 40); c.fillStyle = '#5B2BE8'; c.fill(); c.restore(); biscuitR({ x: bx, y: by - 30, s: 260, t, flip: -1, wag: 1.5, tongue: true }); }
  pill(1300, 110, t >= l(1) ? `Slept: ${Math.round(14 * fin(t, l(1), 2))} h` : 'Hours awake: 72+', '#2A33E0', 40, 1); pill(1640, 640, 'Biscuit wins', '#FF8F1F', 40, pop(t, l(2) + .8)); }

// ================= compositor =================
const SCN = [['hook', t => shotTitle(t), null], ['intro', shotIntro, 'iris'], ['why', shotWhy, 'push'], ['forces', shotForces, 'push'], ['coffee', shotCoffee, 'iris'], ['cycles', shotCycles, 'iris'],
  ['dreams', shotDreams, 'fade'], ['paralysis', shotParalysis, 'fade'], ['clean', shotClean, 'iris'], ['yawn', shotYawn, 'iris'], ['h16', shotH16, 'fade'], ['micro', shotMicro, 'fade'], ['h36', shotH36, 'fade'],
  ['h72', shotH72, 'fade'], ['record', shotRecord, 'iris'], ['die', shotDie, 'push'], ['debt', shotDebt, 'push'], ['animals', shotAnimals, 'iris'], ['nap', shotNap, 'pan'], ['teens', shotTeens, 'iris'], ['tips', shotTips, 'push'], ['end', shotEnd, 'iris']];
const SUBS = { why: [1, 2], animals: [2, 3, 4], die: [1] };
const TD = .5;
function push(t, t0, A, B, fade) { const k = ease(clamp((t - t0) / TD)); if (fade) { A(); c.save(); c.globalAlpha = k; B(); c.restore(); return; }
  c.save(); c.translate(CW, CH2); const sb = lerp(.86, 1, k); c.scale(sb, sb); c.translate(-CW, -CH2); B(); c.restore(); c.save(); c.globalAlpha = 1 - k; c.translate(CW, CH2); const sa = 1 + k * 1.4; c.scale(sa, sa); c.translate(-CW, -CH2); A(); c.restore(); }
const DARK = ['hook', 'why', 'forces', 'coffee', 'clean', 'record', 'die', 'debt', 'teens', 'tips'];
function fgBokeh(t) { c.save(); for (let i = 0; i < 12; i++) { const R = rng(4300 + i), r = 18 + R() * 46, sp = 18 + R() * 30, x = ((R() * (W + 400) - t * sp) % (W + 400) + W + 400) % (W + 400) - 200, y = R() * H; if (x > W * .2 && x < W * .8 && y > H * .2 && y < H * .8) continue;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(190,200,255,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.restore(); }
function renderFrame(f) {
  const t = f / FPS; resetCtx(); ROOMF = false;
  let i = SCN.findIndex(s => t < S0(s[0]) + SC(s[0]).dur); if (i < 0) i = SCN.length - 1;
  const [id, draw, tr] = SCN[i], s0 = S0(id), nxt = SCN[i + 1];
  if (nxt && nxt[2] === 'iris' && t >= S0(nxt[0]) - .6) { const n0 = S0(nxt[0]); insetGrow(t, { t0: n0 - .6, t1: n0 - .3, t2: n0 + .38, at: [CW, CH2 - 80], under: () => draw(Math.min(t, n0 + .3)), inside: () => nxt[1](t) }); }
  else if (tr === 'iris' && t < s0 + .4) { const p = SCN[i - 1]; insetGrow(t, { t0: s0 - .6, t1: s0 - .3, t2: s0 + .38, at: [CW, CH2 - 80], under: () => p[1](Math.min(t, s0 + .3)), inside: () => draw(t) }); }
  else if (tr === 'pan' && t < s0 + .8) pan(t, s0, .8, () => SCN[i - 1][1](t), () => draw(t), -1);
  else if ((tr === 'push' || tr === 'fade') && t < s0 + TD) push(t, s0, () => SCN[i - 1][1](t), () => draw(t), tr === 'fade');
  else { const cut = (SUBS[id] || []).map(j => LT(id, j)).filter(tc => t >= tc && t < tc + TD).pop(); if (cut != null) push(t, cut, () => draw(cut - 1 / FPS), () => draw(t)); else draw(t); }
  resetCtx(); if (ROOMF) roomFg(t); if (DARK.includes(id)) fgBokeh(t); postFx(t, { bloom: DARK.includes(id) ? .3 : .16 }); captions(t, S0('intro'));
}
window.renderFrame = renderFrame;
