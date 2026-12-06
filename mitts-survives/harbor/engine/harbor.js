// ---------- HARBOR STATION: episode logic (loaded after road9.js) ----------
// Every narrated detail is shown: per-scene set options (SETX), choreography (CHOREO), props, the Pale crowds (BEFORE/AFTER),
// the boat, waves, inserts and cards, lighting, transitions, title + end card.
const LN = (S, re) => S.lines.find(l => re.test(l.t)) || { start: 1e9, end: 1e9, words: [] };
const WT = (S, re, w, d = 0) => wordT(S, re, w, d);
const WALL = (S, re, w) => (LN(S, re).words || []).filter(q => q.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(w));
const segEnd = (S, id, x) => { const g = (S.chars[id] || []).find(g => g.moving && Math.abs(g.x1 - x) < 4); return g ? g.t1 : 1e9; };
const segStart = (S, id, x) => { const g = (S.chars[id] || []).find(g => g.moving && Math.abs(g.x1 - x) < 4); return g ? g.t0 : 1e9; };
const HAND = (q, fx, fy) => [q.x + fx * q.s * q.flip, q.y - fy * q.s];
const win = (t, a, b) => t >= a && t <= b;

// ===================================================================== lighting, grade, transitions, clock
Object.assign(LIGHTS, {
  cold: { x: .7, y: -1, rim: 'rgba(190,210,255,.8)', shade: 'rgba(6,8,30,.5)', sa: 0 },
  hut: { x: -1, y: -.5, rim: 'rgba(255,190,110,.75)', shade: 'rgba(14,10,24,.45)', sa: .22, sx: .6, sl: .1 },
  town: { x: 1, y: -.8, rim: 'rgba(205,215,240,.6)', shade: 'rgba(20,26,48,.38)', sa: .16, sx: -.4, sl: .1 },
  office: { x: 1, y: -.6, rim: 'rgba(170,255,200,.45)', shade: 'rgba(10,20,26,.42)', sa: .14, sx: -.4, sl: .08 },
  dock: { x: 1, y: -.8, rim: 'rgba(210,220,240,.6)', shade: 'rgba(20,26,48,.38)', sa: .18, sx: -.5, sl: .12 },
  pier: { x: 1, y: -.4, rim: 'rgba(255,200,170,.85)', shade: 'rgba(40,30,70,.36)', sa: .3, sx: -.9, sl: .18 },
  deck: { x: .2, y: -.5, rim: 'rgba(255,214,150,.95)', shade: 'rgba(60,30,40,.36)', sa: .38, sx: -.3, sl: .3 },
  night: { x: -.6, y: -1, rim: 'rgba(190,210,255,.7)', shade: 'rgba(4,6,24,.5)', sa: .12, sx: .4, sl: .1 },
});
const WARM = { cold: 0, hut: .2, town: .04, office: .06, dock: .06, pier: .22, deck: .38, night: 0, title: 0, end: 0 };
filmFinish = function (X, sh, t) {
  const S = SC[sh.si]; BLx.setTransform(1, 0, 0, 1, 0, 0); BLx.globalCompositeOperation = 'source-over'; BLx.filter = 'brightness(.55) contrast(2.4) blur(5px)'; BLx.clearRect(0, 0, BLv.width, BLv.height); BLx.drawImage(cv, 0, 0, BLv.width, BLv.height); BLx.filter = 'none';
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'screen'; X.globalAlpha = .3; X.drawImage(BLv, 0, 0, cv.width, cv.height); X.restore();
  let warm = WARM[S.id] ?? .12; if (S.id === 'pier') warm = lerp(.06, .26, clamp((t - WT(S, /goes grey, then pink/, 'grey')) / 6));
  X.save(); X.setTransform(SS, 0, 0, SS, 0, 0); X.globalCompositeOperation = 'soft-light'; const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(255,170,100,${warm})`); g.addColorStop(1, `rgba(50,70,130,${.12 + (1 - warm) * .1})`); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore();
};
Object.assign(ENTER, { cold: 'cut', title: 'dip', hut: 'dip', town: 'dip', office: 'dissolve', dock: 'dissolve', pier: 'dissolve', deck: 'dip', night: 'dip', end: 'dip' });
SHOTS.forEach((sh, i) => { if (!i) return; const S = SC[sh.si], first = sh.special || (sh.li === 0 && sh.k === 0 && SHOTS[i - 1].si !== sh.si); if (first && ENTER[S.id]) sh.trans = ENTER[S.id]; });
Object.assign(CLOCKS, {
  hut: [[0, '19:55'], [18, '20:31'], [19, '20:42'], [33, '20:58'], [36, '21:03'], [37, '23:28'], [39, '23:41'], [48, '0:04'], [57, '0:33'], [63, '0:41'], [64, '3:58'], [65, '4:06']],
  pier: [[0, '5:35'], [13, '5:44'], [19, '5:47'], [42, '6:02'], [49, '6:04']],
});
// crowds and props drawn around the characters need the whole frame in the light pass
Object.assign(FULLBOX, { town: (S, t) => true, dock: (S, t) => true, pier: (S, t) => true, deck: (S, t) => true, hut: (S, t) => t > LN(S, /Pale shapes drift/).start - .5 && t < LN(S, /One by one/).start, night: (S, t) => true, office: (S, t) => false, cold: (S, t) => false });
crownAt = function (S, t) { return true; };

// ===================================================================== small props (drawn in body-height units at the hand)
function propBinoc(c, h) { c.save(); c.translate(h[0], h[1] - .01); rr(c, -.028, -.045, .026, .07, .012); fl(c, '#22242a'); rr(c, .004, -.045, .026, .07, .012); fl(c, '#22242a'); c.fillStyle = '#5a6a8a'; c.fillRect(-.024, -.05, .018, .008); c.fillRect(.008, -.05, .018, .008); c.restore(); }
function propBook(c, h, open) { c.save(); c.translate(h[0] + .01, h[1] - .02); c.rotate(-.15); if (open) { rr(c, -.07, -.045, .14, .09, .006); fl(c, '#2f4a6a'); rr(c, -.064, -.04, .128, .08, .004); fl(c, '#f0ead8'); cap(c, 0, -.04, 0, .04, .004, '#b0a890'); for (let i = 0; i < 4; i++) { cap(c, -.055, -.025 + i * .016, -.01, -.025 + i * .016, .003, '#4a5a7a'); cap(c, .01, -.025 + i * .016, .055, -.025 + i * .016, .003, '#4a5a7a'); } }
  else { rr(c, -.05, -.06, .1, .12, .008); fl(c, '#2f4a6a'); } c.restore(); }
function propPencil(c, h, t) { c.save(); c.translate(h[0], h[1]); c.rotate(t * 2.4); cap(c, -.04, 0, .04, 0, .008, '#e8b830'); cap(c, .036, 0, .048, 0, .006, '#3a3a40'); c.restore(); }
function propRadio(c, h) { c.save(); c.translate(h[0], h[1] - .02); rr(c, -.018, -.04, .036, .07, .008); fl(c, '#3a3e46'); rr(c, -.012, -.032, .024, .018, .004); fl(c, '#1d4a32'); cap(c, .01, -.04, .014, -.08, .006, '#2a2e34'); c.restore(); }
function propMug(c, h) { c.save(); c.translate(h[0] + .01, h[1] - .02); rr(c, -.022, -.03, .044, .05, .006); fl(c, '#c9ccd0'); c.lineWidth = .007; c.strokeStyle = '#a8acb0'; c.beginPath(); c.arc(.026, -.006, .012, -1.4, 1.4); c.stroke(); ell(c, 0, -.03, .02, .005); fl(c, '#b8865a'); c.restore(); }
function propHook(c, h) { c.save(); c.translate(h[0], h[1]); c.rotate(-.35); cap(c, 0, .35, 0, -.5, .014, '#a8805a'); cap(c, 0, -.5, .04, -.54, .01, '#8a8e94'); cap(c, 0, -.5, -.03, -.56, .01, '#8a8e94'); c.restore(); }
function propBottle(c, h) { c.save(); c.translate(h[0], h[1]); c.rotate(-.3); rr(c, -.045, -.016, .07, .032, .012); fl(c, 'rgba(90,150,110,.9)'); rr(c, .02, -.008, .03, .016, .004); fl(c, 'rgba(90,150,110,.9)'); c.restore(); }
function propTorch(c, h) { }
// a grey wool blanket over someone's shoulders (world coords)
function blanketOn(c, q, col = '#7a7468') { const s = q.s, f = q.flip, x = q.x, y = q.y, sit = q.pose === 'sit'; const top = y - (sit ? .62 : .82) * s, bot = y - (sit ? .1 : .28) * s;
  c.beginPath(); c.moveTo(x - .13 * s * f, top + .02 * s); c.quadraticCurveTo(x, top - .05 * s, x + .14 * s * f, top + .03 * s); c.lineTo(x + .24 * s * f, bot); c.quadraticCurveTo(x, bot + .05 * s, x - .26 * s * f, bot - .02 * s); c.closePath(); fl(c, col);
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = .01 * s; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - .17 * s * f, top + (bot - top) * i / 4); c.lineTo(x + .17 * s * f, top + (bot - top) * i / 4 + .01 * s); c.stroke(); } }

// ===================================================================== COLD OPEN (hill): they walk into the hut
SETX.cold = (o, S, set, t) => { if (set !== 'hill') return; o.blink = 1; o.dock = 1; o.fog = .6; const ta = segEnd(S, 'O', -880); o.door = clamp((t - ta + .6) / .5); };
DOORS.cold = S => { const ev = {}; for (const [id, x] of [['O', -880], ['M', -760], ['T', -1000], ['B', -820]]) { const te = segEnd(S, id, x); if (te < 1e8) ev[id] = [[te - .1, 'in']]; } return { x: HUT_DOOR, rise: 0, ev }; };
CHOREO.cold = (q, S, si, t) => { if (q.id === 'M' && win(t, LN(S, /switches the radio off/).start, LN(S, /switches the radio off/).end + 2)) q.prop = propRadio; };

// ===================================================================== THE LOOKOUT (hut)
function hutT(S) { return S._hutT || (S._hutT = { bolt: WT(S, /Theo slides the bolt/, 'slides'), light: WT(S, /lights a candle/, 'lights'), take: segEnd(S, 'M', 1010), book: segEnd(S, 'T', 760),
  pull: WT(S, /pulls the shutter lever/, 'pulls'), swing: WT(S, /swings the signal lamp/, 'swings'), clack: WALL(S, /Clack\. Clack/, 'clack'), four: LN(S, /Four people\. One dog/), recv: LN(S, /Message received/),
  sleep: LN(S, /asleep before she finishes/), crown: WT(S, /curls up on Mitts/, 'crown'), mid: LN(S, /Just after midnight/), pinch: WT(S, /pinches out the candle/, 'pinches'),
  pale0: LN(S, /Pale shapes drift/).start, hand: WT(S, /pale hand slides/, 'hand'), pale1: LN(S, /One by one/).start, hug: LN(S, /starts to growl\. Mitts wraps/) }); }
function shutterAt(S, t) { const T = hutT(S); let on = 0;
  if (win(t, T.pull, T.pull + .25)) on = 1;
  for (const w of T.clack) if (win(t, w.s, w.s + .22)) on = 1;
  const tm = T.clack.length ? T.clack[T.clack.length - 1].e + .4 : 1e9; if (t > tm && t < T.four.end + .3) on = morseOn(SOS_SEQ, SOS_LEN, t - tm, .2);
  return on; }
const SOS_SEQ = morseSeq('SOS'), SOS_LEN = SOS_SEQ.reduce((a, q) => a + q[1], 0);
SETX.hut = (o, S, set, t) => { if (set !== 'hut') return; const T = hutT(S);
  o.door = S.lines[0] ? 1 - clamp((t - T.bolt + .3) / .6) : 0; o.bolt = clamp((t - T.bolt - .2) / .5);
  o.candle = t > T.light + .5 && t < T.pinch + .35 ? 1 : 0; o.blink = 1; o.binocOut = t > T.take + .3 && t < T.sleep.start; o.bookOut = t > T.book + .2;
  o.lampDir = t < T.swing ? -1 : lerp(-1, 1, eio(clamp((t - T.swing - .3) / 1.2))); o.shutter = shutterAt(S, t);
  o.dark = t > T.pinch + .35 ? .7 : 0;
  if (t > T.pale0 - .5 && t < T.pale1) { o.pale = []; for (let i = 0; i < 9; i++) { const x = 2300 - (t - T.pale0) * 95 + i * 300 - (i % 2) * 70; if (x < 1300 || x > 2300) continue; const stop = t > T.hand - 1.2 && t < T.hand + 3.2 && i === 4; o.pale.push({ x: stop ? 1880 : x, a: clamp((t - T.pale0 + .5) / 1), seed: i + 3 }); } }
  o.hand = t > T.hand - .1 && t < T.hand + 3.4 ? clamp((t - T.hand) / 3) : 0; };
DOORS.hut = S => { const L0 = S.lines[0].start - .1; return { x: 210, rise: 0, ev: { T: [[L0 + .5, 'out']], O: [[L0 + 1.1, 'out']], M: [[L0 + 1.7, 'out']], B: [[L0 + 2.1, 'out']] } }; };
CHOREO.hut = (q, S, si, t) => { const T = hutT(S), G = HG;
  if (q.id === 'T') { if (win(t, T.bolt - .1, T.bolt + 1.0)) q.reachTo = [310, G - 289];
    if (t > T.book + .2 && t < T.sleep.start) q.prop = (c, h) => propBook(c, h, true); if (t > LN(S, /Theo doesn't sleep/).start + 1.5 && t < T.mid.start) q.prop = (c, h) => propPencil(c, h, t);
    if (win(t, T.book - .3, T.book + .3)) q.reachTo = [620, G - 312]; if (win(t, T.pinch - .5, T.pinch + .6)) q.reachTo = [HUT_CANDLE[0], G - 366]; }
  if (q.id === 'M') { if (win(t, T.light - .2, T.light + 1.1)) q.reachTo = [HUT_CANDLE[0], G - 362]; if (win(t, T.take - .2, T.take + .4)) q.reachTo = [1030, G - 520];
    if (t > T.take + .3 && t < T.sleep.start) { q.prop = propBinoc; const watch = [/Long, short, short/, /takes the binoculars/, /For a long moment/, /Mitts calls out every flash/]; const L = lineAt(S, t);
      if (L && watch.some(r => r.test(L.t)) && !(L && /takes the binoculars/.test(L.t) && t < T.take + .8)) q.reachTo = [q.x + .12 * q.s * q.flip, q.y - .88 * q.s]; }
    if (win(t, T.pull - .5, T.four.end)) q.reachTo = [1775 + (q.x > 1775 ? 20 : 0), G - 400 + (shutterAt(S, t) ? 18 : 0)];
    if (T.hug && t > T.hug.start && t < T.pale1) { q.reachTo = [1395, G - 92]; q.reachB = [1310, G - 120]; } }
  if (q.id === 'O' && q.pose === 'lie') { q.y = G - 176; q.cane = false; }
  if (q.id === 'B') { if (t > T.crown) q.crownSlip = eio(clamp((t - T.crown) / .9)); if (t > T.mid.start + .6 && t < T.hug.start && q.pose === 'lie') { q.pose = 'sit'; q.ears = -.35; } }
};

// ===================================================================== SALTMARSH (town)
function bottleAt(S, t) { const L = LN(S, /foot catches a glass bottle/), t0 = WT(S, /foot catches a glass bottle/, 'rolls'), tc = WT(S, /Mitts dives/, 'catches', .2), x0 = 4360, x1 = 4522;
  if (t < t0) return { x: x0, a: 0, held: false }; if (t < tc) { const k = clamp((t - t0) / (tc - t0)); const x = lerp(x0, x1, 1 - Math.pow(1 - k, 1.4)); return { x, a: (x - x0) / 34, held: false }; } return { x: x1, a: 0, held: true }; }
function bakerWoman(S, t) { const tT = WT(S, /turns her head/, 'turns'), tG = WT(S, /seagull screams/, 'snaps'), x0 = TOWN_BAKERY; let x = x0, pose = 'stand', flip = -1, turn = null, headTilt = .1;
  if (t > tT) { const k = clamp((t - tT) / 2.6); if (k < 1) turn = k; flip = k > .5 ? 1 : -1; }
  if (t > tG) { headTilt = -.15; const d = Math.max(0, t - tG - .6); x = x0 + d * 110; if (d > 0) pose = 'walk'; flip = 1; turn = null; }
  return { x, y: 858, s: 492, pose, ph: x / 55, flip, turn, seed: 7, t, apron: true, top: ['#6a5a6e', '#584a5c'], headTilt, alpha: 1 - clamp((x - 5800) / 300) }; }
SETX.town = (o, S, set, t) => { o.dock = clamp((t - LN(S, /dock isn't empty/).start + .6) / 2.4); const b = bottleAt(S, t); if (!b.held) o.bottle = b; };
CHOREO.town = (q, S, si, t) => {
  if (q.id === 'O' && t > WT(S, /pulls the silk scarf/, 'bow')) q.scarf = true;
  if (q.id === 'M') { const b = bottleAt(S, t), tc = WT(S, /Mitts dives/, 'catches', .2); if (win(t, tc - .7, tc)) q.reachTo = [b.x, HG - 14]; if (t > tc && t < LN(S, /Everybody gets one bottle/).end + .5) q.prop = propBottle; }
};
BEFORE.town = (c, S, set, t, list) => { const w = bakerWoman(S, t); if (w.alpha > 0) paleFig(c, w); };

// ===================================================================== HARBOR STATION (office)
function offT(S) { return S._offT || (S._offT = { lever: WT(S, /Mitts pulls the lever/, 'pulls', .2), hand: WT(S, /Mitts hands him the radio/, 'hands'), squeeze: WT(S, /Mitts hands him the radio/, 'squeezes'), mic: LN(S, /looks at the microphone/), pocket: LN(S, /sticking out of his hoodie pocket/) }); }
SETX.office = (o, S, set, t) => { if (set === 'dock') { o.fog = 1; return; } const T = offT(S); o.lever = eio(clamp((t - T.lever) / .4)); o.hornOn = t > T.lever + .3; o.turn = t > T.lever + 1.2 ? 1 : 0; };
DOORS.office = S => { const L1 = S.lines[1].start - .06; const te = segEnd(S, 'T', -500); return { x: -300, rise: 0, ev: { M: [[L1, 'out']], B: [[L1 + .3, 'out']], O: [[L1 + .6, 'out']], T: [[L1 + .9, 'out'], ...(te < 1e8 ? [[te - .3, 'in']] : [])] } }; };
CHOREO.office = (q, S, si, t) => { const T = offT(S), G = HG;
  if (q.id === 'M') { if (win(t, T.lever - .6, T.lever + .6)) q.reachTo = [OFF_SWITCH, G - 540 + eio(clamp((t - T.lever) / .4)) * 120];
    const T2 = charStateRaw(si, 'T', t); if (win(t, T.hand - .2, T.hand + 1.0) && T2) q.reachTo = [T2.x - .2 * SZ.T * Math.sign(T2.x - q.x || 1), G - .55 * SZ.M]; }
  if (q.id === 'T') { if (t > T.hand + .6) q.prop = propRadio; if (win(t, T.squeeze - .1, T.squeeze + .9)) { const m = charStateRaw(si, 'M', t); if (m) q.reachTo = [m.x, G - .76 * SZ.M]; }
    if (win(t, T.mic.start + .6, T.mic.end)) q.reachTo = [OFF_MIC, G - 430]; }
};
AFTER.office = (c, S, set, t, list) => { if (set !== 'office') return; const T = offT(S), m = list.find(q => q.id === 'M'); if (!m || t > T.hand + .7) return;
  const px = m.x + .045 * m.s * m.flip, py = m.y - .47 * m.s; rr(c, px - 12, py - 30, 24, 46, 6); fl(c, '#3a3e46'); rr(c, px - 8, py - 24, 16, 12, 3); fl(c, '#1d4a32'); cap(c, px + 6 * m.flip, py - 30, px + 9 * m.flip, py - 58, 5, '#2a2e34'); };

// ===================================================================== THE DOCK: four hundred Pale, the crates, Theo on the horn, the carry
const DOCK_ROWS = (() => { const R = rng(21), A = []; for (let r = 0; r < 3; r++) { const n = [22, 18, 14][r]; for (let i = 0; i < n; i++) A.push({ r, x0: -900 + i * (3700 / n) + R() * 90 - r * 40, y: [HG - 112, HG - 86, HG - 60][r], s: [400, 440, 478][r], seed: 40 + r * 30 + i, v: 80 + R() * 40, lag: R() * 1.6 }); } return A; })();
function dockCrowd(c, t, st) { // st: { tq (time the voice starts) | null, frozen }
  for (let k = 0; k < 90; k++) { const R = rng(k + 400), x = -1200 + R() * 4200, y = HG - 128 - R() * 10, tq = st.tq; let xx = x; if (tq != null && t > tq + R() * 2) xx = Math.max(-2200 + R() * 400, x - (t - tq - R() * 2) * (70 + R() * 40));
    c.fillStyle = '#7a8088'; cap(c, xx, y, xx, y - 120, 30, '#6e747c'); circ(c, xx + 4, y - 150, 24); fl(c, '#b8bfc4'); }
  for (const p of DOCK_ROWS) { let x = p.x0, pose = 'stand', flip = 1, turn = null; const tq = st.tq;
    if (tq != null && t > tq + p.lag * .4) { const tw = tq + .8 + p.lag; flip = -1; if (t < tq + p.lag * .4 + .5) turn = (t - tq - p.lag * .4) / .5;
      if (t > tw) { const stop = -2150 + (p.seed % 9) * 60 + p.r * 30; x = Math.max(stop, p.x0 - (t - tw) * p.v); pose = x > stop + 1 ? 'walk' : 'stand'; } }
    if (p.yellow) continue; paleFig(c, { x, y: p.y, s: p.s, t, pose, ph: x / 50, flip, turn, seed: p.seed, shade: false }); } }
function yellowCoat(S, t) { const L = LN(S, /yellow fisherman's coat/), tt = WT(S, /yellow fisherman's coat/, 'turns'), ts = WT(S, /yellow fisherman's coat/, 'sniffs'), tp = WT(S, /yellow fisherman's coat/, 'step'), tA = WT(S, /yellow coat turns away/, 'turns'), tQ = qStart(S, 0);
  let x = 520, flip = 1, turn = null, pose = 'stand', y = HG - 60, headTilt = 0;
  if (t > tQ + .4 && t < L.start + .8) { flip = -1; if (t > tQ + 1.6) { x = Math.max(380, 520 - (t - tQ - 1.6) * 90); pose = x > 381 ? 'walk' : 'stand'; } }
  else if (t >= L.start + .8) { x = 380; flip = -1; if (t > tt - .1) { const k = clamp((t - tt) / .5); turn = k < 1 ? k : null; flip = k > .5 ? 1 : -1; } if (t > ts) headTilt = -.3 * Math.sin(clamp((t - ts) / 1.4) * Math.PI) - .1; if (t > tp) { y = HG - 60 + eio(clamp((t - tp) / .7)) * 22; pose = t < tp + .7 ? 'walk' : 'stand'; }
    if (t > tA) { const k = clamp((t - tA) / .5); turn = k < 1 ? k : null; flip = k > .5 ? -1 : 1; if (t > tA + .6) { x = 380 - (t - tA - .6) * 100; pose = 'walk'; } } }
  return { x, y, s: 478, t, pose, ph: x / 50, flip, turn, seed: 77, top: ['#e0b030', '#b8881a'], headTilt }; }
function qStart(S, n) { const qs = S.lines.filter(l => l.w === 'Q'); return qs[n] ? qs[n].start : 1e9; }
function dockT(S) { return S._dockT || (S._dockT = { lift: WT(S, /lifts her onto his back/, 'lifts', .3), knee: WT(S, /knee gives out/, 'down'), run: WT(S, /yellow coat turns away/, 'runs'), gate: segStart(S, 'M', 3100), sausage: qStart(S, 1) }); }
BEFORE.dock = (c, S, set, t, list) => { dockCrowd(c, t, { tq: qStart(S, 0) + .6 }); dockOffice(c, HG); paleFig(c, yellowCoat(S, t)); dockFrontCrates(c); };
SETX.dock = (o, S, set, t) => { o.hornOn = t > qStart(S, 0) - .2 && t < LN(S, /Four hundred Pale turn towards/).start + 1 || win(t, qStart(S, 1) - .2, LN(S, /Who wants a sausage/).end + .2) || LN(S, /loudspeaker crackles/).start < t && t < qStart(S, 0);
  const tg = segStart(S, 'M', 3100); o.gate = eio(clamp((t - tg - 1.0) / .5)); };
function carryOn(q, m) { q.x = m.x - .15 * m.s * m.flip; q.y = m.y - .46 * m.s + (m.pose === 'run' ? Math.abs(Math.sin(m.ph)) * -8 : 0); q.pose = 'sit'; q.seat = 0; q.flip = m.flip; q.from = null; q.turn = null; q.blend = 1; q.cane = true; }
CHOREO.dock = (q, S, si, t) => { const T = dockT(S), G = HG;
  if (q.id === 'T') { q.prop = propRadio; if (S.lines.some(l => l.w === 'Q' && win(t, l.start - .3, l.end + .3))) q.reachTo = [q.x + .12 * q.s * q.flip, G - .84 * q.s]; const tr = T.sausage + 4.5;
    if (t > tr) { q.x = -2520 - (t - tr) * 1000; q.pose = 'run'; q.flip = -1; q.ph = (t - tr) * 9; q.moving = true; if (q.x < -3500) q.pose = 'off'; } }
  if ((q.id === 'M' || q.id === 'O') && t > LN(S, /Go\. Now\. Stay low/).start + 1 && t < T.run) q.lean = .32;
  if (q.id === 'B' && t > LN(S, /Go\. Now\. Stay low/).start + 1 && t < T.run) { q.tailDown = true; q.ears = -.35; }
  if (q.id === 'M' && win(t, T.lift - .6, T.lift + .4)) { const o = charStateRaw(si, 'O', t); if (o) q.reachTo = [o.x, G - 200]; }
};
// after the lift: Mrs. Okafor rides on Mitts's back (drawn behind him)
const _carryFixH = carryFix;
carryFix = function (S, list, t) { _carryFixH(S, list, t); let on = false;
  if (S.id === 'dock') on = t > dockT(S).lift; if (S.id === 'pier') on = t < pierT(S).lower;
  if (!on) return; const m = list.find(q => q.id === 'M'), o = list.find(q => q.id === 'O'); if (!m || !o) return; carryOn(o, m); m.reachTo = [m.x - .06 * m.s * m.flip, m.y - .38 * m.s]; list.splice(list.indexOf(o), 1); list.splice(list.indexOf(m), 0, o); };

// ===================================================================== THE BREAKWATER: waves, first light, SOS, the boat, Theo
function pierT(S) { return S._pierT || (S._pierT = { lower: WT(S, /lowers Mrs\. Okafor onto a stone bollard/, 'lowers', .9), dawn: WT(S, /goes grey, then pink/, 'grey'), torch: LN(S, /takes the flashlight/), engine: LN(S, /An engine/).start, boat: LN(S, /A grey motor boat/).start,
  help: WT(S, /helps Mrs\. Okafor down the ladder/, 'helps'), swing: WT(S, /grabs Biscuit by the collar/, 'swings'), wave: LN(S, /Then the wave comes/).start, hand: WT(S, /a hand comes up/, 'hand'), pull: WT(S, /Mitts grabs it, and pulls/, 'pulls'),
  tumble: LN(S, /tumble down the ladder/).start, throttle: WT(S, /tumble down the ladder/, 'throttle'), paleRun: LN(S, /behind him, out of the fog, come the Pale/).start, reach: LN(S, /Pale reach the end/).start }); }
function boatX(S, t) { const T = pierT(S), a = T.engine + .8, b = T.boat + .6; let x = 2960 + 2400 * (1 - eo(clamp((t - a) / (b - a)))); if (t > T.throttle) x += eio(clamp((t - T.throttle) / 7)) * 1700; return x; }
const BOAT_Y = HG + 168, INBOAT = HG + 150;
function pierWaves(S, t) { const T = pierT(S), ev = [];
  const L1 = LN(S, /Every few seconds/); ev.push([700, L1.start + .8], [1250, L1.start + 3.6]);
  const L2 = LN(S, /We can't just run through/); ev.push([1100, L2.start + 1.2]);
  for (const w of [...WALL(S, /One\. Two\. Three big/, 'one'), ...WALL(S, /One\. Two\. Three big/, 'two'), ...WALL(S, /One\. Two\. Three big/, 'three')]) ev.push([900 + (w.s % 1) * 200, w.s - .5]);
  const L3 = LN(S, /next set crashes/); ev.push([500, L3.start + .2], [900, L3.start + 1.6], [1300, L3.start + 3.0]);
  ev.push([2010, T.wave + .5, 2.4]);
  const L4 = LN(S, /half a kilometre long/); ev.push([1500, L4.start + 2.5]);
  return ev.map(([x, t0, d]) => ({ x, k: (t - t0) / (d || 1.7) })); }
SETX.pier = (o, S, set, t) => { const T = pierT(S); o.dawn = clamp((t - T.dawn) / 7); o.waves = pierWaves(S, t); };
function paleLine(S, t) { const T = pierT(S), out = []; if (t < T.paleRun - .2) return out; const f = lerp(-200, 3300, clamp((t - T.paleRun) / Math.max(4, T.reach + 1.6 - T.paleRun)));
  for (let i = 0; i < 16; i++) { const edge = 2490 - (i % 8) * 74, x = Math.min(edge, f - Math.floor(i / 8) * 230 - (i % 8) * 64), stop = x >= edge - 1;
    out.push({ x, y: HG - Math.floor(i / 8) * 26 + (i % 2) * 6, s: 500 - Math.floor(i / 8) * 24, t, pose: stop ? 'stand' : 'run', ph: x / 70 + i, flip: 1, seed: 90 + i, headTilt: stop ? .25 : 0 }); } return out; }
function sailorsAt(S, t) { const bx = boatX(S, t), T = pierT(S), sw = clamp((t - T.swing) / 1.1); return [{ x: bx + 290, kind: 'sailor', seed: 2, reach: win(t, T.swing - .8, T.swing + .4) ? [2470, HG - 140] : sw > 0 && sw < 1 ? null : null }, { x: bx + 400, kind: 'sailor', seed: 5 }]; }
function boatBack(c, S, t) { const bx = boatX(S, t), bob = Math.sin(t * 1.6) * 6; c.save(); c.translate(bx, BOAT_Y + bob); c.scale(-1, 1); poly(c, [[-420, -200], [420, -200], [430, -216], [-430, -216]], '#4a5460'); c.restore(); }
function boatFront(c, S, t) { const bx = boatX(S, t), T = pierT(S); c.save(); c.translate(bx, BOAT_Y + Math.sin(t * 1.6) * 6); c.scale(-1, 1);
  poly(c, [[-420, -200], [420, -200], [480, -240], [380, 20], [-400, 20]], '#6a7480'); c.fillStyle = '#4a5460'; c.fillRect(-400, -10, 790, 30); c.fillStyle = '#e8483f'; c.fillRect(-410, -186, 870, 14); cap(c, -420, -204, 440, -204, 12, '#3a424c');
  for (let i = 0; i < 4; i++) { ell(c, -250 + i * 160, -110, 40, 40); fl(c, '#e8483f'); ell(c, -250 + i * 160, -110, 22, 22); fl(c, '#6a7480'); } c.restore();
  c.save(); c.translate(bx, BOAT_Y + Math.sin(t * 1.6) * 6); label(c, 'CORMORANT 2', 0, -40, 30, '#e9e5da', 'center'); c.restore();
  const sp = t > T.throttle ? clamp((t - T.throttle) / 1.5) : t < T.boat + .6 ? 1 - clamp((t - T.boat - .2) / .8) : 0; if (sp > 0) for (let i = 0; i < 14; i++) { const R = rng(i + 3); ell(c, bx + 440 + i * 55 + R() * 30, BOAT_Y + 18, 40 + i * 10, 9); c.fillStyle = `rgba(240,245,250,${(.55 - i * .035) * sp})`; c.fill(); } }
BEFORE.pier = (c, S, set, t, list) => { const T = pierT(S); for (const p of paleLine(S, t)) paleFig(c, p);
  if (t > T.engine) { boatBack(c, S, t); for (const s of sailorsAt(S, t)) human(c, { kind: 'sailor', x: s.x, y: INBOAT + Math.sin(t * 1.6) * 6, s: 510, t, pose: 'stand', flip: -1, seed: s.seed, vest: true, reach: s.reach, face: { eye: 'normal', mouth: 'flat', look: [.6, 0] } }); } };
AFTER.pier = (c, S, set, t, list) => { const T = pierT(S);
  if (t > T.engine) boatFront(c, S, t);
  if (win(t, T.hand - .2, T.pull + .3)) { const hx = 2150, hy = HG - 34 - Math.sin(clamp((t - T.hand + .2) / .6) * Math.PI / 2) * 22; cap(c, hx + 30, HG + 40, hx, hy, 34, '#e6e1d4'); circ(c, hx, hy, 22); fl(c, '#e6e1d4'); for (let k = 0; k < 4; k++) cap(c, hx - 12 + k * 9, hy - 6, hx - 14 + k * 9, hy - 26, 8, '#e6e1d4'); for (let i = 0; i < 8; i++) { const R = rng(i + 9); circ(c, hx - 60 + R() * 120, HG + 10 + R() * 20, 10 + R() * 12); fl(c, 'rgba(240,245,250,.8)'); } }
  const tr = torchOf(S, t); if (tr && TORCHW.who === 'M' && sosOn(S, t)) { c.save(); c.globalCompositeOperation = 'screen'; const a = TORCHW.a, x0 = TORCHW.x, y0 = TORCHW.y, d = 1500; const g = c.createRadialGradient(x0, y0, 10, x0, y0, d); g.addColorStop(0, 'rgba(255,250,220,.75)'); g.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x0, y0); c.arc(x0, y0, d, a - .09, a + .09); c.closePath(); c.fill(); c.restore(); glow(c, x0, y0, 90, GL_WHITE, .9); } };
function sosOn(S, t) { const L = LN(S, /takes the flashlight/), t0 = WT(S, /takes the flashlight/, 'three'); if (t < t0 - .2 || t > L.end + 2.5) return 0; return morseOn(SOS_SEQ, SOS_LEN, t - t0 + .2, .24); }
const _torchRawH = torchRaw;
torchRaw = function (S, t) { if (S && S.id === 'pier') { const L = LN(S, /takes the flashlight/); if (t > L.start + .8 && t < L.end + 2.6) return { who: 'M', x: 3900, y: 560, shake: .05 }; return null; } return _torchRawH(S, t); };
CHOREO.pier = (q, S, si, t) => { const T = pierT(S), G = HG, bx = boatX(S, t), bob = Math.sin(t * 1.6) * 6;
  const into = (x0, ta, xb, k0 = .9, k1 = 1.1) => { // walk to the ladder (x 2680), climb down, step into the boat at boat-relative xb
    if (t < ta) return false; const u = t - ta; if (u < k0) { q.x = lerp(x0, PIER_LADDER, eio(u / k0)); q.pose = 'walk'; q.moving = true; q.ph = q.x / 70; q.flip = 1; return true; }
    if (u < k0 + k1) { const k = eio((u - k0) / k1); q.x = PIER_LADDER + 10; q.y = lerp(G, INBOAT + bob, k); q.pose = 'stand'; q.flip = -1; return true; }
    const k = clamp((u - k0 - k1) / .6); q.x = lerp(PIER_LADDER + 10, bx + xb, eio(k)); q.y = INBOAT + bob; q.pose = k < 1 ? 'walk' : 'stand'; q.ph = q.x / 70; q.flip = 1; return true; };
  if (q.id === 'O' && t > T.lower) { q.x = PIER_BOLLARD; q.pose = 'sit'; q.seat = 120 / SZ.O; q.flip = 1; q.from = null; q.blend = 1; if (into(PIER_BOLLARD, T.help + .2, -150)) { q.seat = 0; } }
  if (q.id === 'B' && t > T.swing - .3) { const k = clamp((t - T.swing + .3) / 1.1); q.x = lerp(2440, bx + 60, eio(k)); q.y = lerp(G, INBOAT - 40 + bob, k) - Math.sin(k * Math.PI) * 230; q.pose = k < 1 ? 'run' : 'stand'; q.flip = 1; q.ph = t * 8; }
  if (q.id === 'C') { if (t < T.engine + .5) q.pose = 'off'; else { q.x = bx - 320; q.y = INBOAT + bob; q.pose = 'stand'; q.flip = -1; q.vest = true; q.prop = propHook; q.from = null; q.turn = null; } }
  if (q.id === 'T') { if (t > T.wave + 1.0 && t < T.pull + .3) q.pose = 'off'; else if (t >= T.pull + .3 && t < T.tumble) { q.x = 2160; q.pose = 'crouch'; q.flip = 1; q.from = null; }
    if (t > T.pull + .3) { if (into(2160, T.tumble + .2, 0, .5, .8)) { if (t > T.tumble + 1.6) { q.pose = 'sit'; q.y = INBOAT + bob; } } }
  }
  if (q.id === 'M') { if (win(t, T.pull - .5, T.pull + .5)) q.reachTo = [2150, G - 50]; if (win(t, T.help - .1, T.help + 1.4)) { const o = charStateRaw(si, 'O', t); q.reachTo = [PIER_LADDER - 20, G - 200]; }
    if (t > T.pull + .3) into(q.x, T.tumble + .1, 170, .55, .8); }
  if (q.id === 'T' && t > T.paleRun - 1 && t < T.wave + 1) q.prop = propRadio;
};
FULLBOX.pier = (S, t) => true;

// ===================================================================== THE CORMORANT (deck, sunrise) + the hold at night
function deckT(S) { return S._deckT || (S._deckT = { blanket: WT(S, /wraps a blanket round Theo/, 'wraps'), mug: WT(S, /tin mug of hot tea/, 'puts'), sun: LN(S, /sun comes up over the sea/).start, pages: LN(S, /turns the pages slowly/).start }); }
DOORS.deck = S => { const L1 = S.lines[1].start - .1; return { x: DECK_LADDER, rise: -220, ev: { M: [[L1 + .1, 'out']], T: [[L1 + .9, 'out']], O: [[L1 + 1.7, 'out']], B: [[L1 + 1.1, 'out']] } }; };
SETX.deck = (o, S, set, t) => { o.sun = clamp((t - deckT(S).sun) / 8) * .9 + .05; };
const CREW = [[-1250, 1], [-1100, 1], [-950, 2], [-800, 3], [-380, 4], [-230, 1], [1620, 5], [1770, 2], [1920, 3], [2070, 4], [2220, 5], [-1400, 6]];
BEFORE.deck = (c, S, set, t, list) => { const T = deckT(S); CREW.forEach(([x, sd], i) => { const back = i % 3 === 1; const fx = x < 600 ? 1 : -1, yy = HG - (back ? 50 : 20), ss = back ? 470 : 500; if (i % 3 === 0) blanketOn(c, { x, y: yy, s: ss, flip: fx, pose: 'stand' }, ['#7a6a5a', '#5a6a7a', '#8a5a4a'][sd % 3]); human(c, { kind: 'sailor', x, y: yy, s: ss, t, pose: 'stand', flip: fx, seed: sd, vest: i % 4 === 0, face: { eye: 'normal', mouth: 'smile', look: [.6, 0] } }); });
  const th = list.find(q => q.id === 'T'); if (th && t > T.blanket + .3) blanketOn(c, th); };
CHOREO.deck = (q, S, si, t) => { const T = deckT(S); if (q.id === 'O' && t > T.mug) q.prop = propMug; if (q.id === 'T' && t > T.blanket && t < T.blanket + 9) q.x += Math.sin(t * 43) * 1.6;
  if (q.id === 'C' && t > T.pages - .5) q.prop = (c, h) => propBook(c, h, true); if (q.id === 'M' && win(t, LN(S, /takes out Pell's notebook/).start, T.pages)) q.prop = (c, h) => propBook(c, h, false); };

function nightT(S) { return S._nightT || (S._nightT = { knocks: [...WALL(S, /something knocks/, 'knocks'), ...WALL(S, /something knocks/, 'gently'), ...WALL(S, /something knocks/, 'politely')].map(w => w.s), sos: WT(S, /^Three short\. Three long/, 'three'), light: WT(S, /a light clicks on/, 'light'), lips: WT(S, /finger to her lips/, 'lips') }); }
function knockAt(S, t) { const T = nightT(S); let k = 0; for (const s of T.knocks) if (t >= s) k = Math.max(k, 1 - clamp((t - s) / .5));
  if (t > T.sos - .1 && t < T.sos + 4) k = Math.max(k, morseOn(SOS_SEQ, SOS_LEN, t - T.sos, .2) * .8); return clamp(k); }
SETX.night = (o, S, set, t) => { const T = nightT(S); o.night = 1; o.knock = knockAt(S, t); o.bridgeLight = clamp((t - T.light) / .2); o.capWin = t > T.light; };
BEFORE.night = (c, S, set, t, list) => { };
AFTER.night = (c, S, set, t, list) => { const o = list.find(q => q.id === 'O'); if (o) { for (let i = 0; i < 3; i++) { const s = o.s, top = o.y - (.5 - i * .06) * s; c.beginPath(); c.moveTo(o.x - .25 * s, top + i * 10); c.quadraticCurveTo(o.x + .05 * s, top - .05 * s, o.x + .32 * s, top + .05 * s); c.lineTo(o.x + .38 * s, o.y - .08 * s); c.lineTo(o.x - .2 * s, o.y - .06 * s); c.closePath(); fl(c, ['#3a4a6a', '#5a3a4a', '#4a5a4a'][i]); } }
  const T = nightT(S); if (t > T.light) { const bx = DECK_BRIDGE + 250, y0 = HG - 1140; c.save(); c.beginPath(); c.rect(bx, y0, 120, 90); c.clip(); c.fillStyle = '#ffe2a0'; c.fillRect(bx, y0, 120, 90); human(c, { kind: 'captain', x: bx + 64, y: y0 + 300, s: 300, t, pose: t > T.lips - .5 ? 'shush' : 'stand', flip: -1, face: { eye: 'normal', raise: 0, tilt: .2, mouth: 'flat', look: [.6, .3] } }); c.restore(); } };
CHOREO.night = (q, S, si, t) => { if (q.id === 'O') q.prop = propMug; };
const _drawShotH = drawShot;
drawShot = function (c, sh, t) { _drawShotH(c, sh, t); const S = SC[sh.si]; if (S.id === 'hut' && !sh.insert && t > hutT(S).pinch + .35) { c.save(); c.setTransform(SS, 0, 0, SS, 0, 0); c.fillStyle = 'rgba(6,8,22,.5)'; c.fillRect(0, 0, W, H); c.restore(); } if (S.id === 'night') { const k = clamp((t - nightT(S).lips - .8) / .35); if (k > 0) { c.save(); c.setTransform(SS, 0, 0, SS, 0, 0); c.fillStyle = `rgba(0,0,0,${k})`; c.fillRect(0, 0, W, H); c.restore(); } } };
// the deck set at night: the captain's window is lit in AFTER; nothing else to add here

// ===================================================================== INSERTS
const SC_ = t => SC[sceneAt(t)];
function binocMask(c, f) { c.save(); c.fillStyle = '#000'; c.beginPath(); c.rect(0, 0, W, H); c.arc(700, 540, 430, 0, 7); c.moveTo(1650, 540); c.arc(1220, 540, 430, 0, 7); c.fill('evenodd'); c.restore(); f && f(); }
function shipLightAt(S, t) { // the middle ship's mast light: the message, the words the narrator reads, or the reply
  const L8 = LN(S, /^Long, short, short/); if (win(t, L8.start - .1, L8.end + .2)) { for (const w of L8.words || []) { const lg = /^long/i.test(w.w), sh = /^short/i.test(w.w); if ((lg || sh) && win(t, w.s, w.s + (lg ? .55 : .22))) return 1; } return 0; }
  const Lr = LN(S, /For a long moment, nothing/); if (win(t, Lr.start - .1, Lr.end + .5)) { const tl = WT(S, /For a long moment/, 'one'), ts = WT(S, /For a long moment/, 'three'); if (win(t, tl, tl + 1.1)) return 1; for (let i = 0; i < 3; i++) if (win(t, ts + i * .5, ts + i * .5 + .22)) return 1; return 0; }
  return morseOn(MSG_SEQ, MSG_LEN, t); }
const MSG1 = 'DONT COME TO THE DOCK', MSG2 = 'BOAT END OF BREAKWATER FIRST LIGHT NO RADIO';
function morseRow(c, word, x, y, k, col) { let cx = x; for (let i = 0; i < word.length; i++) { const ch = word[i], code = MORSE[ch] || ''; const show = i < k * word.length + .001;
    if (show) { let mx = cx; for (const s of code) { if (s === '.') { circ(c, mx + 7, y - 54, 7); fl(c, col); mx += 24; } else { cap(c, mx + 4, y - 54, mx + 30, y - 54, 12, col); mx += 40; } } label(c, ch, cx + 20, y, 44, '#2a3a5a', 'left'); }
    cx += Math.max(70, code.length * 32 + 20); } return cx; }
const _drawInsertH = drawInsert;
drawInsert = function (c, name, lt, t, o) {
  const S = SC_(t), L = lineAt(S, t); c.setTransform(SS, 0, 0, SS, 0, 0);
  if (name === 'radio2' && S.id === 'cold') { _drawInsertH(c, name, lt, t, o); const Lx = LN(S, /switches the radio off/); if (!win(t, Lx.start - .1, Lx.end + 2)) return;
    const k = (t - Lx.start) / Math.max(1, Lx.end - Lx.start), tries = [.28, .5, .72], off = k > .74; const tr = tries.findIndex(a => Math.abs(k - a) < .06);
    if (off) { c.save(); c.translate(960, 560); c.rotate(.06); rr(c, -80, -200, 200, 110, 14); fl(c, '#0a120e'); circ(c, 120, -240, 14); fl(c, '#3a1410'); c.restore(); vgrad(c, 980, 0, 900, 400, [[0, 'rgba(26,30,42,1)'], [1, 'rgba(26,30,42,0)']]); }
    const press = tr >= 0 ? 1 - Math.abs(k - tries[tr]) / .06 : 0, sh = Math.sin(t * 40) * 6; c.save(); c.translate(1250 + sh, 230 + press * 30); c.rotate(-.5); rr(c, -70, -50, 160, 120, 50); fl(c, '#e8c43a'); rr(c, 60, -10, 260, 120, 40); fl(c, '#5a6a3a'); rr(c, -90, -10, 50, 60, 24); fl(c, '#e8c43a'); c.restore(); return; }
  if (name === 'hillbeam' || name === 'hillup' || name === 'hilldown') { const HS = SC.find(s => s.id === 'hut'), T = hutT(HS);
    let cam = { x: -500, y: 520, z: .7 }, op = { t, blink: 1, dock: 1, candle: t < T.pinch + .35 ? 1 : 0, fog: .4 };
    if (name === 'hillbeam') { op.lamp = shutterAt(HS, t); op.beam = op.lamp; cam = { x: 100, y: 480, z: .6 }; }
    vgrad(c, 0, 0, W, H, [[0, '#000'], [1, '#000']]); SETS.hill.draw(c, t, cam, op);
    if (name !== 'hillbeam') layer(c, cam, 1, () => { const up = name === 'hillup', n = up ? 3 + WALL(HS, /something is walking up the hill/, 'more').filter(w => t > w.s).length * 4 : 9;
      for (let i = 0; i < n; i++) { const R = rng(i + 50); let x = up ? 1100 - (lt * 70) + i * 170 + R() * 60 : -600 + lt * 70 + i * 160 + R() * 60; const stopx = HUT_X + 380 + (i % 4) * 90, st = up && x < stopx; if (st) x = stopx; paleFig(c, { x, y: hillY(x) + (i % 3) * 8, s: 480, t, pose: st ? 'stand' : 'walk', ph: x / 55 + i, flip: up ? -1 : 1, seed: i + 60, alpha: clamp((up ? 1 : 1)) }); } });
    return; }
  if (name === 'dockup') { const cam = { x: 700, y: 400, z: .8 }; SETS.dock.draw(c, t, cam, { t, fog: .6, night: 1 }); c.fillStyle = 'rgba(6,10,30,.35)'; c.fillRect(0, 0, W, H);
    layer(c, cam, 1, () => { for (const p of DOCK_ROWS) paleFig(c, { x: p.x0, y: p.y, s: p.s, t, pose: 'stand', flip: -1, seed: p.seed, headTilt: -.45 }); dockFrontCrates(c); }); return; }
  if (name === 'binoc') { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.arc(700, 540, 430, 0, 7); c.moveTo(1650, 540); c.arc(1220, 540, 430, 0, 7); c.clip();
    vgrad(c, 0, 0, W, H, [[0, '#0e1430'], [.5, '#263266'], [.51, '#18224a'], [1, '#0a1026']]); glow(c, 1500, 160, 500, 'rgba(200,215,255,A)', .35); for (let i = 0; i < 40; i++) { const R = rng(i + 8), y = 560 + R() * 500, x = ((R() * W + t * 22) % W); cap(c, x, y, x + 60 + R() * 60, y, 3, 'rgba(200,210,240,.35)'); }
    const HS = SC.find(s => s.id === 'hut'), on = shipLightAt(HS, t), sway = Math.sin(t * 1.3) * 14; c.translate(sway, Math.sin(t * 1.7) * 8); greyShip(c, 520, 620, .55, { night: .55, light: morseOn(MSG_SEQ, MSG_LEN, t - .1) }); greyShip(c, 1000, 660, .95, { night: .55, light: on }); greyShip(c, 1500, 620, .5, { night: .55, light: morseOn(MSG_SEQ, MSG_LEN, t - .2) }); if (on) glow(c, 1000 - 171, 660 - 291, 300, GL_WHITE, .9);
    c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createRadialGradient(960, 540, 300, 960, 540, 700); g.addColorStop(0, '#fff'); g.addColorStop(1, '#333'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); return; }
  if (name === 'logbook' || name === 'morse') { vgrad(c, 0, 0, W, H, [[0, '#4a3a2a'], [1, '#2a2018']]); c.save(); c.translate(960, 560); c.rotate(-.025); rr(c, -800, -470, 1600, 940, 16); fl(c, '#2f4a6a'); rr(c, -780, -450, 1560, 900, 10); fl(c, '#f0ead8'); cap(c, 0, -450, 0, 450, 6, '#c9c2b0'); for (let i = 0; i < 16; i++) { cap(c, -760, -380 + i * 54, -20, -380 + i * 54, 2, 'rgba(90,120,160,.35)'); cap(c, 20, -380 + i * 54, 760, -380 + i * 54, 2, 'rgba(90,120,160,.35)'); } c.restore();
    c.save(); c.translate(960, 560); c.rotate(-.025); label(c, 'COASTGUARD LOOKOUT — LOG', -740, -410, 30, '#2a3a5a', 'left');
    if (name === 'logbook') { const k = clamp(lt / Math.max(2, (L ? L.end - L.start : 4) - .5)); const all = (MSG1 + ' ' + MSG2).replace(/ /g, '/'); let n = Math.floor(k * all.length), x = -740, y = -300, i = 0;
      for (const ch of all) { if (i++ >= n) break; const code = ch === '/' ? '/' : MORSE[ch] || ''; for (const s of code) { if (s === '.') { circ(c, x + 6, y, 6); fl(c, '#3a3a48'); x += 20; } else if (s === '-') { cap(c, x + 2, y, x + 24, y, 9, '#3a3a48'); x += 34; } else { cap(c, x + 6, y + 14, x + 18, y - 14, 4, '#3a3a48'); x += 30; } } x += 18; if (x > -60 && y < 300) { x = -740; y += 54; } else if (x > 720) { x = -740; y += 54; } if (y > 380 && x < 0) { x = 40; y = -300; } }
      label(c, '11 MIN', 620, -410, 34, '#c0392b', 'left'); const px = x, py = y; c.restore(); c.save(); c.translate(960 + px * .97, 560 + py - 30); c.rotate(.6); cap(c, 0, 0, 0, -220, 18, '#e8b830'); cap(c, 0, 0, 0, 14, 10, '#3a3a40'); c.restore(); return; }
    const second = L && /Boat\. End of breakwater/.test(L.t); const words = second ? MSG2.split(' ') : MSG1.split(' '), ws = (L && L.words) || []; const shown = w => { const tw = ws.filter(q => q.w.replace(/[^A-Za-z]/g, '').toUpperCase().startsWith(w.slice(0, 3)))[0]; return tw ? clamp((t - tw.s + .1) / .3) : clamp(lt / 3); };
    let x = -740, y = -220; for (const w of words) { const wd = Math.max(70, [...w].reduce((a, ch) => a + Math.max(70, (MORSE[ch] || '').length * 32 + 20), 0)); if (x + wd > 760) { x = -740; y += 170; } x = morseRow(c, w, x, y, shown(w), '#3a3a48') + 50; }
    c.restore(); glow(c, 960, 540, 900, GL_AMBER, .1); return; }
  if (name === 'map') { vgrad(c, 0, 0, W, H, [[0, '#5a6a6e'], [1, '#3a464a']]); c.save(); c.translate(960, 540); c.rotate(-.02); rr(c, -820, -460, 1640, 920, 8); fl(c, '#e3d6b6');
    c.fillStyle = '#9ac4d0'; c.beginPath(); c.moveTo(-800, 60); c.quadraticCurveTo(-300, -40, 0, 80); c.quadraticCurveTo(300, 200, 800, 40); c.lineTo(800, 440); c.lineTo(-800, 440); c.closePath(); c.fill();
    c.fillStyle = '#c9b88f'; for (let i = 0; i < 26; i++) { const R = rng(i + 2); rr(c, -700 + R() * 600, -300 + R() * 300, 40, 30, 3); c.fill(); } label(c, 'SALTMARSH', -420, -340, 40, '#5a4a3a', 'center');
    c.fillStyle = '#8a8e86'; c.fillRect(-160, 40, 380, 46); label(c, 'FISH DOCK', 30, 20, 26, '#3a3a40', 'center'); rr(c, -350, -120, 70, 50, 4); fl(c, '#b9bcc0'); label(c, 'LOOKOUT', -315, -140, 22, '#3a3a40', 'center');
    const k = clamp(lt / 2.5); c.save(); c.lineCap = 'round'; c.lineWidth = 28; c.strokeStyle = '#8a8e86'; c.beginPath(); c.moveTo(220, 70); c.quadraticCurveTo(460, 140, 640, 320); c.stroke(); circ(c, 650, 330, 18); fl(c, '#3a8a4a'); c.restore();
    label(c, 'BREAKWATER', 480, 120, 30, '#3a3a40', 'left'); if (k > 0) { c.lineWidth = 10; c.strokeStyle = '#d6403f'; c.beginPath(); c.ellipse(650, 330, 110, 80, -.2, -1.2, -1.2 + k * 6.6); c.stroke(); }
    for (const [px, py] of [[-820, -460], [820, -460], [-820, 460], [820, 460]]) { circ(c, px * .96, py * .94, 10); fl(c, '#8a4a2a'); } c.restore(); return; }
  if (name === 'scarf') { vgrad(c, 0, 0, W, H, [[0, '#4a4c52'], [1, '#2a2c30']]); const R = rng(4); for (let i = 0; i < 60; i++) { ell(c, R() * W, 600 + R() * 480, 70 + R() * 40, 30 + R() * 16); c.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '0,0,0'},.08)`; c.fill(); }
    const k = clamp(lt / Math.max(2, (L ? L.end - L.start : 5) - 1)); cap(c, 1100, -50, 960, 820, 44, '#6a4a30'); const tap = k < .15 ? Math.abs(Math.sin(lt * 6)) * 30 : 0;
    c.save(); c.translate(0, -tap); const turns = Math.floor(k * 4 / .8); for (let i = 0; i < Math.min(4, turns); i++) { ell(c, 975 + i * 3, 760 - i * 36, 50, 22, -.1); fl(c, i % 2 ? '#7a3a8a' : '#9a4aaa'); }
    if (k > .8) { const b = eo((k - .8) / .2); poly(c, [[960, 650], [960 - 120 * b, 590], [960 - 110 * b, 690]], '#9a4aaa'); poly(c, [[960, 650], [960 + 120 * b, 600], [960 + 110 * b, 700]], '#9a4aaa'); circ(c, 960, 650, 26); fl(c, '#7a3a8a'); } c.restore();
    for (const [hx, hy] of [[880, 600], [1070, 700]]) { if (k < .85) { circ(c, hx + Math.sin(lt * 4) * 10, hy, 50); fl(c, '#6a3a28'); } } return; }
  if (name === 'harborlog') { vgrad(c, 0, 0, W, H, [[0, '#3a3e36'], [1, '#1e201c']]); glow(c, 600, 300, 900, 'rgba(90,255,160,A)', .12); c.save(); c.translate(960, 560); c.rotate(.02); rr(c, -820, -480, 1640, 960, 14); fl(c, '#4a3a2a'); rr(c, -800, -460, 1600, 920, 8); fl(c, '#efe8d2'); cap(c, 0, -460, 0, 460, 6, '#c9c2b0');
    const old = ['DAY 1180  ALL QUIET. 2 BOATS IN.', 'DAY 1183  FUEL RUN BACK. 3 OF 5.', 'DAY 1185  VOICES ON CH 9 AGAIN.', 'DAY 1186  MARTA SAYS SHE HEARD HER SON.', 'DAY 1187  SHE WENT OUT TO THE DOCK.'];
    old.forEach((s, i) => { c.save(); c.translate(-760, -380 + i * 80); c.rotate((i % 2 ? 1 : -1) * .004 * i); label(c, s, 0, 0, 30, '#2a3a5a', 'left'); c.restore(); });
    const lines = ['DAY 1188. THEY HAVE LEARNED TO USE THE RADIO.', 'THEY COPY OUR VOICES. THEY KNOW OUR NAMES.', 'WE STOP TRANSMITTING. BOATS COME IN', 'AT FIRST LIGHT ONLY, TO THE END OF', 'THE BREAKWATER. GOD HELP ANYONE', 'WHO BELIEVES THE RADIO.'];
    const LA = LN(S, /Day eleven eighty eight/), LB = LN(S, /We stop transmitting/); const prog = t < LA.start ? 0 : t < LA.end + .2 ? clamp((t - LA.start) / (LA.end - LA.start)) * 2 : t < LB.start ? 2 : 2 + clamp((t - LB.start) / (LB.end - LB.start)) * 4;
    lines.forEach((s, i) => { const k = clamp(prog - i); if (k <= 0) return; c.save(); c.translate(40 + i * 3, -380 + i * 90); c.rotate((i % 2 ? .02 : -.015) * (1 + i)); c.beginPath(); c.rect(-10, -50, 760 * k + 20, 90); c.clip(); label(c, s.length > 30 ? s : s, 0, 0, 30 + (i > 2 ? 2 : 0), i > 3 ? '#5a2a2a' : '#2a3a5a', 'left'); c.restore(); });
    c.restore(); return; }
  if (name === 'switch') { vgrad(c, 0, 0, W, H, [[0, '#6a6e66'], [1, '#4a4e48']]); const OS = SC.find(s => s.id === 'office'), T = offT(OS), lv = eio(clamp((t - T.lever) / .4));
    rr(c, 640, 180, 640, 760, 30); fl(c, '#8a8e86'); rr(c, 680, 100, 560, 110, 10); fl(c, '#e9e5da'); label(c, 'FISH MARKET SPEAKER', 960, 158, 42, '#2a2a30', 'center');
    c.save(); c.translate(960, 600); c.rotate(-.7 + lv * 1.4); cap(c, 0, 0, 0, -320, 60, '#2a2a30'); circ(c, 0, -340, 64); fl(c, '#c0392b'); if (t > T.lever - .8 && t < T.lever + 1.5) { rr(c, -100, -420, 200, 150, 60); fl(c, '#e8c43a'); } c.restore(); circ(c, 960, 600, 70); fl(c, '#4a4e48');
    label(c, 'OFF', 760, 300, 40, '#2a2a30', 'center'); label(c, 'ON', 1160, 300, 40, '#2a2a30', 'center'); if (lv > .9) glow(c, 1160, 300, 140, 'rgba(90,255,160,A)', .6); return; }
  if (name === 'horn' || name === 'dockturn') { const DS = SC.find(s => s.id === 'dock'), OS = SC.find(s => s.id === 'office'), T = offT(OS);
    const cam = name === 'horn' ? { x: -2300, y: 560, z: .95 } : { x: 400, y: 540, z: .7 }; SETS.dock.draw(c, t, cam, { t, hornOn: t > T.lever + .2, fog: 1 });
    layer(c, cam, 1, () => { for (const p of DOCK_ROWS) { const tt = T.lever + .4 + p.lag * .3; let flip = 1, turn = null; if (t > tt) { flip = -1; if (t < tt + .4) turn = (t - tt) / .4; } paleFig(c, { x: p.x0, y: p.y, s: p.s, t, pose: 'stand', flip, turn, seed: p.seed }); } dockFrontCrates(c); });
    if (name === 'horn') { for (let i = 0; i < 5; i++) { const R = rng(Math.floor(t * 12) + i); cap(c, 960 + (R() - .5) * 400, 200 + R() * 200, 960 + (R() - .5) * 400, 200 + R() * 200, 2, 'rgba(255,255,255,.25)'); } } return; }
  if (name === 'notebook2') { vgrad(c, 0, 0, W, H, [[0, '#7a6a5a'], [1, '#3a3228']]); glow(c, 1300, 200, 1000, GL_AMBER, .35); const k = clamp(lt / 2.2);
    poly(c, [[0, 0], [760 - k * 160, 0], [700 - k * 160, H], [0, H]], '#6a6a3e'); poly(c, [[W, 0], [1160 + k * 160, 0], [1220 + k * 160, H], [W, H]], '#6a6a3e'); for (let y = 0; y < H; y += 26) { cap(c, 760 - k * 160 - y * .06, y, 770 - k * 160 - y * .06, y + 14, 6, '#c9b48a'); cap(c, 1160 + k * 160 + y * .06, y, 1150 + k * 160 + y * .06, y + 14, 6, '#c9b48a'); }
    c.fillStyle = '#e9e5da'; c.fillRect(760 - k * 160, 0, 400 + k * 320, H); const up = eo(clamp((lt - 1.2) / 1.4)); c.save(); c.translate(960, 640 - up * 160); c.rotate(-.04);
    rr(c, -300, -220, 600, 440, 30); fl(c, 'rgba(220,235,245,.55)'); rr(c, -260, -190, 520, 380, 12); fl(c, '#3a5a8a'); rr(c, -250, -180, 500, 360, 10); c.strokeStyle = '#2a4a7a'; c.lineWidth = 6; c.stroke(); label(c, 'HAVEN · 401', 0, 10, 46, '#e9e5da', 'center');
    for (let i = 0; i < 14; i++) { const R = rng(i + 3); circ(c, -260 + R() * 520, -200 + R() * 400, 4 + R() * 8); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); } cap(c, -300, -200, 300, -200, 14, 'rgba(255,255,255,.6)'); c.restore();
    for (const sx of [-1, 1]) { c.save(); c.translate(960 + sx * 330, 720 - up * 160); rr(c, -60, -50, 120, 100, 40); fl(c, '#e8c43a'); c.restore(); } return; }
  if (name === 'notebook' && S.id === 'deck') { c.translate(960, 560); c.rotate(-.04); rr(c, -540, -390, 1080, 780, 20); fl(c, '#3a5a8a'); rr(c, -520, -370, 1040, 740, 14); fl(c, '#f6f3ea'); cap(c, 0, -370, 0, 370, 6, '#c9c2b0');
    const last = L && (/reaches the last page/.test(L.t) || /looks at the word/.test(L.t)); if (!last) { const flip = (lt * 1.2) % 1; const R = rng(Math.floor(lt * 1.2) + 4); for (let i = 0; i < 24; i++) { const y = -320 + i * 27; cap(c, -480, y, -60 - R() * 160, y, 3, '#4a5a7a'); cap(c, 50, y, 480 - R() * 160, y, 3, '#4a5a7a'); }
      c.save(); c.scale(1 - flip * 2 < 0 ? -(1 - flip * 2) : 1 - flip * 2, 1); rr(c, 0, -370, 520, 740, 10); fl(c, '#efeadc'); c.restore(); glow(c, 0, 0, 900, GL_AMBER, .14); return; }
    const names = ['THEO', 'MITTS', 'MRS. OKAFOR', 'BISCUIT']; const LL = LN(S, /reaches the last page/); names.forEach((nm, i) => { const w = (LL.words || []).find(q => q.w.toUpperCase().replace(/[^A-Z]/g, '').startsWith(nm.replace(/[^A-Z]/g, '').slice(0, 4))); const k = w ? clamp((t - w.s + .1) / .3) : 1; c.save(); c.globalAlpha = k; label(c, nm, 70, -260 + i * 110, 58, '#2a3a5a', 'left'); c.restore(); });
    for (let i = 0; i < 6; i++) cap(c, -480, -300 + i * 60, -80, -300 + i * 60, 3, '#4a5a7a'); const Lw = LN(S, /looks at the word next to Theo/); const rk = clamp((t - WT(S, /looks at the word next to Theo/, 'returned')) / .5);
    label(c, 'RETURNED', 340, -260, 40, '#c0392b', 'left'); if (rk > 0) { c.lineWidth = 8; c.strokeStyle = '#c0392b'; c.beginPath(); c.ellipse(440, -268, 140, 46, -.05, -1.2, -1.2 + rk * 6.5); c.stroke(); } glow(c, 0, 0, 900, GL_AMBER, .14); return; }
  return _drawInsertH(c, name, lt, t, o);
};

// ===================================================================== CARDS: Morse SOS, waves come in sets
Object.assign(CARDS, {
  morse(c, p) { chip(c, 60, 50, 440, 64, '#e8483f', 'MITTS TIP · SOS', 28); const seq = morseSeq('SOS'), len = seq.reduce((a, q) => a + q[1], 0); let x = 120; const k = clamp(p / 3);
    for (const [on, d] of seq) { if (on) { if (d === 1) { circ(c, x + 26, 330, 26); fl(c, x / 1100 < k ? '#e8483f' : '#c9b88f'); x += 80; } else { cap(c, x + 10, 330, x + 120, 330, 52, x / 1100 < k ? '#e8483f' : '#c9b88f'); x += 160; } } else x += d > 1 ? 50 : 0; }
    label(c, '· · ·   — — —   · · ·', 640, 450, 60, INKC, 'center'); label(c, 'TORCH · MIRROR · WHISTLE · A PIPE', 60, 560, 40); label(c, '3 SHORT · 3 LONG · 3 SHORT', 60, 630, 36, '#6a5f4c');
    const on = morseOn(seq, len, p, .22); circ(c, 1180, 330, 70); fl(c, on ? '#fff6d2' : '#3a3a40'); if (on) glow(c, 1180, 330, 220, GL_WHITE, .8); },
  waves(c, p) { chip(c, 60, 50, 520, 64, '#e8483f', 'MITTS TIP · WAVES', 28); const base = 360;
    c.beginPath(); c.moveTo(60, base); for (let x = 0; x <= 1220; x += 6) { const ph = x / 1220 * 4.5 * Math.PI * 2, set = Math.floor(x / 1220 * 4.5) % 2 === 0; const a = set ? 110 : 26; c.lineTo(60 + x, base - Math.max(0, Math.sin(ph * 2.2)) * a); } c.lineTo(1280, base + 40); c.lineTo(60, base + 40); c.closePath(); fl(c, '#4a8ab0');
    const k = clamp(p / 4); c.fillStyle = 'rgba(244,240,230,.6)'; c.fillRect(60 + 1220 * k, 160, 6, 260);
    for (let i = 0; i < 3; i++) label(c, String(i + 1), 150 + i * 90, 200, 40, INKC, 'center'); label(c, 'GO', 520, 200, 44, '#2f9a94', 'center');
    label(c, 'BIG ONES COME IN SETS', 60, 520, 48); label(c, 'COUNT THE BIG ONES · CROSS IN THE LULL', 60, 590, 34, '#6a5f4c'); label(c, 'NEVER TURN YOUR BACK ON THE SEA', 60, 650, 30, '#e8483f'); },
});

// ===================================================================== TITLE + END CARD
drawSpecial = function (c, sh, t) {
  const S = SC[sh.si], lt = t - S.start;
  if (sh.special === 'title') { SETS.hill.draw(c, t, { x: 1200 + lt * 25, y: 470, z: .62 }, { t, blink: 1, dock: 1, fog: .5 }); c.fillStyle = 'rgba(6,8,22,.6)'; c.fillRect(0, 0, W, H); glow(c, 960, 600, 900, GL_AMBER, .25 * Math.min(1, lt / .5));
    c.save(); c.globalAlpha = clamp(lt / .3); label(c, 'MITTS SURVIVES', 960, 340, 54, '#e8483f', 'center'); c.restore();
    const k = bo((lt - .15) / .4); c.save(); c.translate(960, 540); c.scale(k, k); label(c, 'HARBOR', 0, -60, 220, '#fff', 'center'); label(c, 'STATION', 0, 120, 150, '#f2c230', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - .8) / .4); rr(c, 700, 760, 520, 90, 45); fl(c, 'rgba(10,12,24,.8)'); label(c, 'DON\'T TRUST THE RADIO', 960, 807, 40, '#f2b14a', 'center'); c.restore(); return; }
  if (sh.special === 'end') { SETS.deck.draw(c, t, { x: 1500, y: 420, z: .5 }, { t, night: 1, bridgeLight: 1, knock: Math.max(0, Math.sin(t * 6)) * .6 }); c.fillStyle = `rgba(0,0,0,${.78 - clamp(lt / 2.5) * .25})`; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = clamp((lt - .3) / .5); label(c, 'TO BE CONTINUED', 960, 300, 110, '#e8483f', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - 1.4) / .6); label(c, 'WHAT IS IN THE HOLD?', 960, 430, 64, '#fff', 'center'); label(c, 'NEXT: THE RIVER', 960, 520, 46, '#f2b14a', 'center'); c.restore();
    const k2 = bo((lt - 2.6) / .5); c.save(); c.translate(960, 640); c.scale(k2, k2); rr(c, -420, -60, 840, 120, 60); fl(c, '#e8483f'); label(c, 'SUBSCRIBE  ·  @mitts_survives', 0, 4, 46, '#fff', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - 3.6) / .6); label(c, 'NEW MITTS SURVIVES EVERY WEEK', 960, 780, 40, '#cfd6ec', 'center'); c.restore(); }
};
