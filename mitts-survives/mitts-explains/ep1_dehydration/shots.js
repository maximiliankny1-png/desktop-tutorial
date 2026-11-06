// ---------- Mitts Explains Ep 1: "What happens when you dehydrate" ----------
// Reference style: one flat cream stage, Mitts centred, everything happens ON him (water level inside him, drops bursting
// off him, organs popping onto his body with red pointer lines), fast zooms face <-> full body, labels pop in beside him.
const Lt = (S, i) => S.lines[Math.min(i, S.lines.length - 1)].start - S.start;
const Le = (S, i) => S.lines[i].end - S.start;
const Wt = (S, re, n = 0) => { const h = TL.words.filter(w => w.s >= S.start && w.s < S.start + S.dur && re.test(w.w)); return h.length ? h[Math.min(n, h.length - 1)].s - S.start : 1e9; };
function camK(ctx, lt, keys) { const v = kf(lt, keys, t => easeOut(t)); camAt(ctx, v[0], v[1], v[2], v[3] || 0); }
const ZT = .28; // zoom time for match cuts
const MX = 540; // Mitts stands centre stage
// body anchor points (Mitts at x 540, s 620, facing right)
const HEAD = [550, 1093], CHEST = [538, 1285], BELLY = [535, 1370], LEG = [548, 1500];
const FULL = [540, 1150, 1.15], FACE = [560, 1130, 2.1];

// ---- breakdown clip (/cartoon-breakdown) used for the water filter; cards land on the narration ----
const BD = {};
['filter'].forEach(n => { BD[n] = []; for (let i = 1; i <= 233; i++) { const im = new Image(); im.src = `bd/f_${n}/f_${String(i).padStart(3, '0')}.jpg`; BD[n].push(im); } });
window.READY = Promise.all([].concat(...Object.values(BD)).map(im => im.decode().catch(() => 0)));
function bdClip(ctx, name, S, lt, first, n) {
  let c = Math.min(lt, 1.95);
  for (let i = 0; i < n; i++) { const L0 = Lt(S, first + i) - .1; if (lt >= L0) c = 1.97 + .8 * i + Math.min(lt - L0, .75); }
  const f = clamp(Math.floor(c * 30), 0, BD[name].length - 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(BD[name][f], 0, 0, W, H);
}

// ---- BODY WATER meter (HUD) and the matching water level inside Mitts ----
function PCT(t) {
  const at = id => SCN(id).start, fx = SCN('fix');
  return kf(t, [[at('thirst') + .6, 100], [at('thirst') + 1.6, 98], [at('blood') + .6, 98], [at('blood') + 1.8, 95], [at('brain') + .6, 95], [at('brain') + 1.8, 93], [at('danger') + .5, 93], [at('danger') + 1.6, 90],
    [fx.start + Lt(fx, 1), 90], [fx.start + Le(fx, 4), 100]], x => x);
}
function METER(t) {
  const lk = SCN('leak'), fx = SCN('fix');
  const t0 = lk.start + Lt(lk, 3) + 2.0; if (t < t0 || t > fx.start + fx.dur) return null;
  return { pct: PCT(t), pulse: Math.max(...['thirst', 'blood', 'brain', 'danger'].map(id => kf(t - SCN(id).start - 1.1, [[0, 0], [.2, 1], [1, 0]])), t > SCN('danger').start && t < fx.start ? .35 + .35 * Math.sin(t * 8) : 0) };
}
const LVL = t => .6 - (100 - PCT(t)) * .025; // 100% -> 60% of his height, 90% -> 35%: exaggerated so it reads

function tagCard(ctx, x, y, k, title, note, col = INK, w = 330) {
  popAt(ctx, x, y, k, c => { card(c, 0, 0, w, note ? 130 : 100, '#fff'); label(c, title, 0, note ? -18 : 6, 40, col); if (note) label(c, note, 0, 34, 30, '#6a6470'); });
}
const DRAW = {};
// tip box only while it doesn't collide with the scene's top graphics
window.TIP_END = { fix: () => SCN('fix').start + Lt(SCN('fix'), 3) };
// =========== HOOK: close-up face -> zoom out ===========
DRAW.hook = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, FACE], [a1 - .05, [560, 1130, 2.2]], [a1 - .05 + ZT, FULL], [S.dur, [540, 1040, 1.04]]]);
  studio(ctx, t, lt > a2 ? { bg: mixC('#FFF5C8', '#FFD2C2', fi(lt, a2, .5)) } : {});
  const lvl = lt < a1 ? .6 * fi(lt, .4, 1.2) : lt < a2 ? lerp(.6, .55, fi(lt, a1 + .4, .8)) : lerp(.55, .38, fi(lt, a2 + .2, 1));
  const worried = lt > a1 + .3;
  mittsW(ctx, { x: MX, t, pose: lt < a1 ? P.stand : lt < a2 ? P.explain(t) : P.stand, face: { eye: lt > a2 ? 'wide' : 'normal', look: lt < a1 ? [.7, .1] : [.4, -.6], sweat: lt > a2 ? 1 : 0, browAng: worried ? .25 : 0 }, rest: worried ? 'wobble' : 'smile' }, lvl, t);
  if (lt < a1) popAt(ctx, 690, 960, pk(lt, .6), c => { badge(c, '60% WATER', 0, 0, 34, BLUE); });
  if (lt > a1 && lt < a2 + .2) { const ob = 1 - fi(lt, a2, .2); popAt(ctx, 300, 820, ob * pk(lt, a1 + .45), c => brain(c, 0, 0, 95, 'worried', t)); popAt(ctx, 300, 690, ob * pk(lt, a1 + .7), c => badge(c, '-2%', 0, 0, 50, '#ff9f1c')); pointer(ctx, HEAD[0] - 40, HEAD[1] - 60, 390, 860, fi(lt, a1 + .5, .35) * ob); }
  if (lt > a2) { burstDrops(ctx, HEAD[0], HEAD[1] - 60, lt - a2 - .1, 16, 3); burstDrops(ctx, CHEST[0], CHEST[1], lt - a2 - .25, 12, 5); popAt(ctx, 540, 720, pk(lt, a2 + .35), c => { c.rotate(-.05); badge(c, '-10%', 0, 0, 90, RED); }); }
};
// =========== TITLE ===========
DRAW.title = (ctx, lt, t) => {
  camAt(ctx, 540, 960, 1 + lt * .02); studio(ctx, t);
  for (let i = 0; i < 9; i++) { const R = rng(i + 3); const x = R() * 1080, sp = 300 + R() * 300; drop(ctx, x, ((lt * sp + R() * 1900) % 2100) - 150, 22 + R() * 14, '#8fd3f7'); }
  popAt(ctx, 540, 560, pk(lt, .1), c => badge(c, 'MITTS EXPLAINS', 0, 0, 50, YEL, INK));
  popAt(ctx, 540, 740, pk(lt, .3), c => text(c, 'WHAT HAPPENS', 0, 0, 96, '#fff', INK, 16));
  popAt(ctx, 540, 860, pk(lt, .42), c => text(c, 'WHEN YOU', 0, 0, 96, '#fff', INK, 16));
  popAt(ctx, 540, 1010, pk(lt, .55), c => { c.rotate(-.03); text(c, 'DEHYDRATE', 0, 0, 132, YEL, INK, 20); });
  popAt(ctx, 540, 1560, pk(lt, .7), c => drop(c, 0, 0, 110, '#5cc0f2', { mood: 'sad' }, t));
};
// =========== INTRO: Mitts + Biscuit slides in ===========
DRAW.intro = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, [540, 1150, 1.12]], [S.dur, [540, 1160, 1.18]]]);
  studio(ctx, t);
  const bx = lerp(1300, 800, backOut(clamp((lt - .5) / .45)));
  biscuit(ctx, { x: bx, y: FLOOR, s: 620 * .42, t, sit: lt > .95 ? 1 : 0, walk: lt < .95 ? 1.4 : 0, phase: t * 14, flip: -1, tongue: true });
  const lvl = 0;
  mittsW(ctx, { x: MX - 60, t, pose: lt < a1 ? P.wave(t) : P.hold, prop: lt > a1 ? bottleProp(lt < a2 ? 1 : 1 - fi(lt, a2 + .3, .6), lt > a2 ? lerp(0, 2.6, fi(lt, a2 + .2, .6)) : 0) : null, face: { look: lt > a2 ? [.4, -.8] : [.6, 0], browAng: lt > a2 + .6 ? .25 : 0 } }, lvl, t);
  if (lt < a1) popAt(ctx, 300, 760, pk(lt, .3), c => { card(c, 0, 0, 400, 130); label(c, "hi, I'm Mitts", 0, 6, 50); });
  if (lt > a1 && lt < a2) popAt(ctx, 250, 820, pk(lt, a1 + .4), c => drop(c, 0, 0, 110, '#5cc0f2', { mood: 'happy' }, t));
  if (lt > a2) { const k = fi(lt, a2 + .9, .8); if (k > 0 && k < 1) drop(ctx, 640, lerp(880, 1580, easeIn(k)), 22, '#5cc0f2'); popAt(ctx, 270, 800, pk(lt, a2 + 1.2), c => { card(c, 0, 0, 400, 130); label(c, 'running dry', 0, 6, 52, RED); }); }
};
// =========== INSIDE: where the water is (organs pop onto his body, red pointers to labels) ===========
const ORG = [
  ['brain & heart', '73% water', [HEAD[0] - 30, HEAD[1] - 40], [250, 860]],
  ['lungs', '83% water', [CHEST[0] + 15, CHEST[1] - 10], [830, 1120]],
  ['muscles', '79% water', [BELLY[0], BELLY[1]], [250, 1080]],
  ['skin', '64% water', [580, 1335], [830, 1300]],
  ['bones', '31% water', [LEG[0], LEG[1]], [250, 1300]],
];
DRAW.inside = (ctx, lt, t, S) => {
  camK(ctx, lt, [[0, FACE], [.15, FACE], [.15 + ZT, FULL], [S.dur, [540, 1150, 1.18]]]);
  studio(ctx, t);
  const ln = S.lines.findIndex((L, i) => lt >= Lt(S, i) && (i === S.lines.length - 1 || lt < Lt(S, i + 1)));
  mittsW(ctx, { x: MX, t, pose: P.stand, face: { look: ln > 0 ? [ORG[Math.min(4, ln - 1)][3][0] < 540 ? -.3 : .7, -.2] : [.6, 0] } }, 0, t);
  popAt(ctx, 540, 660, pk(lt, .4), c => badge(c, 'WHERE IS IT?', 0, 0, 44, BLUE));
  ORG.forEach(([title, note, [x0, y0], [x1, y1]], i) => {
    const a = Lt(S, i + 1); if (lt < a - .15) return;
    pointer(ctx, x0, y0, x1 + (x1 < 540 ? 150 : -150), y1, fi(lt, a - .1, .35));
    tagCard(ctx, x1, y1, pk(lt, a + .15), title, note, INK, 300);
  });
};
// =========== LEAK: drops burst off him ===========
DRAW.leak = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2), a3 = Lt(S, 3);
  camK(ctx, lt, [[0, [540, 1150, 1.19]], [a3 - .1, FULL]]);
  studio(ctx, t);
  const wb = Wt(S, /breathe/i), ws = Wt(S, /sweat/i), wp = Wt(S, /pee/i);
  const lvl = lerp(.6, .5, fi(lt, a1, a2 - a1)) + .1 * fi(lt, a3 + .3, 1);
  mittsW(ctx, { x: MX, t, pose: lt < a1 ? P.explain(t) : P.stand, face: { look: lt > a3 ? [.4, -.8] : [.6, 0], mouth: lt > wb && lt < wb + .5 ? 'o' : undefined } }, lvl, t);
  for (let i = 0; i < 8; i++) { const R = rng(i + 40); const ph = (lt * .45 + R()) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * .8; drop(ctx, MX - 110 + R() * 220, 1450 - R() * 350 - ph * 450, 12 + R() * 6, '#7fcff5'); ctx.restore(); }
  if (lt > a1 && lt < a2 + .3) {
    const out = 1 - fi(lt, a2, .3);
    if (lt > wb) { ctx.save(); ctx.globalAlpha = clamp(1.5 - (lt - wb)); puffy(ctx, HEAD[0] + 160 + (lt - wb) * 120, HEAD[1] + 30, 50 + (lt - wb) * 30, 2, '#e8f6ff', 5); ctx.restore(); }
    burstDrops(ctx, HEAD[0], HEAD[1] - 100, lt - ws, 14, 7);
    tagCard(ctx, 860, 820, pk(lt, wb) * out, 'breathe', null, BLUE, 280);
    tagCard(ctx, 220, 760, pk(lt, ws) * out, 'sweat', null, BLUE, 260);
    popAt(ctx, 220, 1010, pk(lt, wp) * out, c => { card(c, 0, 0, 260, 100, '#fff'); drop(c, -80, 8, 30, '#f2d75a'); label(c, 'pee', 30, 6, 40, '#c58423'); });
  }
  if (lt > a2 && lt < a3 + .2) popAt(ctx, 860, 860, pk(lt, a2 + .2) * (1 - fi(lt, a3, .2)), c => { jug(c, 0, 0, 240, 330, lerp(.95, .3, fi(lt, a2 + .6, a3 - a2 - .6)), '2.5 L'); badge(c, 'EVERY DAY', 0, 240, 38, BLUE); });
  if (lt > a3) { const k2 = fi(lt, a3 + 1.4, .55); if (k2 < 1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const s = lerp(2.1, 1, easeOut(k2)) * pk(lt, a3 + .15); ctx.translate(lerp(540, 745, k2), lerp(720, 150, k2)); ctx.scale(s, s); ctx.translate(-745, -150); meter(ctx, t, { pct: 100 }); ctx.restore(); } }
};
// =========== THIRST (1-2%) ===========
DRAW.thirst = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, FULL], [a2 - .05, FULL], [a2 - .05 + ZT, [550, 1150, 1.25]]]);
  studio(ctx, t);
  mittsW(ctx, { x: MX, t, pose: lt > a2 ? P.head : P.stand, face: { look: lt < a1 ? [.5, -.6] : [.6, 0], eye: lt > a2 ? 'squint' : 'normal', browAng: lt > a2 ? .3 : 0 }, rest: lt > a2 ? 'frown' : 'flat' }, 0, t);
  if (lt < a2) {
    popAt(ctx, 830, 830, pk(lt, .3) * (1 - fi(lt, a2 - .3, .3)), c => {
      circle(c, -150, 170, 18); fillStroke(c, '#fff', 6); circle(c, -110, 120, 28); fillStroke(c, '#fff', 6);
      puffy(c, 0, 0, 170, 6, '#fff', 8);
      rrect(c, -45, -70, 90, 120, 18); c.fillStyle = 'rgba(220,240,255,.95)'; c.fill(); c.save(); rrect(c, -45, -70, 90, 120, 18); c.clip(); c.fillStyle = '#5cc0f2'; c.fillRect(-60, -20, 120, 90); c.restore(); rrect(c, -45, -70, 90, 120, 18); fillStroke(c, null, 7);
    });
    if (lt > a1) popAt(ctx, 250, 800, pk(lt, a1 + .4), c => { card(c, 0, 0, 380, 130, '#fff'); label(c, 'already', 0, -18, 44, RED); label(c, 'behind', 0, 32, 44, RED); });
  } else {
    [['focus', /focus/i, [310, 900]], ['mood', /mood/i, [800, 880]], ['headache', /headache/i, [310, 1080]]].forEach(([s, re, [x, y]], k) => popAt(ctx, x, y, pk(lt, Wt(S, re) - .05), c => {
      card(c, 0, 0, 260, 110, '#fff'); label(c, s, 34, 6, 36);
      if (k === 0) { [28, 18, 8].forEach((r, j) => { circle(c, -90, 0, r); fillStroke(c, j % 2 ? '#fff' : RED, 5); }); }
      else if (k === 1) { circle(c, -90, 0, 30); fillStroke(c, '#9fc3ff', 5); cuteFace(c, -90, 0, 28, { mood: 'sad' }, t); }
      else { c.save(); c.translate(-12, 0); c.beginPath(); c.moveTo(-90, -38); c.lineTo(-114, 4); c.lineTo(-96, 4); c.lineTo(-106, 40); c.lineTo(-76, -8); c.lineTo(-94, -8); c.closePath(); c.lineJoin = 'round'; fillStroke(c, YEL, 5); c.restore(); }
    }));
    const wh = Wt(S, /headache/i); if (lt > wh) for (let i = 0; i < 3; i++) { const a = -2.2 + i * .5; const r = 150 + Math.sin(t * 12 + i) * 8; line(ctx, HEAD[0] + Math.cos(a) * r, HEAD[1] + Math.sin(a) * r, HEAD[0] + Math.cos(a) * (r + 40), HEAD[1] + Math.sin(a) * (r + 40), 9, RED); }
  }
};
// =========== BLOOD (3-5%): a vessel above him, the heart beating ON his chest ===========
DRAW.blood = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2), a3 = Lt(S, 3);
  camAt(ctx, ...FULL); studio(ctx, t);
  const th = fi(lt, .4, Math.max(.5, a1 - .2)) * .85;
  mittsW(ctx, { x: MX, t, pose: lt < a2 ? P.point(2.6) : P.stand, face: { look: lt < a2 ? [.3, -.9] : [.5, 0], sweat: lt > a2 && lt < a3 ? 1 : 0, mouth: lt > a3 && !talking(t) ? 'o' : undefined } }, 0, t);
  if (lt < a2 + .2) popAt(ctx, 540, 700, pk(lt, .1) * (1 - fi(lt, a2, .2)), c => { vessel(c, 0, 0, 900, 260, th, t); badge(c, 'BLOOD', -330, -150, 40, RED); });
  if (lt > a1 && lt < a2 + .2) popAt(ctx, 540, 900, pk(lt, a1 + .3) * (1 - fi(lt, a2, .2)), c => { card(c, 0, 0, 620, 110, '#fff'); label(c, 'less water = thicker', 0, 6, 46); });
  if (lt > a2 && lt < a3 + .2) {
    const o = 1 - fi(lt, a3, .2), bpm = Math.round(lerp(70, 115, fi(lt, a2 + .4, 2))), b = Math.pow(Math.abs(Math.sin(t * Math.PI * bpm / 60)), 8);
    popAt(ctx, CHEST[0] + 5, CHEST[1] - 25, pk(lt, a2 + .1) * o * (1 + b * .25), c => heart(c, 0, 0, 52, bpm > 100 ? 'worried' : 'o', t));
    pointer(ctx, CHEST[0] + 50, CHEST[1] - 30, 760, 900, fi(lt, a2 + .3, .3) * o);
    popAt(ctx, 850, 880, pk(lt, a2 + .55) * o, c => badge(c, `${bpm} BPM`, 0, 0, 50, RED));
  }
  if (lt > a3) {
    const wo = Wt(S, /overheat/i), wsw = Wt(S, /sweat/i);
    popAt(ctx, 860, 900, pk(lt, wo - .3), c => thermo(c, 0, 120, 280, lerp(.3, .9, fi(lt, wo, 1.2))));
    popAt(ctx, 230, 860, pk(lt, wsw - .1), c => { drop(c, 0, 0, 56, '#5cc0f2'); line(c, -66, -84, 66, 56, 14, RED); });
    popAt(ctx, 230, 1040, pk(lt, wsw + .1), c => badge(c, 'less sweat', 0, 0, 36, BLUE));
  }
};
// =========== KIDNEYS: saving mode, pee chart ===========
DRAW.kidney = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1);
  camAt(ctx, ...FULL); studio(ctx, t);
  const wd = Wt(S, /drink/i);
  mittsW(ctx, { x: MX, t, pose: lt > wd ? P.hold : P.stand, prop: lt > wd ? bottleProp(1) : null, face: { look: lt > a1 ? [.2, -.9] : [.6, .3] } }, 0, t);
  const hug = Math.sin(t * 2) * 3;
  popAt(ctx, BELLY[0] - 10, BELLY[1] - 40, pk(lt, .2), c => { kidney(c, -26 + hug, 0, 26, -1, 'happy', t); kidney(c, 26 - hug, 0, 26, 1, 'happy', t); drop(c, 0, 10, 12, '#5cc0f2'); });
  pointer(ctx, BELLY[0] + 30, BELLY[1] - 40, 760, 1000, fi(lt, .45, .3) * (1 - fi(lt, a1, .2)));
  if (lt < a1 + .2) popAt(ctx, 850, 1000, pk(lt, .7) * (1 - fi(lt, a1, .2)), c => badge(c, 'SAVING MODE', 0, 0, 40, YEL, INK));
  if (lt > a1) { const pale = Wt(S, /pale/i), apple = Wt(S, /apple/i);
    peeChart(ctx, 540, 690, lt - Wt(S, /dark/i) + .2, lt > apple ? 4 : lt > pale ? 0 : null, t);
    if (lt > pale) popAt(ctx, 240, 540, pk(lt, pale + .2), c => check(c, 0, 0, 36, true)); if (lt > apple) popAt(ctx, 840, 540, pk(lt, apple + .2), c => check(c, 0, 0, 36, false)); }
};
// =========== BRAIN (6-8%): close-up, spiral eyes, the world tilts ===========
DRAW.brain = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  const tilt = lt > a1 ? Math.sin((lt - a1) * 2.2) * .07 * fi(lt, a1, .4) * (1 - fi(lt, a2 + .5, 1) * .6) : 0;
  camK(ctx, lt, [[0, [560, 1100, 1.7]], [a2 - .05, [560, 1100, 1.7]], [a2 - .05 + ZT, FULL]]); ctx.rotate(tilt);
  studio(ctx, t);
  const zoomed = lt < a2;
  mittsW(ctx, { x: MX, t, pose: lt > a1 && lt < a2 ? P.head : P.stand, face: { eye: lt > a1 && lt < a2 ? 'spiral' : lt > a2 ? 'squint' : 'normal', browAng: .25 }, rest: 'wobble' }, 0, t);
  popAt(ctx, zoomed ? 760 : 820, zoomed ? 900 : 780, pk(lt, .3), c => brain(c, 0, 0, zoomed ? 80 : 110, lt > a2 ? 'tired' : lt > a1 ? 'dizzy' : 'worried', t));
  pointer(ctx, HEAD[0] + 60, HEAD[1] - 90, zoomed ? 700 : 740, zoomed ? 950 : 830, fi(lt, .5, .3));
  if (lt > a1 && lt < a2 + 1) starsAround(ctx, HEAD[0] - 10, HEAD[1] - 150, 140, t);
  if (lt > a2) { fog(ctx, HEAD[0], HEAD[1] - 40, 160, t, .55 * fi(lt, a2 + .3, 1)); popAt(ctx, 260, 820, pk(lt, a2 + .5), c => { card(c, 0, 0, 340, 130, '#fff'); label(c, 'slow +', 0, -18, 44); label(c, 'foggy', 0, 32, 44); }); }
  if (lt > Wt(S, /tingle/i)) for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.6; star5(ctx, MX + 50 + Math.cos(a) * 50, 1330 + Math.sin(a) * 34, 14, a, '#fff'); }
};
// =========== DANGER (10%+) ===========
DRAW.danger = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camAt(ctx, 540, 1150, 1.15 + lt * .006); studio(ctx, t, { bg: '#FFD2C2' });
  mittsW(ctx, { x: MX, t, pose: P.stand, face: { eye: 'wide', look: [.6, -.3], browAng: .3, sweat: 1 }, rest: 'wobble' }, LVL(S.start + lt), t);
  if (lt < a1 + .2) popAt(ctx, 540, 680, pk(lt, .2) * (1 - fi(lt, a1, .2)) * (1 + Math.sin(t * 8) * .03), c => { badge(c, '-10%', 0, -60, 100, RED); badge(c, 'EMERGENCY', 0, 90, 46, INK, '#fff'); });
  if (lt > a1 && lt < a2 + .2) { const o = 1 - fi(lt, a2, .2), fl = .5 + .5 * Math.sin(t * 10);
    popAt(ctx, BELLY[0] - 10, BELLY[1] - 40, pk(lt, a1 + .2) * o, c => { kidney(c, -26, 0, 26, -1, 'sad', t); kidney(c, 26, 0, 26, 1, 'sad', t); circle(c, 0, 0, 60 + fl * 10); c.lineWidth = 6; c.strokeStyle = `rgba(232,51,58,${.4 + fl * .4})`; c.stroke(); });
    pointer(ctx, BELLY[0] - 50, BELLY[1] - 40, 330, 1000, fi(lt, a1 + .4, .3) * o);
    tagCard(ctx, 230, 1000, pk(lt, a1 + .6) * o, 'kidneys', 'can start to fail', RED, 300);
    popAt(ctx, CHEST[0] + 5, CHEST[1] - 25, pk(lt, a1 + .9) * o, c => heart(c, 0, 0, 44, 'tired', t)); }
  if (lt > a2) {
    popAt(ctx, 300, 760, pk(lt, a2 + .3), c => { card(c, 0, 0, 420, 300); text(c, '~3 DAYS', 0, -40, 84, RED, INK, 12); label(c, 'without water', 0, 60, 40); });
    popAt(ctx, 840, 760, pk(lt, Wt(S, /heat/i) - .1), c => { sunIcon(c, 0, 0, 62, t); badge(c, 'even less', 0, 120, 36, '#ff9f1c'); });
  }
};
// =========== FIX: he drinks and refills ===========
DRAW.fix = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2), a3 = Lt(S, 3), a4 = Lt(S, 4);
  camAt(ctx, ...FULL); studio(ctx, t);
  const drinking = lt > a1 && lt < a2;
  mittsW(ctx, { x: MX, t, pose: drinking ? P.drink : lt < a1 || lt > a4 ? P.hold : P.stand, prop: (lt < a2 || lt > a4) ? bottleProp(lt > a4 ? .8 : 1, drinking ? -2.2 : 0) : null, face: { look: drinking ? [.6, -.3] : [.6, -.4], eye: drinking ? 'shut' : 'normal' }, rest: 'smile' }, LVL(S.start + lt), t);
  if (lt < a1 + .2) popAt(ctx, 540, 850, pk(lt, .25) * (1 - fi(lt, a1, .2)), c => badge(c, 'THE FIX', 0, 0, 80, '#53c46a'));
  if (lt > a1 && lt < a2 + .2) { const o = 1 - fi(lt, a2, .2);
    popAt(ctx, 280, 850, pk(lt, Wt(S, /small/i) - .05) * o, c => { card(c, 0, 0, 330, 120, '#fff'); label(c, 'small sips', 28, 6, 38); check(c, -118, 0, 30, true); });
    popAt(ctx, 800, 850, pk(lt, Wt(S, /big/i) - .05) * o, c => { card(c, 0, 0, 330, 120, '#fff'); label(c, 'big gulps', 28, 6, 38); check(c, -118, 0, 30, false); }); }
  if (lt > a2 && lt < a3 + .2) { const o = 1 - fi(lt, a3, .2);
    popAt(ctx, 250, 900, pk(lt, a2 + .3) * o, c => drop(c, 0, 0, 60, '#7fcff5'));
    popAt(ctx, 830, 900, pk(lt, Wt(S, /salt/i) - .1) * o, c => shaker(c, 0, 0, 130));
    popAt(ctx, 540, 760, pk(lt, Wt(S, /salt/i)) * o, c => badge(c, 'sweat = water + salt', 0, 0, 40, BLUE)); }
  if (lt > a3) {
    const W1 = Wt(S, /litre/i), W2 = Wt(S, /sugar/i), W3 = Wt(S, /salt/i, 1);
    popAt(ctx, 220, 760, pk(lt, W1 - .1), c => { jug(c, 0, 0, 150, 210, .9, '1 L'); label(c, 'clean water', 0, 170, 32); });
    popAt(ctx, 540, 740, pk(lt, W2 - .1), c => { sugarCube(c, -30, -20, 76); sugarCube(c, 30, 30, 76); label(c, '6 tsp sugar', 0, 140, 32); });
    popAt(ctx, 860, 760, pk(lt, W3 - .1), c => { shaker(c, 0, 0, 115); label(c, '½ tsp salt', 0, 140, 32); });
    if (lt > a4) popAt(ctx, 540, 560, pk(lt, a4 + .3), c => badge(c, 'REHYDRATION DRINK', 0, 0, 44, '#53c46a'));
  }
};
// =========== FILTER: /cartoon-breakdown clip, then boil it ===========
DRAW.filter = (ctx, lt, t, S) => {
  const a6 = Lt(S, 6);
  if (lt < a6) {
    bdClip(ctx, 'filter', S, lt, 1, 5);
    const ln = S.lines.findIndex((L, i) => lt >= Lt(S, i) && (i === S.lines.length - 1 || lt < Lt(S, i + 1)));
    mitts(ctx, { x: 850, y: 1880, s: 420, flip: -1, t, pose: ln >= 1 ? P.point(2.35 + Math.sin(t * 3) * .05) : P.explain(t), face: { look: [.6, -.7] } });
    return;
  }
  const l = lt - a6; camAt(ctx, 540, 1000, 1.15 - .15 * easeOut(clamp(l / ZT))); studio(ctx, t);
  popAt(ctx, 760, 1460, pk(l, .1), c => pot(c, 0, 0, 1.0, t));
  popAt(ctx, 540, 640, pk(l, .3), c => badge(c, 'THEN BOIL IT', 0, 0, 64, RED));
  popAt(ctx, 760, 1090, pk(l, Wt(S, /germs/i) - a6 - .1), c => { card(c, 0, 0, 400, 100, '#fff'); label(c, 'kills the germs', 0, 6, 40); });
  mitts(ctx, { x: 300, t, pose: P.point(1.8), face: { look: [.6, .2] } });
};
// =========== OUTRO ===========
DRAW.outro = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, [540, 1040, 1.08]], [a1 - .05, [540, 1040, 1.08]], [a1 - .05 + ZT, FULL]]);
  studio(ctx, t, lt < a1 ? { bg: '#c9c6bd' } : {});
  if (lt < a1) {
    ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(1300, -200); ctx.lineTo(1300, 470); ctx.quadraticCurveTo(900, 620, 640, 540); ctx.quadraticCurveTo(300, 450, -200, 560); ctx.closePath(); fillStroke(ctx, '#5d6168', 8);
    for (let i = 0; i < 3; i++) { const ph = (lt * .9 + i / 3) % 1; drop(ctx, 660, lerp(560, 1215, easeIn(ph)), 15, '#9fdcf0'); }
    popAt(ctx, 300, 760, pk(lt, .4), c => badge(c, 'THE CAVE', 0, 0, 44, INK));
  }
  biscuit(ctx, { x: 820, y: FLOOR, s: 620 * .42, t, sit: 1, flip: -1, tongue: true, wag: lt > a2 ? 1.4 : 1 });
  mittsW(ctx, { x: MX - 40, t, pose: lt < a1 ? P.cup : lt < a2 ? P.drink : P.wave(t), prop: lt > a1 && lt < a2 ? bottleProp(.8, -2.2) : null, face: { look: lt < a1 ? [.5, -.8] : [.6, 0], eye: lt > a1 && lt < a2 ? 'shut' : 'normal' } }, lt < a1 ? .4 : lerp(.4, .6, fi(lt, a1 + .3, 1.5)), t);
  if (lt > a1 && lt < a2) popAt(ctx, 270, 780, pk(lt, a1 + .5), c => { card(c, 0, 0, 400, 130, '#fff'); label(c, 'drink early', 0, 6, 50, BLUE); });
  if (lt > a2) popAt(ctx, 540, 700, pk(lt, a2 + .5), c => { card(c, 0, 0, 520, 190, '#fff'); label(c, 'stay hydrated.', 0, -30, 50, BLUE); label(c, 'stay alive.', 0, 40, 50, RED); });
};
// =========== END CARD ===========
DRAW.end = (ctx, lt, t) => {
  camAt(ctx, 540, 960, 1); studio(ctx, t);
  popAt(ctx, 540, 470, pk(lt, .1), c => badge(c, 'MITTS EXPLAINS', 0, 0, 70, YEL, INK));
  popAt(ctx, 540, 660, pk(lt, .3), c => { rrect(c, -330, -70, 660, 140, 70); fillStroke(c, RED, 9); text(c, 'FOLLOW FOR MORE', 0, 6, 58, '#fff', INK, 0); });
  popAt(ctx, 540, 880, pk(lt, .6), c => { card(c, 0, 0, 760, 130, '#fff'); label(c, 'next: is rainwater safe?', 0, 6, 46); });
  biscuit(ctx, { x: 760, y: FLOOR, s: 620 * .42, t, sit: 1, flip: -1, tongue: true, wag: 1.5 });
  mitts(ctx, { x: 470, t, pose: P.wave(t), face: { look: [.6, 0] } });
};
