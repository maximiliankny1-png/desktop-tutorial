// ---------- Mitts Explains Ep 1: "What happens when you dehydrate" (scenes keyed to the voiced lines) ----------
const Lt = (S, i) => S.lines[Math.min(i, S.lines.length - 1)].start - S.start;
const Le = (S, i) => S.lines[i].end - S.start;
const Wt = (S, re, n = 0) => { const h = TL.words.filter(w => w.s >= S.start && w.s < S.start + S.dur && re.test(w.w)); return h.length ? h[Math.min(n, h.length - 1)].s - S.start : 1e9; };
// eased camera between framings: keys [[localTime, [cx, cy, z, rot]], ...]
function camK(ctx, lt, keys) { const v = kf(lt, keys, t => easeOut(t)); camAt(ctx, v[0], v[1], v[2], v[3] || 0); }
const sh = (S, i, a = 0) => Lt(S, i) + a;

// ---- breakdown clips rendered with /cartoon-breakdown (bd/f_<name>/f_NNN.jpg, 30 fps); cards land on the narration ----
const BD = {};
['body', 'filter'].forEach(n => { BD[n] = []; for (let i = 1; i <= 233; i++) { const im = new Image(); im.src = `bd/f_${n}/f_${String(i).padStart(3, '0')}.jpg`; BD[n].push(im); } });
window.READY = Promise.all([].concat(...Object.values(BD)).map(im => im.decode().catch(() => 0)));
function bdClip(ctx, name, S, lt, first, n) {
  // burst plays naturally; card i (0..n-1) pops when line first+i starts, then holds until the next one
  let c = Math.min(lt, 1.95);
  for (let i = 0; i < n; i++) { const L0 = Lt(S, first + i) - .1; if (lt >= L0) c = 1.97 + .8 * i + Math.min(lt - L0, .75); }
  const f = clamp(Math.floor(c * 30), 0, BD[name].length - 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(BD[name][f], 0, 0, W, H);
}

// ---- BODY WATER meter (HUD) ----
function METER(t) {
  const lk = SCN('leak'), fx = SCN('fix');
  const t0 = lk.start + Lt(lk, 3) + 2.0; if (t < t0 || t > fx.start + fx.dur) return null;
  const at = id => SCN(id).start;
  const steps = [[t0, 100], [at('thirst') + .6, 100], [at('thirst') + 1.6, 98], [at('blood') + .6, 98], [at('blood') + 1.8, 95], [at('brain') + .6, 95], [at('brain') + 1.8, 93], [at('danger') + .5, 93], [at('danger') + 1.6, 90],
    [fx.start + Lt(fx, 1), 90], [fx.start + Le(fx, 4), 100]];
  const pct = kf(t, steps, x => x);
  const pulse = Math.max(...[at('thirst') + 1.1, at('blood') + 1.2, at('brain') + 1.2, at('danger') + 1.1].map(s => kf(t - s, [[0, 0], [.2, 1], [1, 0]])), t > at('danger') && t < fx.start ? .35 + .35 * Math.sin(t * 8) : 0);
  return { pct, pulse };
}

const DRAW = {};
const MX = 300; // Mitts's usual spot (diagrams live on the right)
// =========== HOOK ===========
DRAW.hook = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, [540, 960, 1.04]], [a1 - .05, [540, 960, 1.0]], [a1 + .3, [470, 1110, 1.55]], [a2 - .05, [470, 1110, 1.6]], [a2 + .3, [540, 930, 1.08]]]);
  studio(ctx, t, lt > a2 ? { top: mixC('#9fdcf0', '#f6a99c', fi(lt, a2, .5)), bot: mixC('#fff1c9', '#ffd9c0', fi(lt, a2, .5)) } : {});
  const lvl = lt < a2 ? .6 : lerp(.6, .5, fi(lt, a2, .8));
  popAt(ctx, 790, 1010, pk(lt, .25), c => { jug(c, 0, 0, 300, 430, lvl, `${Math.round(lvl * 100)}%`); });
  popAt(ctx, 790, 690, pk(lt, .45) * (1 - fi(lt, a1, .2)), c => label(c, 'YOU = WATER', 0, 0, 52));
  const worried = lt > a1 + .2;
  mitts(ctx, { x: MX, t, pose: lt < a1 ? P.explain(t) : P.stand, face: { eye: lt > a2 ? 'wide' : 'normal', look: lt > a1 ? [.3, -.6] : [.6, 0], sweat: lt > a2 ? 1 : 0, browAng: worried ? .25 : 0 }, rest: worried ? 'wobble' : 'smile' });
  if (lt > a1 && lt < a2 + .2) { const ob = 1 - fi(lt, a2, .2); popAt(ctx, 610, 770, ob * pk(lt, a1 + .35), c => { brain(c, 0, 0, 90, lt > a1 + 1.2 ? 'worried' : 'o', t); }); popAt(ctx, 670, 670, ob * pk(lt, a1 + .6), c => badge(c, '-2%', 0, 0, 44, '#ff9f1c')); }
  if (lt > a2) popAt(ctx, 790, 640, pk(lt, a2 + .35), c => { c.rotate(-.06); badge(c, '-10%', 0, 0, 80, RED); });
};
// =========== TITLE ===========
DRAW.title = (ctx, lt, t) => {
  camAt(ctx, 540, 960, 1 + lt * .02); studio(ctx, t);
  for (let i = 0; i < 9; i++) { const R = rng(i + 3); const x = R() * 1080, sp = 300 + R() * 300; drop(ctx, x, ((lt * sp + R() * 1900) % 2100) - 150, 22 + R() * 14, '#8fd3f7'); }
  popAt(ctx, 540, 560, pk(lt, .1), c => badge(c, 'MITTS EXPLAINS', 0, 0, 50, YEL, INK));
  popAt(ctx, 540, 740, pk(lt, .3), c => text(c, 'WHAT HAPPENS', 0, 0, 96, '#fff', INK, 16));
  popAt(ctx, 540, 860, pk(lt, .42), c => text(c, 'WHEN YOU', 0, 0, 96, '#fff', INK, 16));
  popAt(ctx, 540, 1010, pk(lt, .55), c => { c.rotate(-.03); text(c, 'DEHYDRATE', 0, 0, 132, YEL, INK, 20); });
  popAt(ctx, 540, 1580, pk(lt, .7), c => drop(c, 0, 0, 110, '#5cc0f2', { mood: 'sad' }, t));
};
// =========== INTRO ===========
DRAW.intro = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, [540, 960, 1.0]], [S.dur, [520, 980, 1.08]]]);
  studio(ctx, t);
  const pose = lt < a1 ? P.wave(t) : P.hold, lvl = lt < a2 ? 1 : 1 - fi(lt, a2 + .3, .6);
  biscuit(ctx, { x: 690, y: FLOOR, s: 620 * .42, t, sit: 1, flip: -1, tongue: true });
  mitts(ctx, { x: 380, t, pose, prop: lt > a1 ? bottleProp(lvl, lt > a2 ? lerp(0, 2.6, fi(lt, a2 + .2, .6)) : 0) : null, face: { look: lt > a2 ? [.4, -.8] : [.6, 0], browAng: lt > a2 + .6 ? .25 : 0 } });
  if (lt < a1) popAt(ctx, 760, 760, pk(lt, .3), c => { card(c, 0, 0, 420, 150); label(c, "hi, I'm Mitts", 0, 6, 54); });
  if (lt > a1 && lt < a2) popAt(ctx, 800, 820, pk(lt, a1 + .4), c => drop(c, 0, 0, 120, '#5cc0f2', { mood: 'happy' }, t));
  if (lt > a2) { const k = fi(lt, a2 + .9, .8); if (k > 0 && k < 1) drop(ctx, 560, lerp(780, 1560, easeIn(k)), 22, '#5cc0f2'); popAt(ctx, 790, 760, pk(lt, a2 + 1.2), c => { card(c, 0, 0, 420, 150); label(c, 'running dry', 0, 6, 56, RED); }); }
};
// =========== INSIDE (breakdown: you, by water) ===========
DRAW.inside = (ctx, lt, t, S) => {
  bdClip(ctx, 'body', S, lt, 1, 5);
  const ln = Math.max(0, S.lines.findIndex((L, i) => lt >= Lt(S, i) && (i === S.lines.length - 1 || lt < Lt(S, i + 1))));
  biscuit(ctx, { x: 520, y: 1880, s: 420 * .42, t, sit: 1, tongue: true });
  mitts(ctx, { x: 850, y: 1880, s: 420, flip: -1, t, pose: ln >= 1 ? P.point(2.35 + Math.sin(t * 3) * .05) : P.explain(t), face: { look: [.6, -.7] } });
};
// =========== LEAK ===========
DRAW.leak = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2), a3 = Lt(S, 3);
  camK(ctx, lt, [[0, [540, 960, 1.06]], [a3 - .1, [540, 960, 1.0]]]);
  studio(ctx, t);
  // little drops drifting off Mitts all scene
  for (let i = 0; i < 10; i++) { const R = rng(i + 40); const ph = (lt * .45 + R()) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; drop(ctx, MX - 120 + R() * 240, 1350 - R() * 400 - ph * 500, 14 + R() * 8, '#7fcff5'); ctx.restore(); }
  mitts(ctx, { x: MX, t, pose: lt < a1 ? P.explain(t) : lt < a3 ? P.point(1.7) : P.stand, face: { look: lt > a3 ? [.4, -.8] : [.6, 0] } });
  if (lt > a1 && lt < a2 + .3) {
    const out = 1 - fi(lt, a2, .3);
    [['breathe', /breathe/i, 0], ['sweat', /sweat/i, 1], ['pee', /pee/i, 2]].forEach(([s, re, k]) => popAt(ctx, 790, 560 + k * 250, pk(lt, Wt(S, re) - .05) * out, c => {
      card(c, 0, 0, 380, 200);
      if (k === 0) { puffy(c, -110, 10, 70, 2, '#e8f6ff', 6); }
      else drop(c, -110, 14, 46, k === 1 ? '#5cc0f2' : '#f2d75a');
      label(c, s, 60, 8, 52);
    }));
  }
  if (lt > a2 && lt < a3 + .2) popAt(ctx, 790, 900, pk(lt, a2 + .2) * (1 - fi(lt, a3, .2)), c => { jug(c, 0, 0, 300, 420, lerp(.95, .3, fi(lt, a2 + .6, a3 - a2 - .6)), '2.5 L'); badge(c, 'EVERY DAY', 0, 300, 46, BLUE); });
  if (lt > a3) {
    // the countdown starts: a big meter pops in the middle, then flies up into the HUD slot
    const k2 = fi(lt, a3 + 1.4, .55); if (k2 < 1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const s = lerp(2.1, 1, easeOut(k2)) * pk(lt, a3 + .15); ctx.translate(lerp(540, 745, k2), lerp(820, 150, k2)); ctx.scale(s, s); ctx.translate(-745, -150); meter(ctx, t, { pct: 100 }); ctx.restore(); }
  }
};
// =========== THIRST (1-2%) ===========
DRAW.thirst = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, [540, 980, 1.03]], [S.dur, [540, 980, 1.0]]]);
  studio(ctx, t);
  mitts(ctx, { x: MX, t, pose: lt > a2 ? P.head : P.stand, face: { look: lt < a1 ? [.5, -.6] : [.6, 0], eye: lt > a2 ? 'squint' : 'normal', browAng: lt > a2 ? .3 : 0 }, rest: lt > a2 ? 'frown' : 'flat' });
  if (lt < a2) {
    // thought bubble with a glass of water
    popAt(ctx, 760, 880, pk(lt, .3) * (1 - fi(lt, a2 - .3, .3)), c => {
      circle(c, -230, 210, 22); fillStroke(c, '#fff', 6); circle(c, -180, 150, 34); fillStroke(c, '#fff', 6);
      puffy(c, 0, 0, 230, 6, '#fff', 8);
      rrect(c, -60, -90, 120, 160, 20); c.fillStyle = 'rgba(220,240,255,.95)'; c.fill(); c.save(); rrect(c, -60, -90, 120, 160, 20); c.clip(); c.fillStyle = '#5cc0f2'; c.fillRect(-70, -30, 140, 120); c.restore(); rrect(c, -60, -90, 120, 160, 20); fillStroke(c, null, 7);
    });
    if (lt > a1) popAt(ctx, 790, 1130, pk(lt, a1 + .4), c => { card(c, 0, 0, 470, 130, '#fff'); label(c, 'already behind', 0, 6, 50, RED); });
  } else {
    [['focus', /focus/i, [720, 720]], ['mood', /mood/i, [840, 920]], ['headache', /headache/i, [720, 1120]]].forEach(([s, re, [x, y]], k) => popAt(ctx, x, y, pk(lt, Wt(S, re) - .05), c => {
      card(c, 0, 0, 340, 150, '#fff'); label(c, s, 40, 8, 42);
      if (k === 0) { [34, 22, 10].forEach((r, j) => { circle(c, -90, 0, r); fillStroke(c, j % 2 ? '#fff' : RED, 5); }); }
      else if (k === 1) { circle(c, -95, 0, 36); fillStroke(c, '#9fc3ff', 5); cuteFace(c, -95, 0, 34, { mood: 'sad' }, t); }
      else { c.beginPath(); c.moveTo(-100, -42); c.lineTo(-128, 4); c.lineTo(-108, 4); c.lineTo(-120, 44); c.lineTo(-86, -8); c.lineTo(-106, -8); c.closePath(); c.lineJoin = 'round'; fillStroke(c, YEL, 5); }
    }));
  }
};
// =========== BLOOD (3-5%) ===========
DRAW.blood = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2), a3 = Lt(S, 3);
  camK(ctx, lt, [[0, [540, 960, 1.0]], [a2, [540, 960, 1.0]], [a2 + .4, [540, 1000, 1.0]]]);
  studio(ctx, t);
  const th = fi(lt, .4, Math.max(.5, a1 - .2)) * .85;
  const vy = lt < a2 ? 720 : lerp(720, 560, fi(lt, a2, .4)), vs = lt < a2 ? 1 : lerp(1, .7, fi(lt, a2, .4));
  popAt(ctx, 600, vy, pk(lt, .1) * vs, c => { vessel(c, 0, 0, 860, 280, th, t); badge(c, 'BLOOD', -300, -170, 42, RED); });
  if (lt > a1 && lt < a2 + .2) popAt(ctx, 640, 970, pk(lt, a1 + .3) * (1 - fi(lt, a2, .2)), c => { card(c, 0, 0, 640, 130, '#fff'); label(c, 'less water = thicker', 0, 6, 48); });
  if (lt > a2 && lt < a3 + .2) {
    const bpm = Math.round(lerp(70, 115, fi(lt, a2 + .4, 2))), rate = bpm / 60, b = Math.pow(Math.abs(Math.sin(t * Math.PI * rate)), 8);
    popAt(ctx, 740, 920, pk(lt, a2 + .25) * (1 - fi(lt, a3, .2)) * (1 + b * .08), c => heart(c, 0, 0, 140, bpm > 100 ? 'worried' : 'o', t));
    popAt(ctx, 740, 1120, pk(lt, a2 + .5) * (1 - fi(lt, a3, .2)), c => badge(c, `${bpm} BPM`, 0, 0, 46, RED));
  }
  if (lt > a3) {
    popAt(ctx, 900, 1000, pk(lt, Wt(S, /overheat/i) - .3), c => thermo(c, 0, 120, 300, lerp(.3, .9, fi(lt, Wt(S, /overheat/i), 1.2))));
    popAt(ctx, 640, 860, pk(lt, Wt(S, /sweat/i) - .1), c => { drop(c, 0, 0, 60, '#5cc0f2'); c.save(); c.globalAlpha = .9; line(c, -70, -90, 70, 60, 14, RED); c.restore(); });
  }
  mitts(ctx, { x: lt < a2 ? 190 : MX - 80, s: lt < a2 ? 520 : 620, t, pose: lt < a2 ? P.point(2.35) : P.stand, face: { look: [.5, -.7], sweat: lt > a2 && lt < a3 ? 1 : 0, mouth: lt > a3 && !talking(t) ? 'o' : undefined } });
  if (lt > a3) { ctx.save(); camAt(ctx, 540, 1000, 1); ctx.restore(); }
};
// =========== KIDNEYS ===========
DRAW.kidney = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camAt(ctx, 540, 960, 1); studio(ctx, t);
  const ky = lt < a1 ? 820 : lerp(820, 640, fi(lt, a1 + .3, .4)), hug = Math.sin(t * 2) * 6;
  popAt(ctx, 690, ky, pk(lt, .2), c => kidney(c, -100 + hug, 0, 105, -1, 'happy', t));
  popAt(ctx, 690, ky, pk(lt, .35), c => kidney(c, 100 - hug, 0, 105, 1, 'happy', t));
  popAt(ctx, 690, ky + 40, pk(lt, .5), c => drop(c, 0, 0, 44, '#5cc0f2', { mood: 'happy' }, t));
  popAt(ctx, 690, ky - 190, pk(lt, .7), c => badge(c, 'SAVING MODE', 0, 0, 42, YEL, INK));
  if (lt > a1) { const pale = Wt(S, /pale/i), apple = Wt(S, /apple/i); peeChart(ctx, 610, 1070, lt - Wt(S, /dark/i) + .2, lt > apple ? 4 : lt > pale ? 0 : null, t);
    if (lt > pale) popAt(ctx, 310, 950, pk(lt, pale + .2), c => check(c, 0, 0, 40, true)); if (lt > apple) popAt(ctx, 910, 950, pk(lt, apple + .2), c => check(c, 0, 0, 40, false)); }
  mitts(ctx, { x: 150, y: 1920 - 20, s: 470, t, pose: lt > a2 ? P.point(1.9) : P.stand, prop: lt > Wt(S, /drink/i) ? bottleProp(1) : null, face: { look: [.6, -.5] } });
};
// =========== BRAIN (6-8%) ===========
DRAW.brain = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  const tilt = lt > a1 ? Math.sin((lt - a1) * 2.2) * .07 * fi(lt, a1, .4) * (1 - fi(lt, a2 + .5, 1) * .6) : 0;
  camK(ctx, lt, [[0, [540, 960, 1.0]], [a1, [540, 960, 1.0]], [a1 + .4, [500, 1000, 1.08]]]); ctx.rotate(tilt);
  studio(ctx, t);
  popAt(ctx, 780, 760, pk(lt, .25), c => brain(c, 0, 0, 150, lt > a2 ? 'tired' : lt > a1 ? 'dizzy' : 'worried', t));
  if (lt > .8) fog(ctx, 780, 700, 230, t, fi(lt, .8, 1.5) * (lt > a2 ? 1 : .5));
  mitts(ctx, { x: MX, t, pose: lt > a1 && lt < a2 ? P.head : P.stand, face: { eye: lt > a1 && lt < a2 ? 'spiral' : lt > a2 ? 'squint' : 'normal', browAng: .25 }, rest: 'wobble' });
  if (lt > a1 && lt < a2 + 1) starsAround(ctx, MX + 30, 900, 150, t);
  if (lt > Wt(S, /tingle/i)) for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.6; star5(ctx, MX + 140 + Math.cos(a) * 60, 1260 + Math.sin(a) * 40, 14, a, '#fff'); }
  if (lt > a2) popAt(ctx, 780, 1080, pk(lt, a2 + .5), c => { card(c, 0, 0, 440, 130, '#fff'); label(c, 'slow + foggy', 0, 6, 50); });
};
// =========== DANGER (10%+) ===========
DRAW.danger = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camAt(ctx, 540, 960, 1 + lt * .006); studio(ctx, t, { top: '#f6a99c', bot: '#ffe0c6' });
  if (lt < a1 + .2) popAt(ctx, 690, 760, pk(lt, .2) * (1 - fi(lt, a1, .2)) * (1 + Math.sin(t * 8) * .03), c => { badge(c, '-10%', 0, -70, 110, RED); badge(c, 'EMERGENCY', 0, 110, 50, INK, '#fff'); });
  if (lt > a1 && lt < a2 + .2) { const o = 1 - fi(lt, a2, .2);
    popAt(ctx, 720, 800, pk(lt, a1 + .3) * o, c => { kidney(c, -100, 0, 95, -1, 'sad', t); kidney(c, 100, 0, 95, 1, 'sad', t); });
    popAt(ctx, 720, 1080, pk(lt, a1 + .6) * o, c => heart(c, 0, 0, 100, 'tired', t)); }
  if (lt > a2) {
    popAt(ctx, 720, 860, pk(lt, a2 + .3), c => { card(c, 0, 0, 560, 420); text(c, '~3 DAYS', 0, -50, 110, RED, INK, 14); label(c, 'without water', 0, 70, 48); });
    popAt(ctx, 930, 640, pk(lt, Wt(S, /heat/i) - .1), c => { sunIcon(c, 0, 0, 70, t); badge(c, 'even less', 0, 130, 38, '#ff9f1c'); });
  }
  mitts(ctx, { x: MX - 40, t, pose: P.stand, face: { eye: 'wide', look: [.6, -.3], browAng: .3, sweat: 1 }, rest: 'wobble' });
};
// =========== FIX ===========
DRAW.fix = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2), a3 = Lt(S, 3), a4 = Lt(S, 4);
  camAt(ctx, 540, 960, 1); studio(ctx, t);
  const drinking = lt > a1 && lt < a2;
  mitts(ctx, { x: 240, t, pose: drinking ? P.drink : lt < a1 ? P.hold : lt > a4 ? P.hold : P.point(1.9), prop: (lt < a2 || lt > a4) ? bottleProp(lt > a4 ? .8 : 1, drinking ? -2.2 : 0) : null, face: { look: drinking ? [.6, -.3] : [.6, -.2], eye: drinking ? 'shut' : 'normal' }, rest: 'smile' });
  if (lt < a1 + .2) popAt(ctx, 740, 820, pk(lt, .25) * (1 - fi(lt, a1, .2)), c => badge(c, 'THE FIX', 0, 0, 80, '#53c46a'));
  if (lt > a1 && lt < a2 + .2) { const o = 1 - fi(lt, a2, .2);
    popAt(ctx, 730, 720, pk(lt, Wt(S, /small/i) - .05) * o, c => { card(c, 0, 0, 480, 150, '#fff'); label(c, 'small sips', 40, 6, 50); check(c, -170, 0, 40, true); });
    popAt(ctx, 730, 920, pk(lt, Wt(S, /big/i) - .05) * o, c => { card(c, 0, 0, 480, 150, '#fff'); label(c, 'big gulps', 40, 6, 50); check(c, -170, 0, 40, false); }); }
  if (lt > a2 && lt < a3 + .2) { const o = 1 - fi(lt, a3, .2);
    popAt(ctx, 740, 840, pk(lt, a2 + .3) * o, c => { drop(c, -110, 0, 70, '#7fcff5'); shaker(c, 110, 10, 150); badge(c, 'sweat = water + salt', 0, 200, 40, BLUE); }); }
  if (lt > a3) {
    const W1 = Wt(S, /litre/i), W2 = Wt(S, /sugar/i), W3 = Wt(S, /salt/i, 1);
    popAt(ctx, 490, 820, pk(lt, W1 - .1), c => { jug(c, 0, 0, 170, 240, .9, '1 L'); label(c, 'clean water', 0, 190, 34); });
    popAt(ctx, 520 + 30, 820, 1, () => {});
    popAt(ctx, 730, 820, pk(lt, W2 - .1), c => { sugarCube(c, -30, -20, 80); sugarCube(c, 30, 30, 80); label(c, '6 tsp sugar', 0, 150, 32); });
    popAt(ctx, 960, 820, pk(lt, W3 - .1), c => { shaker(c, 0, 0, 120); label(c, '½ tsp salt', 0, 150, 32); });
    if (lt > a4) popAt(ctx, 730, 1090, pk(lt, a4 + .3), c => { badge(c, 'REHYDRATION DRINK', 0, 0, 46, '#53c46a'); });
  }
};
// =========== FILTER (breakdown + boil) ===========
DRAW.filter = (ctx, lt, t, S) => {
  const a6 = Lt(S, 6);
  if (lt < a6) {
    bdClip(ctx, 'filter', S, lt, 1, 5);
    const ln = S.lines.findIndex((L, i) => lt >= Lt(S, i) && (i === S.lines.length - 1 || lt < Lt(S, i + 1)));
    mitts(ctx, { x: 850, y: 1880, s: 420, flip: -1, t, pose: ln >= 1 ? P.point(2.35 + Math.sin(t * 3) * .05) : P.explain(t), face: { look: [.6, -.7] } });
    // clean zoom into the boil shot
    const z = fi(lt, a6 - .3, .3); if (z > 0) overlay(ctx, '#fff1c9', z * .0);
    return;
  }
  const l = lt - a6, z = 1.15 - .15 * easeOut(clamp(l / .35));
  camAt(ctx, 540, 960, z); studio(ctx, t);
  popAt(ctx, 720, 1460, pk(l, .1), c => pot(c, 0, 0, 1.15, t));
  popAt(ctx, 720, 760, pk(l, .35), c => badge(c, 'THEN BOIL IT', 0, 0, 60, RED));
  popAt(ctx, 720, 1370, 0, () => {});
  if (l > 1.6) popAt(ctx, 720, 920, pk(l, Wt(S, /germs/i) - a6 - .1), c => { card(c, 0, 0, 440, 110, '#fff'); label(c, 'kills the germs', 0, 6, 44); });
  mitts(ctx, { x: 230, t, pose: P.point(1.8), face: { look: [.6, -.2] } });
};
// =========== OUTRO ===========
DRAW.outro = (ctx, lt, t, S) => {
  const a1 = Lt(S, 1), a2 = Lt(S, 2);
  camK(ctx, lt, [[0, [540, 960, 1.08]], [a1, [540, 960, 1.0]]]);
  studio(ctx, lt < a1 ? { top: '#5d6b75', bot: '#a7b0a8', floor: '#7d8a6e' } : {});
  if (lt < a1) {
    // cave callback: rock overhang, drips caught in the mittens
    ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(1300, -200); ctx.lineTo(1300, 330); ctx.quadraticCurveTo(900, 470, 560, 380); ctx.quadraticCurveTo(250, 300, -200, 420); ctx.closePath(); fillStroke(ctx, '#4b4f57', 8);
    for (let i = 0; i < 3; i++) { const ph = (lt * .9 + i / 3) % 1; drop(ctx, 600 + i * 6, lerp(400, 1020, easeIn(ph)), 16, '#9fdcf0'); }
  }
  biscuit(ctx, { x: 720, y: FLOOR, s: 620 * .42, t, sit: 1, flip: -1, tongue: true, wag: lt > a2 ? 1.4 : 1 });
  mitts(ctx, { x: 420, t, pose: lt < a1 ? P.cup : lt < a2 ? P.drink : P.wave(t), prop: lt > a1 && lt < a2 ? bottleProp(.8, -2.2) : null, face: { look: lt < a1 ? [.5, -.8] : [.6, 0], eye: lt > a1 && lt < a2 ? 'shut' : 'normal' } });
  if (lt > a1 && lt < a2) popAt(ctx, 790, 760, pk(lt, a1 + .5), c => { card(c, 0, 0, 470, 150, '#fff'); label(c, 'drink early', 0, 6, 56, BLUE); });
  if (lt > a2) popAt(ctx, 760, 760, pk(lt, a2 + .5), c => { card(c, 0, 0, 470, 200, '#fff'); label(c, 'stay hydrated.', 0, -30, 50, BLUE); label(c, 'stay alive.', 0, 40, 50, RED); });
};
// =========== END CARD ===========
DRAW.end = (ctx, lt, t) => {
  camAt(ctx, 540, 960, 1); studio(ctx, t);
  popAt(ctx, 540, 470, pk(lt, .1), c => badge(c, 'MITTS EXPLAINS', 0, 0, 70, YEL, INK));
  popAt(ctx, 540, 660, pk(lt, .3), c => { rrect(c, -330, -70, 660, 140, 70); fillStroke(c, RED, 9); text(c, 'FOLLOW FOR MORE', 0, 6, 58, '#fff', INK, 0); });
  popAt(ctx, 540, 900, pk(lt, .6), c => { card(c, 0, 0, 760, 150, '#fff'); label(c, 'next: is rainwater safe?', 0, 6, 48); });
  biscuit(ctx, { x: 700, y: FLOOR, s: 620 * .42, t, sit: 1, flip: -1, tongue: true, wag: 1.5 });
  mitts(ctx, { x: 400, t, pose: P.wave(t), face: { look: [.6, 0] } });
};
