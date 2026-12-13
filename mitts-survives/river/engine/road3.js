// ---------- v2: the yellow school bus rebuilt (proper cab, windscreen, mirrors, people seated INSIDE the windows) + the departure scene ----------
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
