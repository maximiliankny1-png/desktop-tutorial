// Ep6 test frame (Opus, 12 Nov): the bedroom at 3 a.m., Mitts 21 hours awake, Biscuit asleep. Landscape 1920x1080, V2 kit.
// Layers, back to front: wall (gradient + wallpaper dots + texture), round window (night sky, Moon, stars, far city), moonlight
// shaft, shelf arcs with books/plant, wall clock, lamp glow pool, floor + rug, bed, Mitts, mugs, Biscuit's basket, foreground
// plant leaves + blurred dust in the lamp light, then postFx.
const LAMP = [1430, 470], WIN = [520, 330, 190];
function room(t) {
  // wall: deep night indigo, warmer near the lamp
  fillBg(['#1C1650', '#2A1F6E', '#31257A']);
  radial(LAMP[0], LAMP[1] + 40, 900, 'rgba(255,170,90,.32)');
  c.save(); c.beginPath(); c.rect(0, 0, W, 760); c.clip();
  for (let y = 40; y < 760; y += 64) for (let x = (y / 64 % 2) * 40; x < W; x += 80) { circle(c, x, y, 5); c.fillStyle = 'rgba(160,140,255,.08)'; c.fill(); }
  texFill('#0A0630', .2, 1.2); c.restore();
  // round window: night sky with the Moon and stars, a far city skyline, frame and sill
  const [wx, wy, wr] = WIN; c.save(); circle(c, wx, wy, wr); c.clip();
  fillBg(['#0B0A3E', '#1B1068', '#3A1E7A']); starField(t, 1);
  sunDisc(wx + 80, wy - 70, 34, 0, { rays: 0 }); circle(c, wx + 80, wy - 70, 34); c.fillStyle = '#EDEBFF'; c.fill(); circle(c, wx + 92, wy - 78, 30); c.fillStyle = '#3A2A8A'; c.fill();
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
  radial(LAMP[0], LAMP[1] + 30, 420, 'rgba(255,200,120,.35)');
  c.save(); c.globalCompositeOperation = 'screen'; c.beginPath(); c.moveTo(LAMP[0] - 70, LAMP[1] + 40); c.lineTo(LAMP[0] + 70, LAMP[1] + 40); c.lineTo(LAMP[0] + 260, 900); c.lineTo(LAMP[0] - 260, 900); c.closePath();
  const lg = c.createLinearGradient(0, LAMP[1], 0, 900); lg.addColorStop(0, 'rgba(255,200,120,.28)'); lg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = lg; c.fill(); c.restore();
  ellipse(c, LAMP[0], 930, 300, 46); c.fillStyle = 'rgba(255,190,110,.18)'; c.fill();
  cap(LAMP[0], LAMP[1] + 30, LAMP[0], 900, 14, '#2A1F6E'); ellipse(c, LAMP[0], 905, 70, 16); c.fillStyle = '#2A1F6E'; c.fill();
  c.beginPath(); c.moveTo(LAMP[0] - 60, LAMP[1] - 60); c.quadraticCurveTo(LAMP[0], LAMP[1] - 84, LAMP[0] + 60, LAMP[1] - 60); c.lineTo(LAMP[0] + 96, LAMP[1] + 40); c.quadraticCurveTo(LAMP[0], LAMP[1] + 62, LAMP[0] - 96, LAMP[1] + 40); c.closePath(); c.fillStyle = '#FFB85A'; c.fill();
  ellipse(c, LAMP[0], LAMP[1] + 44, 92, 16); c.fillStyle = '#FFF0C0'; c.fill(); glow(c, LAMP[0], LAMP[1] + 50, 120, 'rgba(255,240,200,.7)');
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
function renderFrame(f) {
  const t = 1.2 + f / FPS; resetCtx();
  room(t); bed(t); mugs(t);
  // Mitts sitting up in bed, holding a mug, 21 hours awake: tired eyes, flat mouth, lit warm from the lamp side (right)
  c.save(); c.beginPath(); c.rect(0, 0, W, 800); c.clip();   // he sits in the bed: nothing of him below the mattress
  mittsR({ x: 760, y: 900, s: 560, t, light: 1, eyes: 'tired', lid: .25, mouth: 'flat', look: [.3, .1], arms: { L: .35, R: 1.5 },
    hold: (hx, hy) => { c.save(); c.translate(hx + .02, hy - .03); cap(0, -.05, 0, .03, .1, '#2A9BF0'); c.beginPath(); c.arc(.055, -.01, .03, -1.2, 1.4); c.lineWidth = .018; c.strokeStyle = '#2A9BF0'; c.stroke(); ellipse(c, 0, -.075, .05, .014); c.fillStyle = '#5A2A10'; c.fill(); c.restore(); } });
  c.restore();
  // the duvet comes back over his legs so he sits IN the bed
  c.save(); c.beginPath(); c.moveTo(560, 800); c.bezierCurveTo(700, 770, 900, 800, 1000, 790); c.lineTo(1000, 880); c.lineTo(560, 880); c.closePath(); c.clip(); bed(t); c.restore();
  basket(t);
  // foreground: dark plant leaves at the bottom corners + dust drifting in the lamp light
  fgLeaves(t, { col: '#120C40', rib: '#2A1F6E' });
  for (let i = 0; i < 18; i++) { const R = rng(500 + i), x = LAMP[0] - 260 + R() * 520 + Math.sin(t * .4 + i) * 20, y = LAMP[1] + 60 + ((R() * 400 + t * 12) % 400); circle(c, x, y, 2 + R() * 2.5); c.fillStyle = `rgba(255,230,170,${.25 + .35 * Math.sin(t + i)})`; c.fill(); }
  pill(1300, 110, 'Hours awake: 21', '#2A33E0', 40, 1);
  bubble(860, 360, ['Sleep is for', 'the weak.'], 1, [-.25, 1]);
  resetCtx(); postFx(t, { bloom: .3 }); captions(t, 0);
}
window.renderFrame = renderFrame;
