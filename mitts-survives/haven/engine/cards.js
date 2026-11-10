// ---------- info cards (the "rule" explainers) + close-up inserts. All animated by p = seconds since the card started ----------
const CREAM = '#efe5cf', INKC = '#1d2240';
function chip(c, x, y, w, h, fillc, txt, size = 30, col = '#fff') { c.font = `700 ${size}px Poppins`; w = Math.max(w * .4, c.measureText(txt).width + 64); rr(c, x, y, w, h, h / 2); fl(c, fillc); c.fillStyle = col; c.font = `700 ${size}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x + w / 2, y + h / 2 + 2); }
function label(c, txt, x, y, size, col = INKC, align = 'left') { c.fillStyle = col; c.font = `700 ${size}px Poppins`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(txt, x, y); }
const CARDS = {
  eleven(c, p) { chip(c, 60, 50, 280, 64, INKC, 'DAYLIGHT', 30);
    label(c, '11', 80, 330, 360, '#e8483f'); label(c, 'HOURS OF LIGHT', 80, 520, 54); label(c, 'THEN THE DARK COMES BACK', 80, 590, 34, '#6a5f4c');
    const cx = 960, cy = 500, r = 330; c.lineWidth = 10; c.strokeStyle = '#d9c9a4'; c.beginPath(); c.arc(cx, cy, r, Math.PI, 0); c.stroke(); cap(c, cx - r - 30, cy, cx + r + 30, cy, 8, INKC);
    const k = clamp(p / 3.2) * .98, a = Math.PI + Math.PI * k; c.strokeStyle = '#f2b14a'; c.beginPath(); c.arc(cx, cy, r, Math.PI, a); c.stroke(); circ(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 40); fl(c, '#f2b14a'); glow(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 140, GL_AMBER, .6);
    const secs = Math.max(0, 11 * 3600 - Math.floor(p * 3600)), hh = Math.floor(secs / 3600), mm = Math.floor(secs / 60) % 60, ss = secs % 60; label(c, `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, cx, cy + 90, 70, '#e8483f', 'center'); label(c, 'DARK IN', cx, cy + 150, 30, '#6a5f4c', 'center'); },
  infect(c, p) { chip(c, 60, 50, 380, 64, '#e8483f', 'INFECTION', 30);
    const k = clamp((p - .4) / 2.4); rr(c, 60, 240, 760, 150, 70); fl(c, '#e8cfa8'); rr(c, 60, 250, 760, 40, 20); fl(c, '#f2dcba'); rr(c, 600, 215, 190, 200, 40); fl(c, '#f4f0e6'); for (let i = 0; i < 6; i++) cap(c, 620, 232 + i * 30, 780, 232 + i * 30, 3, '#d9d2c2'); circ(c, 700, 330, 24); fl(c, '#c4423f');
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(590, 300 + i * 22); c.quadraticCurveTo(480 - k * 260, 296 + i * 22 + Math.sin(i) * 14, 590 - k * (150 + i * 70), 306 + i * 22 + Math.sin(i * 2) * 10); c.lineWidth = 7; c.strokeStyle = '#d6403f'; c.lineCap = 'round'; c.stroke(); }
    label(c, 'RED STREAKS = SPREADING', 60, 500, 46); label(c, 'FEVER = HURRY', 60, 570, 46, '#e8483f'); label(c, 'NEEDS ANTIBIOTICS WITHIN DAYS', 60, 640, 34, '#6a5f4c');
    c.save(); c.translate(1080, 300); circ(c, 0, 0, 150); fl(c, '#d9c9a4'); c.fillStyle = INKC; c.font = '700 36px Poppins'; c.textAlign = 'center'; c.fillText('48 H', 0, -10); c.font = '700 22px Poppins'; c.fillText('MAYBE 72', 0, 34); c.restore(); },
  answer(c, p) { chip(c, 60, 50, 420, 64, INKC, 'RULE · NEVER ANSWER', 28);
    rr(c, 130, 370, 150, 110, 8); fl(c, '#8a6a52'); poly(c, [[110, 370], [205, 300], [300, 370]], '#6a4a38'); cap(c, 205, 300, 205, 200, 8, INKC); circ(c, 205, 196, 12); fl(c, '#e8483f');
    for (let i = 0; i < 5; i++) { const r = ((p * 260 + i * 130) % 650); c.strokeStyle = `rgba(232,72,63,${.7 * (1 - r / 650)})`; c.lineWidth = 7; c.beginPath(); c.arc(205, 196, r, -Math.PI * .45, Math.PI * .45); c.stroke(); }
    for (let i = 0; i < 6; i++) { const px = 650 + i * 100, vis = clamp((p * 260 - (px - 205) + 180) / 120); c.save(); c.translate(px, 480); c.globalAlpha = .35 + .65 * vis; cap(c, 0, 0, 0, -120, 40, '#2a2226'); circ(c, 0, -170, 36); fl(c, '#2a2226'); c.fillStyle = '#ffe9d0'; circ(c, -12, -172, 6 * vis); c.fill(); circ(c, 14, -172, 6 * vis); c.fill(); c.restore(); }
    label(c, 'EVERY WORD YOU SEND IS A FLARE', 680, 600, 44, INKC, 'center'); },
  sun(c, p) { chip(c, 60, 50, 380, 64, INKC, 'THE SUN RULE', 30);
    const k = clamp(p / 4); const sx = lerp(260, 900, k), sy = 330 - Math.sin(k * Math.PI) * 190; circ(c, sx, sy, 56); fl(c, '#f2b14a'); glow(c, sx, sy, 220, GL_AMBER, .5);
    rr(c, 560, 330, 190, 250, 6); fl(c, '#9aa59f'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = '#5d6e6a'; c.fillRect(580 + j * 54, 350 + i * 56, 34, 36); }
    const sl = 70 + k * 330; poly(c, [[750, 580], [750 + sl, 580], [750 + sl * .8, 560], [750, 560]], '#2a2430'); c.save(); c.globalAlpha = .9; c.fillStyle = '#2a2430'; c.fillRect(750, 560, sl, 20); c.restore(); cap(c, 60, 580, 1300, 580, 6, INKC);
    for (let i = 0; i < 3; i++) { c.fillStyle = '#1b1c20'; c.fillRect(780 + sl * (.35 + i * .2) - 14, 520, 12, 40); c.fillStyle = '#ffe9d0'; circ(c, 780 + sl * (.35 + i * .2) - 8, 534, 3); c.fill(); }
    label(c, 'WALK IN THE LIGHT', 60, 610, 52); label(c, 'SHADOWS ARE THEIR SHELTER. AND SHADOWS MOVE.', 60, 665, 30, '#6a5f4c'); },
  map1(c, p) { chip(c, 60, 50, 330, 64, INKC, 'THE ROUTE', 30); chip(c, 1000, 50, 300, 64, '#e8483f', '2.4 KM', 34);
    c.strokeStyle = '#d9c9a4'; c.lineWidth = 6; for (let i = 0; i < 9; i++) { cap(c, 60 + i * 150, 150, 60 + i * 150 + 40, 660, 6, '#e3d6b6'); } for (let j = 0; j < 5; j++) cap(c, 60, 190 + j * 110, 1300, 220 + j * 110, 6, '#e3d6b6');
    const pts = [[140, 560], [140, 400], [480, 380], [720, 380], [940, 360], [940, 230], [1180, 220]], k = clamp(p / 3.2); const segLen = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segLen.push(d); tot += d; }
    c.lineWidth = 12; c.lineCap = c.lineJoin = 'round'; let rem = tot * k; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); let last = pts[0];
    for (let i = 1; i < pts.length && rem > 0; i++) { const d = segLen[i - 1], f = Math.min(1, rem / d); last = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; c.lineTo(last[0], last[1]); rem -= d; } c.strokeStyle = '#2f9a94'; c.stroke();
    rr(c, 470, 420, 260, 56, 14); c.fillStyle = 'rgba(30,30,40,.88)'; c.fill(); label(c, 'DARK · 300 M', 600, 449, 28, '#fff', 'center');
    circ(c, 140, 560, 26); fl(c, '#e8483f'); label(c, 'BASEMENT', 140, 610, 26, INKC, 'center'); circ(c, 1180, 220, 28); fl(c, '#f2b14a'); label(c, 'HAVEN', 1180, 270, 28, INKC, 'center'); circ(c, last[0], last[1], 14); fl(c, '#fff'); },
  noise(c, p) { chip(c, 60, 50, 520, 64, INKC, 'THE PALE HEAR EVERYTHING', 28);
    const rows = [['GRAVEL', .95, '#e8483f'], ['CONCRETE', .6, '#f2b14a'], ['CLOTH-WRAPPED SHOES', .14, '#4fae6a']];
    rows.forEach(([nm, v, col], i) => { const y = 230 + i * 130; label(c, nm, 60, y, 40); rr(c, 60, y + 36, 1000, 40, 20); fl(c, '#e3d6b6'); const k = eo((p - .3 - i * .35) / .8); rr(c, 60, y + 36, Math.max(40, 1000 * v * k), 40, 20); fl(c, col); });
    label(c, 'SOFT STEPS. SLOW STEPS.', 60, 640, 46); },
  fuel(c, p) { chip(c, 60, 50, 420, 64, '#e8483f', 'FUEL · LOW', 30);
    const cx = 480, cy = 450, r = 300; c.lineWidth = 36; for (let i = 0; i < 20; i++) { c.strokeStyle = i < 3 ? '#e8483f' : i < 8 ? '#f2b14a' : '#4fae6a'; c.beginPath(); c.arc(cx, cy, r, Math.PI + i * Math.PI / 20 + .01, Math.PI + (i + 1) * Math.PI / 20 - .01); c.stroke(); }
    const k = eo(p / 1.6), a = Math.PI + (.06 + (1 - k) * .55) * Math.PI * (k < 1 ? 1 : 0) + (k >= 1 ? 0 : 0) + Math.PI * .02 + (1 - k) * Math.PI * .6; cap(c, cx, cy, cx + Math.cos(a) * 250, cy + Math.sin(a) * 250, 14, INKC); circ(c, cx, cy, 30); fl(c, INKC);
    label(c, '6%', 1000, 300, 220, '#e8483f', 'center'); label(c, '= 2 NIGHTS', 1000, 450, 66, INKC, 'center'); label(c, 'THE FLOODLIGHTS', 1000, 540, 32, '#6a5f4c', 'center'); label(c, 'ARE THE ONLY WALL', 1000, 585, 32, '#6a5f4c', 'center'); },
  cans(c, p) { chip(c, 60, 50, 420, 64, INKC, 'SIX JERRYCANS', 30);
    for (let i = 0; i < 6; i++) { const x = 100 + i * 190, fillk = clamp((p - i * .5) / .5); rr(c, x, 190, 130, 190, 16); fl(c, '#e3d6b6'); rr(c, x + 30, 160, 60, 40, 8); fl(c, '#c9b88f'); rr(c, x, 380 - 190 * fillk, 130, 190 * fillk, 16); fl(c, '#c8412d'); }
    cap(c, 100, 540, 1180, 540, 24, '#e3d6b6'); const k = clamp(p / 4.5); cap(c, 100, 540, 100 + 1080 * k, 540, 24, '#f2b14a'); circ(c, 100 + 1080 * k, 540, 36); fl(c, '#f2b14a'); label(c, 'SUN', 100, 610, 28); label(c, 'DARK', 1180, 610, 28, '#e8483f', 'right'); label(c, 'THE SHADOWS ARE GROWING', 640, 670, 44, '#e8483f', 'center'); },
  light(c, p) { chip(c, 60, 50, 420, 64, INKC, 'LIGHT HOLDS THEM', 30);
    const cx = 470, cy = 410; for (let i = 0; i < 3; i++) { circ(c, cx, cy, 80 + i * 55 + Math.sin(p * 3 + i) * 5); c.strokeStyle = `rgba(242,177,74,${.8 - i * .22})`; c.lineWidth = 8; c.stroke(); } ell(c, cx, cy, 70, 52); fl(c, '#9aa19c'); ell(c, cx, cy, 46, 30); fl(c, '#4fae6a');
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, rad = 270 + (i % 3) * 20, px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad * .8; cap(c, px, py + 4, px, py - 32, 12, '#2a2226'); circ(c, px, py - 46, 13); fl(c, '#2a2226'); }
    label(c, 'LIGHT = A WALL', 1040, 330, 46, INKC, 'center'); label(c, 'FUEL = LIGHT', 1040, 410, 46, '#e8483f', 'center'); },
  harbor(c, p) { chip(c, 60, 50, 380, 64, INKC, 'HARBOR STATION', 30); chip(c, 900, 50, 400, 64, '#2f9a94', '1,100 KM', 34);
    c.fillStyle = '#bfe0ea'; c.fillRect(760, 130, 540, 560); c.beginPath(); c.moveTo(760, 130); for (let i = 0; i <= 20; i++) c.lineTo(760 + 60 * Math.sin(i * .9) + 20, 130 + i * 28); c.lineTo(60, 690); c.lineTo(60, 130); c.closePath(); fl(c, '#d9c9a4');
    const k = clamp(p / 3.6); cap(c, 150, 600, 150 + 620 * k, 600 - 360 * k, 8, '#e8483f'); c.setLineDash([16, 14]); c.setLineDash([]); circ(c, 150, 600, 22); fl(c, '#f2b14a'); label(c, 'HAVEN', 150, 650, 26, INKC, 'center');
    c.save(); c.translate(1060 + Math.sin(p * 2) * 8, 470); poly(c, [[-90, 0], [90, 0], [60, 50], [-60, 50]], '#3d7ab8'); rr(c, -40, -60, 80, 60, 6); fl(c, '#e9e0c8'); cap(c, 0, -60, 0, -110, 6, INKC); poly(c, [[0, -110], [50, -90], [0, -70]], '#e8483f'); c.restore();
    label(c, '5TH OF EVERY MONTH', 1030, 580, 34, INKC, 'center'); label(c, 'NO PALE ON THE WATER', 1030, 640, 30, '#2f9a94', 'center'); },
};
function drawCard(c, name, p, dur) {
  const k = bo(p / .4), out = clamp((dur - p) / .3);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(8,10,20,${.45 * Math.min(clamp(p / .3), out)})`; c.fillRect(0, 0, W, H);
  c.translate(960, 480 + (1 - clamp(k)) * 220); const sc = (.9 + .1 * clamp(k)) * (.9 + .1 * out); c.scale(sc, sc); c.globalAlpha = Math.min(1, clamp(p / .2) * out);
  c.translate(-680, -360); c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, 10, 18, 1360, 720, 40); c.fill(); rr(c, 0, 0, 1360, 720, 40); fl(c, CREAM);
  const R = rng(2); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(120,90,50,${R() * .05})`; c.fillRect(R() * 1360, R() * 720, 2, 2); }
  c.save(); rr(c, 0, 0, 1360, 720, 40); c.clip(); (CARDS[name] || (() => {}))(c, p); c.restore(); c.restore();
}
// ---------- inserts: full-frame close-ups ----------
function drawInsert(c, name, lt, t, o) {
  c.setTransform(1, 0, 0, 1, 0, 0); vgrad(c, 0, 0, W, H, [[0, o.top || '#2a2f3e'], [1, o.bot || '#14171f']]); const R = rng(8); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,.04)'; circ(c, R() * W, R() * H, 6 + R() * 30); c.fill(); }
  const z = 1 + lt * .025; c.save(); c.translate(960, 540); c.scale(z, z); c.translate(-960, -540);
  if (name === 'radio') { const x = 560, y = 250; rr(c, x, y, 800, 520, 40); fl(c, '#4a5a6a'); rr(c, x + 40, y + 50, 720, 300, 24); fl(c, '#1d2630'); for (let i = 0; i < 28; i++) { const hgt = 30 + Math.abs(Math.sin(t * 6 + i * .7)) * 200 * (o.active ? 1 : .15); c.fillStyle = '#5be89a'; c.fillRect(x + 70 + i * 24, y + 340 - hgt, 16, hgt - 10); }
    circ(c, x + 150, y + 430, 44); fl(c, '#d9dce0'); cap(c, x + 150, y + 430, x + 168, y + 400, 6, '#d6403f'); circ(c, x + 280, y + 430, 44); fl(c, '#d9dce0'); cap(c, x + 280, y + 430, x + 262, y + 396, 6, '#d6403f'); rr(c, x + 540, y + 400, 190, 60, 12); fl(c, '#2a3038'); circ(c, x + 700, y + 430, 10); fl(c, Math.floor(t * 3) % 2 ? '#ff5a4a' : '#5a1a14');
    cap(c, x + 700, y, x + 800, y - 220, 12, '#9aa0a6'); for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(120,255,190,${.5 - i * .1})`; c.lineWidth = 6; c.beginPath(); c.arc(x + 810, y - 230, 40 + ((t * 80 + i * 40) % 160), -1.2, .6); c.stroke(); } glow(c, x + 400, y + 200, 700, 'rgba(90,255,160,A)', .22); }
  else if (name === 'hand') { c.translate(960, 560); rr(c, -620, -90, 900, 180, 90); fl(c, '#e8cfa8'); rr(c, -620, -90, 900, 50, 25); fl(c, '#f2dcba'); rr(c, 20, -130, 320, 260, 70); fl(c, '#f4f0e6'); for (let i = 0; i < 8; i++) cap(c, 40, -100 + i * 32, 330, -100 + i * 32, 4, '#d9d2c2'); circ(c, 200, 10, 38); fl(c, '#c4423f');
    const k = clamp(lt / 2.2); for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(10, -70 + i * 22); c.quadraticCurveTo(-120 - k * 160, -70 + i * 22 + Math.sin(i) * 26, -20 - k * (260 + i * 60), -60 + i * 22 + Math.sin(i * 2) * 18); c.lineWidth = 10; c.strokeStyle = '#d6403f'; c.lineCap = 'round'; c.stroke(); } glow(c, 160, 0, 500, GL_RED, .18); }
  else if (name === 'hands') { c.fillStyle = '#e8ecea'; c.fillRect(1180, 0, 740, 1080); c.fillStyle = '#9aa0a0'; c.fillRect(1180, 880, 740, 200); c.fillStyle = '#07090b'; c.fillRect(0, 0, 1180, 1080); c.fillStyle = '#3a4646'; c.fillRect(1150, 0, 60, 1080);
    const k = eo(lt / 1.4); for (const [ex, ey] of [[300, 440], [420, 500]]) { c.fillStyle = '#ffe9d0'; circ(c, ex, ey, 11); c.fill(); circ(c, ex + 70, ey + 2, 9); c.fill(); } glow(c, 360, 470, 260, 'rgba(255,233,208,A)', .25);
    for (let i = 0; i < 2; i++) { c.save(); c.translate(1150 - 240 + k * 200, 560 + i * 120 - 30); cap(c, -760, 70 - i * 40, -20, 0, 60, '#7d8a78'); circ(c, 0, 0, 40); fl(c, '#8e9a88'); for (let f = 0; f < 4; f++) { c.beginPath(); c.moveTo(20, -26 + f * 18); c.quadraticCurveTo(80, -34 + f * 18, 96, -4 + f * 18); c.lineWidth = 16; c.lineCap = 'round'; c.strokeStyle = '#8e9a88'; c.stroke(); } c.restore(); } glow(c, 1500, 540, 900, GL_AMBER, .3); }
  else if (name === 'gauge') { c.translate(960, 560); circ(c, 0, 0, 360); fl(c, '#2b2f34'); circ(c, 0, 0, 320); fl(c, '#e9e9e4'); for (let k = 0; k <= 12; k++) { const a = Math.PI * (1.05 + k * .0725); cap(c, Math.cos(a) * 250, Math.sin(a) * 250, Math.cos(a) * 300, Math.sin(a) * 300, 8, k < 3 ? '#d6403f' : '#2b2f34'); } label(c, 'E', -230, -30, 56, '#d6403f', 'center'); label(c, 'F', 230, -30, 56, INKC, 'center'); label(c, 'FUEL', 0, 150, 60, INKC, 'center');
    const k = eo(lt / 1.4), a = Math.PI * (1.05 + 1.0 * .16 * 1 + (1 - k) * .35); cap(c, 0, 0, Math.cos(a) * 250, Math.sin(a) * 250, 14, '#d6403f'); circ(c, 0, 0, 28); fl(c, '#2b2f34'); }
  else if (name === 'clipboard') { c.translate(960, 560); c.rotate(-.04); rr(c, -330, -440, 660, 880, 30); fl(c, '#8a5a34'); rr(c, -290, -380, 580, 790, 8); fl(c, '#f6f3ea'); rr(c, -110, -470, 220, 70, 16); fl(c, '#c0c4c8');
    label(c, 'INTAKE  ·  HAVEN', -250, -320, 40, '#2a3a5a'); cap(c, -250, -290, 250, -290, 4, '#2a3a5a');
    const rows = [['397', 'R. OSEI'], ['398', 'L. MARSH'], ['399', 'J. KANE'], ['400', 'D. PIKE']]; rows.forEach(([n, nm], i) => { const yy = -230 + i * 92; label(c, n, -250, yy, 38, '#6a707a'); label(c, nm, -140, yy, 38, '#3a3f48'); cap(c, 170, yy, 195, yy + 18, 6, '#2f9a94'); cap(c, 195, yy + 18, 235, yy - 22, 6, '#2f9a94'); cap(c, -260, yy + 40, 250, yy + 40, 2, '#d9d4c6'); });
    const k = clamp((lt - 3.6) / 1.4); c.save(); c.beginPath(); c.rect(-260, 150, 520 * k, 120); c.clip(); label(c, 'THEO', -250, 205, 58, '#1d3a8a'); label(c, 'RETURNED', -40, 205, 58, '#1d3a8a'); c.restore();
    if (k > 0) { cap(c, -250, 245, -250 + 500 * k, 245, 6, 'rgba(29,58,138,.6)'); } glow(c, 0, 0, 800, GL_WHITE, .12); }
  else if (name === 'mitten') { c.translate(960, 560); c.rotate(-.25); c.beginPath(); c.moveTo(-200, -120); c.quadraticCurveTo(160, -170, 200, 0); c.quadraticCurveTo(200, 170, -200, 140); c.closePath(); fl(c, '#f2c230'); c.beginPath(); c.moveTo(-40, -120); c.quadraticCurveTo(-30, -250, 70, -210); c.lineTo(60, -110); c.closePath(); fl(c, '#f2c230'); rr(c, -260, -125, 90, 270, 22); fl(c, '#d9a920'); for (let i = 0; i < 5; i++) cap(c, -250, -90 + i * 55, -180, -90 + i * 55, 6, '#c2931a'); for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,.18)'; circ(c, -100 + i * 80, -40 + (i % 2) * 70, 10); c.fill(); } glow(c, 0, 0, 700, GL_AMBER, .3); }
  c.restore();
}
