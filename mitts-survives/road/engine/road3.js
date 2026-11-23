// ---------- v2: the yellow school bus rebuilt (proper cab, windscreen, mirrors, people seated INSIDE the windows) + the departure scene ----------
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
// the road / camp / bridge use yellowBus with crowd lists of {x, kind}: map them to seats
const _busCrowdFix = o => { if (o && o.crowd) o.crowd = o.crowd.map(q => Object.assign({}, q, { win: SEATOF[q.kind] })); return o; };

// ===================================================================== BUS SCENE (Haven car park): tarp, climbing in, the girl and the crown, Pell at the door, Marlow's window, the gate, the empty city
const BUSX = 700, BUS_DOORW = BUSX + BUS_DOOR;
function girlState(S, t) { const tp = wordT(S, /paper crown runs up/, 'puts'), t0 = lineIdx(S, 5).start, B = _charState(SI(S), 'B', tp), bx = B ? B.x : 870, stopX = bx + 20;
  if (t < t0 || t > tp + 4.5) return null; let x, pose = 'run', flip = 1;
  if (t < tp - .6) { const k = clamp((t - t0) / Math.max(.5, tp - .6 - t0)); x = lerp(-700, stopX, eio(k)); pose = k < .95 ? 'run' : 'stand'; } else if (t < tp + 1.4) { x = stopX; pose = 'stand'; } else { const k = clamp((t - tp - 1.4) / 2.6); x = lerp(stopX, -900, ei(k) * .4 + k * .6); flip = -1; }
  return { x, pose, flip, tp, bx }; }
function crownPos(S, t) { const g = girlState(S, t); if (!g) return null; const k = clamp((t - g.tp + .4) / 1.4), s = 300; const hx = g.x + .03 * s, hy = 880 - .94 * s - .17 * s, dx = g.bx + .4 * SZ.B, dy = 880 - .72 * SZ.B - .2 * SZ.B;
  return { x: lerp(hx, dx, eio(k)), y: lerp(hy, dy, eio(k)) - Math.sin(k * Math.PI) * 30, k }; }
const _crownAt = crownAt;
crownAt = function (S, t) { if (S.id === 'bus') { const tp = wordT(S, /paper crown runs up/, 'puts'); return t > tp + 1.0; } return _crownAt(S, t); };
LOOKS.girl = { skin: '#f1e6d4', skin2: '#d9c7ae', top: '#e88aa8', top2: '#c86a88', leg: '#3a4a6a', leg2: '#2c3a58', shoe: '#e8483f', hand: '#f1e6d4' };
BEFORE.bus = (c, S, set, t) => { if (set !== 'stadium') return; const g = girlState(S, t); if (!g) return; const s = 300, dist = Math.abs(g.x + 700);
  human(c, { kind: 'girl', x: g.x, y: 880, s, t, pose: g.pose, flip: g.flip, ph: dist / (1.2 * s) * Math.PI * 2, face: { mouth: 'smile', raise: .3 }, reach: (() => { const cp = crownPos(S, t); return cp && cp.k > 0 && cp.k < 1 ? [cp.x, cp.y + 14] : t > g.tp - .6 && t < g.tp - .4 ? [g.x + .05 * s, 880 - 1.12 * s] : null; })(), id: 'girl' });
  const lean = g.pose === 'run' ? .21 : 0, hx = g.x + (.025 * Math.cos(lean) + .5 * Math.sin(lean)) * s * g.flip, hy = 880 + (-.42 - .5 * Math.cos(lean)) * s;
  c.fillStyle = '#6a3a24'; c.beginPath(); if (g.flip > 0) c.arc(hx, hy, .19 * s, Math.PI * .98, Math.PI * 1.72); else c.arc(hx, hy, .19 * s, Math.PI * 1.28, Math.PI * 2.02); c.lineTo(hx, hy - .02 * s); c.closePath(); c.fill(); ell(c, hx - .19 * s * g.flip, hy + .02 * s, .05 * s, .1 * s); c.fill();   // hair + a ponytail
  const cp = crownPos(S, t); if (cp && cp.k <= 0) crownShape(c, hx, hy - .17 * s, .9);
};
function crownShape(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); poly(c, [[-38, 12], [-38, -18], [-22, -4], [-8, -30], [6, -4], [22, -26], [34, -4], [38, -18], [38, 12]], '#f2c230'); circ(c, -8, 0, 6); fl(c, '#d6403f'); circ(c, 22, 0, 5); fl(c, '#3f8fd6'); c.restore(); }
DOORS.bus = S => { const ev = {}; for (const id of ['O', 'M', 'T', 'B']) { const a = S.chars[id] || []; const g = a.find(g => g.moving && Math.abs(g.x1 - BUS_DOORW) < 5); if (g) ev[id] = [[g.t1, 'in']]; } return { x: BUS_DOORW, rise: 80, ev }; };
function busCrowd(S, t, ids) { const out = []; const L = lineAt(S, t); for (const id of ids) if (insideAt(S, id, t)) out.push({ kind: id, talk: L && SPEAKER[L.w] === id ? talkAt(L, t) : 0 }); return out; }
SETX.bus = (o, S, set, t) => { if (set === 'stadium') { const tG = after(S, /gate grinds open/); o.exitGate = t > lineIdx(S, 11).end ? eio(clamp((t - tG - .2) / 2.2)) : null;
    o.bus = { x: BUSX + Math.pow(Math.max(0, t - tG - 1.6), 2) * 240, tarp: 1 - clamp((t - after(S, /pulls a tarp/, 2.2)) / 1.2), head: t > tG, door: clamp((t - lineIdx(S, 3).start) / .6) * (1 - clamp((t - tG + .6) / .5)), crowd: busCrowd(S, t, ['O', 'M', 'T', 'B']) };
    o.win = t > after(S, /Marlow watches/) - .1 && t < after(S, /We will. We promise/); o.marlow = { knock: t - after(S, /knocks on the glass/), paper: clamp((t - wordT(S, /knocks on the glass/, 'holds')) / .8) }; }
  if (set === 'road') { o.variant = 'city'; o.dist = (t - lineIdx(S, 13).start + 1) * 1100; o.speed = 1; o.crowdIn = true; } };
// ---- the stadium set: draw the new bus, Marlow's window as part of the east stand, the exit gate
SETS.stadium.draw = (function (base) { return function (c, t, cam, o) {
  const bus = o.bus; o.bus = null; base.call(this, c, t, cam, Object.assign({}, o, { win: false, mwin: o.win, bus: null }));
  if (o.exitGate != null) layer(c, cam, 1, () => exitGate(c, o.exitGate, t));
  if (bus) layer(c, cam, 1, () => yellowBus(c, bus.x, 880, { t, dist: Math.max(0, bus.x - BUSX), tarp: bus.tarp, head: bus.head ? 1 : 0, door: bus.door, crowd: bus.crowd }));
}; })(SETS.stadium.draw);
const EGX = 3700;
function exitGate(c, k, t) { // the exit: two brick pillars, a chain-link gate that slides behind the right pillar, the empty street beyond
  const G = 880; c.fillStyle = '#6a7470'; c.fillRect(EGX - 420, G - 520, 840, 520); skyBuildings(c, 12, EGX - 420, EGX + 420, G - 60, 160, 220, '#a7b4b0', '#8a9894', 0, '#7fa87a'); c.fillStyle = '#7d8079'; c.fillRect(EGX - 420, G - 80, 840, 80); c.fillStyle = '#e9d9a0'; for (let i = 0; i < 4; i++) c.fillRect(EGX - 400 + i * 220, G - 44, 120, 8);
  const gx = EGX - 400 + k * 780; c.save(); c.beginPath(); c.rect(EGX - 420, G - 560, 840, 560); c.clip(); rr(c, gx, G - 470, 800, 470, 4); c.strokeStyle = '#7a8086'; c.lineWidth = 12; c.stroke(); c.strokeStyle = 'rgba(150,158,166,.75)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 40; i++) { c.moveTo(gx + i * 22, G - 470); c.lineTo(gx + i * 22 + 230, G); c.moveTo(gx + i * 22 + 230, G - 470); c.lineTo(gx + i * 22, G); } c.stroke(); c.restore();
  for (const px of [EGX - 470, EGX + 420]) { rr(c, px, G - 600, 70, 600, 6); fl(c, '#8a5a3e'); c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = G - 580; y < G; y += 40) c.fillRect(px, y, 70, 4); rr(c, px - 10, G - 630, 90, 36, 6); fl(c, '#6a4a32'); }
  cap(c, EGX - 470, G - 640, EGX + 490, G - 640, 10, '#4a5058'); for (let i = 0; i < 40; i++) { c.strokeStyle = '#8a9096'; c.lineWidth = 2; c.beginPath(); c.arc(EGX - 460 + i * 24, G - 652, 10, 0, 6.3); c.stroke(); }
}
// Marlow's window: a real window in the east stand's glass wall (stadium layer), Marlow seen only through it, knocking, then holding up his sign
const MWX = 2990, MWY = 470, MWW = 220, MWH = 200;
const _stadBld = stadiumBuilding;
stadiumBuilding = function (c, t, night, towerOn, o) { _stadBld(c, t, night, towerOn, o); if (!o.mwin) return; const m = o.marlow || {};
  rr(c, MWX - MWW / 2 - 12, MWY - MWH / 2 - 12, MWW + 24, MWH + 24, 6); fl(c, '#3a4048'); rr(c, MWX - MWW / 2, MWY - MWH / 2, MWW, MWH, 4); fl(c, '#22303c');
  c.save(); rr(c, MWX - MWW / 2, MWY - MWH / 2, MWW, MWH, 4); c.clip(); glow(c, MWX, MWY - 40, 220, GL_AMBER, .25);
  const s = 230, kn = m.knock != null && m.knock > 0 && m.knock < 1.6 ? Math.abs(Math.sin(m.knock * 9)) : 0, py = MWY + .9 * s;
  human(c, { kind: 'marlow', x: MWX - 10, y: py, s, t, flip: -1, face: { eye: 'normal', tilt: -.5, mouth: 'frown', look: [1, 0] }, reach: m.paper > 0 ? [MWX - 60, MWY - 6] : kn ? [MWX - 92 + kn * 8, MWY - 30] : null, reachB: m.paper > 0 ? [MWX - 40, MWY + 34] : null, id: 'marlowwin' });
  if (m.paper > 0) { c.save(); c.translate(MWX - 64, MWY + 12 + (1 - m.paper) * 80); c.rotate(-.04); rr(c, -62, -44, 124, 86, 4); fl(c, '#3a3226'); c.fillStyle = '#f4f2ea'; c.font = '700 17px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TURN THE', 0, -18); c.fillText('RADIO OFF.', 0, 4); c.fillText('PLEASE', 0, 26); c.restore(); }
  c.fillStyle = 'rgba(255,255,255,.14)'; poly(c, [[MWX - 80, MWY - MWH / 2], [MWX - 40, MWY - MWH / 2], [MWX - 110, MWY + MWH / 2], [MWX - 150, MWY + MWH / 2]]); c.fill(); c.restore();
  cap(c, MWX, MWY - MWH / 2, MWX, MWY + MWH / 2, 8, '#3a4048'); rr(c, MWX - MWW / 2 - 20, MWY + MWH / 2 + 8, MWW + 40, 14, 4); fl(c, '#5a6068'); };
// roadOpts: the bus leaving Haven through the empty city
const _roadOpts = roadOpts;
roadOpts = function (S, t, L) { const o = _roadOpts(S, t, L); if (S.id === 'bus') { o.variant = 'city'; o.dist = (t - lineIdx(S, 13).start + 1) * 1100; o.speed = 1; }
  if (S.id === 'road') { const tR = after(S, /city thins out/); o.variant = 'fields'; o.cityEnd = (tR - S.start) * 1500 + 1700; const L2 = lineIdx(S, 2), L3 = lineIdx(S, 3); o.map = t > L2.start - .2 && t < L3.end + .3; o.bout = t > L2.start + (L2.end - L2.start) * .6 - .1 && t < L2.end + .3; }
  return o; };
// the road set: seated passengers in the windows (not floating heads), Biscuit's ears out of the window
SETS.road.draw = function (c, t, cam, o) { roadWorld(c, t, cam, o);
  layer(c, cam, 1, () => { const bob = Math.sin(t * 9) * 2 * (o.speed || 0); c.save(); c.translate(0, bob); yellowBus(c, BUS_X, 880, { dist: o.dist, head: o.head, brake: o.brake, t, night: o.tod === 'night' ? 1 : o.tod === 'dusk' ? .3 : 0, cans: o.cans, door: 0, crowd: o.crowd || [{ kind: 'O' }, { kind: 'M' }, { kind: 'B', out: o.bout }, { kind: 'T' }] }); c.restore();
    for (const q of (o.cling || [])) paleFig(c, q); if (o.after) o.after(c, t); }); };

const _setOpts3 = setOpts;
setOpts = function (sh, set, t) { CROWN_NOW = crownAt(SC[sh.si], t); return _setOpts3(sh, set, t); };
// characters' lighting box: scenes with extra figures (the girl, the Pale on the bus, carried things) use the whole frame
const _charsBox = charsBox;
charsBox = function (sh, t, cam) { const S = SC[sh.si], b = _charsBox(sh, t, cam); if (FULLBOX[S.id] && FULLBOX[S.id](S, t)) return { x: 0, y: 0, w: W * SS, h: H * SS, moving: true }; return b; };
const FULLBOX = { bus: (S, t) => !!girlState(S, t), who: (S, t) => t > wordT(S, /drops the paintbrush/, 'drops') - .5 };
SETS.stadium.ground = () => 880;
AFTER.bus = (c, S, set, t) => { if (set !== 'stadium') return; const cp = crownPos(S, t); if (cp && cp.k > 0 && cp.k < 1) crownShape(c, cp.x, cp.y, .9 + cp.k * .1); };
