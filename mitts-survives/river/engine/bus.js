// ---------- the yellow school bus (v2 model) + passengers seen through its windows. Standalone: used by the video and by the posters ----------
const BUS_DOOR = 1585, BUS_DRV = [1690, 160];
const busWin = i => [70 + i * 205, 170];   // passenger windows 0..6 (x from the rear, width)
const SEATOF = { O: 'drv', M: 6, B: 5, T: 1 };
function yellowBus(c, x, G, o = {}) {
  const sc = o.k || 1; if (sc !== 1) { c.save(); c.translate(x, G); c.scale(sc, sc); yellowBus(c, 0, 0, Object.assign({}, o, { k: 1, gx: x, gk: sc })); c.restore(); return; }
  const L = BUS_L, y0 = G - BUS_H, night = o.night || 0, Y = mix('#f2b830', '#6a5a3a', night * .7), Y2 = mix('#d4951c', '#4a3e2a', night * .7), K = '#24242a', glass = mix(o.dayglass ? '#5a7a8e' : '#2d3d4e', '#0c1220', night), BOT = G - 165;
  c.save(); c.translate(x, 0);
  c.fillStyle = 'rgba(0,0,0,.3)'; ell(c, L / 2, G + 4, L * .5, 22); c.fill();
  // ladder + jerrycans on the back
  const nC = o.cans != null ? o.cans : 6; if (nC) { cap(c, -10, y0 + 230, -150, y0 + 230, 10, '#4a4a52'); cap(c, -10, y0 + 470, -150, y0 + 470, 10, '#4a4a52'); cap(c, -150, y0 + 220, -150, y0 + 480, 10, '#4a4a52'); }
  for (let i = 0; i < Math.min(nC, 4); i++) { const jx = -144 + (i % 2) * 64, jy = y0 + 236 + Math.floor(i / 2) * 110; rr(c, jx, jy, 58, 84, 10); fl(c, '#c8412d'); rr(c, jx + 14, jy - 12, 28, 14, 5); fl(c, '#8a2a1e'); c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(jx + 8, jy + 10, 8, 60); }
  // body: one long box with a rounded roof, a lower cab nose (hood) at the front
  c.beginPath(); c.moveTo(0, BOT); c.lineTo(0, y0 + 90); c.quadraticCurveTo(0, y0 + 36, 60, y0 + 34); c.lineTo(1830, y0 + 34); c.quadraticCurveTo(1880, y0 + 36, 1885, y0 + 90); c.lineTo(1950, y0 + 330); c.lineTo(2105, y0 + 346); c.quadraticCurveTo(2172, y0 + 356, 2178, y0 + 420); c.lineTo(2180, BOT); c.closePath(); fl(c, Y);
  c.fillStyle = 'rgba(255,255,255,.2)'; rr(c, 40, y0 + 40, 1780, 16, 8); c.fill(); c.fillStyle = mix('#e8a81e', '#4a3e2a', night * .7); c.fillRect(1950, y0 + 336, 160, 10);
  // rub rails, skirt, lettering, roof lights
  c.fillStyle = K; c.fillRect(0, y0 + 300, 1890, 12); c.fillRect(0, y0 + 470, 2180, 10); c.fillRect(0, BOT - 64, 2180, 14); c.fillStyle = Y2; c.fillRect(0, BOT - 50, 2180, 50);
  const txt = (s, tx, ty) => { if (o.fl) { c.save(); c.translate(tx, ty); c.scale(-1, 1); c.fillText(s, 0, 0); c.restore(); } else c.fillText(s, tx, ty); };
  c.fillStyle = mix('#1c1c22', '#0e0e12', night); c.font = '800 46px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; txt('SCHOOL  BUS', 900, y0 + 76); c.font = '700 30px Poppins'; txt('HAVEN  9', 1770, y0 + 402);
  for (const [lx, col] of [[40, '#d6403f'], [100, '#f2a33a'], [1780, '#f2a33a'], [1840, '#d6403f']]) { rr(c, lx - 18, y0 + 14, 36, 26, 8); fl(c, col); }
  // rust + painted flowers on the lower panel
  const R = rng(9); for (let i = 0; i < 7; i++) { ell(c, 80 + R() * 1500, y0 + 360 + R() * 200, 26 + R() * 40, 12 + R() * 16, R()); c.fillStyle = `rgba(150,72,30,${.3 + R() * .3})`; c.fill(); }
  for (const [fx, fy, col] of [[260, y0 + 400, '#e8483f'], [520, y0 + 420, '#3f8fd6'], [800, y0 + 392, '#f4f2ea'], [1100, y0 + 418, '#d64a9a'], [1360, y0 + 396, '#3f8fd6']]) { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; ell(c, fx + Math.cos(a) * 22, fy + Math.sin(a) * 22, 15, 10, a); fl(c, col); } circ(c, fx, fy, 12); fl(c, '#f2c230'); cap(c, fx, fy + 26, fx - 6, fy + 66, 5, '#3f7a2e'); }
  // windows (passengers), driver window, windscreen
  const wins = []; for (let i = 0; i < 7; i++) { const [wx, ww] = busWin(i); wins.push([wx, y0 + 108, ww, 172, i]); } wins.push([BUS_DRV[0], y0 + 100, BUS_DRV[1], 190, 'drv']);
  for (const [wx, wy, ww, wh] of wins) { rr(c, wx, wy, ww, wh, 14); fl(c, glass); c.fillStyle = mix('#3c4a58', '#141a26', night); c.fillRect(wx, wy + wh * .62, ww, wh * .38); }   // the back of the seats inside
  for (const q of (o.crowd || [])) { const w = wins.find(w => w[4] === (q.win != null ? q.win : SEATOF[q.kind])); if (!w || q.out) continue; c.save(); rr(c, w[0], w[1], w[2], w[3], 14); c.clip(); busPerson(c, w[0] + w[2] * .5, w[1] + 70, q.kind, o.t || 0, night, q.talk || 0, q.ears); c.restore(); }
  for (const [wx, wy, ww, wh] of wins) { c.save(); rr(c, wx, wy, ww, wh, 14); c.clip(); c.fillStyle = `rgba(255,255,255,${.16 - night * .1})`; poly(c, [[wx + ww * .15, wy], [wx + ww * .42, wy], [wx + ww * .18, wy + wh], [wx - ww * .1, wy + wh]]); c.fill(); c.restore(); c.strokeStyle = Y2; c.lineWidth = 9; rr(c, wx, wy, ww, wh, 14); c.stroke(); cap(c, wx + 4, wy + wh * .5, wx + ww - 4, wy + wh * .5, 5, Y2); }
  for (const q of (o.crowd || [])) if (q.out) { const w = wins.find(w => w[4] === SEATOF[q.kind]); if (w) { c.save(); c.beginPath(); c.rect(w[0] - 400, w[1] - 300, w[2] + 800, w[3] + 296); c.clip(); busPerson(c, w[0] + w[2] * .78, w[1] + 38, q.kind, o.t || 0, night, 0, 'out'); const tt = o.t || 0; for (let k = 0; k < 4; k++) { const d = (tt * 2.2 + k / 4) % 1; cap(c, w[0] + w[2] + 90 - d * 500, w[1] + 20 + k * 30, w[0] + w[2] - d * 500 + 10, w[1] + 20 + k * 30, 3, `rgba(255,255,255,${.5 * (1 - d)})`); } c.restore(); } }
  poly(c, [[1890, y0 + 64], [1916, y0 + 64], [1966, y0 + 326], [1944, y0 + 326]], glass); cap(c, 1900, y0 + 90, 1940, y0 + 300, 4, 'rgba(255,255,255,.35)');
  // front: grille, headlight, bumpers, the wipers; rear: tail/brake light
  rr(c, 2150, y0 + 430, 30, BOT - 80 - (y0 + 430), 6); fl(c, '#4a4a52'); for (let k = 0; k < 5; k++) cap(c, 2154, y0 + 450 + k * 36, 2176, y0 + 450 + k * 36, 4, '#2a2a30');
  circ(c, 2158, y0 + 400, 22); fl(c, '#3a3a40'); circ(c, 2160, y0 + 400, 16); fl(c, o.head ? '#fff6d8' : '#d7d9cf'); circ(c, 2140, y0 + 448, 10); fl(c, '#f2a33a');
  rr(c, 2110, BOT - 60, 96, 46, 10); fl(c, '#3a3a40'); rr(c, -26, BOT - 60, 70, 46, 10); fl(c, '#3a3a40');
  circ(c, 16, y0 + 380, 22); fl(c, o.brake ? '#ff3a2e' : '#8a2a24'); circ(c, 16, y0 + 430, 14); fl(c, '#f2a33a');
  // side mirrors: a tall one on an arm by the windscreen, a round crossover mirror on the nose
  cap(c, 1900, y0 + 150, 1990, y0 + 120, 8, K); cap(c, 1900, y0 + 240, 1990, y0 + 200, 8, K); rr(c, 1980, y0 + 70, 46, 160, 12); fl(c, K); rr(c, 1988, y0 + 80, 30, 140, 8); fl(c, mix('#9ab4c4', '#2a3448', night));
  cap(c, 2120, y0 + 350, 2186, y0 + 296, 6, K); circ(c, 2196, y0 + 286, 22); fl(c, K); circ(c, 2196, y0 + 286, 15); fl(c, mix('#9ab4c4', '#2a3448', night));
  // the door (folding glass panels; open = folded back, the steps lit inside)
  const dk = clamp(o.door || 0), dx0 = 1522, dw = 126, dtop = y0 + 100, dbot = BOT - 4;
  rr(c, dx0 - 6, dtop - 6, dw + 12, dbot - dtop + 6, 8); fl(c, K); c.fillStyle = mix('#3a3428', '#0e0e10', night); c.fillRect(dx0, dtop, dw, dbot - dtop);
  if (dk > 0) { c.fillStyle = mix('#6a6458', '#1c1c20', night); for (let k = 0; k < 3; k++) c.fillRect(dx0 + 4, dbot - 30 - k * 46, dw - 8, 10); c.fillStyle = mix('#8a8270', '#20202a', night); c.fillRect(dx0 + 8, dtop + 20, 10, dbot - dtop - 60); }
  const pw = (dw / 2) * (1 - dk * .78); for (const [px, side] of [[dx0, 0], [dx0 + dw - pw, 1]]) { rr(c, px, dtop, pw, dbot - dtop, 4); fl(c, Y2); if (pw > 12) { rr(c, px + 7, dtop + 12, pw - 14, (dbot - dtop) * .42, 4); fl(c, glass); rr(c, px + 7, dtop + 24 + (dbot - dtop) * .45, pw - 14, (dbot - dtop) * .42, 4); fl(c, glass); } }
  // wheels: dark arches cut into the body, tyres, hubs that turn with the distance
  for (const wx of [400, 1968]) { c.fillStyle = mix('#2a2418', '#0c0c0e', night); c.beginPath(); c.arc(wx, BOT + 4, 126, Math.PI, 0); c.fill(); circ(c, wx, G - 100, 100); fl(c, '#1d1d22'); circ(c, wx, G - 100, 54); fl(c, '#8a8e94'); circ(c, wx, G - 100, 22); fl(c, '#5a5e64');
    const a = (o.dist || 0) / 100; for (let k = 0; k < 6; k++) cap(c, wx + Math.cos(a + k * 1.047) * 24, G - 100 + Math.sin(a + k * 1.047) * 24, wx + Math.cos(a + k * 1.047) * 46, G - 100 + Math.sin(a + k * 1.047) * 46, 7, '#6a6e74'); }
  if (o.tarp > 0) { c.save(); c.globalAlpha = o.tarp; c.beginPath(); c.moveTo(-50, G); c.lineTo(-70, y0 + 30); c.quadraticCurveTo(L / 2, y0 - 10, L + 60, y0 + 40); c.lineTo(L + 40, G); c.closePath(); fl(c, '#56604e'); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 6; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(i * L / 8, y0 + 20); c.quadraticCurveTo(i * L / 8 + 30, G - 300, i * L / 8 - 20, G); c.stroke(); } c.restore(); }
  c.restore();
  if (o.head) { c.save(); c.globalCompositeOperation = 'screen'; const hx = x + 2170, hy = y0 + 400, g = c.createLinearGradient(hx, 0, hx + 1900, 0); g.addColorStop(0, `rgba(255,246,210,${.55 * o.head})`); g.addColorStop(1, 'rgba(255,246,210,0)'); c.fillStyle = g; poly(c, [[hx, hy - 20], [hx + 1900, hy - 260], [hx + 1900, G + 260], [hx, hy + 24]]); c.fill(); glow(c, hx, hy, 160, GL_WHITE, .8 * o.head); c.restore(); }
  if (o.brake) { glow(c, x + 16, y0 + 380, 420 * o.brake, GL_RED, .55 * o.brake); glow(c, x - 120, G - 60, 900 * o.brake, GL_RED, .28 * o.brake); }
}
// a passenger seen through a side window: head + shoulders, facing the front of the bus
function busPerson(c, x, y, kind, t, night, talk = 0, ears) {
  c.save(); c.translate(x, y); if (night) { c.globalAlpha = 1 - night * .35; }
  if (kind === 'B') { const out = ears === 'out', e = out ? 0 : ears != null ? ears : Math.sin(t * 1.7) * .05; ell(c, -10, 110, 60, 50); fl(c, '#b9794a'); circ(c, 0, 20, 52); fl(c, '#b9794a'); ell(c, 44, 34, 34, 24); fl(c, '#e6c79a'); circ(c, 74, 26, 10); fl(c, '#24242c'); c.fillStyle = '#24242c'; ell(c, 18, 6, 7, 10); c.fill();
    if (out) { for (const [ox, ph] of [[-30, 0], [-14, 1.7]]) { c.save(); c.translate(ox, -10); c.rotate(-1.35 + Math.sin(t * 24 + ph) * .28 + Math.sin(t * 41 + ph) * .1); ell(c, 0, -40, 16, 44); fl(c, ph ? '#b0703f' : '#9a6038'); c.restore(); } } else { c.save(); c.translate(-28, -14); c.rotate(.3 + e); ell(c, -6, 30, 18, 38); fl(c, '#9a6038'); c.restore(); } cap(c, -30, 68, 40, 72, 16, '#d6403f');
    if (crownOn()) poly(c, [[-34, -26], [-34, -54], [-18, -36], [-4, -60], [10, -36], [24, -54], [26, -26]], '#f2c230'); c.restore(); return; }
  const top = { M: '#66714f', O: '#8d3a4c', T: '#737982', P: '#2f9a94' }[kind] || '#5a5a60'; rr(c, -62, 70, 124, 110, 40); fl(c, top);
  circ(c, 0, 0, 60); fl(c, kind === 'T' ? '#eee3d0' : '#f2ece0');
  if (kind === 'M') { c.save(); circ(c, 0, 0, 60); c.clip(); c.fillStyle = '#d6403f'; c.fillRect(-70, -54, 140, 20); c.restore(); c.fillStyle = '#d6403f'; poly(c, [[-56, -50], [-90, -60 + Math.sin(t * 7) * 6], [-92, -40 + Math.sin(t * 7) * 6], [-58, -34]]); c.fill(); }
  if (kind === 'O') { circ(c, -40, -42, 22); fl(c, '#b9b8bf'); c.save(); circ(c, 0, 0, 60); c.clip(); c.fillStyle = '#c9c8d0'; c.fillRect(-70, -70, 140, 30); c.restore(); }
  if (kind === 'T') { c.fillStyle = '#3a2f2a'; c.beginPath(); c.arc(-4, -6, 62, Math.PI * 1.02, Math.PI * 1.9); c.quadraticCurveTo(20, -36, -30, -28); c.closePath(); c.fill(); }
  c.fillStyle = '#24242c'; ell(c, 32, -2, 8, 13 * blinkAt(t, kind.charCodeAt(0))); c.fill(); cap(c, 22, -22, 44, -24, 5, '#2a2a30');
  if (kind === 'O') { c.strokeStyle = '#3a3a44'; c.lineWidth = 4; circ(c, 32, -2, 19); c.stroke(); }
  if (talk > .05) { c.fillStyle = '#2a2a30'; ell(c, 40, 28, 7, 4 + talk * 9); c.fill(); } else cap(c, 32, 28, 48, 26, 4, '#2a2a30');
  c.restore();
}
let CROWN_NOW = true; const crownOn = () => CROWN_NOW;
