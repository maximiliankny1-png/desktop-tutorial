// ---------- THE RIVER: episode logic (loaded after harbor.js) ----------
// Every narrated action is shown: ladders climbed rung by rung, doors, the hold through the porthole, the coast and the river
// scrolling past (tiled, never ending), the lock wheel, the gates, the run along the wall, the fog, the empty hold.
// Staging rule (user, 13 Dec): characters keep their spacing and never walk through each other; every walk is planned in script.py.
const G0 = HG;
const LI = (S, i) => S.lines[i] || { start: 1e9, end: 1e9, words: [] };
function climb(q, lx, t0, dur, dir, face = 1) { // ladder: dir -1 = coming down (ends on the floor), +1 = going up (ends off screen)
  const k = clamp((q._t - t0) / dur); if (q._t < t0) { if (dir < 0) q.pose = 'off'; return; }
  if (q._t > t0 + dur) { if (dir > 0) q.pose = 'off'; return; }
  const h = dir < 0 ? 1 - k : k; q.x = lx - 58 * face; q.flip = face; q.turn = null; q.y = G0 - 520 * eio(h); q.pose = 'walk'; q.ph = k * 15; q.from = null;
  const rung = Math.floor((G0 - 60 - q.y + .55 * q.s) / 74); q.reachTo = [lx - 10 * face, G0 - 60 - rung * 74 - .7 * q.s * 0]; q.reachB = [lx - 10 * face, G0 - 60 - (rung + 2) * 74];
}
function dropDown(q, x, t0, dur, dir) { // Biscuit hops down / up through the hatch in the ceiling
  if (q._t < t0) { if (dir < 0) q.pose = 'off'; return; } const k = clamp((q._t - t0) / dur); if (k >= 1) { if (dir > 0) q.pose = 'off'; return; }
  q.x = x; q.y = G0 - (dir < 0 ? 420 * (1 - k * k) : 420 * k); q.alpha = dir < 0 ? clamp(k * 3) : 1 - clamp((k - .5) * 2); q.pose = 'stand'; q.from = null; }
// ===================================================================== lighting, grade, transitions
Object.assign(LIGHTS, {
  open: { x: -.6, y: -1, rim: 'rgba(190,210,255,.7)', shade: 'rgba(4,6,24,.5)', sa: .12, sx: .4, sl: .1 },
  hull: { x: .4, y: -1, rim: 'rgba(255,90,70,.75)', shade: 'rgba(20,4,8,.5)', sa: .16, sx: -.2, sl: .08 },
  morning: { x: .6, y: -.8, rim: 'rgba(255,240,210,.8)', shade: 'rgba(40,50,80,.32)', sa: .3, sx: -.5, sl: .16 },
  wheel: { x: .2, y: -.9, rim: 'rgba(255,240,215,.7)', shade: 'rgba(40,40,70,.3)', sa: .2, sx: -.2, sl: .1 },
  upriver: { x: .5, y: -.7, rim: 'rgba(255,225,180,.85)', shade: 'rgba(40,40,70,.32)', sa: .3, sx: -.5, sl: .18 },
  lock: { x: -1, y: -.45, rim: 'rgba(255,170,110,.9)', shade: 'rgba(40,24,60,.4)', sa: .3, sx: .8, sl: .2 },
  horn: { x: -.6, y: -.6, rim: 'rgba(255,170,110,.75)', shade: 'rgba(40,24,60,.38)', sa: .18, sx: .4, sl: .1 },
  escape: { x: -1, y: -.45, rim: 'rgba(255,150,100,.85)', shade: 'rgba(30,20,60,.42)', sa: .26, sx: .8, sl: .2 },
  aboard: { x: .9, y: -.45, rim: 'rgba(255,160,110,.85)', shade: 'rgba(30,20,60,.4)', sa: .3, sx: -.8, sl: .2 },
  supper: { x: .9, y: -.35, rim: 'rgba(255,150,110,.8)', shade: 'rgba(30,20,60,.42)', sa: .3, sx: -.9, sl: .22 },
  fog: { x: -.4, y: -1, rim: 'rgba(170,190,230,.55)', shade: 'rgba(4,6,20,.55)', sa: .08, sx: .3, sl: .08 },
  dawn: { x: -.7, y: -.6, rim: 'rgba(230,220,220,.6)', shade: 'rgba(30,34,60,.38)', sa: .16, sx: .5, sl: .12 },
});
Object.assign(WARM, { open: 0, hull: .1, morning: .1, wheel: .12, upriver: .14, lock: .3, horn: .26, escape: .26, aboard: .3, supper: .32, fog: 0, dawn: .05 });
Object.assign(ENTER, { open: 'cut', title: 'dip', hull: 'dip', morning: 'dip', wheel: 'dissolve', upriver: 'dissolve', lock: 'dip', horn: 'cut', escape: 'cut', aboard: 'dissolve', supper: 'dip', fog: 'dip', dawn: 'dip', end: 'dip' });
SHOTS.forEach((sh, i) => { if (!i) return; const S = SC[sh.si], first = sh.special || (sh.li === 0 && sh.k === 0 && SHOTS[i - 1].si !== sh.si); if (first && ENTER[S.id]) sh.trans = ENTER[S.id]; });
Object.assign(FULLBOX, { open: () => true, hull: () => true, morning: () => true, wheel: () => true, upriver: () => true, lock: () => true, horn: () => true, escape: () => true, aboard: () => true, supper: () => true, fog: () => true, dawn: () => true });

// ===================================================================== props
function propFlare(c, h) { c.save(); c.translate(h[0], h[1] - .01); rr(c, -.012, -.01, .05, .026, .008); fl(c, '#e8732a'); rr(c, -.014, -.002, .016, .05, .006); fl(c, '#c85a1e'); circ(c, .038, .003, .007); fl(c, '#2a2a2e'); c.restore(); }
function propPot(c, h) { c.save(); c.translate(h[0], h[1]); rr(c, -.06, -.02, .12, .07, .012); fl(c, '#9aa0a8'); cap(c, -.07, -.02, .07, -.02, .008, '#7a8088'); ell(c, 0, -.02, .055, .01); fl(c, '#efe5cf'); c.restore(); }
const keepMug = (c, h) => propMug(c, h);

// ===================================================================== deck foreground: deckhouse + cabin door, bridge door, hatch, footprints, extra crew
function deckhouse(c, o, night) { const x0 = -1420, x1 = -780, top = HG - 600; rr(c, x0, top, x1 - x0, HG - top, 12); fl(c, mix('#dcd6c8', '#262a36', night)); rr(c, x0 - 20, top - 30, x1 - x0 + 40, 40, 10); fl(c, mix('#c8c0b0', '#20242e', night));
  for (const wx of [x0 + 70, x1 - 150]) { if (Math.abs(wx + 40 - CAB_DOOR) < 120) continue; circ(c, wx + 40, top + 170, 36); fl(c, '#4a4e58'); circ(c, wx + 40, top + 170, 26); fl(c, night ? '#141a28' : '#5a6a7a'); }
  const dx = CAB_DOOR, k = o.cabDoor || 0; rr(c, dx - 85, HG - 470, 170, 470, 12); fl(c, '#0c0e12'); if (k > 0 && o.cabLight) { c.fillStyle = 'rgba(255,200,140,.25)'; c.fillRect(dx - 80, HG - 465, 160, 465); }
  const w = 170 * (1 - k * .82); rr(c, dx - 85, HG - 470, w, 470, 12); fl(c, mix('#7a828c', '#2a2e38', night)); rr(c, dx - 85 + w - 34, HG - 260, 16, 40, 6); fl(c, '#2a2a2e');
  label(c, '3', dx - 85 + w / 2, HG - 400, 34, mix('#2a3a5a', '#5a5e6a', night), 'center'); }
function bridgeDoor(c, o, night) { const dx = CAPT_DOOR, k = o.captDoor || 0; rr(c, dx - 80, HG - 470, 160, 470, 10); fl(c, '#0c0806'); if (k > 0) { c.fillStyle = `rgba(255,70,50,${.45 * k})`; c.fillRect(dx - 76, HG - 466, 152, 466); }
  const w = 160 * (1 - k * .85); rr(c, dx - 80, HG - 470, w, 470, 10); fl(c, mix('#8a929c', '#2e323c', night)); circ(c, dx - 80 + w - 26, HG - 240, 9); fl(c, '#2a2a2e'); }
function hatchOpen(c, night) { const [a, b] = DECK_HATCH, G = HG; rr(c, a, G - 120, b - a, 120, 6); fl(c, mix('#4a5a6a', '#141a24', night)); poly(c, [[a + 16, G - 120], [b - 16, G - 120], [b - 40, G - 140], [a + 40, G - 140]], '#050608');
  rr(c, b - 30, G - 120 - (b - a), 60, b - a, 8); fl(c, mix('#5a6a7a', '#1a202a', night)); rr(c, b - 30, G - 120 - (b - a), 14, b - a, 6); fl(c, mix('#7a8a9a', '#2a303a', night)); for (let y = G - 120 - (b - a) + 30; y < G - 120; y += 60) cap(c, b - 24, y, b + 24, y, 5, 'rgba(0,0,0,.3)'); circ(c, b, G - 126, 14); fl(c, '#2a2e34'); }
function brokenLock(c, x, y) { c.save(); c.translate(x, y); rr(c, -26, -20, 52, 40, 8); fl(c, '#b89a3a'); c.lineWidth = 8; c.strokeStyle = '#8a8a90'; c.beginPath(); c.arc(-4, -22, 18, Math.PI, Math.PI * 1.6); c.stroke(); c.restore();
  c.save(); c.translate(x + 70, y + 6); c.rotate(.8); c.lineWidth = 8; c.strokeStyle = '#8a8a90'; c.beginPath(); c.arc(0, 0, 18, -.2, .9); c.stroke(); c.restore(); }
function footprints(c, k, wet) { const G = HG; for (let i = 0; i < 34; i++) { const R = rng(i + 300), f = i / 34; if (f > k) break; const x = lerp(1560, 260, f) + (R() - .5) * 160, y = lerp(G - 20, G - 196, f) + (R() - .5) * 20, s = lerp(1, .62, f);
  ell(c, x, y, 16 * s, 6 * s, -.2); c.fillStyle = `rgba(30,40,50,${.38 * wet})`; c.fill(); ell(c, x + 18 * s, y - 2, 6 * s, 4 * s); c.fill(); } }
function crewMember(c, x, y, s, t, seed, o = {}) { human(c, Object.assign({ kind: 'sailor', x, y, s, t, pose: 'stand', flip: 1, seed, vest: seed % 3 === 0, face: { eye: 'normal', mouth: 'smile', look: [.5, 0] } }, o)); }
let DECK_SCN = null;
function DECK_FG(c, t, cam, o) { const S = DECK_SCN, night = o.night || 0; layer(c, cam, 1, () => {
  deckhouse(c, o, night); bridgeDoor(c, o, night); if (o.hatchOpen) hatchOpen(c, night); if (o.prints) footprints(c, o.prints, o.wet != null ? o.wet : 1); if (o.lockOff) brokenLock(c, 1830, HG - 8);
  if (o.knock) { const k = o.knock; for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,255,255,${k * (.4 - i * .1)})`; c.lineWidth = 3; c.beginPath(); c.arc((DECK_HATCH[0] + DECK_HATCH[1]) / 2, HG - 60, 50 + i * 30, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } } }); }

// ===================================================================== knocks (deck + hull): rings on the steel at the knock words
function knockTimes(S) { if (S._kn) return S._kn; const out = []; for (const L of S.lines) { if (L.fx === 'knock' || /knock|taps back|Tap\. Tap/i.test(L.t)) { const ws = (L.words || []).filter(w => /knock|tap|three|short|long/i.test(w.w)); (ws.length ? ws : [{ s: L.start + .3 }]).forEach(w => out.push(w.s)); }
  if (L.w === 'X') out.push(L.start - .2); } return (S._kn = out); }
function knockAmt(S, t) { let k = 0; for (const s of knockTimes(S)) if (t >= s) k = Math.max(k, 1 - clamp((t - s) / .45)); return k; }

// ===================================================================== OPEN (night deck): the finger, the captain crosses the deck, into the ship
function openT(S) { return S._oT || (S._oT = { off: WT(S, /light on the bridge clicks off/, 'off'), opens: WT(S, /steel door opens/, 'opens'), pulls: WT(S, /pulls the steel door/, 'pulls'), lad: WT(S, /pulls the steel door/, 'ladder') }); }
SETX.open = (o, S, set, t) => { const T = openT(S); DECK_SCN = S; o.night = 1; o.knock = knockAmt(S, t); o.bridgeLight = 1 - clamp((t - T.off) / .15); o.captDoor = t < T.opens ? 0 : t < T.opens + 1.6 ? clamp((t - T.opens) / .5) : t < T.pulls ? 1 - clamp((t - T.opens - 1.6) / .5) : clamp((t - T.pulls) / .5); o.cabDoor = 0; window.CHAIRX = 180; };
DOORS.open = S => { const T = openT(S); return { x: CAPT_DOOR, rise: -140, ev: { C: [[T.opens + .45, 'out'], [T.lad, 'in']], B: [[T.lad + .7, 'in']], M: [[T.lad + 1.3, 'in']] } }; };
AFTER.open = (c, S, set, t, list) => { const T = openT(S), o = list.find(q => q.id === 'O'); if (o) okaforBlankets(c, o);
  if (t < T.off + .1) { const bx = DECK_BRIDGE + 250, y0 = HG - 1140; c.save(); c.beginPath(); c.rect(bx, y0, 120, 90); c.clip(); c.fillStyle = '#ffe2a0'; c.fillRect(bx, y0, 120, 90); human(c, { kind: 'captain', x: bx + 64, y: y0 + 300, s: 300, t, pose: 'shush', flip: -1, face: { eye: 'normal', tilt: .2, mouth: 'flat', look: [.6, .3] } }); c.restore(); } };
function okaforBlankets(c, o) { for (let i = 0; i < 3; i++) { const s = o.s, top = o.y - (.5 - i * .06) * s; c.beginPath(); c.moveTo(o.x - .25 * s, top + i * 10); c.quadraticCurveTo(o.x + .05 * s, top - .05 * s, o.x + .32 * s, top + .05 * s); c.lineTo(o.x + .38 * s, o.y - .08 * s); c.lineTo(o.x - .2 * s, o.y - .06 * s); c.closePath(); fl(c, ['#3a4a6a', '#5a3a4a', '#4a5a4a'][i]); } }
CHOREO.open = (q, S, si, t) => { if (q.id === 'O') { q.face = { eye: 'shut', mouth: 'flat' }; q.prop = propMug; } if (q.id === 'C' && t < openT(S).opens + .45) q.pose = 'off'; };

// ===================================================================== HULL: down the ladder, the door, the porthole, Theo, back up
function hullT(S) { if (S._hT) return S._hT; const L1 = LI(S, 1).start, LT = S.lines.find(l => /another ladder creaks/.test(l.t)).start, LX = S.lines[S.lines.length - 1];
  return (S._hT = { M: L1 + .1, B: L1 + 3.0, C: L1 + 3.4, T: LT + .5, exit: LX, hand: WT(S, /hand flat on the cold steel/, 'hand') }); }
CHOREO.hull = (q, S, si, t) => { const T = hullT(S); q._t = t;
  if (q.id === 'C') { climb(q, HULL_LADDER, T.C, 1.8, -1); const te = segEnd(S, 'C', 2700); if (te < 1e8) climb(q, 2700, te, 1.6, 1); }
  if (q.id === 'M') { climb(q, HULL_LADDER, T.M, 1.8, -1); const te = segEnd(S, 'M', 2700); if (te < 1e8) climb(q, 2700, te, 1.6, 1);
    const L = lineAt(S, t); if (L && /window, and looks through|Mitts looks again/.test(L.t) && q.x > 1440 && !q.moving) q.reachTo = [1540, HG - 470]; }
  if (q.id === 'B') { dropDown(q, -70, T.B, .5, -1); const te = segEnd(S, 'B', 2700); if (te < 1e8) dropDown(q, 2700, te, .5, 1); }
  if (q.id === 'T') { climb(q, 2700, T.T, 1.8, -1, -1); const te = segEnd(S, 'T', 2700); if (te < 1e8) climb(q, 2700, te, 1.6, 1);
    if (win(t, T.hand - .2, LI(S, S.lines.findIndex(l => /Lock me in/.test(l.t))).end)) q.reachTo = [1600, HG - 380]; if (!q.prop) q.blanket = true; }
};
SETX.hull = (o, S, set, t) => { o.knock = knockAmt(S, t); };
AFTER.hull = (c, S, set, t, list) => { const th = list.find(q => q.id === 'T'); if (th && th.pose !== 'off') blanketOn(c, th); };

// ===================================================================== MORNING: coast, Benny, the railing talk, the oil, the river mouth
function mornT(S) { return S._mT || (S._mT = { benny: WT(S, /Benny nods/, 'hurries'), oil: WT(S, /On his way past the galley/, 'borrows'), noon: LN(S, /Around noon/), shake: WT(S, /They shake on it/, 'shake') }); }
function bennyAt(S, t) { const T = mornT(S), tIn = T.benny, x0 = 430; // porridge with Okafor, hurries back along the back of the deck to the galley door, later comes out with the oil
  if (t < tIn) return { x: x0, flip: -1, pose: 'stand', prop: propPot, a: 1 };
  const d = (t - tIn) * 560, x = x0 + d; if (x < CAPT_DOOR) return { x, flip: 1, pose: 'run', ph: d / 80, prop: propPot, a: 1 };
  const tOut = T.oil - 1.4; if (t < tOut) return null; const k = clamp((t - tOut) / 1.0); return { x: lerp(CAPT_DOOR, 2600, k), flip: -1, pose: k < 1 ? 'walk' : 'stand', ph: k * 4, a: clamp(k * 3), give: t > T.oil - .2 && t < T.oil + 1.0, hold: t < T.oil + .4 }; }
SETX.morning = (o, S, set, t) => { const T = mornT(S); DECK_SCN = S; window.CHAIRX = 180; const d = (t - S.start) * 70, tm = T.noon.start;
  o.river = { tod: 'day', coast: true, dist: d, mouthAt: t > tm ? 250 + (d - (tm - S.start) * 70) * .4 : null }; o.sun = 1; };
BEFORE.morning = (c, S, set, t, list) => { // crew + families on deck (back row), the sailor at the bow who points
  const T = mornT(S), back = HG - 46; [[-2750, 2], [-2450, 4, 'kid'], [-2250, 7], [-300, 3], [2050, 5, 'old'], [2700, 1], [2960, 6, 'kid']].forEach(([x, sd, k]) => crewMember(c, x, back, k === 'kid' ? 300 : 470, t, sd, { flip: x < 600 ? 1 : -1, top: k === 'kid' ? ['#c8503a', '#a83e2c'] : k === 'old' ? ['#6a5a48', '#544636'] : null }));
  const pt = t > T.noon.start + .6; crewMember(c, -1900, back, 470, t, 9, { flip: -1, pose: pt ? 'point' : 'stand', face: pt ? { eye: 'wide', mouth: 'open', look: [1, 0] } : undefined });
  const b = bennyAt(S, t); if (b) human(c, { kind: 'sailor', x: b.x, y: b.give ? HG : back + (b.x > 2300 ? 46 * clamp((b.x - 2300) / 160) : 0), s: b.give ? 500 : 470, t, pose: b.pose, ph: b.ph, flip: b.flip, seed: 8, apron: true, top: ['#e8e4dc', '#cfc8bc'], prop: b.hold ? propBottle : b.prop, alpha: b.a, reach: b.give ? [2430, HG - 300] : null, face: { eye: 'wide', raise: .5, mouth: 'smile', look: [.6, 0] } }); };
CHOREO.morning = (q, S, si, t) => { const T = mornT(S);
  if (q.id === 'M') { if (t > T.oil + .3) q.prop = propBottle; if (win(t, T.oil - .2, T.oil + .9)) q.reachTo = [2430, HG - 300]; if (win(t, T.shake, T.shake + 2.4)) q.reachTo = [1100, HG - 300]; }
  if (q.id === 'T' && win(t, T.shake, T.shake + 2.4)) q.reachTo = [1100, HG - 300];
  if (q.id === 'O') q.prop = t < T.benny ? keepMug : null; };

// ===================================================================== WHEELHOUSE: the plan, the flare pistol, the horn, the taped radio
function whT(S) { return S._wT || (S._wT = { box: WT(S, /opens a metal box/, 'opens'), hands: WT(S, /opens a metal box/, 'hands'), zip: WT(S, /zips the flare pistol/, 'zips'), horn: WT(S, /puts Mrs\. Okafor's hand/, 'hand') }); }
SETX.wheel = (o, S, set, t) => { const T = whT(S); o.boxOpen = t > T.box + .2; o.dusk = 0; };
CHOREO.wheel = (q, S, si, t) => { const T = whT(S); const G = HG;
  if (q.id === 'C') { if (win(t, T.box - .3, T.hands)) q.reachTo = [720, G - 440]; if (win(t, T.hands - .1, T.hands + 1.2)) { q.reachTo = [650, G - 300]; q.prop = propFlare; } if (win(t, T.horn - .3, T.horn + 2.2)) q.reachTo = [1420, G - 470];
    if (!q.reachTo && !q.moving && q.x > 900 && q.x < 1020) { q.reachTo = [WH_WHEEL - 120, G - 420]; q.reachB = [WH_WHEEL + 60, G - 470]; } }
  if (q.id === 'M') { if (win(t, T.hands + .5, T.hands + 1.3)) q.reachTo = [650, G - 300]; if (t > T.hands + 1.1 && t < T.zip + .8) q.prop = propFlare; }
  if (q.id === 'O' && t > T.horn + .2) q.reachTo = [WH_HORN + 20, G - 520]; };

// ===================================================================== UP THE RIVER: drowned town, the Pale in the shallows, the sounding line, the fallen bridge
function upT(S) { return S._uT || (S._uT = { sway: WT(S, /Pale start to sway/, 'sway'), roar: WT(S, /engine roars/, 'roars'), bridge: LN(S, /fallen bridge/), sound: LN(S, /lead weight/), depth: LN(S, /Six metres/), bend: LN(S, /river bends/), knock: WT(S, /the knocking starts/, 'knocking') }); }
function upDist(S, t) { const T = upT(S), t0 = S.start; let d = (Math.min(t, T.roar) - t0) * 38; if (t > T.roar) d += (Math.min(t, T.roar + 6) - T.roar) * 300 + Math.max(0, t - T.roar - 6) * 60; return d; }
SETX.upriver = (o, S, set, t) => { const T = upT(S); DECK_SCN = S; window.CHAIRX = 180; const d = upDist(S, t), db = upDist(S, (T.bridge.start + T.bridge.end) / 2);
  const dusk = clamp((t - T.bend.start + 2) / 4); o.river = { tod: dusk > .5 ? 'dusk' : 'day', dist: d, town: t < T.roar + 7 ? [-900, 4200] : null, bridge: 942 - db * .7, sway: t > T.sway ? clamp((t - T.sway) / 1.5) * (t < T.roar + 2 ? 1 : 0) : 0, lookHold: t > T.knock - 4 };
  o.knock = knockAmt(S, t); o.sun = 1; };
BEFORE.upriver = (c, S, set, t, list) => { const T = upT(S), back = HG - 46; crewMember(c, 2200, back, 470, t, 5, { flip: -1 }); crewMember(c, 2650, back, 470, t, 2, { flip: -1 });
  const on = t > T.sound.start - .5 && t < T.depth.end + 1.5; const sx = -1250; crewMember(c, sx, back, 470, t, 3, { flip: -1, reach: on ? [sx - 160, back - 330 + Math.sin(t * 3) * 20] : null, face: { eye: 'normal', mouth: 'flat', look: [-1, .4] } });
  if (on) { const hx = sx - 160, hy = back - 330 + Math.sin(t * 3) * 20, k = clamp((t - T.sound.start - .6) / 1.2); cap(c, hx, hy, hx - 120, hy + 120 + 200 * k, 4, '#c9b48a'); circ(c, hx - 120, hy + 130 + 200 * k, 12); fl(c, '#5a5a60'); } };

// ===================================================================== GREYFORD LOCK + THE RUN
function lockT(S) { return S._lT || (S._lT = { plank: LN(S, /lays a long plank/), boat: LN(S, /row a little boat/), wave: WT(S, /reach their wheel, and wave/, 'wave'), pull: LN(S, /He and Theo grab the handles/), pull2: LN(S, /They pull again/), screech: WT(S, /They pull again/, 'screech'),
  oil: LN(S, /pours the whole thing/), turn: LN(S, /This time, the wheel turns/), count: LN(S, /Round and round/), stop: LN(S, /Then Theo stops/), step: LN(S, /takes one step towards the town/), grab: WT(S, /grabs Theo by the arm/, 'grabs'), bang: LN(S, /a door bangs open/), another: LN(S, /And another\. And another/), run: LN(S, /the Pale come running/) }); }
const PLANK_X = 340;
function lockShipX(S, t) { return -300; }
function gateK(t) { const S = SC.find(s => s.id === 'lock'), T = lockT(S); if (t < T.turn.start) return 0; return Math.min(.78, clamp((t - T.turn.start - .8) / (T.stop.start - T.turn.start)) * .78); }
function wheelAng(t) { const S = SC.find(s => s.id === 'lock'), T = lockT(S); let a = 0; a += clamp((t - T.screech) / 1.2) * .5; if (t > T.turn.start + .6) a += (Math.min(t, T.stop.start) - T.turn.start - .6) * 1.25; return a; }
function farSailors(S, t, esc) { const T = esc ? null : lockT(S); if (esc) { const L0 = S.lines[0], k = clamp((t - L0.start - .5) / 2.5); return k >= 1 ? [] : [{ x: lerp(2380, 1980, k), pose: 'run', flip: -1, seed: 2, ph: t * 11 }, { x: lerp(2520, 2100, k), pose: 'run', flip: -1, seed: 5, ph: t * 11 + 1 }]; }
  if (t < T.boat.start + 2.6) return []; const k = clamp((t - T.boat.start - 2.6) / 2.4), turning = t > T.pull.start, wave = win(t, T.wave - .2, T.wave + 1.4);
  const wa = wheelAng(t), hx = 2350 + Math.cos(wa) * 60, hy = 640 - 150 + Math.sin(wa) * 60;
  return [{ x: lerp(2020, 2280, k), pose: k < 1 ? 'walk' : 'stand', flip: 1, seed: 2, ph: k * 8, reach: wave ? [2300, 360] : turning && k >= 1 ? [hx - 30, hy] : null }, { x: lerp(2140, 2440, k), pose: k < 1 ? 'walk' : 'stand', flip: k < 1 ? 1 : -1, seed: 5, ph: k * 8 + 1, reach: wave ? [2470, 360] : turning && k >= 1 ? [hx + 30, hy] : null }]; }
function farBoat(S, t) { const T = lockT(S); if (t < T.boat.start - .3) return 300; return lerp(300, 1960, eio(clamp((t - T.boat.start) / 2.6))); }
function townRunners(S, t, t0) { const out = []; for (let i = 0; i < 34; i++) { const k = (t - t0 - i * .22) / 5.5; if (k <= 0) continue; if (k < 1) out.push({ k, seed: i + 20 }); } return out; }
function doorsOpen(S, t) { const T = lockT(S), d = []; const ts = [WT(S, /a door bangs open/, 'bangs'), WT(S, /And another\. And another/, 'another'), (WALL(S, /And another\. And another/, 'another')[1] || { s: 1e9 }).s]; for (let i = 0; i < 7; i++) d.push(t > (ts[i] || ts[2] + (i - 2) * .4) ? 1 : 0); return d; }
SETX.lock = (o, S, set, t) => { const T = lockT(S); o.dusk = lerp(.45, .68, clamp((t - S.start) / S.dur)); o.shipX = lockShipX(S, t); o.plank = t > T.plank.start + .5; o.farBoat = farBoat(S, t); o.farSailors = farSailors(S, t);
  o.wheelA = wheelAng(t); o.gate = gateK(t); o.oil = clamp((t - T.oil.start - 1.2) / 2); o.screech = t > T.screech && t < T.screech + 2.2 ? .6 + .4 * Math.sin(t * 40) : 0; o.doors = doorsOpen(S, t);
  if (t > T.bang.start + 1.0) o.townPale = townRunners(S, t, T.bang.start + 1.0); o.shipSailors = [{ dx: 260, seed: 4, flip: 1 }]; };
CHOREO.lock = (q, S, si, t) => { const T = lockT(S), G = HG, L2 = T.plank.start, sx = lockShipX(S, t);
  const out = { T: L2 + .1, M: L2 + 1.1, B: L2 + 2.0 }[q.id]; if (out != null) { if (t < out) { q.pose = 'off'; return; } const k = clamp((t - out) / 1.3); if (k < 1) { q.x = lerp(sx + { T: 480, M: 140, B: -40 }[q.id], PLANK_X, k); q.y = lerp(G - 440, G, k); q.pose = 'walk'; q.ph = k * 9; q.flip = 1; q.turn = null; q.from = null; } }
  const wx = LK_WHEEL, wy = G - 270, a = wheelAng(t), turning = (t > T.pull.start + .4 && t < T.stop.start) || win(t, T.pull2.start, T.pull2.end);
  const rim = (side, d) => [wx + side * 205, wy - 40 + Math.sin(t * 2.4 + d) * (turning ? 26 : 0)];
  if (q.id === 'M') { if (turning && q.x < wx && !q.moving) { q.reachTo = rim(-1, 0); q.reachB = rim(-1, 1.6); }
    if (win(t, T.oil.start + .3, T.oil.end)) { q.prop = propBottle; q.reachTo = [wx - 90, G - 170]; q.lean2 = .3; }
    if (win(t, T.grab - .1, T.another.end)) { const th = charStateRaw(si, 'T', t); if (th) q.reachTo = [th.x - 70, G - .55 * SZ.T]; } }
  if (q.id === 'T') { const stopped = win(t, T.stop.start, T.step.start + .4); if ((turning || stopped) && q.x > wx && !q.moving) { q.reachTo = rim(1, .8); q.reachB = rim(1, 2.4); } }
  if (q.id === 'B' && q.x < 1990 && t > T.pull.start) q.flip = 1; };
AFTER.lock = (c, S, set, t, list) => { const T = lockT(S), sx = lockShipX(S, t), dy = HG - 90 - 40 - 330; // the three still on the ship before they cross the plank
  const L2 = T.plank.start; [['T', L2 + .1, 480], ['M', L2 + 1.1, 140], ['B', L2 + 2.0, -40]].forEach(([id, to, dx]) => { if (t >= to) return; if (id === 'B') biscuit(c, { x: sx + dx, y: dy, s: SZ.B, t, pose: 'stand', flip: 1, crown: true }); else human(c, { kind: KIND[id], id, x: sx + dx, y: dy, s: SZ[id], t, pose: 'stand', flip: 1, face: { eye: 'normal', mouth: 'flat', look: [.6, .2] } }); }); };

function escT(S) { return S._eT || (S._eT = { slide: WT(S, /starts to slide forward/, 'slide'), house: LN(S, /first of the Pale reach/), ladder: WT(S, /throws a rope ladder/, 'throws'), jump: LN(S, /Biscuit jumps first/), mclimb: WT(S, /Then Mitts grabs the ladder/, 'grabs'),
  catch: WT(S, /pale hand catches/, 'catches'), rip: WT(S, /fabric rips/, 'rips'), haul: LN(S, /Mitts grabs his wrist/), throttle: LN(S, /pushes the throttle/), stopEdge: LN(S, /skid to a stop/), slip: LN(S, /foot slips/), up: LN(S, /He gets up/) }); }
function escShipX(S, t) { const T = escT(S); let x = -300 + 750 * eio(clamp((t - T.slide) / Math.max(2, T.ladder - T.slide))); if (t > T.ladder) x += (t - T.ladder) * 22; if (t > T.throttle.start) x += Math.pow(t - T.throttle.start, 2) * 160; return x; }
const LADDER_DX = 700;
DOORS.escape = S => { const T = escT(S); return { x: t => escShipX(S, t) + LADDER_DX, rise: 440, ev: { B: [[T.jump.start + .3, 'in']], M: [[T.mclimb + .9, 'in']], T: [[T.haul.start + .2, 'in']] } }; };
SETX.escape = (o, S, set, t) => { const T = escT(S); o.dusk = .7; o.shipX = escShipX(S, t); o.ladder = t > T.ladder ? LADDER_DX : 0; o.gate = .78; o.doors = [1, 1, 1, 1, 1, 1, 1]; o.farSailors = farSailors(S, t, true); o.shipLit = 1;
  o.townPale = townRunners(S, t, S.start - 6); o.farBoat = t < S.lines[0].start + 3 ? 1960 : lerp(1960, 400, clamp((t - S.lines[0].start - 3) / 4)); o.wheelA = 3.2;
  const sb = [{ dx: LADDER_DX - 120, seed: 4, flip: 1, reach: win(t, T.jump.start, T.jump.start + 1.4) ? [o.shipX + LADDER_DX - 20, HG - 400] : null }]; o.shipSailors = sb; };
function nearPale(S, t) { // the runners along the near wall: from the town end, past the control house, to the edge where the ship was
  const T = escT(S), out = [], t0 = T.house.start - 3.2; for (let i = 0; i < 9; i++) { const R = rng(i + 600), st = t0 + i * .62 + R() * .1; if (t < st) continue;
    let x = 3800 - (t - st) * 620; const stopX = 1560 + i * 250 + R() * 30, lead = i === 0, tc = T.catch;
    if (lead) { const thx = charStateRaw(SI(S), 'T', Math.min(t, tc)); const tgt = (thx ? thx.x : 1400) + 270; if (t < tc) x = Math.max(x, tgt); else if (t < T.rip + .2) x = tgt - Math.sin((t - tc) * 3) * 20; else x = Math.max(tgt - (t - T.rip) * 40, stopX - 250); }
    const stopping = !lead && t > T.stopEdge.start - 1.5; if (x < stopX && (stopping || !lead)) x = stopX;
    const moving = lead ? t < tc : x > stopX + 1; out.push({ x, y: HG - (i % 2) * 46, s: i % 2 ? 470 : 500, t, pose: moving ? 'run' : 'stand', ph: x / 70 + i, flip: moving ? -1 : (t > T.stopEdge.start ? 1 : -1), seed: i + 31,
      reach: lead && win(t, tc - .4, T.rip + .3) ? [x - 200, HG - 330] : null, face: { eye: 'normal', mouth: moving ? 'open' : 'flat', look: [0, .3] } }); }
  return out.sort((a, b) => a.y - b.y); }
BEFORE.escape = (c, S, set, t, list) => { for (const p of nearPale(S, t)) if (p.y < HG) paleFig(c, p); };
AFTER.escape = (c, S, set, t, list) => { const T = escT(S), sx = escShipX(S, t), dy = HG - 90 - 40 - 330 + Math.sin(t * 1.2) * 4, lx = sx + LADDER_DX;
  for (const p of nearPale(S, t)) if (p.y >= HG) paleFig(c, p);
  // on deck after climbing: Biscuit in the sailor's arms, Mitts reaching down for Theo, then Theo
  if (t > T.jump.start + .8) biscuit(c, { x: lx - 400, y: dy, s: SZ.B, t, pose: 'stand', flip: 1, crown: true, ears: -.3 });
  if (t > T.mclimb + 1.4) { const reach = win(t, T.haul.start - .3, T.haul.end + .4); human(c, { kind: 'mitts', id: 'M', x: lx - 110, y: dy, s: SZ.M, t, pose: 'stand', flip: 1, lean: reach ? .35 : 0, reach: reach ? [lx, dy + 60 + 300 * (1 - clamp((t - T.haul.start) / 1.2))] : null, face: { eye: 'wide', raise: .6, mouth: 'open', look: [.5, .6] } }); }
  if (t > T.haul.start + 1.3) human(c, { kind: 'theo', id: 'T', x: lx + 240, y: dy, s: SZ.T, t, pose: 'stand', flip: -1, face: { eye: 'wide', mouth: 'open', look: [0, .3] } }); };
CHOREO.escape = (q, S, si, t) => { const T = escT(S); if (q.id === 'M' && win(t, T.mclimb - .4, T.mclimb + .9)) { const lx = escShipX(S, t) + LADDER_DX; q.reachTo = [lx, HG - 470]; }
  if (q.id === 'T' && win(t, T.catch, T.rip + .2)) { q.lean = -.12; q.face = { eye: 'wide', raise: .8, mouth: 'open' }; } };
// boarding moves: Mitts walks to the ladder after Biscuit, Theo after Mitts (with the hand on his jacket in between)
(() => { const S = SC.find(s => s.id === 'escape'); if (!S) return; const T = escT(S), si = SI(S); const seg = (id, o) => { const a = S.chars[id]; while (a.length && a[a.length - 1].t0 >= o.t0 && a.length > 1) a.pop(); const l = a[a.length - 1]; if (l.moving && o.t0 < l.t1) { l.x1 = lerp(l.x0, l.x1, travel(l, o.t0)); l.t1 = o.t0; } else l.t1 = Math.min(l.t1, o.t0); a.push(Object.assign({ t1: 1e9 }, o)); };
  const walkTo = (id, t0, x1, pose = 'walk') => { const g = S.chars[id][S.chars[id].length - 1]; const x0 = g.moving && t0 < g.t1 ? lerp(g.x0, g.x1, travel(g, t0)) : g.x1, dur = Math.max(.4, Math.abs(x1 - x0) / (SPEED[pose] * SZ[id])), f = x1 >= x0 ? 1 : -1;
    seg(id, { t0, t1: t0 + dur, x0, x1, pose, flip: f, moving: true, turn: true }); seg(id, { t0: t0 + dur, x0: x1, x1, pose: 'stand', flip: f, turn: true }); S.face[id].push({ t: t0, f }, { t: t0 + dur, f }); S.face[id].sort((a, b) => a.t - b.t); return t0 + dur; };
  walkTo('M', T.mclimb - .2, escShipX(S, T.mclimb + .7) + LADDER_DX + 10); walkTo('T', T.catch - 1.6, escShipX(S, T.catch) + LADDER_DX + 340); walkTo('T', T.rip + .1, escShipX(S, T.haul.start) + LADDER_DX + 10, 'run'); })();

// ===================================================================== ABOARD + SUPPER (dusk on deck)
SETX.aboard = (o, S, set, t) => { DECK_SCN = S; window.CHAIRX = -1750; o.river = { tod: 'dusk', dist: (t - S.start) * 40 }; o.knock = t > S.lines[S.lines.length - 1].start ? knockAmt(S, t) : 0; };
function supT(S) { return S._sT || (S._sT = { sew: WT(S, /sews up the long rip/, 'sews'), heard: LN(S, /You heard me/) }); }
SETX.supper = (o, S, set, t) => { DECK_SCN = S; window.CHAIRX = 180; o.river = { tod: 'dusk', dist: (t - S.start) * 30 }; o.night = clamp((t - S.start) / S.dur) * .55; };
CHOREO.supper = (q, S, si, t) => { const T = supT(S), L0 = S.lines[0], drink = t < LI(S, 3).start;
  if (drink && q.id !== 'B') q.prop = keepMug; if (q.id === 'O' && t > T.sew - .3 && !q.moving && q.x > 1700) { q.reachTo = [1985, HG - 300 + Math.sin(t * 5) * 30]; q.reachB = [1990, HG - 330]; }
  if (q.id === 'T') { q.seat = 80 / SZ.T; } };

// ===================================================================== FOG + DAWN
function fogT(S) { return S._fT || (S._fT = { hear: LN(S, /Then he hears it/), kneel: LN(S, /Theo is kneeling/), grab: WT(S, /Mitts grabs his hand/, 'grabs'), back: LN(S, /walks Theo back/), wake: LN(S, /something wakes him/) }); }
SETX.fog = (o, S, set, t) => { const T = fogT(S); DECK_SCN = S; o.night = 1; o.river = { tod: 'fognight', dist: (t - S.start) * 18, fog: .9 }; o.knock = knockAmt(S, t); window.CHAIRX = -3000;
  const ti = segEnd(S, 'T', CAB_DOOR); o.cabDoor = t < ti - .4 ? 1 : 1 - clamp((t - ti - .2) / .5); o.cabLight = 0; };
DOORS.fog = S => { const ti = segEnd(S, 'T', CAB_DOOR); return { x: CAB_DOOR, rise: 0, ev: ti < 1e8 ? { T: [[ti - .05, 'in']] } : {} }; };
CHOREO.fog = (q, S, si, t) => { const T = fogT(S);
  if (q.id === 'T') { if (t < T.hear.start) q.alpha = 0; else q.alpha = clamp((t - T.hear.start) / 2.5); const L = lineAt(S, t); if (q.pose === 'crouch' && L && /Tapping|Three short|kneeling/.test(L.t) && t < T.grab) q.reachTo = [DECK_HATCH[0] - 10, HG - 70 + (Math.sin(t * 9) > .6 ? -16 : 0)]; }
  if (q.id === 'M') { if (t < T.wake.start + 1) q.face = { eye: 'shut', mouth: 'flat' }; if (win(t, T.grab - .2, T.grab + 2.6)) { const th = charStateRaw(si, 'T', t); if (th) q.reachTo = [th.x - 80, HG - 230]; } } };
AFTER.fog = (c, S, set, t, list) => { const th = list.find(q => q.id === 'T'); if (th && (th.alpha == null || th.alpha > .05)) { c.save(); c.globalAlpha = th.alpha == null ? 1 : th.alpha; blanketOn(c, th, '#5a5a6a'); c.restore(); } };
function dawnT(S) { return S._dT || (S._dT = { up: LN(S, /Mitts\. Theo\. Up\./), look: LN(S, /walks to the edge, and looks down/), crackle: WT(S, /something crackles/, 'crackles') }); }
DOORS.dawn = S => { const T = dawnT(S); return { x: CAB_DOOR, rise: 0, ev: { T: [[T.up.end + .1, 'out']] } }; };
SETX.dawn = (o, S, set, t) => { const T = dawnT(S); DECK_SCN = S; window.CHAIRX = -1950; o.river = { tod: 'dawngrey', dist: (t - S.start) * 25, fog: .35 }; o.hatchOpen = 1; o.prints = 1; o.lockOff = 1; o.wet = .9; o.cabDoor = t > T.up.end - .2 ? clamp((t - T.up.end + .2) / .4) : 0; o.chairX = -1750; };
CHOREO.dawn = (q, S, si, t) => { const T = dawnT(S); if (q.id === 'C' && t < LI(S, 0).start + 2.5 && t > LI(S, 0).start + 1.7 && !q.moving) { q.reachTo = [CAB_DOOR + 70, HG - 330 + (Math.sin(t * 14) > 0 ? -20 : 0)]; }
  if (q.id === 'M' && t < T.up.start + .4) q.face = { eye: 'half', mouth: 'flat' }; };
// chair position follows the scene (the deckchair is moved out of the way at night)
const _deckDraw = SETS.deck.draw; SETS.deck.seat = x => (Math.abs(x - (window.CHAIRX != null ? window.CHAIRX : DECK_CHAIR)) < 90 ? 150 : 0) || (Math.abs(x - 2050) < 70 ? 80 : 0);
SETS.deck.draw = function (c, t, cam, o) { o.chairX = window.CHAIRX != null ? window.CHAIRX : DECK_CHAIR; return _deckDraw.call(this, c, t, cam, o); };

// ===================================================================== info cards
Object.assign(CARDS, {
  seasick(c, p) { chip(c, 60, 50, 400, 64, INKC, 'MITTS TIP · SEASICK', 28);
    cap(c, 100, 420, 1300, 420, 8, '#6a8aa8'); const k = Math.sin(p * 2) * .06; c.save(); c.translate(700, 430); c.rotate(k); poly(c, [[-260, -20], [260, -20], [200, 60], [-200, 60]], '#5c6672'); rr(c, -160, -120, 120, 100, 8); fl(c, '#e9e5da'); c.restore();
    for (let i = 0; i < 3; i++) { circ(c, 980 + i * 6, 320, 16); } label(c, 'EYES ON THE HORIZON', 60, 540, 48); label(c, 'FRESH AIR · SIP WATER', 60, 600, 40, '#2f9a94'); label(c, 'DON\'T HIDE BELOW DECK', 60, 655, 34, '#e8483f');
    c.save(); c.globalAlpha = clamp(p / .6); circ(c, 1120, 260, 70); fl(c, '#f2b14a'); glow(c, 1120, 260, 200, GL_AMBER, .4); c.restore(); },
  lock(c, p) { chip(c, 60, 50, 330, 64, INKC, 'HOW A LOCK WORKS', 28);
    const k = clamp((p - .6) / 3.5), wl = lerp(520, 330, eio(k)); c.fillStyle = '#6a8aa8'; c.fillRect(100, 520, 300, 120); c.fillRect(980, 330, 300, 310); c.fillStyle = '#7aa0c0'; c.fillRect(420, wl, 540, 640 - wl);
    rr(c, 400, 260, 26, 380, 6); fl(c, '#4a3a34'); rr(c, 954, 260, 26, 380, 6); fl(c, '#4a3a34'); cap(c, 100, 640, 1280, 640, 10, INKC);
    c.save(); c.translate(690, wl - 10); poly(c, [[-170, -10], [170, -10], [130, 40], [-130, 40]], '#5c6672'); rr(c, -120, -90, 90, 80, 6); fl(c, '#e9e5da'); c.restore();
    cap(c, 1050, 520, 1050, 400, 10, '#e8483f'); poly(c, [[1030, 410], [1070, 410], [1050, 380]], '#e8483f'); label(c, 'GATES CLOSED · WATER IN · SHIP RISES', 100, 700, 36); },
  route(c, p) { chip(c, 60, 50, 300, 64, INKC, 'THE ROUTE', 30); chip(c, 1000, 50, 300, 64, '#e8483f', '40 KM ON FOOT', 26);
    c.lineWidth = 34; c.strokeStyle = '#8ab0cc'; c.lineCap = 'round'; c.beginPath(); c.moveTo(100, 620); c.bezierCurveTo(400, 600, 420, 420, 700, 400); c.bezierCurveTo(900, 390, 920, 300, 1000, 300); c.stroke();
    const k = clamp(p / 2.4); c.lineWidth = 10; c.strokeStyle = '#e8483f'; c.setLineDash([]); c.beginPath(); c.moveTo(100, 620); c.bezierCurveTo(400, 600, 420, 420, 700, 400); c.bezierCurveTo(900, 390, 920, 300, 1000, 300); c.save(); c.globalAlpha = .9; c.stroke(); c.restore();
    c.setLineDash([18, 16]); c.lineWidth = 8; c.strokeStyle = INKC; c.beginPath(); c.moveTo(1000, 300); c.lineTo(lerp(1000, 1220, k), lerp(300, 200, k)); c.stroke(); c.setLineDash([]);
    [[100, 620, 'SEA'], [520, 470, 'GREYFORD LOCK'], [1000, 300, 'MILLBROOK'], [1220, 200, 'HAVEN']].forEach(([x, y, n], i) => { circ(c, x, y, 18); fl(c, i === 3 ? '#f2b14a' : i === 1 ? '#e8483f' : INKC); label(c, n, x, y + 46, 26, INKC, 'center'); }); },
  oil(c, p) { chip(c, 60, 50, 340, 64, INKC, 'MITTS TIP · OIL', 28);
    const k = clamp(p / 2); c.save(); c.translate(520, 360); c.rotate(-.8 + k * .3); rr(c, -40, -120, 80, 170, 14); fl(c, '#c8a040'); rr(c, -14, -160, 28, 50, 6); fl(c, '#a88030'); c.restore();
    for (let i = 0; i < 4; i++) { circ(c, 600 + i * 6, 420 + ((p * 260 + i * 60) % 240), 10); fl(c, '#d8b050'); } c.save(); c.translate(760, 560); c.rotate(p * .6); for (let i = 0; i < 10; i++) { c.rotate(Math.PI / 5); c.fillStyle = '#4a4a52'; c.fillRect(-14, -120, 28, 40); } circ(c, 0, 0, 90); fl(c, '#5a5a62'); c.restore();
    label(c, 'OIL FIRST. THEN PUSH.', 60, 560, 48); label(c, 'QUIET IS FASTER THAN STRONG', 60, 620, 36, '#2f9a94'); },
});

// ===================================================================== inserts
function portholeFrame(c) { c.save(); c.fillStyle = '#0b0a0c'; c.beginPath(); c.rect(0, 0, W, H); c.moveTo(1400, 540); c.arc(960, 540, 440, 0, Math.PI * 2, true); c.closePath(); c.fill('evenodd'); circ(c, 960, 540, 470); c.lineWidth = 64; c.strokeStyle = '#4a4448'; c.stroke(); circ(c, 960, 540, 440); c.lineWidth = 8; c.strokeStyle = '#2a2628'; c.stroke();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; circ(c, 960 + Math.cos(a) * 470, 540 + Math.sin(a) * 470, 12); fl(c, '#6a6266'); } c.restore(); }
function holdView(c, t, close, lt, knock) { vgrad(c, 0, 0, W, H, [[0, '#0e0a0c'], [1, '#22161a']]); glow(c, 960, 200, 900, 'rgba(255,80,60,A)', .18);
  if (!close) { for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const R = rng(r * 20 + i), x = 520 + i * 110 + (r % 2) * 50 + R() * 20, y = 520 + r * 90, s = 180 + r * 40;
      paleFig(c, { x, y, s, t, pose: 'sit', seed: r * 9 + i, flip: 1, top: ['#d8702a', '#b85a20'], headTilt: 0, face: { eye: 'normal', mouth: 'flat', look: [.9, 0] } }); if ((r + i) % 3 === 0) { cap(c, x + s * .2, y - 4, x + s * .5, y + 6, 4, '#6a6a70'); } } }
  else { const x = 900, y = 860, s = 640, kk = knock ? Math.max(0, Math.sin(lt * 7)) : 0; for (let i = 0; i < 4; i++) paleFig(c, { x: 360 + i * 420 - (i > 1 ? -300 : 0), y: 700, s: 300, t, pose: 'sit', seed: 50 + i, flip: 1, top: ['#d8702a', '#b85a20'], face: { eye: 'normal', mouth: 'flat', look: [.9, 0] } });
    c.save(); c.translate(890, 770); c.rotate(-.24); c.translate(-890, -770);
    paleFig(c, { x, y, s, t, pose: 'sit', seed: 7, flip: 1, top: ['#d8702a', '#b85a20'], reach: knock ? [x + 200, y - 10 - kk * 50] : null, face: { eye: 'normal', mouth: 'flat', look: [1, 0] } });
    const hx = x + .1 * s, hy = y - .57 * s; c.fillStyle = '#a8442a'; c.beginPath(); c.ellipse(hx + .02 * s, hy + .185 * s, .085 * s, .05 * s, -.35, 0, Math.PI * 2); c.fill(); c.restore();
    if (knock) for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,220,210,${kk * (.5 - i * .14)})`; c.lineWidth = 6; c.beginPath(); c.arc(x + 210, y, 40 + i * 30, Math.PI, 0); c.stroke(); } }
  c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, 0, W, H); }
const _drawInsertR = drawInsert;
drawInsert = function (c, name, lt, t, o) { const S = SC_(t), L = lineAt(S, t); c.setTransform(SS, 0, 0, SS, 0, 0);
  if (name === 'porthole' || name === 'porthole2') { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.save(); circ(c, 960, 540, 440); c.clip(); const sc = name === 'porthole2' ? 1 : 1 + lt * .01; c.translate(960, 540); c.scale(sc, sc); c.translate(-960, -540);
    holdView(c, t, name === 'porthole2', lt, L && /knocks on the floor/.test(L.t) && t > wordT(S, /knocks on the floor/, 'knocks')); c.restore(); portholeFrame(c); return; }
  if (name === 'rivermap' || name === 'rivermap2') { vgrad(c, 0, 0, W, H, [[0, '#7a5a3e'], [1, '#5a4230']]); c.save(); c.translate(960, 540); c.rotate(-.02); rr(c, -820, -440, 1640, 880, 8); fl(c, '#efe5cf');
    c.lineWidth = 50; c.strokeStyle = '#9ec0d8'; c.lineCap = 'round'; c.beginPath(); c.moveTo(-820, 300); c.bezierCurveTo(-400, 260, -300, 40, 0, 20); c.bezierCurveTo(300, 0, 400, -200, 700, -260); c.stroke();
    c.lineWidth = 4; c.strokeStyle = '#4a5a7a'; for (let i = 0; i < 14; i++) { const R = rng(i + 3); cap(c, -700 + i * 100, 200 - i * 30 + R() * 60, -650 + i * 100, 230 - i * 30 + R() * 60, 3, 'rgba(60,60,80,.6)'); }
    rr(c, -40, -40, 80, 80, 8); c.lineWidth = 6; c.strokeStyle = '#b8302a'; c.stroke(); label(c, 'GREYFORD LOCK', 0, -80, 30, '#b8302a', 'center'); label(c, 'RIVER MOUTH', -680, 360, 28, '#2a3a5a', 'center');
    if (name === 'rivermap2') { circ(c, 700, -260, 26); fl(c, '#2a3a5a'); label(c, 'MILLBROOK', 700, -310, 30, '#2a3a5a', 'center'); c.setLineDash([16, 14]); c.lineWidth = 6; c.strokeStyle = '#2a3a5a'; c.beginPath(); c.moveTo(700, -260); c.lineTo(lerp(700, 790, clamp(lt / 2)), lerp(-260, -400, clamp(lt / 2))); c.stroke(); c.setLineDash([]);
      label(c, 'HAVEN 40 KM', 760, -420, 26, '#b8302a', 'center'); c.save(); c.translate(720 + Math.sin(lt * 2) * 4, -230); c.rotate(-.6); rr(c, -26, 0, 52, 340, 26); fl(c, '#c89a78'); circ(c, 0, 0, 26); fl(c, '#c89a78'); c.restore(); }
    c.restore(); cap(c, 1500, 900, 1700, 700, 16, '#e8b830'); return; }
  if (name === 'taperadio') { vgrad(c, 0, 0, W, H, [[0, '#d9d4c6'], [1, '#bdb6a6']]); rr(c, 300, 760, 1320, 40, 6); fl(c, '#8a6a48'); rr(c, 420, 300, 1080, 460, 30); fl(c, '#3a3e46'); rr(c, 480, 360, 420, 150, 16); fl(c, '#1a2a22');
    for (let i = 0; i < 9; i++) cap(c, 500 + i * 40, 380, 500 + i * 40, 490, 3, 'rgba(120,200,150,.15)'); circ(c, 1200, 520, 150); fl(c, '#22262c'); circ(c, 1200, 520, 110); fl(c, '#2e3238');
    for (let i = 0; i < 8; i++) { c.save(); c.translate(1200, 520); c.rotate(-.6 + i * .17); rr(c, -190, -26, 380, 52, 6); fl(c, 'rgba(232,224,190,.93)'); c.restore(); } label(c, 'DO NOT USE', 690, 640, 50, '#e8483f', 'center'); return; }
  if (name === 'locksign') { vgrad(c, 0, 0, W, H, [[0, '#4a3a5a'], [1, '#e89a6a']]); rr(c, 360, 260, 1200, 560, 30); fl(c, '#f2ead8'); rr(c, 360, 260, 1200, 170, 30); fl(c, '#2a4a7a'); c.fillStyle = '#2a4a7a'; c.fillRect(360, 360, 1200, 70);
    label(c, 'GREYFORD LOCK', 960, 345, 96, '#fff', 'center'); label(c, 'NO SWIMMING', 960, 600, 120, '#b8302a', 'center'); for (let i = 0; i < 9; i++) { const R = rng(i + 2); circ(c, 400 + R() * 1120, 460 + R() * 330, 6 + R() * 10); fl(c, 'rgba(255,255,255,.9)'); }
    for (let i = 0; i < 6; i++) { const R = rng(i + 30); c.fillStyle = 'rgba(140,80,40,.25)'; c.fillRect(380 + R() * 1100, 440, 8, 200 + R() * 140); } return; }
  if (name === 'calendar') { vgrad(c, 0, 0, W, H, [[0, '#2a2230'], [1, '#1a141e']]); c.save(); c.beginPath(); c.rect(260, 120, 1400, 840); c.clip(); vgrad(c, 260, 120, 1400, 840, [[0, '#6a6070'], [1, '#3a3440']]);
    rr(c, 1100, 220, 380, 460, 6); fl(c, '#efe5cf'); rr(c, 1100, 220, 380, 90, 6); fl(c, '#b8302a'); label(c, 'MARCH', 1290, 268, 46, '#fff', 'center');
    for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { const n = r * 7 + k + 1; if (n > 31) continue; const x = 1130 + k * 50, y = 350 + r * 64; label(c, String(n), x + 14, y, 22, '#3a3440', 'center'); if (n < 14) { cap(c, x, y - 14, x + 30, y + 14, 3, '#b8302a'); cap(c, x + 30, y - 14, x, y + 14, 3, '#b8302a'); } }
    rr(c, 300, 640, 900, 40, 6); fl(c, '#5a4230'); rr(c, 380, 540, 140, 100, 20); fl(c, '#9aa0a8'); cap(c, 520, 570, 560, 540, 12, '#9aa0a8'); cap(c, 400, 540, 500, 540, 10, '#7a8088'); rr(c, 700, 600, 70, 40, 6); fl(c, '#e8e4dc'); c.restore();
    c.lineWidth = 40; c.strokeStyle = '#3a2a24'; c.strokeRect(260, 120, 1400, 840); cap(c, 960, 120, 960, 960, 24, '#3a2a24'); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(260, 120, 1400, 840); for (let i = 0; i < 30; i++) { const R = rng(i); circ(c, 260 + R() * 1400, 120 + R() * 840, 20 + R() * 40); fl(c, 'rgba(200,190,180,.06)'); } return; }
  if (name === 'padlock') { vgrad(c, 0, 0, W, H, [[0, '#5a5048'], [1, '#3a3430']]); for (let y = 40; y < H; y += 90) cap(c, 0, y, W, y, 3, 'rgba(0,0,0,.2)'); c.save(); c.translate(860, 560); c.scale(5, 5); brokenLock(c, 0, 0); c.restore();
    for (let i = 0; i < 6; i++) { const R = rng(i + 9); ell(c, 300 + R() * 1300, 300 + R() * 600, 40, 16, -.2); fl(c, 'rgba(30,40,50,.35)'); } return; }
  if (name === 'holdempty') { vgrad(c, 0, 0, W, H, [[0, '#06070a'], [1, '#14100e']]); c.save(); c.globalCompositeOperation = 'screen'; poly(c, [[700, 0], [1220, 0], [1500, H], [420, H]], 'rgba(200,190,170,.14)'); c.restore();
    for (let i = 0; i < 40; i++) { const R = rng(i + 77), x = 200 + R() * 1520, y = 650 + R() * 380; c.lineWidth = 6; c.strokeStyle = 'rgba(150,150,160,.8)'; c.beginPath(); for (let k = 0; k < 6; k++) { const ang = R() * 6; c.moveTo(x + k * 22, y); c.ellipse(x + k * 22, y, 12, 7, ang, 0, 7); } c.stroke(); circ(c, x + 150, y, 18); c.lineWidth = 8; c.stroke(); c.fillStyle = '#060708'; c.fillRect(x + 160, y - 14, 14, 10); }
    return; }
  if (name === 'farbank') { vgrad(c, 0, 0, W, H, [[0, '#8a8a96'], [.4, '#a8a6b0'], [.42, '#7a6e66'], [1, '#3e3a3a']]); for (let i = 0; i < 14; i++) { const R = rng(i + 5); cap(c, 100 + i * 140, 380, 100 + i * 140, 220 - R() * 60, 16, '#3a3e36'); circ(c, 100 + i * 140, 210 - R() * 60, 70); fl(c, '#4a5244'); }
    c.fillStyle = '#6a5e54'; c.beginPath(); c.moveTo(0, 520); c.bezierCurveTo(500, 470, 1300, 470, W, 500); c.lineTo(W, 420); c.lineTo(0, 440); c.fill();
    for (let i = 0; i < 60; i++) { const R = rng(i + 90), f = (i % 20) / 20, row = Math.floor(i / 20), x = lerp(200 + row * 120, 1500 - row * 80, f), y = lerp(560, 420, f) + (i % 2) * 10; if (f > clamp(lt / 3) + .2) continue; ell(c, x, y, 16 * (1 - f * .5), 6 * (1 - f * .5), -.1); fl(c, 'rgba(40,30,26,.6)'); }
    for (let i = 0; i < 40; i++) { const R = rng(i + 3), y = 560 + R() * 500, x = ((R() * W + t * 50) % W); cap(c, x, y, x + 60, y, 3, 'rgba(255,240,220,.15)'); } return; }
  if (name === 'walkie' || name === 'walkie2') { vgrad(c, 0, 0, W, H, [[0, '#3a4048'], [1, '#22262c']]); const close = name === 'walkie2', on = .6 + .4 * Math.sin(t * 6);
    if (!close) { rr(c, 200, 300, 1500, 900, 80); fl(c, '#3a5a3a'); rr(c, 260, 360, 1380, 760, 60); fl(c, '#2a4a2a'); cap(c, 200, 340, 1700, 340, 18, '#d8b030'); }
    c.save(); c.translate(960, close ? 580 : 640); c.scale(close ? 1.6 : 1, close ? 1.6 : 1); c.rotate(close ? 0 : .12); rr(c, -120, -260, 240, 480, 40); fl(c, '#e8c43a'); rr(c, -90, -200, 180, 120, 18); fl(c, '#1a2a22'); cap(c, 60, -260, 70, -420, 26, '#2a2a2e');
    for (let i = 0; i < 5; i++) cap(c, -70, 0 + i * 30, 70, 0 + i * 30, 8, '#b89a2a'); circ(c, 70, -230, 16); fl(c, `rgba(90,255,140,${on})`); glow(c, 70, -230, 160, 'rgba(90,255,140,A)', .6 * on);
    for (let i = 0; i < 3; i++) { const r = ((lt * 120 + i * 60) % 180); c.strokeStyle = `rgba(90,255,140,${.4 * (1 - r / 180)})`; c.lineWidth = 4; c.beginPath(); c.arc(70, -420, 30 + r, -Math.PI * .8, -Math.PI * .2); c.stroke(); } c.restore(); return; }
  return _drawInsertR(c, name, lt, t, o);
};

// ===================================================================== title + end card
const _drawSpecialR = drawSpecial;
drawSpecial = function (c, sh, t) { const S = SC[sh.si], lt = t - S.start;
  if (sh.special === 'title') { SETS.deck.draw(c, t, { x: 1500 + lt * 20, y: 420, z: .5 }, { t, night: 1, river: { tod: 'fognight', dist: lt * 30, fog: .6 } }); c.fillStyle = 'rgba(6,8,22,.55)'; c.fillRect(0, 0, W, H); glow(c, 960, 600, 900, GL_AMBER, .22 * Math.min(1, lt / .5));
    c.save(); c.globalAlpha = clamp(lt / .3); label(c, 'MITTS SURVIVES', 960, 340, 54, '#e8483f', 'center'); c.restore();
    const k = bo((lt - .15) / .4); c.save(); c.translate(960, 540); c.scale(k, k); label(c, 'THE', 0, -110, 90, '#f2c230', 'center'); label(c, 'RIVER', 0, 50, 240, '#fff', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - .8) / .4); rr(c, 680, 760, 560, 90, 45); fl(c, 'rgba(10,12,24,.8)'); label(c, 'NEVER ANSWER THEM', 960, 807, 40, '#f2b14a', 'center'); c.restore(); return; }
  if (sh.special === 'end') { SETS.deck.draw(c, t, { x: 1100, y: 470, z: .55 }, { t, river: { tod: 'dawngrey', dist: lt * 20, fog: .5 }, hatchOpen: 1, prints: 1, lockOff: 1 }); c.fillStyle = `rgba(0,0,0,${.78 - clamp(lt / 2.5) * .25})`; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = clamp((lt - .3) / .5); label(c, 'TO BE CONTINUED', 960, 300, 110, '#e8483f', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - 1.4) / .6); label(c, 'THEY\'RE GOING TO HAVEN', 960, 430, 64, '#fff', 'center'); label(c, 'NEXT: BACK TO HAVEN', 960, 520, 46, '#f2b14a', 'center'); c.restore();
    const k2 = bo((lt - 2.6) / .5); c.save(); c.translate(960, 640); c.scale(k2, k2); rr(c, -420, -60, 840, 120, 60); fl(c, '#e8483f'); label(c, 'SUBSCRIBE  ·  @mitts_survives', 0, 4, 46, '#fff', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - 3.6) / .6); label(c, 'NEW MITTS SURVIVES EVERY WEEK', 960, 780, 40, '#cfd6ec', 'center'); c.restore(); return; }
  return _drawSpecialR(c, sh, t);
};
