// ---------- SILENT NIGHT: episode logic (loaded after river.js) ----------
// The year turns: frost on the Cormorant -> first snow -> the frozen river -> deep snow -> Christmas Eve at Haven.
// WINTER: every outdoor set gets a cold grade, snow on the ground, snow caps and falling snow, ramped smoothly from the previous scene.
// Every narrated detail is drawn (the frost on the crown, the flake on Biscuit's nose, the faces under the ice, the sleigh, the bauble...).
const XIDS = ['eve', 'xfrost', 'xplan', 'xice', 'xleave', 'xsnow', 'xshop', 'xcamp', 'xrail', 'xarrive', 'xfield', 'xprep', 'xcarol', 'xwall', 'xmorn'];
const XS = id => SC.find(s => s.id === id);
const LIx = (S, re) => S.lines.findIndex(l => re.test(l.t));
const lineOf = (S, re) => LN(S, re);
const wt = (S, re, w, d = 0) => { const v = wordT(S, re, w, d); return v == null || isNaN(v) ? LN(S, re).start : v; };
const INDOOR = new Set(['wheel', 'hull', 'infirmary', 'radioroom', 'gen']);

// ===================================================================== lighting / grade / transitions per scene
Object.assign(LIGHTS, {
  eve: { x: -.3, y: -1, rim: 'rgba(200,215,255,.75)', shade: 'rgba(4,6,24,.5)', sa: .12, sx: .3, sl: .1 },
  xfrost: { x: .6, y: -.8, rim: 'rgba(240,245,255,.8)', shade: 'rgba(40,50,80,.32)', sa: .22, sx: -.5, sl: .14 },
  xplan: { x: .2, y: -.9, rim: 'rgba(235,240,255,.7)', shade: 'rgba(40,40,70,.3)', sa: .18, sx: -.2, sl: .1 },
  xice: { x: .5, y: -.7, rim: 'rgba(230,235,250,.75)', shade: 'rgba(40,50,80,.34)', sa: .2, sx: -.4, sl: .14 },
  xleave: { x: .6, y: -.8, rim: 'rgba(240,245,255,.8)', shade: 'rgba(40,50,80,.32)', sa: .2, sx: -.5, sl: .14 },
  xsnow: { x: .2, y: -1, rim: 'rgba(240,245,255,.6)', shade: 'rgba(50,60,90,.3)', sa: .12, sx: -.2, sl: .1 },
  xshop: { x: .4, y: -.9, rim: 'rgba(240,240,250,.6)', shade: 'rgba(50,50,80,.3)', sa: .14, sx: -.3, sl: .1 },
  xcamp: { x: .9, y: -.4, rim: 'rgba(255,170,90,.85)', shade: 'rgba(10,10,30,.5)', sa: .28, sx: -.8, sl: .2 },
  xrail: { x: .4, y: -.8, rim: 'rgba(240,245,255,.75)', shade: 'rgba(40,50,80,.32)', sa: .22, sx: -.4, sl: .14 },
  xarrive: { x: -.8, y: -.5, rim: 'rgba(255,190,140,.85)', shade: 'rgba(30,24,60,.4)', sa: .26, sx: .7, sl: .18 },
  xfield: { x: .3, y: -.9, rim: 'rgba(255,210,160,.8)', shade: 'rgba(20,20,50,.42)', sa: .2, sx: -.3, sl: .12 },
  xprep: { x: .5, y: -.8, rim: 'rgba(255,240,220,.8)', shade: 'rgba(40,50,80,.32)', sa: .24, sx: -.4, sl: .14 },
  xcarol: { x: .3, y: -.9, rim: 'rgba(255,200,130,.85)', shade: 'rgba(10,10,30,.5)', sa: .16, sx: -.2, sl: .1 },
  xwall: { x: .4, y: -1, rim: 'rgba(210,220,255,.8)', shade: 'rgba(4,6,24,.5)', sa: .14, sx: -.3, sl: .1 },
  xmorn: { x: .6, y: -.7, rim: 'rgba(255,245,230,.9)', shade: 'rgba(60,70,110,.28)', sa: .26, sx: -.5, sl: .16 },
});
Object.assign(WARM, { eve: .05, xfrost: .02, xplan: .04, xice: 0, xleave: 0, xsnow: 0, xshop: .05, xcamp: .35, xrail: 0, xarrive: .25, xfield: .3, xprep: .18, xcarol: .3, xwall: .05, xmorn: .12 });
Object.assign(ENTER, { eve: 'cut', title: 'dip', xfrost: 'dip', xplan: 'dissolve', xice: 'dip', xleave: 'dip', xsnow: 'dissolve', xshop: 'dissolve', xcamp: 'dip', xrail: 'dip', xarrive: 'dissolve', xfield: 'dissolve', xprep: 'dip', xcarol: 'dip', xwall: 'cut', xmorn: 'dip', end: 'dip' });
SHOTS.forEach((sh, i) => { if (!i) return; const S = SC[sh.si], first = sh.special || (sh.li === 0 && sh.k === 0 && SHOTS[i - 1].si !== sh.si); if (first && ENTER[S.id]) sh.trans = ENTER[S.id]; });
XIDS.forEach(id => FULLBOX[id] = () => true);

// ===================================================================== WINTER: amount per scene, ramped from the previous scene over its first 40 %
function winterAt(S, t) { const i = SC.indexOf(S); let prev = 0; for (let j = i - 1; j >= 0; j--) if (SC[j].winter != null && SC[j].id !== 'eve' && SC[j].id !== 'title') { prev = SC[j].winter; break; }
  const w = S.winter || 0; if (S.id === 'eve') return 1; return lerp(prev, w, sstep(S.start, S.start + S.dur * .4, t)); }
function snowRate(S, t) { // flakes falling (0..1): none before the first flake on the Cormorant; it gets heavier through the journey
  if (S.id === 'xfrost') { const t0 = wt(S, /drifts down out of the grey sky/, 'drifts'); if (t < t0) return 0; return lerp(.04, .35, clamp((t - t0) / 12)); }
  if (S.id === 'xplan') return .25; if (S.id === 'xice') return lerp(.3, .6, clamp((t - S.start) / S.dur)); if (S.id === 'xleave') return .2; if (S.id === 'xsnow') return lerp(.45, .95, clamp((t - LN(S, /colour of dishwater/).start + 3) / 6));
  if (S.id === 'xshop') return .5; if (S.id === 'xcamp') return .18; if (S.id === 'xrail') return .3; if (S.id === 'xarrive') return .45; if (S.id === 'xfield') return .4;
  if (S.id === 'xprep') return t > LN(S, /snow starts again/).start ? .7 : .15; if (S.id === 'xcarol' || S.id === 'eve' || S.id === 'xwall') return .6; if (S.id === 'xmorn') return 0; return 0; }
window.WIN = 0; window.WNIGHT = 0;
function winterGrade(c, w, night) { if (w <= .01) return; c.save(); c.setTransform(SS, 0, 0, SS, 0, 0);
  c.globalCompositeOperation = 'saturation'; c.fillStyle = `rgba(128,128,128,${w * (night ? .35 : .5)})`; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'screen'; c.fillStyle = night ? `rgba(30,40,70,${w * .14})` : `rgba(150,168,200,${w * .2})`; c.fillRect(0, 0, W, H); c.restore(); }
function snowGround(c, cam, so, w, night) { if (w <= .02) return; layer(c, cam, 1, () => { const r = visRange(cam, 1), x0 = r[0] - 200, x1 = r[1] + 200; c.save(); c.globalAlpha = clamp(w * 1.4);
  c.beginPath(); c.moveTo(x0, 1400); for (let x = x0; x <= x1; x += 40) c.lineTo(x, so.ground(x, 'stand') - 4 - 14 * w - Math.sin(x * .013) * 4 * w); c.lineTo(x1, 1400); c.closePath();
  const g = c.createLinearGradient(0, HG - 20, 0, HG + 300); g.addColorStop(0, night ? '#c8d0e4' : SNOW); g.addColorStop(1, night ? '#7a86a6' : SNOWSH); c.fillStyle = g; c.fill();
  const R = rng(4); for (let i = 0; i < 90; i++) { const x = x0 + R() * (x1 - x0), y = HG + 10 + R() * 200; circ(c, x, y, 1.6); fl(c, 'rgba(255,255,255,.7)'); } c.restore(); }); }
// wrap every outdoor set: grade the set, then the snow on the ground (characters are drawn afterwards, so they keep their colours)
for (const name of Object.keys(SETS)) { const so = SETS[name]; if (!so || !so.draw || so._wx) continue; const base = so.draw; so._wx = 1;
  so.draw = function (c, t, cam, o) { base.call(this, c, t, cam, o); const w = window.WIN; if (w <= .01 || INDOOR.has(name) || o.noWinter) { if (o.xmasAfter) o.xmasAfter(c, t, cam, o); return; }
    winterGrade(c, w, window.WNIGHT); if (!['snowfield', 'shop', 'wall', 'icedown', 'pinecamp', 'rail'].includes(name)) snowGround(c, cam, this, w, window.WNIGHT); if (o.xmasAfter) o.xmasAfter(c, t, cam, o); }; }
// falling snow: three depths, drifting, in screen space (after the characters)
const FLAKES = Array.from({ length: 420 }, (_, i) => { const r = rng(i + 77); return { x: r() * 2200, y: r() * 1200, z: .35 + r() * 1.4, ph: r() * 6.28, sp: .6 + r() * .7 }; });
function snowfall(c, rate, t, cam, wind = 1) { if (rate <= .01) return; c.save(); c.setTransform(SS, 0, 0, SS, 0, 0); const n = Math.floor(FLAKES.length * clamp(rate));
  for (let i = 0; i < n; i++) { const p = FLAKES[i], fall = 70 * p.z * p.sp, x = ((p.x - (cam ? (cam.x - 960) * p.z * .25 : 0) + Math.sin(t * .9 * p.sp + p.ph) * 26 + t * 18 * wind * p.z) % 2200 + 2200) % 2200 - 140, y = ((p.y + t * fall) % 1200 + 1200) % 1200 - 60;
    circ(c, x, y, 1.6 + 2.4 * p.z); fl(c, `rgba(255,255,255,${.45 + .4 * Math.min(1, p.z)})`); } c.restore(); }
const _drawShotX = drawShot;
drawShot = function (c, sh, t) { const S = SC[sh.si]; window.WIN = winterAt(S, t); window.WNIGHT = S.night ? 1 : 0; _drawShotX(c, sh, t);
  if (XIDS.includes(S.id)) { const set = setAt(S, t), outdoor = !sh.insert && !INDOOR.has(set) && !(set === 'shop' && camX(sh, t) > SH_DOOR + 200) || (sh.insert && SNOWINS.has(sh.insert));
    if (outdoor) snowfall(c, snowRate(S, t), t, sh.insert ? null : camFor(sh, t)); } };
const camX = (sh, t) => camFor(sh, t).x;
const SNOWINS = new Set(['footprints', 'bauble', 'sign', 'xmassign', 'binoculars', 'hollows', 'treeprints', 'present', 'present2']);

// ===================================================================== breath: little white clouds in the cold, on every spoken line
function breath(c, q, t, L) { if (!L || window.WIN < .2 || q.pose === 'off' || q.id === 'B') return; const S = SC_(t); if (INDOOR.has(setAt(S, t))) return;
  const sp = SPEAKER[L.w] === q.id; let a = 0, age = 0; if (sp) { const ws = L.words || []; for (const w of ws) { if (t > w.s && t < w.e + .9) { a = 1; age = (t - w.s); } } } else { const ph = (t * .35 + q.x * .001) % 1; if (ph < .3) { a = .5; age = ph * 3; } }
  if (a <= 0) return; const s = q.s, f = q.flip || 1, sit = q.pose === 'sit' ? .3 : 0, mx = q.x + f * .2 * s, my = q.y - (.6 - sit) * s;
  for (let k = 0; k < 3; k++) { const u = clamp(age * .9 - k * .12); if (u <= 0) continue; ell(c, mx + f * (14 + u * 70 + k * 10), my - u * 30 - k * 4, 10 + u * 26, 7 + u * 16); c.fillStyle = `rgba(245,248,255,${a * .35 * (1 - u) * window.WIN})`; c.fill(); } }

// ===================================================================== HUD: episode name + day/time + the Christmas countdown
drawHUD = function (c, t, S) { if (S.id === 'title' || S.id === 'end') return; c.save(); c.setTransform(SS, 0, 0, SS, 0, 0);
  rr(c, 56, 44, 600, 56, 28); fl(c, '#c8302a'); c.fillStyle = '#fff'; c.font = '700 26px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MITTS SURVIVES · SILENT NIGHT', 356, 74);
  for (let i = 0; i < 9; i++) { circ(c, 86 + i * 64, 46, 6); fl(c, ['#ff4a3a', '#46d46a', '#ffc83a', '#4aa8ff'][i % 4]); }
  rr(c, 56, 112, 340, 50, 25); fl(c, 'rgba(14,16,28,.8)'); circ(c, 92, 137, 9); fl(c, (Math.floor(t * 2) % 2) ? '#ff5a4a' : '#7a2a24'); c.fillStyle = '#fff'; c.font = '700 24px Poppins'; c.textAlign = 'left'; c.fillText(clockText(S, t), 114, 139);
  const date = (S.day || 8) + 7, left = 24 - date; const txt = date >= 25 ? 'CHRISTMAS DAY' : left <= 0 ? 'CHRISTMAS EVE' : left === 1 ? '1 DAY TO CHRISTMAS' : `${left} DAYS TO CHRISTMAS`;
  c.font = '700 22px Poppins'; const w = c.measureText(txt).width + 80; rr(c, 56, 172, w, 46, 23); fl(c, 'rgba(30,70,48,.88)'); poly(c, [[86, 180], [100, 206], [72, 206]], '#7ae08a'); c.fillStyle = '#8a5a3a'; c.fillRect(83, 206, 6, 6); circ(c, 86, 180, 4); fl(c, '#ffd24a');
  c.fillStyle = '#fff'; c.fillText(txt, 112, 196); c.restore(); };
const _clockText = clockText; clockText = function (S, t) { const s = _clockText(S, t); const date = (S.day || 8) + 7; return s.replace(/^DAY \d+/, `DEC ${date}`); };

// ===================================================================== title + end card
const _drawSpecialX = drawSpecial;
drawSpecial = function (c, sh, t) { const S = SC[sh.si], lt = t - S.start;
  if (sh.special === 'title') { window.WIN = 1; window.WNIGHT = 1; SETS.wall.draw(c, t, { x: 600 + lt * 25, y: 470, z: .55 }, { t, crowd: 0, lights: 1, flood: .8 }); window.WIN = 0;
    c.fillStyle = 'rgba(6,8,20,.55)'; c.fillRect(0, 0, W, H); snowfall(c, .7, t, null); glow(c, 960, 560, 900, 'rgba(255,190,110,A)', .25 * Math.min(1, lt / .5));
    c.save(); c.globalAlpha = clamp(lt / .3); label(c, 'MITTS SURVIVES', 960, 360, 54, '#e8483f', 'center'); c.restore();
    const k = bo((lt - .15) / .4); c.save(); c.translate(960, 560); c.scale(k, k); label(c, 'SILENT NIGHT', 0, 0, 200, '#fff', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - .5) / .4); lightString(c, 420, 700, 1500, 700, 18, t, 20, 1, 0); c.restore();
    c.save(); c.globalAlpha = clamp((lt - .8) / .4); rr(c, 700, 770, 520, 90, 45); fl(c, 'rgba(10,12,24,.8)'); label(c, 'A CHRISTMAS STORY', 960, 816, 44, '#f2b14a', 'center'); c.restore(); return; }
  if (sh.special === 'end') { window.WIN = 1; window.WNIGHT = 0; SETS.field.draw(c, t, { x: 1500, y: 420, z: .55 }, xmasFieldOpts({ t, tod: 'day' }, 1, 0)); window.WIN = 0;
    c.fillStyle = `rgba(0,0,0,${.55 + .2 * clamp(lt / 2)})`; c.fillRect(0, 0, W, H);
    const a = clamp((lt - .3) / .5); c.save(); c.globalAlpha = a; label(c, 'TO BE CONTINUED', 960, 300, 110, '#e8483f', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - 1.4) / .6); label(c, 'WHAT IS IN THE PRESENT?', 960, 430, 64, '#fff', 'center'); label(c, 'NEXT: THE GIFT', 960, 520, 46, '#f2b14a', 'center'); c.restore();
    const k2 = bo((lt - 2.6) / .5); c.save(); c.translate(960, 640); c.scale(k2, k2); rr(c, -420, -60, 840, 120, 60); fl(c, '#c8302a'); label(c, 'SUBSCRIBE  ·  @mitts_survives', 0, 4, 46, '#fff', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - 3.6) / .6); label(c, 'MERRY CHRISTMAS FROM MITTS & BISCUIT', 960, 780, 40, '#cfd6ec', 'center'); c.restore(); return; }
  return _drawSpecialX(c, sh, t); };

// ===================================================================== props
function propCal(c, h) { c.save(); c.translate(h[0] + .01, h[1] - .03); c.rotate(-.15); rr(c, -.04, -.05, .08, .07, .006); fl(c, '#f4efe2'); c.fillStyle = '#c8302a'; c.fillRect(-.04, -.05, .08, .016); c.fillStyle = 'rgba(60,60,80,.6)';
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) c.fillRect(-.032 + k * .019, -.028 + r * .014, .01, .008); c.restore(); }
function propRadioH(c, h) { c.save(); c.translate(h[0], h[1]); rr(c, -.02, -.07, .045, .1, .01); fl(c, '#2a2e36'); cap(c, .01, -.07, .012, -.11, .006, '#5a5e66'); c.restore(); }
function propBauble(c, h) { c.save(); c.translate(h[0] + .015, h[1] + .01); circ(c, 0, .02, .022); fl(c, '#d02a2a'); circ(c, -.007, .013, .006); fl(c, 'rgba(255,255,255,.7)'); c.fillStyle = '#c8b040'; c.fillRect(-.006, -.006, .012, .008); c.restore(); }
function propTin(c, h) { c.save(); c.translate(h[0] + .01, h[1] - .01); ell(c, 0, 0, .07, .022); fl(c, '#b8302a'); c.fillStyle = '#b8302a'; c.fillRect(-.07, 0, .14, .04); ell(c, 0, .04, .07, .022); fl(c, '#9a2420'); ell(c, 0, 0, .07, .022); fl(c, '#c8b040');
  cap(c, -.02, -.012, .02, .012, .01, '#e84a3a'); cap(c, -.02, .012, .02, -.012, .01, '#e84a3a'); c.restore(); }
function propBox(c, h) { c.save(); c.translate(h[0] + .02, h[1] - .02); rr(c, -.07, -.05, .14, .09, .008); fl(c, '#a87a4a'); for (let i = 0; i < 4; i++) { ell(c, -.05 + i * .033, -.055, .01, .014); fl(c, ['#ff4a3a', '#46d46a', '#ffc83a', '#4aa8ff'][i]); } c.restore(); }
function propCandle(c, h, t) { c.save(); c.translate(h[0] + .01, h[1] - .01); rr(c, -.012, -.06, .024, .07, .004); fl(c, '#f4ead0'); const f = Math.sin((t || window.__T || 0) * 13) * .004; ell(c, f, -.078, .009, .018); fl(c, '#ffd27a'); c.restore(); }
function propCandleLit(c, h) { propCandle(c, h); }
function propPie(c, h) { c.save(); c.translate(h[0] + .02, h[1] - .01); ell(c, 0, 0, .07, .025); fl(c, '#d8b070'); ell(c, 0, -.006, .062, .018); fl(c, '#c89050'); rr(c, -.08, .005, .16, .025, .01); fl(c, '#e8e0d0'); c.restore(); }
function propStar(c, h) { c.save(); c.translate(h[0] + .02, h[1] - .03); poly(c, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .02 : .05; return [Math.cos(a) * r, Math.sin(a) * r]; }), '#f6f0d8'); c.restore(); }
function propHat(c, h) { c.save(); c.translate(h[0] + .02, h[1] - .01); rr(c, -.05, -.04, .1, .06, .02); fl(c, '#8a3a2a'); rr(c, -.054, .01, .108, .02, .01); fl(c, '#6a2a1e'); c.restore(); }
function propBinoc(c, h) { c.save(); c.translate(h[0] + .01, h[1] - .01); rr(c, -.03, -.025, .06, .05, .01); fl(c, '#2a2e36'); c.restore(); }
function propSling(c, h) { }
function propMittens(c, h) { c.save(); c.translate(h[0] + .02, h[1] - .01); for (const dx of [0, .045]) { rr(c, -.02 + dx, -.04, .04, .06, .016); fl(c, '#e8c440'); } c.restore(); }

// ===================================================================== crown / Biscuit details
const _crownAtX = crownAt;
crownAt = function (S, t) { if (S.id === 'xfrost') return t < crownFall(S) + .7; return true; };
function crownFall(S) { return wt(S, /until his crown falls off/, 'falls'); }
function bisHead(q) { const f = q.flip || 1; return [q.x + f * .42 * q.s, q.y - .72 * q.s, f]; }

// ===================================================================== EVE (cold open): the carol from the field, then the wall
SETX.eve = (o, S, set, t) => { if (set === 'field') { xmasFieldOpts(o, 1, 1); o.candles = 1; o.sing = 1; return; } o.crowd = 1; o.sing = 1; o.lookUp = 1; o.flood = 1; o.tomas = 0; };
CHOREO.eve = (q, S, si, t) => { const L = lineAt(S, t); if (q.id === 'M' && L && /singing it back|pale faces|Little Mitts|Think, Mitts/.test(L.t)) q.face = { eye: 'wide', raise: .7, mouth: L.w === 'M' ? 'open' : 'flat', look: [.4, .5] }; if (q.id !== 'B' && setAt(S, t) === 'wall') q.prop = q.id === 'M' ? null : propCandle; };

// ===================================================================== FROST (deck, the morning after the river)
function frT(S) { return S._frT || (S._frT = { sniff: LN(S, /sniffs the frost/), drift: wt(S, /drifts down out of the grey sky/, 'drifts'), nose: LN(S, /lands right on the end of Biscuit/), snap: LN(S, /jumps and snaps/), laugh: LN(S, /Mitts laughs/) }); }
SETX.xfrost = (o, S, set, t) => { DECK_SCN = S; window.CHAIRX = 180; o.river = { tod: 'wintermorning', dist: (t - S.start) * 26 }; o.hatchOpen = 1; o.frost = 1; o.sun = .5; };
CHOREO.xfrost = (q, S, si, t) => { const T = frT(S);
  if (q.id === 'O') q.prop = propCal;
  if (q.id === 'B') { if (win(t, T.sniff.start, T.sniff.end + .3)) { q.ears = -.3; q.sniff = 1; }
    if (win(t, T.snap.start + .2, T.snap.end + .4)) { const k = (t - T.snap.start - .2), x = 560 + Math.sin(k * 2.6) * 130; q.x = x; q.flip = Math.cos(k * 2.6) > 0 ? 1 : -1; q.pose = 'run'; q.ph = k * 9; q.y = HG - Math.abs(Math.sin(k * 5.2)) * 26; q.crownSlip = clamp((t - crownFall(S) + .5) / .6); }
    else if (t > T.snap.end + .4) { q.x = 560; } }
  if (q.id === 'M' && win(t, T.laugh.start, T.laugh.end + 1)) q.face = { eye: 'happy', mouth: 'grin', raise: .5 };
  if (q.id === 'T') q.face = Object.assign({ look: [.6, .7] }, q.face || {}); };
AFTER.xfrost = (c, S, set, t, list) => { const T = frT(S), o = list.find(q => q.id === 'O'), b = list.find(q => q.id === 'B'), m = list.find(q => q.id === 'M'); if (o) okaforBlankets(c, o);
  if (b) { const [hx, hy, f] = bisHead(b); // frost on the crown, the sneeze, the first flake on the nose, the crown on the deck
    if (crownAt(S, t)) for (let i = 0; i < 9; i++) { const R = rng(i + 4); circ(c, hx + f * (-.12 + R() * .2) * b.s, hy - (.18 + R() * .06) * b.s, 2.2); fl(c, 'rgba(255,255,255,.85)'); }
    const sn = T.sniff.start + 1.6; if (win(t, sn, sn + .7)) { const k = (t - sn) / .7; for (let i = 0; i < 8; i++) { const R = rng(i + 50); circ(c, hx + f * (.3 + k * (.2 + R() * .3)) * b.s, hy + (R() - .5) * k * .25 * b.s, 3 * (1 - k) + 1); fl(c, `rgba(255,255,255,${.8 * (1 - k)})`); } }
    const nx = hx + f * .27 * b.s, ny = hy + .02 * b.s, tl = T.nose.start + .4; if (t > T.drift - .2 && t < tl + 1.6) { const k = clamp((t - T.drift + .2) / (tl - T.drift + .2)); const fx = lerp(nx + 140, nx, eio(k)) + Math.sin(t * 2) * 20 * (1 - k), fy = lerp(ny - 700, ny - 8, k), a = t < tl ? 1 : 1 - clamp((t - tl - .6) / .8);
      c.save(); c.globalAlpha = a; c.translate(fx, fy); c.rotate(t); for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); cap(c, 0, 0, 0, -9, 2.4, '#fff'); } c.restore(); } }
  if (t > crownFall(S) + .7) { const cx = 880; c.save(); c.translate(cx, HG - 6); c.rotate(.2); poly(c, [[-30, 0], [-30, -20], [-18, -8], [-6, -26], [6, -8], [18, -24], [30, -8], [30, 0]], '#f2c230'); c.restore(); }
  for (const q of list) breath(c, q, t, lineAt(S, t)); if (m && win(t, S.lines[0].start, S.lines[0].end + .5)) breathForce(c, m, t - S.lines[0].start); };
function breathForce(c, q, age) { const s = q.s, f = q.flip || 1, mx = q.x + f * .2 * s, my = q.y - .6 * s; for (let k = 0; k < 3; k++) { const u = clamp(((age * .7) % 1.4) - k * .12); if (u <= 0) continue; ell(c, mx + f * (14 + u * 80), my - u * 30, 12 + u * 30, 8 + u * 18); c.fillStyle = `rgba(245,248,255,${.45 * (1 - u)})`; c.fill(); } }

// ===================================================================== PLAN (wheelhouse): the map, the thermometer, the radio, the throttle
function plT(S) { return S._plT || (S._plT = { radio: LN(S, /picks up the radio/), off: wt(S, /switches the radio off/, 'switches'), thr: LN(S, /pushes the throttle/) }); }
SETX.xplan = (o, S, set, t) => { o.dusk = 0; o.snowWin = 1; };
CHOREO.xplan = (q, S, si, t) => { const T = plT(S), G = HG;
  if (q.id === 'M' && t > T.radio.start + .6 && t < T.off + .2 && !q.moving) { q.prop = propRadioH; q.reachTo = [q.x + q.flip * 70, G - 470]; }
  if (q.id === 'C') { if (win(t, T.off - .5, T.off + .6)) q.reachTo = [WH_RADIO - 40, G - 400]; else if (!q.moving && q.x > 900 && q.x < 1020) { q.reachTo = [WH_WHEEL - 120, G - 420]; q.reachB = [WH_WHEEL + 60, G - 470]; } } };

// ===================================================================== ICE (deck): plates, then the ship stops; faces under the ice
function icT(S) { return S._icT || (S._icT = { plates: LN(S, /Thin plates of ice/), tables: LN(S, /as big as tables/), stop: LN(S, /long, low groan/), lean: LN(S, /leans over the railing/) }); }
function iceAmt(S, t) { const T = icT(S); if (t < T.plates.start) return .05; if (t < T.tables.start) return .25; if (t < T.stop.start) return .5; return lerp(.6, 1, clamp((t - T.stop.start) / 3)); }
function iceDist(S, t) { const T = icT(S), ts = T.stop.start + 2.5; const v = tt => tt < T.tables.start ? 26 : tt < T.stop.start ? 18 : 18 * (1 - clamp((tt - T.stop.start) / 2.5)); let d = 0; for (let tt = S.start; tt < Math.min(t, ts); tt += .25) d += v(tt) * .25; return d; }
SETX.xice = (o, S, set, t) => { DECK_SCN = S; window.CHAIRX = 180; o.river = { tod: 'wintergrey', dist: iceDist(S, t), ice: iceAmt(S, t) }; o.hatchOpen = 0; o.frost = 1; o.pawPrints = clamp((t - LN(S, /little paw prints/).start) / 4); };
CHOREO.xice = (q, S, si, t) => { const T = icT(S); { const tg = LN(S, /growls at the ice/); if (q.id === 'B' && t > tg.start - .2 && !q.moving) { q.pose = 'growl'; q.flip = 1; } } if (q.id === 'O') q.prop = null; if (q.id === 'M' && t > T.lean.start + 1 && !q.moving) { q.lean = .18; q.face = { eye: 'wide', look: [.5, .9] }; } };
AFTER.xice = (c, S, set, t, list) => { const o = list.find(q => q.id === 'O'); if (o) okaforBlankets(c, o); const k = clamp((t - LN(S, /little paw prints/).start) / 5); for (let i = 0; i < 14 * k; i++) { const x = 700 + i * 46, y = HG + 20 + (i % 2) * 14; for (const d of [[0, 0], [-6, -6], [0, -9], [6, -6]]) { circ(c, x + d[0], y + d[1], d[0] || d[1] ? 2.6 : 5); fl(c, 'rgba(120,135,160,.6)'); } }
  for (const q of list) breath(c, q, t, lineAt(S, t)); };

// ===================================================================== LEAVE (deck, frozen): the crew, Benny's tin, the sleigh, down onto the ice
function lvT(S) { return S._lvT || (S._lvT = { crew: LN(S, /stands in front of her crew/), benny: LN(S, /Benny the cook runs up/), bennyBack: LN(S, /Benny just grins/), drag: LN(S, /Mitts drags something/), in: LN(S, /Help me in/), plank: LN(S, /lower the gangplank/), back: LN(S, /Mitts looks back once/) }); }
function sledAt(S, t) { const T = lvT(S); if (t < T.drag.start || setAt(S, t) !== 'deck') return null; const m = charStateRaw(SI(S), 'M', t), te = segEnd(S, 'M', 1150); return { x: t < te ? 1500 : m.x + 350, y: HG }; }
function drawSled(c, x, y, s = 1, flip = 1) { c.save(); c.translate(x, y); c.scale(flip * s, s); rr(c, -170, -60, 340, 46, 14); fl(c, '#d8d2c2'); rr(c, -170, -60, 340, 14, 8); fl(c, '#eeeae0'); cap(c, -180, -8, 190, -8, 10, '#6a6e78'); c.beginPath(); c.moveTo(190, -8); c.quadraticCurveTo(240, -10, 230, -60); c.lineWidth = 10; c.strokeStyle = '#6a6e78'; c.stroke(); c.restore(); }
function drawSledOver(c, o) { drawSled(c, o.x, o.y + 52, 1, -1); }
function rope(c, a, b, sag = 30) { c.strokeStyle = '#c8a86a'; c.lineWidth = 4; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + sag, b[0], b[1]); c.stroke(); }
Object.assign(FORM, { icedown: { C: [1400, 'stand', -1], T: [1800, 'stand', -1], M: [2200, 'stand', -1], B: [2900, 'stand', -1], O: [2530, 'sit', -1] } });
BEFORE.xleave = (c, S, set, t, list) => { const T = lvT(S), back = HG - 46;
  if (set === 'icedown') return;
  for (let i = 0; i < 14; i++) { const x = 2750 + (i >> 1) * 190 + (i % 2) * 90, R = rng(i + 70); crewMember(c, x, back - (i % 2) * 28, (i % 2 ? 400 : 440) + R() * 40, t, i + 3, { flip: -1, top: [['#4a5a7a', '#3a4a6a'], ['#7a4a3a', '#5a3a2a'], ['#5a6a4a', '#4a5a3a']][i % 3], face: { eye: 'normal', mouth: 'flat', look: [-1, 0] } }); }
  const bk = T.benny.start, bb = T.bennyBack.start; if (t > bk - .3 && t < bb + 2.2) { const kin = clamp((t - bk + .3) / 1.2), kout = clamp((t - bb - .4) / 1.4), x = kout > 0 ? lerp(1080, 2650, kout) : lerp(2650, 1080, kin);
    human(c, { kind: 'sailor', x, y: back, s: 470, t, pose: (kin < 1 || kout > 0) ? 'run' : 'stand', flip: kout > 0 ? 1 : -1, seed: 8, apron: true, top: ['#e8e4dc', '#cfc8bc'], reach: kin >= 1 && t < bb ? [x - 150, back - 280] : (win(t, bb, bb + .6) ? [x + 40, back - 400] : null), prop: kin < 1 ? propTin : null, face: { eye: 'happy', mouth: 'grin' } }); }
  const sl = sledAt(S, t); if (sl) { drawSled(c, sl.x, sl.y); const m = list.find(q => q.id === 'M'); if (m && t > segEnd(S, 'M', 1150) - .3) rope(c, [m.x + 60, HG - 250], [sl.x - 170, HG - 40]); } };
CHOREO.xleave = (q, S, si, t) => { const T = lvT(S), set = setAt(S, t);
  if (q.id === 'M') { if (t > T.benny.start + 1.1) q.prop = propTin; if (set === 'deck' && t > segEnd(S, 'M', 1150) - .3 && t < T.plank.start) { q.reachB = [q.x + 60, HG - 250]; } }
  if (set === 'icedown') { const m = charStateRaw(si, 'M', t);
    if (q.id === 'O') { q.x = m.x + 330; q.y = SETS.icedown.ground(q.x) - 52; q.pose = 'sit'; q.flip = -1; q.seat = 0; q.prop = propTin; }
    if (q.id === 'M') { q.reachB = [q.x + 50, q.y - 250]; q.prop = null; }
    const tb = LN(S, /barks goodbye/); if (q.id === 'B' && win(t, tb.start + .2, tb.end + .4)) q.pose = 'growl'; } };
SETX.xleave = (o, S, set, t) => { DECK_SCN = S; window.CHAIRX = 180; o.river = { tod: 'wintergrey', dist: 0, ice: 1 }; o.frost = 1;
  if (set === 'icedown') { const T = lvT(S); o.crack = clamp((t - LN(S, /creaks, but it holds/).start) / .8); o.crackX = -100; o.crew = (c, tt) => { for (let i = 0; i < 14; i++) { const x = ID_SHIPX - 600 + i * 150; crewMember(c, x, ID_DECK - 40, 300, tt, i + 3, { flip: -1, top: [['#4a5a7a', '#3a4a6a'], ['#7a4a3a', '#5a3a2a'], ['#5a6a4a', '#4a5a3a']][i % 3], face: { eye: 'happy', mouth: 'smile', look: [-1, 0] }, reach: tt > T.back.start - .5 && i % 2 === 0 ? [x - 50, ID_DECK - 40 - 340 + Math.sin(tt * 8 + i) * 26] : null }); } }; } };
AFTER.xleave = (c, S, set, t, list) => { const o = list.find(q => q.id === 'O'); if (set === 'icedown' && o) { const m = list.find(q => q.id === 'M'); drawSledOver(c, o); if (m) rope(c, [m.x + 50, m.y - 250], [o.x - 200, o.y + 10]); } if (o && o.pose !== 'off') okaforBlankets(c, o); for (const q of list) breath(c, q, t, lineAt(S, t)); };

// ===================================================================== the river in winter: grey skies, ice plates, then a frozen white sheet
Object.assign(SKYP, { wintermorning: [[0, '#9aa8bc'], [.7, '#d2d8e2'], [1, '#e8e8ec']], wintergrey: [[0, '#8e98a8'], [.7, '#c4cad4'], [1, '#d8dce2']] });
const _riverBG = riverBG;
riverBG = function (c, t, cam, o) { const r = o.river; _riverBG(c, t, cam, o); const ice = r.ice || 0, d = r.dist || 0;
  if (ice <= .01) return; layer(c, cam, .18, () => { const off = d * .4, y = 640, rg = visRange(cam, .18);
    if (ice > .85) { c.save(); c.globalAlpha = clamp((ice - .85) / .15); vgrad(c, rg[0] - 300, y - 8, rg[1] - rg[0] + 600, 520, [[0, '#e6edf4'], [1, '#bccbdb']]); c.restore(); }
    const n = Math.floor(90 * Math.min(1, ice * 1.2)), sz = 30 + ice * 150; for (let i = 0; i < n; i++) { const R = rng(i + 500), py = y + 4 + R() * 460, depth = (py - y) / 460, px = ((R() * 7000 - off * (.6 + depth) ) % 7000 + 7000) % 7000 - 3000 + cam.x * .18;
      ell(c, px, py, sz * (.6 + R() * .6) * (.5 + depth), sz * .16 * (.5 + depth)); fl(c, `rgba(238,244,250,${.85})`); ell(c, px, py + 3, sz * (.6 + R() * .6) * (.5 + depth), sz * .1 * (.5 + depth)); c.fillStyle = 'rgba(150,170,195,.35)'; c.fill(); } });
  layer(c, cam, .18, () => { const rg = visRange(cam, .18); c.fillStyle = `rgba(240,245,250,${.7 * window.WIN})`; c.fillRect(rg[0] - 300, 600, rg[1] - rg[0] + 600, 16); }); };
// frost + snow caps on the Cormorant's deck (rails, bulwark, lifeboat, hatch, bridge roofs) as winter arrives
const _deckDrawX = SETS.deck.draw;
SETS.deck.draw = function (c, t, cam, o) { _deckDrawX.call(this, c, t, cam, o); const w = window.WIN; if (w <= .05) return; const G = HG;
  layer(c, cam, 1, () => { const th = 4 + 16 * w; c.save(); c.globalAlpha = clamp(w * 1.5);
    snowCap(c, -3200, 5200, G - 470, th * .5); snowCap(c, -3200, 5200, G - 330, th); snowCap(c, 300, 820, G - 680, th); snowCap(c, DECK_HATCH[0], DECK_HATCH[1], G - 120, th);
    snowCap(c, DECK_BRIDGE, DECK_BRIDGE + 1100, G - 980, th * 1.2); snowCap(c, DECK_BRIDGE + 60, DECK_BRIDGE + 860, G - 1180, th * 1.2); snowCap(c, 1950, 2170, G - 900, th); snowCap(c, -1440, -760, G - 630, th);
    for (let x = -3200; x < 5200; x += 140) { circ(c, x, G - 470 - th * .2, 3 + th * .2); fl(c, SNOW); } c.restore(); }); };

// ===================================================================== HUD date per moment (the six-day walk ticks the date forward)
function dateAt(S, t) { let d = (S.day || 8) + 7; if (S.day2) { const L = LN(S, /For six days, they walk/); if (t > L.start) d = Math.round(lerp(S.day + 7, S.day2 + 7, clamp((t - L.start) / Math.max(1, L.end - L.start + 1)))); } return d; }
drawHUD = (base => function (c, t, S) { const d0 = S.day; const dd = dateAt(S, t) - 7; S.day = dd; base(c, t, S); S.day = d0; })(drawHUD);
// days-to-Christmas counts to the 24th (Mrs. Okafor's calendar: "fifteenth of December... nine days to Christmas")
drawHUD = (base => function (c, t, S) { base(c, t, S); })(drawHUD);

// ===================================================================== inserts
function snowyBG(c, top = '#c8d2de', bot = '#eef2f6') { vgrad(c, 0, 0, W, H, [[0, top], [1, bot]]); }
function insStar(c, x, y, r, col, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); poly(c, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .42 : r; return [Math.cos(a) * rr2, Math.sin(a) * rr2]; }), col); c.restore(); }
function mittenHand(c, x, y, s, rot, col = '#e8c440', thin = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rr(c, -60, -90, 120, 150, 55); fl(c, col); rr(c, 40, -40, 50, 80, 25); fl(c, col); rr(c, -64, 40, 128, 50, 14); fl(c, mix(col, '#000000', .15)); if (thin) { c.globalAlpha = .4; ell(c, 62, -10, 16, 22); fl(c, '#f4e6c0'); ell(c, 0, -60, 20, 14); fl(c, '#f4e6c0'); } c.globalAlpha = 1;
  for (let i = 0; i < 6; i++) cap(c, -50 + i * 20, -80, -50 + i * 20, 40, 3, 'rgba(0,0,0,.1)'); c.restore(); }
function paleFace(c, x, y, s, t, o = {}) { // a face seen from above under the ice (head + shoulders), eyes open
  c.save(); c.translate(x, y); c.scale(s, s); ell(c, 0, 60, 120, 50); fl(c, o.jacket || '#c8641e'); circ(c, 0, 0, 70); fl(c, '#cfd6d4'); circ(c, -24, -6, 10); fl(c, '#2a3438'); circ(c, 24, -6, 10); fl(c, '#2a3438'); cap(c, -18, 30, 18, 30, 5, '#8a9496');
  if (o.beard) { ell(c, 0, 48, 52, 32); fl(c, '#a8442a'); cap(c, -18, 32, 18, 32, 5, '#5a2a1a'); } c.restore(); }
const _drawInsertX = drawInsert;
drawInsert = function (c, name, lt, t, o) { const S = SC_(t), L = lineAt(S, t); c.setTransform(SS, 0, 0, SS, 0, 0);
  if (name === 'holdempty') { // the empty hold: a row of iron rings on the back wall, each with its chain hanging down and lying in a heap on the planks
    vgrad(c, 0, 0, W, H, [[0, '#0c0d10'], [.55, '#15161a'], [.56, '#1c1712'], [1, '#100d0a']]);
    for (let i = 0; i < 9; i++) cap(c, 0, 600 + i * i * 7, W, 600 + i * i * 7, 2, 'rgba(0,0,0,.5)');
    for (let i = 0; i < 12; i++) cap(c, 80 + i * 160, 0, 80 + i * 160, 600, 3, 'rgba(255,255,255,.03)');
    const link = (x0, y0, x1, y1, sag, n, k, a) => { c.lineWidth = 7 * k; c.strokeStyle = `rgba(150,150,158,${a})`;
      for (let j = 0; j < n; j++) { const u = (j + .5) / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag, ang = Math.atan2(y1 - y0 + Math.cos(u * Math.PI) * sag * Math.PI / n * n / (x1 - x0 || 1), x1 - x0);
        c.beginPath(); c.ellipse(x, y, (j % 2 ? 13 : 15) * k, (j % 2 ? 4 : 8) * k, ang, 0, 7); c.stroke(); } };
    const row = (n, y, k, a, x0, dx, seed) => { for (let i = 0; i < n; i++) { const R = rng(i + seed), x = x0 + i * dx;
      c.lineWidth = 9 * k; c.strokeStyle = `rgba(120,118,112,${a})`; circ(c, x, y, 18 * k); c.stroke();               // wall ring
      const fy = y + 300 * k + R() * 30 * k; link(x, y + 18 * k, x + 30 * k, fy, 10 * k, 14, k, a);                     // chain down the wall
      c.lineWidth = 6 * k; c.strokeStyle = `rgba(150,150,158,${a})`; for (let j = 0; j < 16; j++) { const u = j / 16 * Math.PI * 2 * 1.4 + R(), r = (26 + j * 1.6) * k; c.beginPath(); c.ellipse(x + 34 * k + Math.cos(u) * r, fy + 10 * k + Math.sin(u) * r * .35, (j % 2 ? 12 : 14) * k, (j % 2 ? 4 : 7) * k, u + 1.57, 0, 7); c.stroke(); } // a coil on the floor
      c.lineWidth = 9 * k; c.strokeStyle = `rgba(165,165,172,${a})`; c.beginPath(); c.arc(x + 34 * k + 60 * k, fy + 22 * k, 17 * k, .5, 5.8); c.stroke(); } }; // the open shackle
    row(20, 300, .62, .5, 150, 86, 11); row(20, 420, .9, .85, 60, 95, 51);
    c.save(); c.globalCompositeOperation = 'screen'; poly(c, [[760, 0], [1160, 0], [1460, H], [460, H]], 'rgba(200,190,170,.13)'); c.restore();
    c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createRadialGradient(960, 600, 300, 960, 600, 1100); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(40,40,50,1)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    return; }
  if (name === 'tendays') { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const txt = 'TEN DAYS EARLIER', n = Math.floor(clamp(lt / .9) * txt.length); label(c, txt.slice(0, n), 960, 540, 96, '#f4f2ea', 'center'); snowfall(c, .35, t, null); return; }
  if (name === 'rivermap' && S.id === 'xplan') { vgrad(c, 0, 0, W, H, [[0, '#7a5a3e'], [1, '#5a4230']]); c.save(); c.translate(960, 540); c.rotate(-.02); rr(c, -820, -440, 1640, 880, 8); fl(c, '#efe5cf');
    c.lineWidth = 50; c.strokeStyle = '#9ec0d8'; c.lineCap = 'round'; c.beginPath(); c.moveTo(-820, 320); c.bezierCurveTo(-500, 280, -400, 60, -100, 40); c.bezierCurveTo(200, 20, 300, -180, 620, -240); c.stroke();
    for (let i = 0; i < 16; i++) { const R = rng(i + 3); cap(c, -700 + i * 90, 200 - i * 30 + R() * 60, -660 + i * 90, 228 - i * 30 + R() * 60, 3, 'rgba(60,60,80,.5)'); }
    const k = clamp((lt - .4) / 1.2); circ(c, -420, 140, 22); fl(c, '#b8302a'); label(c, "WE'RE HERE", -420, 200, 30, '#b8302a', 'center'); c.save(); c.globalAlpha = k; insStar(c, 620, -330, 40, '#c8302a'); label(c, 'HAVEN', 620, -390, 40, '#2a3a5a', 'center'); c.restore();
    c.setLineDash([18, 14]); c.lineWidth = 6; c.strokeStyle = '#b8302a'; c.beginPath(); c.moveTo(-420, 140); c.bezierCurveTo(-200, 60, 200, -80, 600, -300); c.stroke(); c.setLineDash([]); c.save(); c.globalAlpha = k; rr(c, 40, -140, 260, 64, 32); fl(c, '#b8302a'); label(c, '110 KM', 170, -108, 34, '#fff', 'center'); c.restore();
    c.save(); c.translate(-400 + Math.sin(lt * 2) * 4, 170); c.rotate(-.5); rr(c, -26, 0, 52, 340, 26); fl(c, '#c89a78'); circ(c, 0, 0, 26); fl(c, '#c89a78'); c.restore(); c.restore(); return; }
  if (name === 'thermo') { vgrad(c, 0, 0, W, H, [[0, '#8a96a8'], [1, '#c8d0da']]); c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 80; i++) { const R = rng(i + 5); insStar(c, R() * W, R() * H, 6 + R() * 18, 'rgba(255,255,255,.35)', R()); } // frost on the glass
    rr(c, 820, 80, 280, 920, 40); fl(c, '#f4f2ea'); rr(c, 940, 140, 40, 720, 20); fl(c, '#e6e2d8'); const v = lerp(-2, -4, clamp(lt / 1.6)) - (lt > 2 ? (lt - 2) * .2 : 0), yv = 500 - v * 30; circ(c, 960, 900, 56); fl(c, '#c8302a'); rr(c, 948, yv, 24, 900 - yv, 12); fl(c, '#c8302a');
    for (let k = -10; k <= 10; k += 2) { const y = 500 - k * 30; cap(c, 990, y, 1030, y, 4, '#3a3a40'); label(c, String(k), 1040, y, 26, '#3a3a40'); } label(c, '°C', 960, 110, 34, '#3a3a40', 'center'); cap(c, 860, 500, 1080, 500, 3, 'rgba(60,90,160,.5)');
    c.save(); c.translate(700, 520 + Math.sin(lt * 3) * 6); c.rotate(-.3); rr(c, -30, -20, 160, 50, 25); fl(c, '#d8b89a'); circ(c, 130, 5, 22); fl(c, '#d8b89a'); c.restore(); return; }
  if (name === 'radiooff') { vgrad(c, 0, 0, W, H, [[0, '#3a3e46'], [1, '#2a2e34']]); rr(c, 300, 260, 1320, 560, 40); fl(c, '#4a505a'); rr(c, 380, 340, 560, 200, 18); fl(c, '#1a2a22'); const off = lt > .55;
    if (!off) for (let i = 0; i < 30; i++) { const R = rng(i + Math.floor(t * 20)); cap(c, 400 + R() * 520, 360 + R() * 160, 400 + R() * 520 + 20, 360 + R() * 160, 2, 'rgba(160,240,190,.5)'); } circ(c, 1300, 440, 110); fl(c, '#2a2e34');
    rr(c, 1080, 620, 160, 110, 14); fl(c, '#2a2e34'); c.save(); c.translate(1160, 675); c.rotate(off ? .9 : -.9); rr(c, -20, -70, 40, 90, 12); fl(c, '#c8c8cc'); c.restore(); label(c, 'ON', 1080, 600, 30, off ? '#6a6e74' : '#a8e0a0'); label(c, 'OFF', 1210, 600, 30, off ? '#e8483f' : '#6a6e74');
    const hx = lerp(1500, 1230, eio(clamp(lt / .5))); c.save(); c.translate(hx, 700); c.rotate(-.2); rr(c, 0, -50, 420, 100, 46); fl(c, '#e8d2b8'); rr(c, -10, -60, 110, 60, 28); fl(c, '#e8d2b8'); rr(c, 300, -70, 300, 140, 30); fl(c, '#1e2a48'); c.restore(); return; }
  if (name === 'throttle') { vgrad(c, 0, 0, W, H, [[0, '#2a2e36'], [1, '#1e2228']]); rr(c, 500, 560, 920, 300, 30); fl(c, '#3a404a'); rr(c, 900, 300, 120, 400, 20); fl(c, '#22262c'); const k = eio(clamp((lt - .2) / .8));
    c.save(); c.translate(960, 700); c.rotate(-.7 + k * 1.3); cap(c, 0, 0, 0, -380, 30, '#9aa0a8'); circ(c, 0, -390, 46); fl(c, '#c8302a'); c.restore(); label(c, 'FULL', 1240, 360, 40, '#e8483f'); label(c, 'STOP', 560, 360, 40, '#9aa0a8');
    circ(c, 1500, 300, 120); fl(c, '#f4f2ea'); c.save(); c.translate(1500, 300); c.rotate(-2.2 + k * 3); cap(c, 0, 0, 0, -100, 8, '#c8302a'); c.restore(); if (k > .5) for (let i = 0; i < 5; i++) { const R = rng(i + Math.floor(t * 12)); circ(c, 400 + R() * 1100, 900 + R() * 160, 30 + R() * 40); fl(c, 'rgba(120,120,130,.3)'); } return; }
  if (name === 'iceplates') { vgrad(c, 0, 0, W, H, [[0, '#5a6878'], [1, '#2a3646']]); c.fillStyle = '#5c6672'; c.beginPath(); c.moveTo(0, 0); c.lineTo(520, 0); c.lineTo(420, H); c.lineTo(0, H); c.fill(); c.fillStyle = '#9a3a2e'; c.fillRect(380, 0, 60, H);
    const sh = S.id === 'xice' ? (t < LN(S, /as big as tables/).start ? .45 : 1) : 1; for (let i = 0; i < 16; i++) { const R = rng(i + 30), y = ((R() * 1400 + lt * (80 + R() * 40)) % 1400) - 200, x = 560 + R() * 1300, w2 = (90 + R() * 200) * sh * (1.6 - R() * .5);
      const hit = x - w2 < 500; ell(c, Math.max(x, 470 + w2), y, w2, w2 * .28); fl(c, '#e8eef4'); ell(c, Math.max(x, 470 + w2), y + 8, w2, w2 * .2); c.fillStyle = 'rgba(160,180,200,.4)'; c.fill(); }
    if (S.id === 'xice' && L && /Bump/.test(L.t)) { const k = Math.max(0, Math.sin(lt * 6)); for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,255,255,${k * (.6 - i * .15)})`; c.lineWidth = 5; c.beginPath(); c.arc(470, 540, 50 + i * 40, -1.2, 1.2); c.stroke(); } } return; }
  if (name === 'underice' || name === 'underice2') { vgrad(c, 0, 0, W, H, [[0, '#0e2a34'], [1, '#06161e']]); const close = name === 'underice2';
    // faces drifting past under the ice, upstream (right to left)
    if (!close) { const n = L && /another/.test(L.t) ? 9 : 1; for (let i = 0; i < n; i++) { const R = rng(i + 7), x = (n === 1 ? 1350 - lt * 110 : 2100 - ((lt * 150 + i * 330) % 2600)), y = 520 + (R() - .5) * 360; paleFace(c, x, y, .9 + R() * .4, t); } }
    else { const tp = LN(S, /puts it flat against the ice/), go = LN(S, /walks on into the dark/), kx = t > go.start ? 960 - (t - go.start) * 260 : 960; paleFace(c, kx, 560, 1.7, t, { beard: 1 }); if (t > tp.start + .6 && t < go.start + .4) { c.save(); c.translate(1180, 360); c.rotate(-.2); rr(c, -60, -110, 120, 180, 50); fl(c, '#cfd6d4'); for (let k = 0; k < 4; k++) rr(c, -54 + k * 30, -170, 24, 80, 12), fl(c, '#cfd6d4'); c.restore(); } }
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(180,220,235,.22)'; c.fillRect(0, 0, W, H); c.restore(); // the ice: clear, with bubbles and cracks
    const R = rng(3); for (let i = 0; i < 60; i++) { circ(c, R() * W, R() * H, 3 + R() * 9); c.strokeStyle = 'rgba(230,250,255,.45)'; c.lineWidth = 2; c.stroke(); } c.strokeStyle = 'rgba(240,250,255,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(200, 0); c.lineTo(420, 300); c.lineTo(380, 620); c.lineTo(640, H); c.moveTo(1500, 0); c.lineTo(1420, 380); c.lineTo(1700, 760); c.stroke();
    if (close) { for (const bx of [880, 1060]) { rr(c, bx - 70, -40, 140, 190, 40); fl(c, '#1a1a22'); rr(c, bx - 74, 110, 148, 40, 14); fl(c, '#0e0e14'); } } // the captain's boots on top of the ice
    if (L && L.fx === 'knock' && close) { const k = Math.max(0, Math.sin(lt * 7)); for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(230,250,255,${k * (.5 - i * .14)})`; c.lineWidth = 6; c.beginPath(); c.arc(1180, 300, 90 + i * 40, 0, 7); c.stroke(); } } return; }
  if (name === 'footprints' || name === 'treeprints') { const tree = name === 'treeprints'; vgrad(c, 0, 0, W, H, [[0, tree ? '#a8c8e8' : '#b8c2d0'], [.36, tree ? '#e8f0f8' : '#dde3ea'], [.37, '#eef2f6'], [1, '#d4dce6']]);
    if (!tree) { c.fillStyle = '#aab4c2'; c.beginPath(); c.moveTo(0, 400); for (let x = 0; x <= W; x += 60) c.lineTo(x, 390 - 30 * Math.sin(x * .004) ** 2); c.lineTo(W, 400); c.fill(); for (let i = 0; i < 30; i++) snowPine(c, 40 + i * 66, 400, 40 + (i % 3) * 14, '#6a7a82', .6); c.save(); c.globalAlpha = .55; rr(c, 1380, 330, 120, 50, 8); fl(c, '#8a8e98'); for (let k = 0; k < 5; k++) cap(c, 1390 + k * 26, 330, 1390 + k * 26, 300, 4, '#8a8e98'); c.restore(); }
    else { const tx = 1500; poly(c, [[tx, 60], [tx + 300, 700], [tx - 300, 700]], '#2e5a3a'); for (let i = 0; i < 9; i++) { circ(c, tx - 200 + (i * 53) % 400, 260 + i * 46, 12); fl(c, ['#ff4a3a', '#ffc83a', '#4aa8ff'][i % 3]); } }
    const n = tree ? 16 : 30, k = clamp(lt / 2.5); for (let i = 0; i < n * k; i++) { const f = i / n, y = lerp(1060, tree ? 660 : 420, Math.pow(f, .8)), sc = lerp(1.6, .3, f), x = lerp(tree ? 300 : 900, tree ? 1250 : 1420, f) + (i % 2 ? 26 : -26) * sc;
      for (let p = 0; p < (tree ? 1 : 3); p++) { const xx = x + (p - 1) * 140 * sc; ell(c, xx, y, 36 * sc, 14 * sc, -.1); c.fillStyle = 'rgba(110,125,150,.55)'; c.fill(); for (let d = 0; d < 4; d++) { circ(c, xx + (34 + d * 6) * sc, y - (14 - d * 7) * sc, 5 * sc); c.fill(); } } }
    return; }
  if (name === 'bauble' || name === 'bauble2') { if (name === 'bauble') { snowyBG(c); mittenHand(c, 760, 760, 1.6, -.2); const k = clamp(lt / 1.2); circ(c, 1000, 520, 150); fl(c, '#c8202a'); circ(c, 950, 470, 40); fl(c, 'rgba(255,255,255,.55)'); rr(c, 960, 340, 80, 40, 8); fl(c, '#c8b040'); c.save(); c.globalAlpha = 1 - k; for (let i = 0; i < 14; i++) { const R = rng(i); circ(c, 900 + R() * 220, 420 + R() * 220, 14 + R() * 16); fl(c, '#eef3f8'); } c.restore(); mittenHand(c, 1220 - k * 100, 560 + Math.sin(lt * 5) * 30, 1.3, 2.6); return; }
    vgrad(c, 0, 0, W, H, [[0, '#1e3a2c'], [1, '#2e5a3a']]); for (let i = 0; i < 12; i++) { const R = rng(i + 3); c.save(); c.translate(R() * W, R() * H); c.rotate(R() * 2 - 1); poly(c, [[-260, 0], [260, 0], [0, -60]], '#2a6a44'); c.restore(); }
    for (let i = 0; i < 10; i++) { const R = rng(i + 30); insStar(c, R() * W, R() * H, 40 + R() * 20, '#c8ccd2', R()); } c.strokeStyle = '#e8483f'; c.lineWidth = 14; c.beginPath(); for (let i = 0; i < 9; i++) { c.moveTo(200 + i * 200, 900); c.arc(260 + i * 200, 900, 60, Math.PI, 0); } c.stroke();
    cap(c, 960, 260, 960, 400, 4, '#c8b040'); circ(c, 960, 520, 130); fl(c, '#c8202a'); circ(c, 915, 475, 36); fl(c, 'rgba(255,255,255,.55)'); rr(c, 925, 380, 70, 34, 8); fl(c, '#c8b040'); glow(c, 960, 520, 400, 'rgba(255,90,70,A)', .3); return; }
  if (name === 'sign') { snowyBG(c, '#9aa4b4', '#dde2e8'); const x = 960; cap(c, x - 520, H, x - 520, 360, 40, '#5a4030'); cap(c, x + 520, H, x + 520, 360, 40, '#5a4030'); rr(c, x - 700, 200, 1400, 420, 30); fl(c, '#8a2a24'); rr(c, x - 660, 236, 1320, 348, 20); fl(c, '#f2e6c8');
    label(c, "RIDLEY'S", x, 330, 120, '#8a2a24', 'center'); label(c, 'CHRISTMAS TREES & GAS', x, 450, 64, '#2a4a3a', 'center'); label(c, 'OPEN EVERY DAY', x, 535, 48, '#5a4a3e', 'center'); snowCap(c, x - 706, x + 706, 200, 44); for (let i = 0; i < 5; i++) snowPine(c, 120 + i * 60, 1080, 600, '#2e4a3a', 1); return; }
  if (name === 'lightsbox') { vgrad(c, 0, 0, W, H, [[0, '#4a3e36'], [1, '#2e2620']]); rr(c, 460, 420, 1000, 560, 20); fl(c, '#a87a4a'); rr(c, 440, 380, 1040, 80, 14); fl(c, '#8a6038'); label(c, 'XMAS LIGHTS · 100 BULBS', 960, 700, 56, '#3a2a1a', 'center');
    const k = clamp(lt / 1); c.strokeStyle = '#1e2a22'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * .7, x = 960 + Math.cos(a) * (120 + i * 8), y = 360 + Math.sin(a) * 60 - k * 80; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    for (let i = 0; i < 40; i++) { const a = i * .7, x = 960 + Math.cos(a) * (120 + i * 8), y = 360 + Math.sin(a) * 60 - k * 80; ell(c, x, y + 12, 12, 18); fl(c, ['#ff4a3a', '#46d46a', '#ffc83a', '#4aa8ff'][i % 4]); }
    c.save(); c.translate(380, 760); c.rotate(-.5); rr(c, -40, -40, 300, 90, 40); fl(c, '#cfd6d4'); c.restore(); c.save(); c.translate(1540, 760); c.rotate(.5); rr(c, -260, -40, 300, 90, 40); fl(c, '#cfd6d4'); c.restore(); return; }
  if (name === 'crankradio') { vgrad(c, 0, 0, W, H, [[0, '#4a3e36'], [1, '#2e2620']]); rr(c, 380, 260, 1160, 620, 60); fl(c, '#3a4a5a'); circ(c, 720, 580, 210); fl(c, '#22282e'); for (let i = 0; i < 8; i++) { circ(c, 720, 580, 40 + i * 22); c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 4; c.stroke(); }
    const on = lt > .8 || (S.id === 'xshop' && t > wt(S, /winds it up/, 'turns') + .2); rr(c, 1020, 360, 420, 140, 16); fl(c, on ? '#a8e0a0' : '#2a3a2e'); if (on) { glow(c, 1230, 430, 300, 'rgba(160,240,170,A)', .35); cap(c, 1060 + ((t * 40) % 340), 380, 1060 + ((t * 40) % 340), 480, 6, '#e8483f'); }
    for (let k = 0; k < 9; k++) cap(c, 1050 + k * 42, 470, 1050 + k * 42, 490, 3, 'rgba(0,0,0,.4)'); const cr = S.id === 'xshop' && L && /winds it up/.test(L.t) ? lt * 9 : 0; c.save(); c.translate(1600, 600); c.rotate(cr); cap(c, 0, 0, 0, -160, 22, '#9aa0a8'); circ(c, 0, -170, 30); fl(c, '#2a2a2e'); c.restore(); circ(c, 1600, 600, 30); fl(c, '#6a6e74');
    if (on && L && L.w !== 'N') { const a = .5 + .5 * Math.sin(t * 30); for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,255,255,${a * (.35 - i * .1)})`; c.lineWidth = 6; c.beginPath(); c.arc(720, 580, 240 + i * 40, -.8, .8); c.stroke(); } }
    if (L && L.w === 'X') { c.fillStyle = 'rgba(160,220,200,.12)'; c.fillRect(0, 0, W, H); } return; }
  if (name === 'tin') { vgrad(c, 0, 0, W, H, [[0, '#2a1a12'], [1, '#160e0a']]); glow(c, 960, 540, 800, GL_AMBER, .35); ell(c, 960, 600, 520, 300); fl(c, '#b8302a'); ell(c, 960, 590, 480, 270); fl(c, '#f2ead8');
    const n = 12 - (S.id === 'xcamp' && t > LN(S, /Biscuit eats his/).start ? 1 : 0); for (let i = 0; i < n; i++) { const a = i / 12 * Math.PI * 2, r = i < 6 ? 150 : 300; insStar(c, 960 + Math.cos(a + (i < 6 ? .3 : 0)) * r * 1.2, 590 + Math.sin(a) * r * .6, 58, '#d8a860', a); insStar(c, 960 + Math.cos(a + (i < 6 ? .3 : 0)) * r * 1.2, 586 + Math.sin(a) * r * .6, 40, '#fbf6ea', a); }
    c.save(); c.translate(1560, 300); c.rotate(.4); ell(c, 0, 0, 380, 120); fl(c, '#c8b040'); cap(c, -60, -20, 60, 20, 30, '#e84a3a'); cap(c, -60, 20, 60, -20, 30, '#e84a3a'); c.restore(); return; }
  if (name === 'mittens') { vgrad(c, 0, 0, W, H, [[0, '#1a1210'], [1, '#2a1c14']]); glow(c, 960, 900, 900, GL_AMBER, .5); mittenHand(c, 700, 600, 2.2, -.25, '#e8c440', 1); mittenHand(c, 1220, 600, 2.2, .25, '#e8c440', 1); c.save(); c.scale(-1, 1); c.restore(); return; }
  if (name === 'xmassign') { vgrad(c, 0, 0, W, H, [[0, '#2a2e48'], [1, '#6a5a6a']]); rr(c, 160, 280, 1600, 420, 30); fl(c, '#7a5a3e'); rr(c, 190, 310, 1540, 360, 20); fl(c, '#8e6a4a'); for (let y = 330; y < 660; y += 60) cap(c, 200, y, 1720, y, 3, 'rgba(0,0,0,.15)');
    label(c, 'MERRY CHRISTMAS,', 960, 420, 110, '#f4f2ea', 'center'); label(c, 'HAVEN', 960, 570, 150, '#e8483f', 'center'); snowCap(c, 150, 1770, 280, 40); lightString(c, 120, 260, 1800, 260, 40, t, 30, 1); lightString(c, 120, 740, 1800, 740, -20, t, 30, 1, 2); return; }
  if (name === 'binoculars') { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.arc(700, 540, 430, 0, 7); c.moveTo(1650, 540); c.arc(1220, 540, 430, 0, 7); c.clip(); vgrad(c, 0, 0, W, H, [[0, '#6a6a82'], [.4, '#a49aa6'], [.41, '#e6ecf2'], [1, '#c8d2de']]);
    for (let i = 0; i < 40; i++) snowPine(c, -40 + i * 52, 470 + (i % 3) * 8, 180 + (i % 4) * 40, '#2a3a30', 1); c.fillStyle = 'rgba(20,30,24,.6)'; c.fillRect(0, 430, W, 60);
    const k = clamp((lt - .5) / 2); for (let i = 0; i < 24; i++) { const R = rng(i + 4); if (R() > k * 1.2) continue; paleSmall(c, 300 + i * 60 + R() * 40, 520 + R() * 40, 140 + R() * 30, t, i, { flip: -1 }); } snowfall(c, .6, t, null); c.restore(); return; }
  if (name === 'hollows') { vgrad(c, 0, 0, W, H, [[0, '#a8c8e8'], [.3, '#e8eef6'], [.31, '#f2f5f8'], [1, '#d6e0ea']]); for (let i = 0; i < 30; i++) snowPine(c, 40 + i * 66, 330, 90 + (i % 3) * 30, '#4a6a5a', 1);
    for (let r = 0; r < 6; r++) for (let i = 0; i < 14; i++) { const R = rng(r * 30 + i), x = 100 + i * 130 + (r % 2) * 60 + R() * 30, y = 520 + r * 90, s = .5 + r * .18; ell(c, x, y, 60 * s, 18 * s); c.fillStyle = 'rgba(120,135,165,.45)'; c.fill(); }
    for (let i = 0; i < 60; i++) { const R = rng(i + 90), f = (i % 20) / 20, x = lerp(900 + (Math.floor(i / 20) - 1) * 200, 1100 + (Math.floor(i / 20) - 1) * 60, f), y = lerp(1060, 340, f), s = lerp(1, .3, f); ell(c, x + (i % 2) * 20 * s, y, 20 * s, 8 * s); c.fillStyle = 'rgba(110,125,150,.5)'; c.fill(); } glow(c, 1500, 100, 700, 'rgba(255,240,200,A)', .4); return; }
  if (name === 'star') { vgrad(c, 0, 0, W, H, [[0, '#3a2e26'], [1, '#2a201a']]); glow(c, 960, 540, 800, GL_AMBER, .3); insStar(c, 960, 560, 400, '#f8f3e4', -.05); insStar(c, 960, 560, 400, 'rgba(0,0,0,0)'); c.save(); c.globalAlpha = .12; insStar(c, 970, 575, 400, '#000', -.05); c.restore(); insStar(c, 960, 560, 400, '#f8f3e4', -.05);
    c.save(); c.translate(960, 600); c.rotate(-.05); const txt = 'BROTHER', n = Math.floor(clamp((lt - .3) / 1.6) * txt.length + .999); c.font = '700 96px Poppins'; c.fillStyle = '#4a4a5a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt.slice(0, n), 0, 0); c.restore();
    mittenHand(c, 1460, 860, 1.4, .5, '#e8c440'); return; }
  if (name === 'present' || name === 'present2') { vgrad(c, 0, 0, W, H, [[0, '#2e5a3a'], [.5, '#1e3a2c'], [.51, '#eef2f6'], [1, '#d4dce6']]); for (let i = 0; i < 9; i++) { circ(c, 200 + i * 190, 160 + (i % 3) * 90, 14); fl(c, ['#ff4a3a', '#ffc83a', '#4aa8ff'][i % 3]); glow(c, 200 + i * 190, 160 + (i % 3) * 90, 60, 'rgba(255,220,150,A)', .4); }
    const close = name === 'present2', sc = close ? 1.7 : 1, cx = close ? 900 : 960, cy = close ? 600 : 700; c.save(); c.translate(cx, cy); c.scale(sc, sc);
    rr(c, -240, -170, 480, 300, 10); fl(c, '#e6e0cc'); c.fillStyle = 'rgba(40,40,50,.35)'; for (let k = 0; k < 9; k++) c.fillRect(-220, -150 + k * 30, 120 + (k * 53) % 240, 8); for (let k = 0; k < 9; k++) c.fillRect(20, -150 + k * 30, 80 + (k * 37) % 180, 8); label(c, 'HAVEN DAILY', -140, -130, 26, '#2a2a30');
    for (let k = -4; k <= 4; k++) { ell(c, k * 26, 0, 16, 10); c.lineWidth = 6; c.strokeStyle = '#7a7e86'; c.stroke(); } for (let k = -6; k <= 4; k++) { ell(c, 0, k * 26, 10, 16); c.lineWidth = 6; c.strokeStyle = '#7a7e86'; c.stroke(); }
    c.save(); c.translate(150, 150); c.rotate(.15); rr(c, 0, 0, 220, 110, 10); fl(c, '#f4efe2'); cap(c, -20, -40, 20, 10, 4, '#7a7e86'); c.font = 'italic 700 40px Poppins'; c.fillStyle = 'rgba(120,150,160,.9)'; c.textAlign = 'left'; c.textBaseline = 'middle';
    const n = close ? Math.floor(clamp((lt - .4) / 1.4) * 9 + .999) : 9; c.fillText('For Mitts'.slice(0, n), 16, 56); c.restore(); c.restore(); return; }
  return _drawInsertX(c, name, lt, t, o); };

// ===================================================================== snow on every pine once winter has come; yellow mittens move from Mitts to Theo at the fire
const _pineOrig = pine;
pine = function (c, x, y, h, col) { _pineOrig(c, x, y, h, col); const w = window.WIN || 0; if (w < .3) return; c.save(); c.globalAlpha = clamp((w - .3) * 2);
  for (const [fy, fw] of [[.97, .14], [.62, .26], [.36, .34]]) poly(c, [[x, y - h * fy], [x + h * fw, y - h * (fy - .2)], [x + h * fw * .55, y - h * (fy - .17)], [x, y - h * (fy - .06)], [x - h * fw * .55, y - h * (fy - .17)], [x - h * fw, y - h * (fy - .2)]], SNOW); c.restore(); };
snowPine = function (c, x, y, h, col, snow = 1) { _pineOrig(c, x, y, h, col); if (snow <= 0) return; c.save(); c.globalAlpha = snow; for (const [fy, fw] of [[.97, .14], [.62, .26], [.36, .34]]) poly(c, [[x, y - h * fy], [x + h * fw, y - h * (fy - .2)], [x + h * fw * .55, y - h * (fy - .17)], [x, y - h * (fy - .06)], [x - h * fw * .55, y - h * (fy - .17)], [x - h * fw, y - h * (fy - .2)]], SNOW); c.restore(); };
function mittensGiven(S, t) { const ci = SC.findIndex(s => s.id === 'xcamp'), si = SC.indexOf(S); if (si < ci) return 0; if (si > ci) return 1; return t > wt(S, /Theo puts them on/, 'puts') + .4 ? 1 : 0; }
function theoBare(S, t) { if (S.id === 'xwall') return t > wt(S, /takes off the yellow mittens/, 'takes') + .6; if (S.id === 'xmorn') return t > LN(S, /drops the yellow mittens/).start + 1.2 ? 1 : 0; return 0; }
const _humanX = human;
human = function (c, o) { const S = window.__T != null ? SC_(window.__T) : null; if (!S || !XIDS.includes(S.id) || !(o.kind === 'mitts' || o.kind === 'theo')) return _humanX(c, o);
  const g = mittensGiven(S, window.__T); const L = LOOKS[o.kind], keep = L.hand; if (o.kind === 'mitts' && g) L.hand = LOOKS.mitts.skin || '#f3eee4'; if (o.kind === 'theo' && g && !theoBare(S, window.__T)) L.hand = '#e8c440';
  try { _humanX(c, o); } finally { L.hand = keep; } };

// ===================================================================== SNOW ROAD: the sleigh, Biscuit in the drift, the footprints, the bauble, six days, Ridley's sign
function snT(S) { return S._snT || (S._snT = { dive: LN(S, /dives into a snowdrift/), stop: LN(S, /Mitts stops to breathe/), dig: LN(S, /digs it out with his mitten/), wipe: LN(S, /wipes it clean/), days: LN(S, /For six days/), sixth: LN(S, /sixth afternoon/) }); }
SETX.xsnow = (o, S, set, t) => { const T = snT(S); o.prints = clamp((t - T.stop.start) / 3); o.bauble = t < T.dig.start + 2.2; o.dusk = t > T.days.start ? .35 * sstep(T.days.start, T.days.end, t) * (1 - sstep(T.days.end, T.sixth.start + 1, t)) + (t > T.sixth.start ? .15 : 0) : 0; };
CHOREO.xsnow = (q, S, si, t) => { const T = snT(S), m = charStateRaw(si, 'M', t);
  if (q.id === 'O') { q.x = m.x - 340; q.y = HG - 52; q.pose = 'sit'; q.flip = 1; q.prop = propTin; q.seat = 0; }
  if (q.id === 'M') { if (m.moving || t < T.days.end) q.reachB = [q.x - 60, q.y - 250]; if (win(t, T.dig.start + .6, T.wipe.end)) { q.reachTo = t < T.wipe.start ? [SF_BAUBLE, HG + 20] : [q.x + 90, HG - 300]; if (t > T.wipe.start) q.prop = propBauble; q.lean = t < T.wipe.start ? .25 : 0; } }
  if (q.id === 'T') { q.handsIn = 1; }
  if (q.id === 'B' && win(t, T.dive.start + 1.2, T.dive.end + .8)) { const k = (t - T.dive.start - 1.2); q.pose = k < .6 ? 'run' : 'lie'; q.y = HG + (k > .5 && k < 1.6 ? 40 : 0); q.alpha = k > .6 && k < 1.4 ? .25 : 1; } };
BEFORE.xsnow = (c, S, set, t, list) => { const o = list.find(q => q.id === 'O'); if (o) { drawSled(c, o.x, HG, 1, 1); } };
AFTER.xsnow = (c, S, set, t, list) => { const T = snT(S), o = list.find(q => q.id === 'O'), m = list.find(q => q.id === 'M'), b = list.find(q => q.id === 'B'); if (o) { drawSled(c, o.x, HG, 1, 1); okaforBlankets(c, o); if (m) rope(c, [m.x - 60, m.y - 250], [o.x + 200, HG - 40]); }
  if (b) { const k = t - T.dive.start - 1.2; if (k > .5 && k < 2.4) { snowBank(c, b.x - 150, b.x + 150, HG - 30, 80, 9); if (k > 1.4) { const [hx, hy] = bisHead({ x: b.x, y: HG, s: b.s, flip: b.flip }); for (let i = 0; i < 10; i++) { const R = rng(i); circ(c, hx + (R() - .5) * 60, hy + (R() - .5) * 40, 5 + R() * 6); fl(c, '#fff'); } } } }
  for (const q of list) breath(c, q, t, lineAt(S, t)); };

// ===================================================================== SHOP (Ridley's): the captain goes in first, the lights, the candles, the dog biscuit, the radio
function shT(S) { return S._shT || (S._shT = { inn: LN(S, /goes in first/), box: LN(S, /Theo finds a box/), cand: LN(S, /box of candles/), radio: LN(S, /old radio, with a crank/), wind: LN(S, /winds it up/), stop: LN(S, /Mitts turns it off/), take: LN(S, /Take them/) }); }
SETX.xshop = (o, S, set, t) => { const T = shT(S); o.boxTaken = t > T.take.end; o.boxOpen = t > T.box.start + .5; o.candlesTaken = t > T.cand.start + 1.5; o.biscTaken = t > T.cand.start + 3; o.radioOn = t > T.wind.start + 1 && t < T.stop.start + .3; o.crank = t > T.wind.start && t < T.wind.end ? (t - T.wind.start) * 8 : 0; };
CHOREO.xshop = (q, S, si, t) => { const T = shT(S), G = HG;
  if (q.id === 'C' && t > T.inn.start && t < T.radio.start) q.prop = propFlare;
  if (q.id === 'T') { if (win(t, T.box.start + .4, T.box.end + 4)) { q.pose = 'crouch'; q.reachTo = [SH_BOX, G - 70]; } if (t > T.take.end) q.prop = propBox; }
  if (q.id === 'O' && t > T.cand.start + 1.2) { q.prop = propCandle; if (t < T.cand.start + 1.6) q.reachTo = [1900, G - 300]; }
  if (q.id === 'B' && win(t, T.cand.start + 2.2, T.cand.end + .4)) { q.pose = 'lie'; }
  if (q.id === 'M' && win(t, T.wind.start, T.stop.end + .3) && !q.moving) { q.reachTo = [SH_RADIO + 120, G - 420 + Math.sin((t - T.wind.start) * 8) * 28 * (t < T.wind.end ? 1 : 0)]; } };
AFTER.xshop = (c, S, set, t, list) => { const T = shT(S); SETS.shop.front(c, t, null, { radioOn: t > T.wind.start + 1 && t < T.stop.start + .3, crank: t > T.wind.start && t < T.wind.end ? (t - T.wind.start) * 8 : 0 }); for (const q of list) breath(c, q, t, lineAt(S, t)); };
SETS.shop.front = function (c, t, cam, o) { const G = HG; const [a, b] = SH_COUNTER; rr(c, a, G - 330, b - a, 330, 8); fl(c, '#8a6a4a'); rr(c, a - 10, G - 340, b - a + 20, 26, 6); fl(c, '#6a4a32'); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(a + 20, G - 300, b - a - 40, 6);
  const rx = SH_RADIO; rr(c, rx - 90, G - 470, 180, 130, 16); fl(c, '#3a4a5a'); circ(c, rx - 30, G - 405, 40); fl(c, '#22282e'); rr(c, rx + 20, G - 440, 50, 26, 4); fl(c, o.radioOn ? '#a8e0a0' : '#2a3a2e'); if (o.radioOn) glow(c, rx + 45, G - 427, 60, 'rgba(160,240,170,A)', .5);
  cap(c, rx + 92, G - 420, rx + 120 + Math.cos(o.crank || 0) * 26, G - 420 + Math.sin(o.crank || 0) * 26, 8, '#8a8a90'); cap(c, rx + 40, G - 470, rx + 70, G - 540, 4, '#8a8a90'); };

// ===================================================================== CAMP: a fire among Ridley's wild trees, the dark string of lights, the tin, the mittens, the hum
const PC_FIRE = 860;
SETS.pinecamp = { cx: 900, ground: () => HG, wideX: 1000, wideY: 560, wideZ: .62, spots: { reveal: [900, 560, .62], shadows: [[900, 600]] },
  draw(c, t, cam, o) { const G = HG; layer(c, cam, 0, () => { vgrad(c, -400, -200, W + 800, H + 400, [[0, '#060914'], [.7, '#141c30'], [1, '#232a40']]); const R = rng(2); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.1 + R() * .35})`; c.fillRect(R() * W, R() * 500, 2, 2); } });
    layer(c, cam, .3, () => { const r = visRange(cam, .3); c.fillStyle = '#1a2232'; c.fillRect(r[0] - 200, 700, r[1] - r[0] + 400, 600); tiles(0, 110, r, (n, x) => snowPine(c, x + hash(n) * 40, 720, 380 + hash(n, 2) * 160, '#0e1a16', .5)); });
    layer(c, cam, .6, () => { const r = visRange(cam, .6); tiles(0, 190, r, (n, x) => { if (Math.abs(x - PC_FIRE * .6 - 384) < 500) return; snowPine(c, x + hash(n, 3) * 60, 830, 700 + hash(n, 4) * 260, '#10201a', .6); }); });
    layer(c, cam, 1, () => { vgrad(c, -3200, G - 30, 9400, 700, [[0, '#9aa4c0'], [1, '#5a6480']]); snowBank(c, -3200, 6200, G - 34, 40, 3, '#aab4cc');
      // a log to sit on, the fire, the string of lights on a low branch
      rr(c, 120, G - 70, 560, 60, 30); fl(c, '#4a3426'); snowCap(c, 130, 670, G - 70, 12); rr(c, 1080, G - 70, 560, 60, 30); fl(c, '#4a3426'); snowCap(c, 1090, 1630, G - 70, 12);
      cap(c, 1500, G, 1500, G - 900, 40, '#2a1e16'); cap(c, 1500, G - 640, 1100, G - 700, 16, '#2a1e16'); lightString(c, 1100, G - 690, 1490, G - 640, 30, t, 9, o.lit || 0, 1);
      campfire(c, PC_FIRE, G + 10, .9, t); glow(c, PC_FIRE, G - 80, 900, GL_AMBER, .45); }); } };
function cpT(S) { return S._cpT || (S._cpT = { hang: LN(S, /hangs one string/), tin: LN(S, /opens Benny's tin/), eat: LN(S, /eats his in one bite/), hold: LN(S, /holds up his hands/), look: LN(S, /looks at his mittens/), pull: LN(S, /pulls them off/), puts: wt(S, /Theo puts them on/, 'puts'), hum: LN(S, /starts humming/), sleep: LN(S, /sleeps pressed against Theo/) }); }
SETX.xcamp = (o, S, set, t) => { o.lit = 0; };
CHOREO.xcamp = (q, S, si, t) => { const T = cpT(S), G = HG;
  if (q.id === 'T' && win(t, T.hang.start, T.hang.end + .4)) { q.pose = 'stand'; q.reachTo = [1300, G - 660]; }
  if (q.id === 'O' && win(t, T.tin.start, T.eat.end + 2)) q.prop = propTin;
  if (q.id === 'M') { if (win(t, T.hold.start, T.hold.end + .6)) { q.reachTo = [q.x + 120, G - 460]; q.reachB = [q.x + 160, G - 430]; } if (t > T.pull.start + 1 && t < T.puts) q.prop = propMittens; if (win(t, T.pull.start + 2.6, T.puts + .2) && !q.moving) q.reachTo = [q.x + 200, G - 300]; }
  if (q.id === 'T') { if (win(t, T.pull.start + 2.8, T.puts + .4)) q.reachTo = [q.x - 130, G - 300]; if (t < T.puts && win(t, LN(S, /Theo is holding his hands/).start, LN(S, /Theo is holding his hands/).end + 1)) { q.reachTo = [PC_FIRE + 90, G - 220]; q.reachB = [PC_FIRE + 60, G - 200]; } }
  if (q.id === 'B' && t > T.sleep.start) { q.x = 1110; q.pose = 'lie'; q.flip = 1; }
  if (q.id === 'M' && t > T.sleep.start) q.face = { eye: 'shut', mouth: 'flat' }; if (q.id === 'T' && t > T.sleep.start) q.face = { eye: 'shut', mouth: 'smile' }; };
BEFORE.xcamp = (c, S, set, t, list) => { const T = cpT(S); if (t > T.hum.start) { const k = clamp((t - T.hum.start) / 6) * (t > LN(S, /stops, all at once/).start + 1.5 ? 0 : 1); for (let i = 0; i < 18; i++) { const R = rng(i + 3), x = 2400 + i * 90 + R() * 40; c.save(); c.globalAlpha = k * .5; paleFig(c, { x, y: HG - 120 - R() * 30, s: 200, t, shade: true, seed: i, flip: -1, face: { eye: 'normal', mouth: 'open' } }); c.restore(); } } };
AFTER.xcamp = (c, S, set, t, list) => { const o = list.find(q => q.id === 'O'); if (o) okaforBlankets(c, o); for (const q of list) breath(c, q, t, lineAt(S, t)); };

// ===================================================================== RAILCAR: lifting the sleigh on, the white valley, the Returned walking beside the line, Tomas, "Ines"
function rlT(S) { return S._rlT || (S._rlT = { lift: LN(S, /lift the sleigh onto the back/), roll: LN(S, /starts to roll/), open: LN(S, /trees open up/), pass: LN(S, /rattles past them/), front: LN(S, /At the front of the line/), ines: S.lines.find(l => l.w === 'X' && /^Ines/.test(l.t)) || LN(S, /Ines/), past: LN(S, /railcar is past them/), harder: LN(S, /pumps harder/) }); }
function xrailSpeed(S, t) { const T = rlT(S); if (t < T.roll.start) return 0; let v = 700 * sstep(T.roll.start, T.roll.start + 4, t); v *= 1 - .8 * sstep(T.pass.start - 2, T.pass.start, t) * (1 - sstep(T.past.start, T.past.start + 2, t)); v += 400 * sstep(T.harder.start, T.harder.end, t); return v; }
const XRD = {}; function xrailDist(S, t) { let a = XRD[S.id]; if (!a) { a = XRD[S.id] = []; let d = 0; for (let tt = S.start; tt <= S.start + S.dur + .1; tt += .05) { a.push(d); d += xrailSpeed(S, tt) * .05; } } const i = (t - S.start) / .05, i0 = clamp(Math.floor(i), 0, a.length - 2); return lerp(a[i0], a[i0 + 1], clamp(i - i0)); }
function returnedLine(S, t, dist) { const T = rlT(S), u0 = xrailDist(S, T.open.start + 2) + 2600, out = []; for (let i = 0; i < 70; i++) { const u = u0 - i * 120 + (t - S.start) * 34, x = u - dist * .8; out.push({ x, i }); } return out; }
SETX.xrail = (o, S, set, t) => { if (set !== 'rail') return; const T = rlT(S); o.dist = xrailDist(S, t); o.speedV = xrailSpeed(S, t); o.forestEnd = xrailDist(S, T.open.start + 1.5) + 1200; o.pump = t * (xrailSpeed(S, t) > 50 ? 3.4 : 0); o.tod = 'day';
  o.xmasAfter = (c, tt, cam, oo) => { const r2 = visRange(cam, .2), r4 = visRange(cam, .45); const gold = u => sstep(oo.forestEnd - 600, oo.forestEnd + 1600, u);
    layer(c, cam, .2, () => { c.save(); c.globalAlpha = .9; c.fillStyle = SNOW; c.fillRect(r2[0] - 200, 712, r2[1] - r2[0] + 400, 400); c.restore(); });
    layer(c, cam, .45, () => { c.save(); c.globalAlpha = .9; c.fillStyle = SNOW2; c.fillRect(r4[0] - 200, 812, r4[1] - r4[0] + 400, 400); c.restore(); });
    if (false) layer(c, cam, .8, () => { const k = clamp((tt - T.open.start - 1) / 2); for (const p of returnedLine(S, tt, oo.dist)) { if (p.x < cam.x * .8 + 192 - 1500 || p.x > cam.x * .8 + 192 + 1500) continue; const rc = 860 * .8 + 192 * 0, look = tt > T.pass.start ? (p.x > 690 ? -1 : 1) : 1, big = p.i === 0;
      c.save(); c.globalAlpha = k; paleFig(c, { x: p.x, y: 900, s: big ? 440 : 380, t: tt, pose: 'walk', ph: tt * 4 + p.i, seed: p.i + 11, flip: tt > T.pass.start ? look : 1, top: big ? ['#d8702a', '#b85a20'] : undefined, face: { eye: 'normal', mouth: 'flat', look: [0, 0] } });
        snowHat(c, p.x, 900, big ? 440 : 380, tt > T.pass.start ? look : 1); if (big) { const s = 440, f = tt > T.pass.start ? look : 1, hx = p.x + f * .1 * s, hy = 900 - .57 * s; c.fillStyle = '#a8442a'; ell(c, hx + f * .02 * s, hy + .185 * s, .085 * s, .05 * s, -.35 * f); c.fill(); circ(c, hx + f * .02 * s, hy + .17 * s, 4); fl(c, SNOW); } c.restore(); } }); };
};
CHOREO.xrail = (q, S, si, t) => { const T = rlT(S), G = HG, lift = clamp((t - T.lift.start - .8) / 1.6);
  if (q.id === 'O') { q.x = 760; q.pose = 'sit'; q.flip = 1; q.seat = 0; q.y = lerp(G, G - 110, eio(lift)) - 40; }
  if (q.id === 'B') { q.x = 800; q.pose = 'sit'; q.flip = 1; q.y = lerp(G, G - 110, eio(lift)) - 150; q.s = SZ.B * .85; }
  if ((q.id === 'M' || q.id === 'T') && win(t, T.lift.start + .3, T.lift.start + 2.6)) { q.noPump = true; q.reachTo = [q.id === 'M' ? 620 : 900, lerp(G - 60, G - 170, eio(lift))]; }
  if (q.id === 'C') { q.face = Object.assign({}, q.face || {}, win(t, T.front.start, T.past.start) ? { eye: 'half', mouth: 'flat', look: [1, 0] } : {}); } };
BEFORE.xrail = (c, S, set, t, list) => { const o = list.find(q => q.id === 'O'); if (o) drawSled(c, o.x, o.y + 40, .8, 1); };
AFTER.xrail = (c, S, set, t, list) => { const o = list.find(q => q.id === 'O'); if (o) { drawSled(c, o.x, o.y + 40, .8, 1); okaforBlankets(c, o); } for (const q of list) breath(c, q, t, lineAt(S, t)); };
Object.assign(FORM, { rail: FORM.rail || {} });

const _railcarX = railcar;
railcar = function (c, x, G, o) { const S = window.__T != null ? SC_(window.__T) : null; if (S && S.id === 'xrail') { const r = visRange(window.CURCAM || { x: 960, y: 540, z: 1 }, 1); c.save(); c.globalAlpha = .92; vgrad(c, r[0] - 300, G - 34, r[1] - r[0] + 600, 500, [[0, SNOW], [1, SNOWSH]]); c.restore(); cap(c, r[0] - 300, G + 10, r[1] + 300, G + 10, 10, '#6a6a74'); drawReturnedLine(c, S, window.__T); } return _railcarX(c, x, G, o); };
function drawReturnedLine(c, S, tt) { const T = rlT(S); if (tt < T.open.start) return; const dist = xrailDist(S, tt), k = clamp((tt - T.open.start - 1) / 2), tf = T.ines.start + .4, to = T.open.start + 1.5, walk = tf - S.start, u0 = xrailDist(S, tf) + RAIL_X + 1000 - walk * 34, sp = Math.max(110, (xrailDist(S, tf) - xrailDist(S, to) + 1400) / 69), cx = (window.CURCAM || { x: 960 }).x;
  for (let i = 69; i >= 0; i--) { const x = u0 - i * sp + (tt - S.start) * 34 - dist; if (x < cx - 1500 || x > cx + 1500) continue; const big = i === 0, s = big ? 430 : 370, look = tt > T.pass.start - 1 ? (x > RAIL_X + 560 ? -1 : 1) : 1, y = 905;
    c.save(); c.globalAlpha = k; paleFig(c, { x, y, s, t: tt, pose: 'walk', ph: tt * 4 + i * 1.7, seed: i + 11, flip: look, top: big ? ['#d8702a', '#b85a20'] : undefined, face: { eye: 'normal', mouth: 'flat', look: [0, 0] } }); snowHat(c, x, y, s, look);
    if (big) { const hx = x + look * .1 * s, hy = y - .57 * s; c.fillStyle = '#a8442a'; ell(c, hx + look * .02 * s, hy + .185 * s, .085 * s, .05 * s, -.35 * look); c.fill(); for (let j = 0; j < 5; j++) { circ(c, hx + look * (.0 + j * .02) * s, hy + (.16 + (j % 2) * .03) * s, 3); fl(c, SNOW); } } c.restore(); } }

// ===================================================================== HAVEN'S CHRISTMAS: the tree, lights, the kitchen hut, the stars table, the generator, candles, kids
const TREE_X = 1450, TREE_H = 1250, TREE_W = 380, XHUT_X = -500, TABLE_X = 2050, GEN_X = 2780, LADDER_X = 1010;
function xTree(c, t, o) { const x = TREE_X, G = HG, h = TREE_H, w = TREE_W; cap(c, x, G, x, G - 140, 60, '#4a3022');
  for (let k = 0; k < 5; k++) { const y0 = G - 120 - k * (h - 160) / 5, ww = w * (1 - k * .17), hh = (h - 120) / 5 * 1.45; poly(c, [[x - ww, y0], [x + ww, y0], [x, y0 - hh]], mix('#24543a', '#1a3a2a', k / 5)); c.save(); c.globalAlpha = .9; poly(c, [[x - ww, y0], [x - ww * .55, y0 - 22], [x, y0 - 10], [x + ww * .5, y0 - 24], [x + ww, y0]], SNOW); c.restore(); }
  // paper chains (red/white loops) and tin stars
  for (let k = 0; k < 4; k++) { const y = G - 260 - k * 230, ww = w * (.95 - k * .2); for (let i = 0; i < 12; i++) { const u = i / 11, px = x - ww + u * ww * 2, py = y - Math.sin(u * Math.PI) * 30; ell(c, px, py, 12, 8); c.lineWidth = 5; c.strokeStyle = i % 2 ? '#f4f0e6' : '#d0302a'; c.stroke(); } }
  for (let i = 0; i < 26; i++) { const R = rng(i + 61), k = R(), y = G - 180 - k * (h - 300), ww = w * (1 - k * .85) * .9, px = x + (R() * 2 - 1) * ww; insStar(c, px, y, 16, '#c8ccd4', R() * 2); insStar(c, px - 2, y - 2, 9, '#eef0f4', R() * 2); }
  // the lights (Haven's own, and Ridley's string at the very top)
  const on = o.treeLights != null ? o.treeLights : 1; for (let i = 0; i < 44; i++) { const R = rng(i + 7), k = .05 + R() * .78, y = G - 160 - k * (h - 260), ww = w * (1 - k * .9) * .92, px = x + (R() * 2 - 1) * ww, col = ['#ff4a3a', '#ffc83a', '#ffe8a0', '#46d46a'][i % 4], tw = on * (.7 + .3 * Math.sin(t * 2 + i));
    circ(c, px, y, 6); fl(c, on > .1 ? col : '#4a4a40'); if (on > .1) glow(c, px, y, 30, 'rgba(255,220,140,A)', .5 * tw); }
  if (o.topLights) for (let i = 0; i < 14; i++) { const k = .82 + (i / 14) * .12, y = G - 160 - k * (h - 260), ww = w * (1 - k * .9), px = x + Math.sin(i * 2.4) * ww, col = ['#ff4a3a', '#46d46a', '#ffc83a', '#4aa8ff'][i % 4]; ell(c, px, y, 6, 9); fl(c, o.topLights > .1 ? col : '#3a3a3e'); if (o.topLights > .1) glow(c, px, y, 46, col === '#4aa8ff' ? 'rgba(90,170,255,A)' : col === '#46d46a' ? 'rgba(80,230,110,A)' : 'rgba(255,170,80,A)', .7 * o.topLights); }
  insStar(c, x, G - h + 10, 46, '#f2c230'); glow(c, x, G - h + 10, 160, GL_AMBER, .5);
  if (o.bauble) { cap(c, TREE_X - 300, G - 330, TREE_X - 300, G - 300, 2, '#c8b040'); circ(c, TREE_X - 300, G - 285, 16); fl(c, '#d02a2a'); circ(c, TREE_X - 305, G - 290, 5); fl(c, 'rgba(255,255,255,.7)'); }
  if (o.present) { const px = TREE_X + 60, py = G + 10; rr(c, px - 70, py - 90, 140, 90, 6); fl(c, '#e6e0cc'); c.fillStyle = 'rgba(40,40,50,.3)'; for (let k = 0; k < 5; k++) c.fillRect(px - 60, py - 80 + k * 16, 50 + (k * 23) % 60, 5); cap(c, px, py - 90, px, py, 6, '#7a7e86'); cap(c, px - 70, py - 45, px + 70, py - 45, 6, '#7a7e86'); rr(c, px + 50, py - 40, 50, 26, 4); fl(c, '#f4efe2'); }
  if (o.ladder) { const top = G - 920; cap(c, LADDER_X - 40, G, LADDER_X + 120, top, 10, '#8a7058'); cap(c, LADDER_X + 40, G, LADDER_X + 200, top, 10, '#8a7058'); for (let k = 1; k < 12; k++) { const u = k / 12; cap(c, LADDER_X - 40 + 160 * u, G - (G - top) * u, LADDER_X + 40 + 160 * u, G - (G - top) * u, 7, '#8a7058'); } } }
function kitchenHut(c, t, o) { const x = XHUT_X, G = HG; rr(c, x - 420, G - 560, 840, 560, 8); fl(c, '#8a7a6a'); poly(c, [[x - 470, G - 560], [x + 470, G - 560], [x + 400, G - 660], [x - 400, G - 660]], '#5a3a30'); snowCap(c, x - 470, x + 470, G - 600, 30);
  rr(c, x - 340, G - 480, 680, 70, 6); fl(c, '#c8302a'); label(c, 'KITCHEN', x, G - 444, 40, '#fff', 'center'); for (let k = 0; k < 3; k++) { rr(c, x - 330 + k * 230, G - 380, 200, 200, 10); fl(c, '#3a3a40'); rr(c, x - 310 + k * 230, G - 360, 160, 120, 8); fl(c, o.ovens ? '#e8902a' : '#2a2a2e'); if (o.ovens) { glow(c, x - 230 + k * 230, G - 300, 160, GL_AMBER, .4); ell(c, x - 230 + k * 230, G - 280, 50, 14); fl(c, '#c88a4a'); } }
  rr(c, x - 420, G - 160, 840, 160, 6); fl(c, '#6a5a4a'); if (o.ovens) for (let i = 0; i < 6; i++) { const R = rng(i + Math.floor(t * 2)); c.save(); c.globalAlpha = .25; circ(c, x - 300 + i * 120, G - 600 - ((t * 30 + i * 40) % 160), 20 + R() * 20); fl(c, '#f4f4f4'); c.restore(); }
  lightString(c, x - 470, G - 560, x + 470, G - 560, 16, t, 14, 1, 3); }
function starTable(c, t, o) { const x = TABLE_X, G = HG; rr(c, x - 300, G - 250, 600, 30, 6); fl(c, '#8a6a4a'); cap(c, x - 260, G - 220, x - 260, G, 14, '#6a4a32'); cap(c, x + 260, G - 220, x + 260, G, 14, '#6a4a32');
  for (let i = 0; i < 7; i++) { const R = rng(i + 40); insStar(c, x - 240 + i * 75, G - 262, 20, '#f6f0d8', R()); } [[x - 420, 1], [x + 430, -1], [x + 160, -1]].forEach(([kx, f], i) => folk(c, kx, G, 300, i + 2, t, 'stand', f)); }
function generator(c, t, o) { const x = GEN_X, G = HG; rr(c, x - 150, G - 220, 300, 220, 14); fl(c, '#c8a030'); rr(c, x - 120, G - 190, 120, 80, 8); fl(c, '#3a3a40'); label(c, 'GEN', x + 60, G - 150, 34, '#3a3a40', 'center'); snowCap(c, x - 150, x + 150, G - 220, 14); c.strokeStyle = '#1e2a22'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 150, G - 60); c.quadraticCurveTo(x - 700, G + 40, TREE_X + 40, G - 30); c.stroke(); }
function candleCrowd(c, t, o) { // the residents around the tree in the far half of the field (layer .6), each with a candle
  const n = 46; for (let i = 0; i < n; i++) { const R = rng(i + 300), row = i % 2, x = -600 + (i / n) * 4300 + R() * 60, y = 846 + row * 14, s = 220 + row * 16 + R() * 20, back = o.backAway ? o.backAway * 140 * (x > 1500 ? 1 : -1) * 0 : 0;
    folk(c, x, y + (o.backAway || 0) * -20, s, i, t, 'stand', R() < .5 ? 1 : -1); const out = o.candlesOut ? clamp(o.candlesOut * 70 - (i * 37 % 70)) : 0; const hx = x + 30, hy = y - s * .5;
    if (o.candles && out < 1) { rr(c, hx - 4, hy - 20, 8, 22, 2); fl(c, '#f4ead0'); ell(c, hx, hy - 26, 4, 9); fl(c, '#ffd27a'); glow(c, hx, hy - 26, 50, GL_AMBER, .6 * (1 - out)); } } }
function xmasFieldOpts(o, xm, night) { o.night = night; o.xmas = xm; const prev = o.xmasAfter;
  o.xmasAfter = (c, t, cam, oo) => { if (prev) prev(c, t, cam, oo);
    layer(c, cam, .35, () => { lightString(c, -600, 300, 900, 300, 10, t, 30, 1, 0); lightString(c, 900, 300, 2400, 300, 10, t, 30, 1, 1); lightString(c, 2400, 300, 3200, 300, 10, t, 16, 1, 2);
      for (let k = 0; k < 9; k++) { const wx = -400 + k * 400; rr(c, wx, 640, 150, 80, 6); fl(c, '#3a3f52'); rr(c, wx + 8, 648, 134, 64, 4); fl(c, night ? '#ffd890' : '#a8bccc'); cap(c, wx + 75, 648, wx + 75, 712, 4, '#3a3f52'); if (oo.stars) for (let j = 0; j < Math.min(3, Math.floor(oo.stars * 3 * 9 - k * 3 + 3)); j++) insStar(c, wx + 32 + j * 43, 680, 17, '#f6f0d8', j); }
      if (oo.guards) for (let k = 0; k < 6; k++) { const gx = 1700 + k * 220; folk(c, gx, 302, 150, k + 3, t, 'stand', -1); if (oo.candles) { glow(c, gx + 20, 230, 30, GL_AMBER, .6); } } });
    layer(c, cam, .6, () => { if (oo.crowdCandles) candleCrowd(c, t, oo);
      if (oo.drum) { const dx = 2900; rr(c, dx - 60, 780, 120, 80, 8); fl(c, '#5a5e66'); campfire(c, dx, 790, .35, t); for (let i = 0; i < 2; i++) folk(c, dx - 150 + i * 300, 846, 240, i + 8, t, 'stand', i ? -1 : 1); }
      if (oo.snowballs) { for (let i = 0; i < 4; i++) { const kx = -300 + i * 320 + Math.sin(t * .7 + i) * 60; folk(c, kx, 846, 200, i + 20, t, i % 2 ? 'run' : 'stand', i % 2 ? 1 : -1); const p = ((t * .8 + i * .37) % 1); circ(c, kx + 40 + p * 260, 700 - Math.sin(p * Math.PI) * 120, 9); fl(c, '#fff'); } } });
    layer(c, cam, 1, () => { if (oo.hut) kitchenHut(c, t, oo); if (oo.table) starTable(c, t, oo); if (oo.gen) generator(c, t, oo); if (oo.prints) bareFootprints(c, -900, TREE_X - 150, HG + 50, oo.prints); if (oo.mittensOnSnow != null) { for (const dx of [0, 46]) { rr(c, oo.mittensOnSnow + dx, HG + 30, 40, 26, 12); fl(c, '#e8c440'); } }
      xTree(c, t, oo); }); };
  return o; }

// ===================================================================== THE STADIUM in the snow: lights on the bus wall, the sign over the gate
function stadiumXmas(o, k) { o.xmasAfter = (c, t, cam, oo) => layer(c, cam, 1, () => { const G = HG; for (const bx of [990, 1250, 1610, 2000, 2360]) { snowCap(c, bx, bx + 360, G - 260, 16); lightString(c, bx, G - 262, bx + 360, G - 262, 10, t, 9, k, bx % 3); }
    for (const [x, w] of [[-1100, 400], [-680, 400], [-260, 400], [160, 400], [580, 400], [2730, 400], [3150, 400], [3570, 400], [3990, 400]]) { snowCap(c, x, x + w, G - 130, 12); lightString(c, x, G - 132, x + w, G - 132, 8, t, 8, k, x % 4); }
    cap(c, 1480, G - 300, 1480, G - 560, 12, '#5a4030'); cap(c, 1700, G - 300, 1700, G - 560, 12, '#5a4030'); rr(c, 1380, G - 660, 420, 130, 10); fl(c, '#7a5a3e'); label(c, 'MERRY CHRISTMAS,', 1590, G - 618, 30, '#f4f2ea', 'center'); label(c, 'HAVEN', 1590, G - 572, 44, '#e8483f', 'center'); snowCap(c, 1376, 1804, G - 660, 16); lightString(c, 1370, G - 666, 1810, G - 666, 12, t, 10, k, 1); }); return o; }

// ===================================================================== the wall in daylight / dusk (Christmas Eve afternoon, Christmas morning)
const _wallDraw = SETS.wall.draw;
SETS.wall.draw = function (c, t, cam, o) { return _wallDraw.call(this, c, t, cam, o.day == null ? o : Object.assign({}, o, { crowd: 0, flood: 0, lights: o.lights != null ? o.lights : 1 })); };

// ===================================================================== EVE: the field with the carol, then the wall
Object.assign(FORM, { field: { M: [620, 'stand'], B: [380, 'stand'], T: [950, 'stand'], O: [1300, 'stand', -1], P: [1800, 'stand', -1], K: [2150, 'stand', -1], C: [3050, 'stand', -1] },
  wall: { M: [-1100, 'stand'], B: [-1250, 'stand'], T: [-1400, 'stand'], C: [1800, 'stand', 1], O: [-1300, 'off'], P: [-1300, 'off'], K: [-1300, 'off'] } });
SETX.eve = (o, S, set, t) => { if (set === 'field') { xmasFieldOpts(o, 1, 1); o.crowdCandles = 1; o.candles = 1; o.guards = 1; return; } o.crowd = 1; o.sing = 1; o.lookUp = 1; o.flood = 1; o.tomas = 1; };

// ===================================================================== ARRIVE: Haven shining at dusk, the gate, Marlow in a Santa hat, the kids, Doctor Pell, inside
function arT(S) { return S._arT || (S._arT = { lights: LN(S, /Christmas lights along the top/), stand: LN(S, /stands up in her sleigh/), gate: LN(S, /The gate opens/), kids: LN(S, /Behind him come the kids/), hug: LN(S, /gives her a hug/), inside: LN(S, /come inside/), last: LN(S, /walks through the gate last/), clang: LN(S, /gate closes behind her/) }); }
SETX.xarrive = (o, S, set, t) => { const T = arT(S); o.tod = 'dusk'; stadiumXmas(o, clamp((t - S.start) / 1.5)); o.gate = clamp((t - T.gate.start) / 1.2) * (1 - clamp((t - wt(S, /closes behind her/, 'Clang') + .8) / .6)); };
DOORS.xarrive = S => { const T = arT(S), ev = {}; ev.K = [[T.gate.start + .5, 'out']]; ev.P = [[T.kids.start + 1.4, 'out']];
  for (const id of ['P', 'O', 'K', 'M', 'B', 'T', 'C']) { const te = segEnd(S, id, 1565); if (te < 1e8) (ev[id] = ev[id] || []).push([te - .2, 'in']); } return { x: 1565, rise: 0, ev }; };
CHOREO.xarrive = (q, S, si, t) => { const T = arT(S), G = HG;
  if (q.id === 'O' && t < T.hug.start + .3) { q.x = 930; q.pose = t > T.stand.start + .4 ? 'stand' : 'sit'; q.seat = 0; q.y = G - 40; q.flip = 1; }
  if (q.id === 'O' && win(t, T.hug.start + 2, T.hug.end + 1)) q.reachTo = [1300, G - 330];
  if (q.id === 'P' && win(t, T.hug.start + 2.2, T.hug.end + 1)) q.reachTo = [1100, G - 330];
  if (q.id === 'M' && t < T.hug.start) q.reachTo = [q.x + 160, G - 120];
  if (q.id === 'C' && win(t, T.last.start + 2, T.clang.start)) { q.flip = -1; q.face = { eye: 'half', mouth: 'flat', look: [-1, .2] }; } };
BEFORE.xarrive = (c, S, set, t, list) => { const T = arT(S); drawSled(c, 930, HG, 1, 1); const kk = clamp((t - T.kids.start) / 2.5) * (1 - clamp((t - T.inside.start - 1) / 1.5)); for (let i = 0; i < 4; i++) { if (kk <= 0) break; const x = 1565 + 120 + i * 130 * kk; c.save(); c.globalAlpha = clamp(kk * 2); folk(c, x, HG - 30, 290, i + 3, t, kk < 1 ? 'walk' : 'stand', -1); c.restore(); } };
AFTER.xarrive = (c, S, set, t, list) => { const T = arT(S), k = list.find(q => q.id === 'K'); if (k) santaHat(c, k); const p = list.find(q => q.id === 'P'); if (p) glasses(c, p, t > T.kids.start); for (const q of list) breath(c, q, t, lineAt(S, t)); };
function headOf(q) { const f = q.flip || 1; return [q.x + f * .02 * q.s, q.y - (q.pose === 'sit' ? .58 : .86) * q.s, f]; }
function santaHat(c, q) { const [hx, hy, f] = headOf(q), s = q.s; c.save(); c.translate(hx, hy - .1 * s); c.scale(f, 1); c.globalAlpha = q.alpha != null ? q.alpha : 1; poly(c, [[-.16 * s, .02 * s], [.16 * s, .02 * s], [-.02 * s, -.2 * s], [-.24 * s, -.12 * s]], '#c8302a'); circ(c, -.25 * s, -.12 * s, .04 * s); fl(c, '#fff'); rr(c, -.18 * s, -.01 * s, .36 * s, .07 * s, .03 * s); fl(c, '#f4f0ea'); c.restore(); }
const _charStateCoat = charState; charState = function (si, id, t) { const q = _charStateCoat(si, id, t); if (q && id === 'P' && XIDS.includes(SC[si].id)) q.top = ['#4a4252', '#3a3442']; return q; };
function glasses(c, q, snowy) { const [hx, hy, f] = headOf(q), s = q.s; c.save(); c.translate(hx + f * .11 * s, hy + .03 * s); c.lineWidth = .012 * s; c.strokeStyle = '#2a2a30'; circ(c, 0, 0, .045 * s); c.stroke(); if (snowy) { circ(c, -.01 * s, -.02 * s, .01 * s); fl(c, '#fff'); circ(c, .015 * s, .015 * s, .008 * s); fl(c, '#fff'); } c.restore(); }

// ===================================================================== FIELD: the tree, the bauble, Theo round the tree, Pell decides
function fdT(S) { return S._fdT || (S._fdT = { bauble: LN(S, /takes the red glass bauble/), round: LN(S, /walks all the way round the tree/), clap: LN(S, /claps his hands/), wall: LN(S, /looking at the wall/) }); }
SETX.xfield = (o, S, set, t) => { const T = fdT(S); xmasFieldOpts(o, 1, .55); o.bauble = t > T.bauble.start + 2.4; o.drum = 1; o.snowballs = 1; o.crowd = 1; };
CHOREO.xfield = (q, S, si, t) => { const T = fdT(S), G = HG;
  if (q.id === 'M' && win(t, T.bauble.start + 1.2, T.bauble.end + .4) && !q.moving) { q.reachTo = [TREE_X - 300, G - 320]; } if (q.id === 'M' && t > T.bauble.start && t < T.bauble.start + 2.4) q.prop = propBauble;
  if (q.id === 'T' && win(t, T.round.start, T.round.end + 2)) { q.face = { eye: 'wide', mouth: 'open', look: [0, -1] }; const rx = q.x; if (rx < TREE_X + 260) { q.y = G - 40; q.s = SZ.T * .95; q.hidden = rx < TREE_X + 120 && rx > TREE_X - 120; } }
  if (q.id === 'K' && win(t, T.clap.start + .3, T.clap.start + 1.2)) { q.reachTo = [q.x - 60, G - 330]; q.reachB = [q.x - 50, G - 330]; }
  if (q.id === 'T' && t > T.wall.start) q.face = { eye: 'half', mouth: 'flat', look: [1, -.6] }; };
AFTER.xfield = (c, S, set, t, list) => { const k = list.find(q => q.id === 'K'); if (k) santaHat(c, k); const p = list.find(q => q.id === 'P'); if (p) glasses(c, p); for (const q of list) breath(c, q, t, lineAt(S, t)); };

// ===================================================================== PREP (Christmas Eve day): kitchen, stars, the tree lights, then the wall at dusk
function ppT(S) { return S._ppT || (S._ppT = { noon: LN(S, /pies in every oven/), stars: LN(S, /cutting paper stars/), stick: LN(S, /stick them on every window/), climb: LN(S, /climbs the tree with a ladder/), on: LN(S, /connects them to the generator/), wall: LN(S, /spends the whole day up on the wall/), pie: LN(S, /hot pie wrapped/), snow: LN(S, /snow starts again/), bino: LN(S, /lifts her binoculars/) }); }
Object.assign(FORM, { wall: FORM.wall });
SETX.xprep = (o, S, set, t) => { const T = ppT(S); if (set === 'wall') { o.day = lerp(.7, .25, clamp((t - T.wall.start) / (S.start + S.dur - T.wall.start))); o.lights = t > T.snow.start ? 1 : 0; o.fieldGlow = .6; return; }
  xmasFieldOpts(o, 1, 0); o.hut = 1; o.ovens = t > T.noon.start - .5; o.table = 1; o.stars = clamp((t - T.stick.start) / 3); o.ladder = 1; o.gen = 1; o.topLights = t > wt(S, /And the old lights/, 'light') ? 1 : 0; o.snowballs = 1; };
CHOREO.xprep = (q, S, si, t) => { const T = ppT(S), G = HG, set = setAt(S, t);
  if (set === 'field') { if (q.id === 'O') { q.prop = propPot; if (!q.moving) q.reachTo = [XHUT_X + 300, G - 330 + Math.sin(t * 4) * 12]; }
    if (q.id === 'T' && t < T.climb.start) { q.pose = 'sit'; q.seat = 0; q.prop = propStar; }
    if (q.id === 'M') { const te = segEnd(S, 'M', LADDER_X); if (te < 1e8) climbLadder(q, te + .2, 2.2); if (t > T.on.start - 1 && t < T.on.start + .5 && q.y < G - 200) q.reachB = [LADDER_X + 260, q.y - 330]; }
    if (q.id === 'T' && win(t, T.climb.start + 3.6, T.on.start)) { q.reachTo = [LADDER_X + 60, G - 600]; q.prop = propBox; }
    if (q.id === 'K' && win(t, T.on.start, T.on.end)) q.reachTo = [GEN_X - 100, G - 160]; }
  if (set === 'wall') { if (q.id === 'C') { q.flip = 1; if (t > T.bino.start + .4) { q.prop = propBinoc; q.reachTo = [q.x + 80, G - 470]; q.reachB = [q.x + 70, G - 460]; } } if (q.id === 'M') q.prop = propPie; } };
function climbLadder(q, t0, dur) { if (q._t == null) q._t = window.__T; const k = clamp((window.__T - t0) / dur); if (window.__T < t0) return; const top = .62; q.x = LADDER_X + 30 + 160 * top * eio(k); q.y = HG - (HG - (HG - 920)) * top * eio(k); q.pose = k < 1 ? 'walk' : 'stand'; q.ph = k * 12; q.flip = 1; q.reachTo = [q.x + 70, q.y - 420]; }
AFTER.xprep = (c, S, set, t, list) => { if (setAt(S, t) === 'field') { const k = list.find(q => q.id === 'K'); if (k) santaHat(c, k); } for (const q of list) breath(c, q, t, lineAt(S, t)); };

// ===================================================================== CAROL: candles, Mrs. Okafor conducts, the song sung back, the candles go out
function caT(S) { return S._caT || (S._caT = { sing: LN(S, /And Haven sings/), ends: LN(S, /Then the song ends/), back: LN(S, /the song begins again/), drop: LN(S, /drops her candle/), out: LN(S, /candles go out, one by one/) }); }
SETX.xcarol = (o, S, set, t) => { const T = caT(S); xmasFieldOpts(o, 1, 1); o.crowdCandles = 1; o.candles = 1; o.guards = 1; o.candlesOut = clamp((t - T.out.start) / 5); o.backAway = clamp((t - T.out.start) / 4); };
CHOREO.xcarol = (q, S, si, t) => { const T = caT(S), G = HG, singing = win(t, T.sing.start, T.ends.start + .5);
  if (q.id !== 'B' && q.id !== 'O' && t < T.drop.start + 99) q.prop = (t > T.out.start + (q.x % 700) / 300) ? null : propCandle;
  if (q.id === 'O') { if (t < T.drop.start) q.prop = propCandle; if (win(t, T.sing.start - 2, T.ends.start)) { q.reachTo = [q.x - 140 + Math.sin(t * 2.4) * 40, G - 420 + Math.cos(t * 2.4) * 40]; } if (t > T.back.start) q.face = { eye: 'wide', raise: .8, mouth: 'open' }; }
  if (singing && q.id !== 'B') q.face = { eye: 'happy', mouth: 'open' };
  if (q.id === 'B' && win(t, LN(S, /Biscuit howls/).start + .5, LN(S, /Biscuit howls/).end + .6)) q.pose = 'growl';
  if (t > T.back.start + .5 && q.id !== 'B' && q.id !== 'O') q.face = { eye: 'wide', mouth: 'flat', look: [1, -.2] }; };
AFTER.xcarol = (c, S, set, t, list) => { const T = caT(S); const k = list.find(q => q.id === 'K'); if (k) santaHat(c, k); const p = list.find(q => q.id === 'P'); if (p) glasses(c, p);
  if (t > T.drop.start + .6) { const o = list.find(q => q.id === 'O'); if (o) { c.save(); c.translate(o.x + 60, HG - 6); c.rotate(1.4); rr(c, -6, -36, 12, 40, 3); fl(c, '#f4ead0'); c.restore(); } }
  for (const q of list) { if (q.prop === propCandle) { const h = HANDW[q.id]; } } for (const q of list) breath(c, q, t, lineAt(S, t)); };

// ===================================================================== WALL: up the stairs, the Returned in rows, the knock, "Ines", Theo sings, they sit down
function wlT(S) { return S._wlT || (S._wlT = { knock: LN(S, /somebody knocks/), ines: LN(S, /It's Christmas, Ines/), answer: LN(S, /She said it/), turn: LN(S, /every face down there turns/), copy: LN(S, /Tomas\. Please\. Go away\. Tomas/), pell: LN(S, /Doctor Pell comes up/), push: LN(S, /Theo pushes past/), mitt: LN(S, /takes off the yellow mittens/), song: LN(S, /Silent night\. Holy night\. All is calm\. All is bright/), stop: LN(S, /stop whispering/), all: LN(S, /the whole of Haven/), sit: LN(S, /one by one, the Returned sit down/), last: LN(S, /last one standing/), sitT: LN(S, /Then he sits down too/), merry: LN(S, /Merry Christmas, Tomas/) }); }
SETX.xwall = (o, S, set, t) => { const T = wlT(S); o.crowd = 1; o.flood = 1; o.lookUp = 1; o.tomas = 1; o.knock = knockAmt(S, t); o.tomasTalk = lineAt(S, t) && lineAt(S, t).w === 'X';
  o.sing = (t < T.knock.start) || (lineAt(S, t) && lineAt(S, t).w === 'X'); o.sitK = clamp((t - T.sit.start) / 9); o.tomasSit = t > T.sitT.start + .6 ? 1 : 0; o.fieldGlow = 1; };
CHOREO.xwall = (q, S, si, t) => { const T = wlT(S), G = HG, L = lineAt(S, t);
  if (q.id === 'K' && win(t, T.pell.start, T.song.start)) q.prop = propFlare;
  if (q.id === 'T') { if (q.moving) { let d = 1e9; for (const id of ['C', 'B', 'M', 'K', 'P']) { const o = charStateRaw(si, id, t); if (o && o.pose !== 'off') d = Math.min(d, Math.abs(o.x - q.x)); } const k = clamp((420 - d) / 160); if (k > 0) { q.y = G - 52 * k; q.s = SZ.T * (1 - .07 * k); } }
    if (win(t, T.mitt.start + .5, T.mitt.start + 2)) q.reachTo = [q.x - 20, G - 200]; if (t > T.song.start - .2) q.face = { eye: 'half', mouth: 'open', look: [1, .5] }; }
  if (t > T.all.start - 4 && q.id !== 'B' && q.id !== 'T' && t < T.merry.start) { if (q.id === 'M' && t < T.all.start - 4 + 2) {} q.face = { eye: 'half', mouth: Math.sin(t * 2 + q.x) > -.4 ? 'open' : 'smile' }; }
  if (q.id === 'C' && win(t, T.ines.start, T.copy.end)) q.face = { eye: 'wide', raise: .6, mouth: 'flat', look: [1, .5] }; };
AFTER.xwall = (c, S, set, t, list) => { for (const q of list) breath(c, q, t, lineAt(S, t)); const p = list.find(q => q.id === 'P'); if (p) glasses(c, p); };

// ===================================================================== MORNING: blankets, the empty snow, the hat, presents, the collar bell, the star, the footprints, the present
function mnT(S) { return S._mnT || (S._mnT = { wake: S.lines[0], runs: LN(S, /He runs up to the wall/), gone: LN(S, /The Returned are gone/), hat: LN(S, /knitted hat, frozen stiff/), presents: LN(S, /presents are small/), collar: LN(S, /new collar/), star: LN(S, /paper star/), hug: LN(S, /hugs Theo instead/), girl: LN(S, /little girl comes running/), point: LN(S, /pointing at the snow/), prints: LN(S, /One set\. Coming in/), present: LN(S, /there's a present/) }); }
Object.assign(FORM, { field: FORM.field });
SETX.xmorn = (o, S, set, t) => { const T = mnT(S); if (set === 'wall') { o.day = 1; o.hollows = 1; o.hat = t < T.hat.start + .5; o.fieldGlow = .3; o.lights = 1; return; }
  xmasFieldOpts(o, 1, 0); o.bauble = 1; o.topLights = 1; o.present = 1; o.prints = t > T.girl.start ? 1 : 0; o.girl = t > T.girl.start ? clamp((t - T.girl.start) / 3) * .55 : null; o.mittensOnSnow = t > T.hug.start + 1.2 ? 950 - 80 : null; };
CHOREO.xmorn = (q, S, si, t) => { const T = mnT(S), G = HG, set = setAt(S, t);
  if (set === 'field' && t < T.runs.start) { if (q.id === 'M') { q.pose = 'lie'; q.face = { eye: t > T.wake.start + 1.5 ? 'half' : 'shut', mouth: 'flat' }; } if (q.id === 'B') { const m = charStateRaw(si, 'M', t); q.x = m.x + 40; q.y = G - 90; q.pose = 'lie'; q.flip = 1; } }
  if (set === 'wall' && q.id === 'C' && t > T.hat.start) q.prop = propHat;
  if (set === 'field' && t > T.presents.start) { if (q.id === 'B' && win(t, T.collar.start + 2, T.collar.end + 1.5)) { const k = t - T.collar.start - 2, x = 390 + Math.sin(k * 2.6) * 95; q.x = x; q.flip = Math.cos(k * 2.6) > 0 ? 1 : -1; q.pose = 'run'; q.ph = k * 9; }
    if (q.id === 'T' && win(t, T.star.start - .3, T.star.end + .5)) { q.prop = propStar; q.reachTo = [q.x - 140, G - 300]; }
    if (q.id === 'O' && win(t, T.collar.start, T.collar.start + 2)) q.reachTo = [q.x - 120, G - 160];
    if ((q.id === 'M' || q.id === 'T') && win(t, T.hug.start + .3, T.hug.end + .8)) { const o = charStateRaw(si, q.id === 'M' ? 'T' : 'M', t); q.reachTo = [o.x + (q.id === 'M' ? -60 : 60), G - 330]; q.reachB = [o.x + (q.id === 'M' ? -40 : 40), G - 300]; q.face = { eye: 'happy', mouth: 'smile' }; }
    if (t > T.point.start && q.id !== 'B') q.face = { eye: 'wide', mouth: 'flat', look: [1, .5] }; } };
function bell(c, b) { const [hx, hy, f] = bisHead(b); c.save(); circ(c, hx - f * .1 * b.s, hy + .18 * b.s, .045 * b.s); fl(c, '#d8dce2'); circ(c, hx - f * .1 * b.s, hy + .2 * b.s, .012 * b.s); fl(c, '#5a5e66'); c.restore(); }
BEFORE.xmorn = (c, S, set, t, list) => { };
AFTER.xmorn = (c, S, set, t, list) => { const T = mnT(S), m = list.find(q => q.id === 'M'), b = list.find(q => q.id === 'B');
  if (setAt(S, t) === 'field' && t < T.runs.start && m) { for (let i = 0; i < 3; i++) { rr(c, m.x - .5 * m.s + i * 10, m.y - .2 * m.s - i * 12, .95 * m.s, .2 * m.s, 40); fl(c, ['#7a5a6a', '#4a6a7a', '#8a7a4a'][i]); } }
  if (b && t > T.collar.start + 1.5) bell(c, b); const k = list.find(q => q.id === 'K'); if (k) santaHat(c, k); const p = list.find(q => q.id === 'P'); if (p) glasses(c, p);
  if (setAt(S, t) === 'field' && t > T.point.start) { /* the girl points from the right of the tree */ folk(c, 1900, HG, 300, 6, t, 'point', -1); c.save(); c.translate(1908, HG + 20 - 300 * 1.11); c.scale(-1, 1); poly(c, [[-40, 6], [-40, -26], [-20, -8], [0, -34], [20, -8], [40, -26], [40, 6]], '#f2c230'); c.restore(); }
  for (const q of list) breath(c, q, t, lineAt(S, t)); };
Object.assign(LIGHTS, { xmorn: LIGHTS.xmorn });

BEFORE.xwall = (c, S, set, t, list) => { const T = wlT(S); if (t < T.all.start) return; const k = clamp((t - T.all.start) / 3); for (let i = 0; i < 10; i++) { const x = -2900 + i * 180; c.save(); c.globalAlpha = k; folk(c, x, HG - 30, 470, i + 4, t, 'stand', 1); glow(c, x + 40, HG - 280, 50, GL_AMBER, .6); c.restore(); } };

// river banks in winter: snow on the ground, bare trees and snowy pines instead of summer green
const _bankTile = bankTile;
bankTile = function (c, i, x, y, tod, kind) { const w = window.WIN || 0; if (w < .15 || kind === 'cliff') return _bankTile(c, i, x, y, tod, kind); const R = rng(i * 7 + 3);
  c.fillStyle = mix('#c8ccc8', SNOW, clamp(w * 1.3)); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 30 - R() * 10); c.lineTo(x + 600, y - 30 - R() * 10); c.lineTo(x + 600, y); c.fill();
  for (let k = 0; k < 5; k++) { const tx = x + 40 + k * 120 + R() * 40, th = 120 + R() * 110; if (k % 2) bareTree(c, tx, y - 30, th, '#5a524c', i * 5 + k, clamp(w * 1.5)); else snowPine(c, tx, y - 28, th * .9, '#3e5a4a', clamp(w * 1.5)); } };
