// ---------- Mitts Explains Ep 1: "What happens when you dehydrate" (style: /mitts-explains skill) ----------
// Mitts is framed BIG (camera on him in world space); every label, chart and card is drawn in SCREEN space beside him.
const Lt = (S, i) => S.lines[Math.min(i, S.lines.length - 1)].start - S.start;
const Le = (S, i) => S.lines[i].end - S.start;
const Wt = (S, re, n = 0) => { const h = TL.words.filter(w => w.s >= S.start && w.s < S.start + S.dur && re.test(w.w)); return h.length ? h[Math.min(n, h.length - 1)].s - S.start : 1e9; };
function camK(ctx, lt, keys) { const v = kf(lt, keys, t => easeOut(t)); camAt(ctx, v[0], v[1], v[2], v[3] || 0); }
const ZT = .28, MX = 540;
const HEAD = [540, 1023], CHEST = [540, 1255], BELLY = [540, 1350], LEG = [548, 1480];
// framings: BIG_L = Mitts big on the left (graphics on the right), BIG_C = big and centred, FACE = close-up
const BIG_L = [666, 1250, 1.55], BIG_C = [540, 1250, 1.55], FACE = [540, 1090, 2.4];
const RX = 820; // centre of the right-hand graphics column

window.READY = Promise.resolve();
// ---- BODY WATER meter and the water level inside Mitts ----
function PCT(t) {
  const at = id => SCN(id).start, fx = SCN('fix');
  return kf(t, [[at('thirst') + .6, 100], [at('thirst') + 1.6, 98], [at('blood') + .6, 98], [at('blood') + 1.8, 95], [at('brain') + .6, 95], [at('brain') + 1.8, 93], [at('danger') + .5, 93], [at('danger') + 1.6, 90],
    [fx.start + Lt(fx, 1), 90], [fx.start + Le(fx, 4), 100]], x => x);
}
function METER(t) {
  const lk = SCN('leak'), fx = SCN('fix'); const t0 = lk.start + Lt(lk, 3) + 2.0; if (t < t0 || t > fx.start + fx.dur) return null;
  return { pct: PCT(t), pulse: Math.max(...['thirst', 'blood', 'brain', 'danger'].map(id => kf(t - SCN(id).start - 1.1, [[0, 0], [.2, 1], [1, 0]])), t > SCN('danger').start && t < fx.start ? .35 + .35 * Math.sin(t * 8) : 0) };
}
const LVL = t => .6 - (100 - PCT(t)) * .025;
function tagCard(ctx, x, y, k, title, note, col = INK, w = 330) { popAt(ctx, x, y, k, c => { card(c, 0, 0, w, note ? 130 : 100, '#fff'); label(c, title, 0, note ? -18 : 6, 40, col); if (note) label(c, note, 0, 34, 30, '#6a6470'); }); }
const DRAW = {};
window.TIP_END = { fix: () => SCN('fix').start + Lt(SCN('fix'), 2) };

// =========== HOOK: close-up face -> zoom out ===========
DRAW.hook = (ctx, lt, t, S) => {
  // L0 the question over a glossy hero drop, which bursts on the last word -> match-cut to Mitts's face
  const a1 = Lt(S, 1), a2 = Lt(S, 2), a3 = Lt(S, 3);
  if (lt < a1) {
    // HOOK v3 (user, 10 Nov): no mascot drop. Extreme close-up on Mitts as the water drains out of him; the question
    // slams in word by word in big kinetic type; on the last word he bursts into droplets -> zoom out to the facts.
    const wq = TL.words.filter(w => w.s >= S.start && w.s < S.start + a1).map(w => w.s - S.start);
    const last = wq.length ? wq[wq.length - 1] : a1 - .5;
    camAt(ctx, 540, 1060, 2.55 + lt * .12);
    studio(ctx, t, lt > last ? { bg: '#FF4040' } : {});
    mittsW(ctx, { x: MX, t, pose: P.head, face: { eye: lt > last ? 'wide' : 'normal', look: [0, -.2], sweat: 1, browAng: .3 }, rest: 'wobble' }, lerp(.78, .12, easeIn(clamp(lt / (a1 - .1)))), t);
    burstDrops(ctx, HEAD[0], HEAD[1] - 40, lt - last - .05, 26, 11, '#5cc0f2', 650, 16);
    ui(ctx);
    // pulse vignette on each word
    const hit = Math.max(0, ...wq.map(w => kf(lt - w, [[0, 0], [.04, 1], [.35, 0]])));
    if (hit > 0) { const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(120,0,30,${.45 * hit})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    const rows = [['THIS IS WHAT', 0, 190, 88, '#ffffff'], ['3 DAYS WITHOUT WATER', 3, 300, 76, '#FFD23A'], ['DOES TO YOU', 7, 420, 104, '#ffffff']];
    rows.forEach(([str, wi, y, size, col]) => { const t0 = wq[Math.min(wi, wq.length - 1)] ?? .1; const k = pk(lt, t0 - .02, .28); if (k <= 0) return;
      ctx.save(); ctx.translate(540, y); ctx.scale(k, k); ctx.rotate(wi === 4 ? -.04 : 0);
      ctx.font = `700 ${size}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(40,0,40,.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; ctx.lineWidth = size * .2; ctx.strokeStyle = '#2B1055'; ctx.strokeText(str, 0, 0);
      ctx.shadowColor = 'transparent'; ctx.fillStyle = col; ctx.fillText(str, 0, 0); ctx.restore(); });
    return;
  }
  const l = lt - a1;
  camK(ctx, lt, [[a1, [540, 1060, 2.6]], [a1 + .5, FACE], [a2 - .05, [540, 1090, 2.5]], [a2 + .5, BIG_L], [S.dur, [666, 1250, 1.6]]]);
  studio(ctx, t, lt > a3 ? { bg: mixC(PALE, '#FFD2C2', fi(lt, a3, .5)) } : {});
  const lvl = lt < a2 ? .6 * fi(l, .2, 1.0) : lt < a3 ? lerp(.6, .55, fi(lt, a2 + .4, .8)) : lerp(.55, .38, fi(lt, a3 + .2, 1));
  const worried = lt > a2 + .3;
  mittsW(ctx, { x: MX, t, pose: lt < a2 ? P.stand : lt < a3 ? P.explain(t) : P.stand, face: { eye: lt > a3 ? 'wide' : 'normal', look: lt < a2 ? [0, 0] : [.6, -.3], sweat: lt > a3 ? 1 : 0, browAng: worried ? .25 : 0 }, rest: worried ? 'wobble' : 'smile' }, lvl, t);
  if (lt > a3) { burstDrops(ctx, HEAD[0], HEAD[1] - 60, lt - a3 - .1, 16, 3); burstDrops(ctx, CHEST[0], CHEST[1], lt - a3 - .25, 12, 5); }
  const hs = toScr(ctx, [HEAD[0] + 60, HEAD[1] - 60]); ui(ctx);
  if (lt < a2) popAt(ctx, 820, 330, pk(l, .4), c => { text(c, '60%', 0, 0, 110, '#1d7fd6', '#000', 0); text(c, 'water', 0, 70, 40, '#5a6a86', '#000', 0); });
  if (lt > a2 && lt < a3 + .2) { const ob = 1 - fi(lt, a3, .2); pointer(ctx, hs[0], hs[1], RX - 60, 600, fi(lt, a2 + .5, .35) * ob); glow(ctx, RX, 560, 220 * ob, 'rgba(255,170,200,.5)'); popAt(ctx, RX, 560, ob * pk(lt, a2 + .45), c => brain(c, 0, 0, 130, 'worried', t)); popAt(ctx, RX, 360, ob * pk(lt, a2 + .7), c => text(c, '-2%', 0, 0, 90, '#ff8a1c', '#000', 0)); }
  if (lt > a3) { glow(ctx, RX, 560, 260, 'rgba(255,90,90,.35)'); popAt(ctx, RX, 560, pk(lt, a3 + .35), c => { c.rotate(-.05); text(c, '-10%', 0, 0, 150, '#E8333A', '#000', 0); }); }
};
// =========== TITLE ===========
DRAW.title = (ctx, lt, t) => {
  camAt(ctx, 540, 960, 1 + lt * .02); studio(ctx, t);
  for (let i = 0; i < 9; i++) { const R = rng(i + 3); drop(ctx, R() * 1080, ((lt * (300 + R() * 300) + R() * 1900) % 2100) - 150, 18 + R() * 12, '#8fd3f7'); }
  ui(ctx);
  popAt(ctx, 540, 640, pk(lt, .1), c => text(c, 'Mitts explains', 0, 0, 46, '#7a8496', '#000', 0));
  popAt(ctx, 540, 760, pk(lt, .3), c => text(c, 'What happens when', 0, 0, 78, '#2b2a4a', '#000', 0));
  popAt(ctx, 540, 900, pk(lt, .45), c => text(c, 'you dehydrate', 0, 0, 104, '#1d7fd6', '#000', 0));
  glossyDrop(ctx, 540, 1300, 120 * pk(lt, .6), t, { mood: 'happy' });
};
// =========== INTRO ===========
DRAW.intro = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, [666, 1250, 1.5]], [S.dur, [666, 1260, 1.58]]]);
  studio(ctx, t);
  biscuit(ctx, { x: lerp(1400, 930, backOut(clamp((lt - .5) / .45))), y: FLOOR, s: 620 * .42, t, sit: lt > .95 ? 1 : 0, walk: lt < .95 ? 1.4 : 0, phase: t * 14, flip: -1, tongue: true });
  mitts(ctx, { x: MX, t, pose: lt < a1 ? P.wave(t) : P.hold, prop: lt > a1 ? bottleProp(lt < a2 ? 1 : 1 - fi(lt, a2 + .3, .6), lt > a2 ? lerp(0, 2.6, fi(lt, a2 + .2, .6)) : 0) : null, face: { look: lt > a2 ? [.4, -.8] : [.6, 0], browAng: lt > a2 + .6 ? .25 : 0 } });
  const hand = toScr(ctx, [MX + 160, 1000]); ui(ctx);
  if (lt < a1) popAt(ctx, RX, 470, pk(lt, .3), c => { card(c, 0, 0, 440, 140); label(c, "hi, I'm Mitts", 0, 6, 56); });
  if (lt > a1 && lt < a2) { glow(ctx, RX, 520, 200, 'rgba(120,200,255,.5)'); popAt(ctx, RX, 520, pk(lt, a1 + .4), c => drop(c, 0, 0, 120, '#5cc0f2', { mood: 'happy' }, t)); }
  if (lt > a2) { const k = fi(lt, a2 + .9, .8); if (k > 0 && k < 1) drop(ctx, hand[0], lerp(hand[1], 1500, easeIn(k)), 30, '#5cc0f2'); popAt(ctx, RX, 470, pk(lt, a2 + 1.2), c => { card(c, 0, 0, 440, 140); label(c, 'running dry', 0, 6, 58, RED); }); }
};
// =========== INSIDE: organs pop onto his body, pointers to labels on both sides ===========
const ORG = [
  ['brain & heart', '73% water', [HEAD[0] - 30, HEAD[1] - 40], [150, 470]],
  ['lungs', '83% water', [CHEST[0] + 15, CHEST[1] - 10], [935, 930]],
  ['muscles', '79% water', [BELLY[0], BELLY[1]], [150, 800]],
  ['skin', '64% water', [580, 1335], [935, 1170]],
  ['bones', '31% water', [LEG[0], LEG[1]], [150, 1120]],
];
DRAW.inside = (ctx, lt, t, S) => {
  camK(ctx, lt, [[0, FACE], [.15, FACE], [.15 + ZT, BIG_C], [S.dur, [540, 1255, 1.6]]]);
  studio(ctx, t);
  const ln = S.lines.findIndex((L, i) => lt >= Lt(S, i) && (i === S.lines.length - 1 || lt < Lt(S, i + 1)));
  mitts(ctx, { x: MX, t, pose: { L: [.45, .15], R: [.45, .15] }, diagram: lt > .5 ? 1 : 0, face: { look: ln > 0 ? [ORG[Math.min(4, ln - 1)][3][0] < 540 ? -.6 : .6, 0] : [0, 0] } });
  const pts = ORG.map(o => toScr(ctx, o[2])); ui(ctx);
  popAt(ctx, 540, 300, pk(lt, .4), c => text(c, 'WHERE IS THE WATER?', 0, 0, 56, BLUE, '#000', 0));
  ORG.forEach(([title, note, , [x1, y1]], i) => {
    const a = Lt(S, i + 1); if (lt < a - .15) return;
    pointer(ctx, pts[i][0], pts[i][1], x1 + (x1 < 540 ? 130 : -130), y1, fi(lt, a - .1, .35));
    tagCard(ctx, x1, y1, pk(lt, a + .15), title, note, INK, 270);
  });
};
// =========== LEAK ===========
DRAW.leak = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2), a3 = Lt(S, 3);
  camK(ctx, lt, [[0, BIG_C], [a2 - .05, BIG_C], [a2 - .05 + ZT, BIG_L]]);
  studio(ctx, t);
  const wb = Wt(S, /breathe/i), ws = Wt(S, /sweat/i), wp = Wt(S, /pee/i);
  const lvl = lerp(.6, .5, fi(lt, a1, a2 - a1)) + .1 * fi(lt, a3 + .3, 1);
  mittsW(ctx, { x: MX, t, pose: lt < a1 ? P.explain(t) : P.stand, face: { look: lt > a3 ? [.6, -.6] : [.6, 0], mouth: lt > wb && lt < wb + .5 ? 'o' : undefined } }, lvl, t);
  for (let i = 0; i < 8; i++) { const R = rng(i + 40); const ph = (lt * .45 + R()) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * .8; drop(ctx, MX - 110 + R() * 220, 1450 - R() * 350 - ph * 450, 12 + R() * 6, '#7fcff5'); ctx.restore(); }
  if (lt > a1 && lt < a2 + .3) {
    if (lt > wb) { ctx.save(); ctx.globalAlpha = clamp(1.5 - (lt - wb)); puffy(ctx, HEAD[0] + 170 + (lt - wb) * 120, HEAD[1] + 30, 50 + (lt - wb) * 30, 2, '#e8f6ff', 5); ctx.restore(); }
    burstDrops(ctx, HEAD[0], HEAD[1] - 100, lt - ws, 14, 7);
    // pulsing chevrons: water flowing out of him
    ctx.save(); ctx.globalAlpha = fi(lt, a1, .3) * (1 - fi(lt, a2, .3)); chevrons(ctx, MX + 150, 1250, -.3, t, '#7fcff5', 3, 40); chevrons(ctx, MX - 150, 1250, Math.PI + .3, t, '#7fcff5', 3, 40); ctx.restore();
  }
  ui(ctx);
  if (lt > a1 && lt < a2 + .3) { const out = 1 - fi(lt, a2, .3);
    tagCard(ctx, 900, 520, pk(lt, wb) * out, 'breathe', null, BLUE, 280);
    tagCard(ctx, 180, 460, pk(lt, ws) * out, 'sweat', null, BLUE, 260);
    popAt(ctx, 180, 1100, pk(lt, wp) * out, c => { card(c, 0, 0, 260, 100, '#fff'); drop(c, -80, 8, 30, '#f2d75a'); label(c, 'pee', 30, 6, 40, '#c58423'); }); }
  if (lt > a2 && lt < a3 + .2) popAt(ctx, RX, 640, pk(lt, a2 + .3) * (1 - fi(lt, a3, .2)), c => { jug(c, 0, 0, 280, 400, lerp(.95, .3, fi(lt, a2 + .6, a3 - a2 - .6)), '2.5 L'); text(c, 'EVERY DAY', 0, 280, 54, BLUE, '#000', 0); });
  if (lt > a3) { const k2 = fi(lt, a3 + 1.4, .55); if (k2 < 1) { ctx.save(); const s = lerp(1.8, 1, easeOut(k2)) * pk(lt, a3 + .15); ctx.translate(lerp(RX, 745, k2), lerp(560, 150, k2)); ctx.scale(s, s); ctx.translate(-745, -150); meter(ctx, t, { pct: 100 }); ctx.restore(); } }
};
// =========== THIRST ===========
DRAW.thirst = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, BIG_L], [a2 - .05, BIG_L], [a2 - .05 + ZT, [560, 1150, 2.0]]]);
  studio(ctx, t);
  mitts(ctx, { x: MX, t, pose: lt > a2 ? P.head : P.stand, face: { look: lt < a1 ? [.5, -.6] : [.6, 0], eye: lt > a2 ? 'squint' : 'normal', browAng: lt > a2 ? .3 : 0 }, rest: lt > a2 ? 'frown' : 'flat' });
  const hc = toScr(ctx, HEAD), hr = 124 * (lt > a2 ? 2 : 1.55);
  ui(ctx);
  if (lt < a2) {
    popAt(ctx, RX + 20, 620, pk(lt, .3) * (1 - fi(lt, a2 - .3, .3)), c => {
      circle(c, -190, 210, 20); fillStroke(c, '#fff', 6); circle(c, -140, 150, 30); fillStroke(c, '#fff', 6);
      puffy(c, 0, 0, 190, 6, '#fff', 8);
      rrect(c, -50, -80, 100, 135, 20); c.fillStyle = 'rgba(220,240,255,.95)'; c.fill(); c.save(); rrect(c, -50, -80, 100, 135, 20); c.clip(); c.fillStyle = '#5cc0f2'; c.fillRect(-60, -25, 120, 90); c.restore(); rrect(c, -50, -80, 100, 135, 20); fillStroke(c, null, 7); });
    if (lt > a1) popAt(ctx, RX, 980, pk(lt, a1 + .4), c => { card(c, 0, 0, 420, 140, '#fff'); label(c, 'already', 0, -20, 48, RED); label(c, 'behind', 0, 34, 48, RED); });
  } else {
    [['focus', /focus/i, [170, 560]], ['mood', /mood/i, [910, 620]], ['headache', /headache/i, [910, 1080]]].forEach(([s, re, [x, y]], k) => popAt(ctx, x, y, pk(lt, Wt(S, re) - .05), c => {
      card(c, 0, 0, 290, 120, '#fff'); label(c, s, 36, 6, 38);
      if (k === 0) { [28, 18, 8].forEach((r, j) => { circle(c, -96, 0, r); fillStroke(c, j % 2 ? '#fff' : RED, 5); }); }
      else if (k === 1) { circle(c, -96, 0, 30); fillStroke(c, '#9fc3ff', 5); cuteFace(c, -96, 0, 28, { mood: 'sad' }, t); }
      else { c.beginPath(); c.moveTo(-96, -38); c.lineTo(-120, 4); c.lineTo(-102, 4); c.lineTo(-112, 40); c.lineTo(-82, -8); c.lineTo(-100, -8); c.closePath(); c.lineJoin = 'round'; fillStroke(c, YEL, 5); }
    }));
    if (lt > Wt(S, /headache/i)) for (let i = 0; i < 3; i++) { const a = -2.2 + i * .5, r = hr * 1.15 + Math.sin(t * 12 + i) * 8; line(ctx, hc[0] + Math.cos(a) * r, hc[1] + Math.sin(a) * r, hc[0] + Math.cos(a) * (r + 50), hc[1] + Math.sin(a) * (r + 50), 11, RED); }
  }
};
// =========== BLOOD ===========
DRAW.blood = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2), a3 = Lt(S, 3);
  camK(ctx, lt, [[0, BIG_L], [S.dur, [666, 1250, 1.6]]]); studio(ctx, t);
  const th = fi(lt, .4, Math.max(.5, a1 - .2)) * .85;
  mitts(ctx, { x: MX, t, pose: lt < a2 ? P.point(1.75) : P.stand, face: { look: lt < a2 ? [.6, -.6] : [.5, 0], sweat: lt > a2 && lt < a3 ? 1 : 0, mouth: lt > a3 && !talking(t) ? 'o' : undefined } });
  const bpm = Math.round(lerp(70, 115, fi(lt, a2 + .4, 2))), b = Math.pow(Math.abs(Math.sin(t * Math.PI * bpm / 60)), 8), o2 = 1 - fi(lt, a3, .2);
  if (lt > a2 && lt < a3 + .2) popAt(ctx, CHEST[0] + 5, CHEST[1] - 25, pk(lt, a2 + .1) * o2 * (1 + b * .25), c => heart(c, 0, 0, 52, bpm > 100 ? 'worried' : 'o', t));
  const ch = toScr(ctx, [CHEST[0] + 50, CHEST[1] - 30]); ui(ctx);
  if (lt < a2 + .2) popAt(ctx, RX, 520, pk(lt, .1) * (1 - fi(lt, a2, .2)), c => { vessel(c, 0, 0, 480, 240, th, t); text(c, 'BLOOD', -130, -150, 50, RED, '#000', 0); chevrons(c, 120, 170, 0, t * (1 - th * .7), '#ff8a8a', 3, 30); });
  if (lt > a1 && lt < a2 + .2) popAt(ctx, RX, 860, pk(lt, a1 + .3) * (1 - fi(lt, a2, .2)), c => { card(c, 0, 0, 460, 140, '#fff'); label(c, 'less water =', 0, -20, 44); label(c, 'thicker, slower', 0, 32, 44, RED); });
  if (lt > a2 && lt < a3 + .2) { pointer(ctx, ch[0], ch[1], RX - 120, 640, fi(lt, a2 + .3, .3) * o2); popAt(ctx, RX, 620, pk(lt, a2 + .55) * o2, c => text(c, `${bpm} BPM`, 0, 0, 74, RED, '#000', 0)); }
  if (lt > a3) {
    const wo = Wt(S, /overheat/i), wsw = Wt(S, /sweat/i);
    popAt(ctx, 920, 640, pk(lt, wo - .3), c => thermo(c, 0, 160, 340, lerp(.3, .9, fi(lt, wo, 1.2))));
    popAt(ctx, 690, 560, pk(lt, wsw - .1), c => { drop(c, 0, 0, 64, '#5cc0f2'); line(c, -74, -94, 74, 62, 15, RED); });
    popAt(ctx, 690, 760, pk(lt, wsw + .1), c => text(c, 'less sweat', 0, 0, 48, BLUE, '#000', 0));
  }
};
// =========== KIDNEYS ===========
DRAW.kidney = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), wd = Wt(S, /drink/i);
  camK(ctx, lt, [[0, BIG_L], [S.dur, [666, 1250, 1.6]]]); studio(ctx, t);
  mitts(ctx, { x: MX, t, pose: lt > wd ? P.hold : P.stand, prop: lt > wd ? bottleProp(1) : null, face: { look: lt > a1 ? [.6, -.8] : [.6, .3] } });
  const hug = Math.sin(t * 2) * 3;
  popAt(ctx, BELLY[0] - 10, BELLY[1] - 40, pk(lt, .2), c => { kidney(c, -26 + hug, 0, 26, -1, 'happy', t); kidney(c, 26 - hug, 0, 26, 1, 'happy', t); drop(c, 0, 10, 12, '#5cc0f2'); });
  const kb = toScr(ctx, [BELLY[0] + 30, BELLY[1] - 40]); ui(ctx);
  pointer(ctx, kb[0], kb[1], RX - 160, 900, fi(lt, .45, .3) * (1 - fi(lt, a1, .2)));
  if (lt < a1 + .2) popAt(ctx, RX, 900, pk(lt, .7) * (1 - fi(lt, a1, .2)), c => text(c, 'SAVING MODE', 0, 0, 58, '#2b2a4a', '#000', 0));
  if (lt > a1) { const pale = Wt(S, /pale/i), apple = Wt(S, /apple/i);
    ctx.save(); ctx.translate(RX, 560); ctx.scale(.72, .72); peeChart(ctx, 0, 0, lt - Wt(S, /dark/i) + .2, lt > apple ? 4 : lt > pale ? 0 : null, t); ctx.restore();
    popAt(ctx, RX - 160, 800, pk(lt, pale + .2), c => check(c, 0, 0, 38, true)); popAt(ctx, RX + 160, 800, pk(lt, apple + .2), c => check(c, 0, 0, 38, false)); }
};
// =========== BRAIN ===========
DRAW.brain = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  const tl = lt > a1 ? Math.sin((lt - a1) * 2.2) * .07 * fi(lt, a1, .4) * (1 - fi(lt, a2 + .5, 1) * .6) : 0;
  camK(ctx, lt, [[0, [600, 1150, 2.0]], [a2 - .05, [600, 1150, 2.0]], [a2 - .05 + ZT, BIG_L]]); ctx.rotate(tl);
  studio(ctx, t);
  mitts(ctx, { x: MX, t, pose: lt > a1 && lt < a2 ? P.head : P.stand, face: { eye: lt > a1 && lt < a2 ? 'spiral' : lt > a2 ? 'squint' : 'normal', browAng: .25 }, rest: 'wobble' });
  if (lt > a1 && lt < a2 + 1) starsAround(ctx, HEAD[0] - 10, HEAD[1] - 150, 140, t);
  if (lt > a2) fog(ctx, HEAD[0], HEAD[1] - 40, 160, t, .55 * fi(lt, a2 + .3, 1));
  if (lt > Wt(S, /tingle/i)) for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.6; star5(ctx, MX + 50 + Math.cos(a) * 50, 1330 + Math.sin(a) * 34, 14, a, '#fff'); }
  const hs = toScr(ctx, [HEAD[0] + 60, HEAD[1] - 100]); ui(ctx);
  const bx = lt < a2 ? 860 : RX, by = lt < a2 ? 400 : 520;
  pointer(ctx, hs[0], hs[1], bx - 80, by + 40, fi(lt, .5, .3));
  glow(ctx, bx, by, 210, 'rgba(255,170,200,.45)');
  popAt(ctx, bx, by, pk(lt, .3), c => brain(c, 0, 0, 120, lt > a2 ? 'tired' : lt > a1 ? 'dizzy' : 'worried', t));
  if (lt > a2) popAt(ctx, RX, 860, pk(lt, a2 + .5), c => { card(c, 0, 0, 380, 140, '#fff'); label(c, 'slow +', 0, -20, 50); label(c, 'foggy', 0, 34, 50); });
};
// =========== DANGER ===========
DRAW.danger = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, BIG_L], [S.dur, [666, 1250, 1.62]]]); studio(ctx, t, { bg: '#FFD2C2' });
  mitts(ctx, { x: MX, t, pose: P.stand, face: { eye: 'wide', look: [.6, -.3], browAng: .3, sweat: 1 }, rest: 'wobble' });
  const o = 1 - fi(lt, a2, .2), fl = .5 + .5 * Math.sin(t * 10);
  if (lt > a1 && lt < a2 + .2) { popAt(ctx, BELLY[0] - 10, BELLY[1] - 40, pk(lt, a1 + .2) * o, c => { kidney(c, -26, 0, 26, -1, 'sad', t); kidney(c, 26, 0, 26, 1, 'sad', t); circle(c, 0, 0, 60 + fl * 10); c.lineWidth = 6; c.strokeStyle = `rgba(232,51,58,${.4 + fl * .4})`; c.stroke(); });
    popAt(ctx, CHEST[0] + 5, CHEST[1] - 25, pk(lt, a1 + .9) * o, c => heart(c, 0, 0, 44, 'tired', t)); }
  const kb = toScr(ctx, [BELLY[0] + 40, BELLY[1] - 40]); ui(ctx);
  if (lt < a1 + .2) popAt(ctx, RX, 560, pk(lt, .2) * (1 - fi(lt, a1, .2)) * (1 + Math.sin(t * 8) * .03), c => { text(c, '-10%', 0, -70, 130, RED, '#000', 0); text(c, 'EMERGENCY', 0, 100, 62, '#2b2a4a', '#000', 0); });
  if (lt > a1 && lt < a2 + .2) { pointer(ctx, kb[0], kb[1], RX - 160, 820, fi(lt, a1 + .4, .3) * o); tagCard(ctx, RX, 820, pk(lt, a1 + .6) * o, 'kidneys', 'can start to fail', RED, 360); }
  if (lt > a2) {
    popAt(ctx, RX, 560, pk(lt, a2 + .3), c => { card(c, 0, 0, 440, 320); text(c, '~3 DAYS', 0, -45, 92, RED, INK, 12); label(c, 'without water', 0, 70, 42); });
    glow(ctx, RX, 930, 170 * pk(lt, Wt(S, /heat/i) - .1), 'rgba(255,200,80,.6)');
    popAt(ctx, RX, 930, pk(lt, Wt(S, /heat/i) - .1), c => { sunIcon(c, 0, 0, 70, t); text(c, 'even less', 0, 135, 50, '#ff9f1c', '#000', 0); });
  }
};
// =========== FIX ===========
DRAW.fix = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2), a3 = Lt(S, 3), a4 = Lt(S, 4);
  camK(ctx, lt, [[0, BIG_L], [S.dur, [666, 1250, 1.6]]]); studio(ctx, t);
  const drinking = lt > a1 && lt < a2;
  mittsW(ctx, { x: MX, t, pose: drinking ? P.drink : lt < a1 || lt > a4 ? P.hold : P.stand, prop: (lt < a2 || lt > a4) ? bottleProp(lt > a4 ? .8 : 1, drinking ? -2.2 : 0) : null, face: { look: drinking ? [.6, -.3] : [.6, -.4], eye: drinking ? 'shut' : 'normal' }, rest: 'smile' }, LVL(S.start + lt), t);
  ui(ctx);
  if (lt < a1 + .2) popAt(ctx, RX, 640, pk(lt, .25) * (1 - fi(lt, a1, .2)), c => text(c, 'THE FIX', 0, 0, 100, '#53c46a', '#000', 0));
  if (lt > a1 && lt < a2 + .2) { const o = 1 - fi(lt, a2, .2);
    popAt(ctx, RX, 620, pk(lt, Wt(S, /small/i) - .05) * o, c => { card(c, 0, 0, 420, 130, '#fff'); label(c, 'small sips', 34, 6, 46); check(c, -150, 0, 36, true); });
    popAt(ctx, RX, 800, pk(lt, Wt(S, /big/i) - .05) * o, c => { card(c, 0, 0, 420, 130, '#fff'); label(c, 'big gulps', 34, 6, 46); check(c, -150, 0, 36, false); }); }
  if (lt > a2 && lt < a3 + .2) { const o = 1 - fi(lt, a3, .2);
    // split screen: what sweat really takes out of you
    const ws2 = Wt(S, /salt/i);
    splitPanel(ctx, fi(lt, a2 + .15, .35) * o, 'sweat = water + salt', 'rgba(110,70,210,.35)', (c, w, h) => {
      drop(c, w / 2, h * .32, 90 * pk(lt, a2 + .4), '#5cc0f2');
      text(c, '+', w / 2, h * .52, 90 * pk(lt, ws2 - .2), INK, '#fff', 10);
      shaker(c, w / 2, h * .72, 170 * pk(lt, ws2 - .1)); }, 590); }
  if (lt > a3) {
    const rows = [[/litre/i, 0, c => jug(c, 0, 0, 120, 170, .9, '1 L'), '1 L clean water'], [/sugar/i, 0, c => { sugarCube(c, -24, -16, 66); sugarCube(c, 24, 26, 66); }, '6 tsp sugar'], [/salt/i, 1, c => shaker(c, 0, 0, 105), '½ tsp salt']];
    rows.forEach(([re, n, icon, str], i) => popAt(ctx, RX, 390 + i * 230, pk(lt, Wt(S, re, n) - .1), c => { card(c, 0, 0, 470, 200, '#fff'); c.save(); c.translate(-150, 0); icon(c); c.restore(); label(c, str, 70, 6, 38, INK); }));
    if (lt > a4) popAt(ctx, RX, 1100, pk(lt, a4 + .3), c => text(c, 'REHYDRATION DRINK', 0, 0, 46, '#53c46a', '#000', 0));
  }
};
// =========== FILTER: a cut bottle filling layer by layer on each word, then boil it ===========
const LAYERS = [['cloth', 'catches big bits', '#ECE4D2'], ['fine sand', 'traps fine dirt', '#F2D48A'], ['charcoal', 'absorbs smells', '#3F3C46'], ['coarse sand', 'holds the layers', '#D9A35A'], ['gravel', 'lets water drain', '#A39D93']];
DRAW.filter = (ctx, lt, t, S) => {
  const a6 = Lt(S, 6);
  if (lt < a6) {
    camK(ctx, lt, [[0, BIG_L], [S.dur, [666, 1250, 1.6]]]); studio(ctx, t);
    mitts(ctx, { x: MX, t, pose: lt > Lt(S, 1) ? P.point(1.75) : P.explain(t), face: { look: [.6, 0] } });
    ui(ctx);
    const bx = RX - 170, top = 360, bw = 230, lh = 120;
    popAt(ctx, RX, 270, pk(lt, .2), c => text(c, 'DIY WATER FILTER', 0, 0, 50, BLUE, '#000', 0));
    glow(ctx, bx, top + 330, 330 * pk(lt, .3), 'rgba(140,210,255,.35)');
    popAt(ctx, bx, top + 320, pk(lt, .3), c => {
      // cut plastic bottle, upside down: neck at the bottom drips into a cup
      rrect(c, -bw / 2, -320, bw, 640, 46); c.fillStyle = 'rgba(225,244,255,.75)'; c.fill();
      LAYERS.forEach(([n, , col], i) => { const k = pk(lt, Lt(S, i + 1) - .05, .4); if (k <= 0) return; c.save(); rrect(c, -bw / 2, -320, bw, 640, 46); c.clip(); c.translate(0, -300 + i * lh + lh / 2); c.scale(1, Math.min(1, k)); rrect(c, -bw / 2 + 10, -lh / 2 + 6, bw - 20, lh - 12, 20); fillStroke(c, col, 5); if (i === 4 || i === 2) { for (let q = 0; q < 6; q++) { circle(c, -100 + q * 40, (q % 2) * 18 - 9, 14); c.fillStyle = shadeHex(col, i === 2 ? 1.3 : .8); c.fill(); } } c.restore(); });
      rrect(c, -bw / 2, -320, bw, 640, 46); c.lineWidth = 5; c.strokeStyle = 'rgba(80,140,190,.6)'; c.stroke();
      ellipse(c, -bw / 2 + 40, -200, 14, 90); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
      rrect(c, -40, 320, 80, 50, 16); fillStroke(c, '#CFE9F7', 5);
      const dk = clamp((lt - Lt(S, 5)) / .4); if (dk > 0) for (let q = 0; q < 2; q++) { const ph = (lt * 1.4 + q * .5) % 1; drop(c, 0, 390 + ph * 70, 14, '#5cc0f2'); }
    });
    LAYERS.forEach(([n, note], i) => { const a = Lt(S, i + 1); if (lt < a - .1) return; const y = top + 20 + i * lh + lh / 2;
      tagCard(ctx, 910, y, pk(lt, a + .15), n, note, INK, 280); pointer(ctx, bx + bw / 2 - 20, y, 770, y, fi(lt, a, .3)); });
    return;
  }
  const l = lt - a6; camK(ctx, l, [[0, [666, 1250, 1.8]], [ZT, BIG_L]]); studio(ctx, t);
  popAt(ctx, 930, 1560, pk(l, .1), c => pot(c, 0, 0, .75, t));
  mitts(ctx, { x: MX, t, pose: P.point(1.6), face: { look: [.6, .2] } });
  ui(ctx);
  popAt(ctx, RX, 420, pk(l, .3), c => text(c, 'THEN BOIL IT', -40, 0, 66, RED, '#000', 0));
  popAt(ctx, RX, 620, pk(l, Wt(S, /germs/i) - a6 - .1), c => { card(c, 0, 0, 430, 120, '#fff'); label(c, 'kills the germs', 0, 6, 44); });
};
// =========== OUTRO ===========
DRAW.outro = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, [666, 1250, 1.62]], [a1 - .05, [666, 1250, 1.62]], [a1 - .05 + ZT, BIG_L]]);
  studio(ctx, t);
  biscuit(ctx, { x: 930, y: FLOOR, s: 620 * .42, t, sit: 1, flip: -1, tongue: true, wag: lt > a2 ? 1.4 : 1 });
  mittsW(ctx, { x: MX, t, pose: lt < a1 ? P.hold : lt < a2 ? P.drink : P.wave(t), prop: lt < a2 ? bottleProp(.8, lt > a1 ? -2.2 : 0) : null, face: { look: [.6, 0], eye: lt > a1 && lt < a2 ? 'shut' : 'normal' } }, lerp(.45, .6, fi(lt, .3, 2)), t);
  ui(ctx);
  if (lt < a1) { glow(ctx, RX, 520, 230, 'rgba(90,180,255,.35)'); popAt(ctx, RX, 520, pk(lt, .4), c => { text(c, '#1', 0, -40, 120, '#1d7fd6', '#000', 0); text(c, 'on every survival list', 0, 50, 34, '#5a6a86', '#000', 0); }); }
  if (lt > a1 && lt < a2) popAt(ctx, RX, 520, pk(lt, a1 + .5), c => text(c, 'drink early', 0, 0, 64, '#1d7fd6', '#000', 0));
  if (lt > a2) popAt(ctx, RX, 520, pk(lt, a2 + .5), c => { text(c, 'stay hydrated.', 0, -36, 56, '#1d7fd6', '#000', 0); text(c, 'stay alive.', 0, 36, 56, '#E8333A', '#000', 0); });
};
// =========== END CARD ===========
DRAW.end = (ctx, lt, t) => {
  camAt(ctx, 600, 1170, 1.3); studio(ctx, t);
  biscuit(ctx, { x: 860, y: FLOOR, s: 620 * .42, t, sit: 1, flip: -1, tongue: true, wag: 1.5 });
  mitts(ctx, { x: 520, t, pose: P.wave(t), face: { look: [.6, 0] } });
  ui(ctx);
  popAt(ctx, 540, 260, pk(lt, .1), c => text(c, 'Follow for more', 0, 0, 76, '#2b2a4a', '#000', 0));
  popAt(ctx, 540, 360, pk(lt, .3), c => text(c, 'Mitts explains', 0, 0, 56, '#1d7fd6', '#000', 0));
  popAt(ctx, 540, 470, pk(lt, .6), c => text(c, 'next: is rainwater safe to drink?', 0, 0, 38, '#7a8496', '#000', 0));
};
window.NO_CAPS = t => t < SCN('hook').start + Lt(SCN('hook'), 1) - .05; // the hook's kinetic type replaces the captions

// ======================================================================================================
// v4 (user, 10 Nov): more on screen, more reference-style transitions, Mitts not in every frame.
// Full-screen infographic beats (no Mitts) cut into the scenes with zoom / iris / slide transitions.
// ======================================================================================================
const W2 = (S, re, n) => Wt(S, re, n);
const big = (c, str, x, y, size, col = '#ffffff') => text(c, str, x, y, size, col, '#000', 0);
// leak, line 2: a giant jug draining, "2.5 litres, every day"
const FS_JUG = (ctx, lt, t, S) => fsFrame(ctx, lt - Lt(S, 2), t, c => {
  const l = lt - Lt(S, 2), lv = lerp(.95, .25, clamp(l / Math.max(.5, Lt(S, 3) - Lt(S, 2))));
  glow(c, 540, 860, 520, 'rgba(90,180,255,.35)');
  popAt(c, 540, 860, pk(l, .05, .4), cc => jug(cc, 0, 0, 470, 680, lv, '2.5 L'));
  for (let i = 0; i < 4; i++) { const ph = (l * 1.3 + i / 4) % 1; drop(c, 540 + (i - 1.5) * 40, 1230 + ph * 220, 18, '#5cc0f2'); }
  chevrons(c, 540, 1290, Math.PI / 2, t, '#9fdcff', 3, 40);
  popAt(c, 540, 380, pk(l, .25), cc => big(cc, 'gone. every. day.', 0, 0, 72));
});
// blood, lines 0-1: a huge vessel filling the frame, cells crowding as water drops
const FS_VESSEL = (ctx, lt, t, S) => fsFrame(ctx, lt, t, c => {
  const th = clamp(lt / Math.max(.6, Lt(S, 2) - .3)) * .9;
  c.save(); c.translate(540, 860); c.rotate(-.18); vessel(c, 0, 0, 1500, 560, th, t); c.restore();
  chevrons(c, 760, 1180, -.18, t * (1 - th * .7), '#ffb3a8', 3, 46);
  popAt(c, 540, 380, pk(lt, .1) * (1 - fi(lt, Lt(S, 1), .2)), cc => big(cc, 'your blood', 0, 0, 84));
  if (lt > Lt(S, 1)) popAt(c, 540, 560, pk(lt, Lt(S, 1) + .1), cc => { big(cc, 'less water =', 0, -48, 58); big(cc, 'thicker + slower', 0, 30, 70, '#FFD23A'); });
});
// kidney, lines 1-2: the pee colour chart, big
const FS_PEE = (ctx, lt, t, S) => fsFrame(ctx, lt, t, c => {
  const pale = Wt(S, /pale/i), apple = Wt(S, /apple/i);
  popAt(c, 540, 330, pk(lt, Lt(S, 1) + .1), cc => big(cc, 'check your pee', 0, 70, 76));
  c.save(); c.translate(540, 820); c.scale(1.1, 1.1); peeChart(c, 0, 0, lt - Lt(S, 1) - .2, lt > apple ? 4 : lt > pale ? 0 : null, t); c.restore();
  popAt(c, 540 - 220, 1100, pk(lt, pale + .2), cc => check(cc, 0, 0, 52, true)); popAt(c, 540 + 220, 1100, pk(lt, apple + .2), cc => check(cc, 0, 0, 52, false));
});
// brain, line 0: a giant glossy brain fogging over
const FS_BRAIN = (ctx, lt, t, S) => fsFrame(ctx, lt, t, c => {
  glow(c, 540, 820, 560, 'rgba(255,140,200,.4)');
  popAt(c, 540, 820, pk(lt, .05, .45) * (1 + Math.sin(t * 3) * .02), cc => brain(cc, 0, 0, 290, lt > .9 ? 'worried' : 'o', t));
  fog(c, 540, 700, 330, t, .65 * fi(lt, .6, 1.4));
  popAt(c, 540, 360, pk(lt, .2), cc => big(cc, '-6 to 8%', 0, 0, 96, '#FFD23A'));
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * .5; sparkle(c, 540 + Math.cos(a) * 420, 820 + Math.sin(a) * 380, 18, t + i, 'rgba(255,220,240,.8)'); }
});
// danger, line 2: "3 DAYS" with a burning sun
const FS_DAYS = (ctx, lt, t, S) => fsFrame(ctx, lt - Lt(S, 2), t, c => {
  const l = lt - Lt(S, 2), heat = Wt(S, /heat/i) - Lt(S, 2);
  [0, 1, 2].forEach(i => popAt(c, 300 + i * 240, 820, pk(l, .1 + i * .18), cc => { rrect(cc, -95, -120, 190, 240, 30); cc.fillStyle = '#FFF4EC'; cc.fill(); rrect(cc, -95, -120, 190, 60, 30); cc.fillStyle = '#E8333A'; cc.fill(); cc.fillRect(-95, -90, 190, 30); big(cc, `${i + 1}`, 0, 30, 110, '#3a1030'); }));
  popAt(c, 540, 380, pk(l, .1), cc => big(cc, 'about 3 days', 0, 0, 92));
  if (l > heat - .1) { glow(c, 540, 1240, 340, 'rgba(255,170,60,.55)'); popAt(c, 540, 1180, pk(l, heat - .1), cc => sunIcon(cc, 0, 0, 120, t)); popAt(c, 540, 1420, pk(l, heat + .1), cc => big(cc, 'in the heat: less', 0, 0, 58, '#FFD23A')); }
});
// fix, lines 3-4: the recipe falls into a big glossy jug
const FS_RECIPE = (ctx, lt, t, S) => fsFrame(ctx, lt - Lt(S, 3), t, c => {
  const items = [[/litre/i, 0, '1 litre clean water'], [/sugar/i, 0, '6 tsp sugar'], [/salt/i, 1, '½ tsp salt']];
  glow(c, 540, 1050, 460, 'rgba(90,200,255,.35)');
  popAt(c, 540, 1060, pk(lt, Lt(S, 3), .4), cc => jug(cc, 0, 0, 420, 560, .35 + .2 * (lt > Wt(S, /sugar/i) ? 1 : 0) + .2 * (lt > Wt(S, /salt/i, 1) ? 1 : 0), ''));
  items.forEach(([re, n, str], i) => { const w = Wt(S, re, n); if (lt < w - .1) return; const f = clamp((lt - w) / .6);
    const y = lerp(420, 900, easeIn(f)), a = 1 - clamp((lt - w - .5) / .2);
    c.save(); c.globalAlpha = Math.max(0, a); if (i === 0) drop(c, 540, y, 50, '#5cc0f2'); else if (i === 1) { sugarCube(c, 510, y, 70); sugarCube(c, 570, y + 20, 70); } else shaker(c, 540, y, 120); c.restore();
    popAt(c, 540, 330 + i * 70, pk(lt, w), cc => big(cc, str, 0, 0, 50, i === 0 ? '#9fdcff' : '#ffffff')); });
  if (lt > Lt(S, 4)) { popAt(c, 540, 1460, pk(lt, Lt(S, 4) + .2), cc => big(cc, 'rehydration drink', 0, 0, 74, '#7be38d')); for (let i = 0; i < 6; i++) sparkle(c, 540 + Math.cos(i + t) * 300, 1050 + Math.sin(i * 2 + t) * 300, 22, t + i, '#ffffff'); }
});

const _base = Object.assign({}, DRAW);
DRAW.leak = (ctx, lt, t, S) => beats(ctx, lt, t, S, [[0, _base.leak], [Lt(S, 2) - .1, FS_JUG, 'zoom'], [Lt(S, 3) - .1, _base.leak, 'iris', 540, 700]]);
DRAW.blood = (ctx, lt, t, S) => beats(ctx, lt, t, S, [[0, FS_VESSEL], [Lt(S, 2) - .1, _base.blood, 'zoom']]);
DRAW.kidney = (ctx, lt, t, S) => beats(ctx, lt, t, S, [[0, _base.kidney], [Lt(S, 1) - .1, FS_PEE, 'slide']]);
DRAW.brain = (ctx, lt, t, S) => beats(ctx, lt, t, S, [[0, FS_BRAIN], [Lt(S, 1) - .1, _base.brain, 'iris', 560, 760]]);
DRAW.danger = (ctx, lt, t, S) => beats(ctx, lt, t, S, [[0, _base.danger], [Lt(S, 2) - .1, FS_DAYS, 'zoom']]);
DRAW.fix = (ctx, lt, t, S) => beats(ctx, lt, t, S, [[0, _base.fix], [Lt(S, 3) - .1, FS_RECIPE, 'slide'], [Lt(S, 4) + 1.4, _base.fix, 'iris', 540, 1000]]);

// ---- new title screen (user, 10 Nov): the word DEHYDRATION is full of water and drains dry, drops fall out of the letters ----
const _TT = document.createElement('canvas'); _TT.width = W; _TT.height = H; const _tt = _TT.getContext('2d');
DRAW.title = (ctx, lt, t, S) => {
  camAt(ctx, 540, 960, 1); studio(ctx, t); ui(ctx);
  const d = S.dur, z = 1 + lt * .03, lvl = 1 - easeIn(clamp((lt - .45) / (d - .9)));   // water level inside the letters 1 -> 0
  const WORD = 'DEHYDRATION', SIZE = 132, Y = 900, TOP = Y - SIZE * .46, BOT = Y + SIZE * .42;
  glow(ctx, 540, Y, 620, 'rgba(255,170,110,.35)');
  _tt.setTransform(1, 0, 0, 1, 0, 0); _tt.clearRect(0, 0, W, H); _tt.globalCompositeOperation = 'source-over';
  _tt.font = `700 ${SIZE}px Poppins`; _tt.textAlign = 'center'; _tt.textBaseline = 'middle'; _tt.fillStyle = '#FFF1E2'; _tt.fillText(WORD, 540, Y);
  _tt.globalCompositeOperation = 'source-atop'; const wy = lerp(BOT, TOP, lvl);
  const g = _tt.createLinearGradient(0, TOP, 0, BOT); g.addColorStop(0, '#7fd4ff'); g.addColorStop(1, '#1d7fd6'); _tt.fillStyle = g;
  _tt.beginPath(); _tt.moveTo(0, wy); for (let i = 0; i <= 40; i++) _tt.lineTo(i * 27, wy + Math.sin(i * .8 + t * 6) * 5); _tt.lineTo(W, BOT + 20); _tt.lineTo(0, BOT + 20); _tt.closePath(); _tt.fill();
  ctx.save(); ctx.translate(540, Y); const k = pk(lt, .05, .4) * z; ctx.scale(k, k); ctx.translate(-540, -Y);
  ctx.font = `700 ${SIZE}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 26; ctx.strokeStyle = '#2B1055';
  ctx.shadowColor = 'rgba(30,0,50,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.strokeText(WORD, 540, Y); ctx.shadowColor = 'transparent';
  ctx.drawImage(_TT, 0, 0);
  // drops leaking out of the bottom of the letters
  for (let i = 0; i < 9; i++) { const R = rng(i + 70); const ph = (lt * (1 + R() * .6) + R()) % 1; if (lt < .5) break; ctx.globalAlpha = 1 - ph; drop(ctx, 140 + i * 100 + R() * 30, BOT + 20 + easeIn(ph) * 520, 16 + R() * 8, '#5cc0f2'); } ctx.globalAlpha = 1;
  ctx.restore();
  popAt(ctx, 540, Y - 170, pk(lt, .25, .35), c => big(c, 'what really happens in', 0, 0, 54));
  popAt(ctx, 540, Y + 190, pk(lt, .6, .35), c => big(c, 'Mitts explains', 0, 0, 46, '#FFD23A'));
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * .5; sparkle(ctx, 540 + Math.cos(a) * 470, Y + Math.sin(a) * 300, 20, t + i, 'rgba(255,230,200,.8)'); }
};
