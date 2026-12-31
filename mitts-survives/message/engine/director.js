// ---------- director: timeline -> cast motion, camera, shot cuts, transitions, captions, HUD ----------
const TLN = window.TL, SC = TLN.scenes, DUR = TLN.total, TOTAL_FRAMES = Math.round(DUR * FPS);
const cv = document.getElementById('c'); cv.width = W * SS; cv.height = H * SS; const X = cv.getContext('2d');
const bufA = document.createElement('canvas'); bufA.width = W * SS; bufA.height = H * SS; const A = bufA.getContext('2d');
const bufB = document.createElement('canvas'); bufB.width = W * SS; bufB.height = H * SS; const B2 = bufB.getContext('2d');
const SZ = { M: 520, T: 545, O: 478, P: 540, B: 236, K: 548, C: 530, G: 455 }, KIND = { M: 'mitts', T: 'theo', O: 'okafor', P: 'pell', K: 'marlow', C: 'captain', G: 'granny' };
const FORM = {
  field: { M: [800, 'stand'], T: [540, 'stand'], O: [1080, 'stand'], B: [940, 'stand'], P: [1380, 'stand'] },
  infirmary: { T: [1610, 'lie'], M: [760, 'stand'], O: [1090, 'sit'], B: [540, 'stand'], P: [2020, 'stand'] },
  radioroom: { M: [1000, 'stand'], P: [620, 'stand'], B: [1130, 'stand'], O: [1300, 'stand'], T: [1560, 'stand'] },
  stadium: { M: [700, 'stand'], T: [450, 'stand'], O: [960, 'stand'], B: [810, 'stand'], P: [1800, 'stand'] },
  gen: { M: [1050, 'stand'], P: [1350, 'stand'], B: [900, 'stand'], O: [650, 'stand'], T: [450, 'stand'] },
  road: {}, busint: {},
  camp: { M: [2126, 'stand', -1], B: [2126, 'stand', -1], O: [2126, 'stand', -1], T: [2126, 'stand', -1] },
  bridge: { M: [480, 'stand'], T: [220, 'stand'], O: [900, 'stand', -1], B: [340, 'stand'] },
  rail: { M: [470, 'stand'], T: [1250, 'stand', -1], O: [800, 'sit'], B: [1340, 'stand'] },
  sea: { M: [480, 'stand'], T: [230, 'stand'], O: [740, 'stand'], B: [590, 'stand'] },
};
const ENTER = { cold: 'cut', dark: 'black', who: 'fade', deal: 'iris', bus: 'fade', road: 'blackiris', station: 'black', ring: 'fade', bridge: 'blackiris', rails: 'fade', sea: 'fade', flash: 'cut', hook: 'black', title: 'amber', wake: 'iris', radio: 'fade', sun: 'blackiris', rest: 'fade', under: 'black', haven: 'white', bedside: 'iris', tour: 'fade', gen: 'black', depot: 'black', dusk: 'fade', night: 'fade', signal: 'blackiris', end: 'black' };
const REVEAL = { 'under:underpass': [1750, 700], 'haven:stadium': [1550, 450, 1.0], 'depot:depot': [3000, 720], 'dusk:field': [3600, 700], 'signal:field': [3600, 700], 'sun:street': [1775, 700] };
const SPEAKER = { M: 'M', T: 'T', O: 'O', P: 'P', K: 'K', C: 'C', G: 'G' };
const clockMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const SETSEQ = {}; // per scene: [{t, set}]
// ---------- 1. cast simulation: piecewise segments per character ----------
const SPEED = { walk: .95, run: 2.0, push: .8 };   // body heights per second
// travel eases in and out (trapezoid speed: ~0.3 s to get going and to stop); walk phase follows the distance, so feet never slide
function travel(g, t) { const D = g.t1 - g.t0, tau = clamp(t - g.t0, 0, D), a = Math.min(.32, D * .3), v = 1 / (D - a);
  return tau < a ? .5 * v * tau * tau / a : tau < D - a ? v * (tau - a / 2) : 1 - .5 * v * (D - tau) * (D - tau) / a; }
function posAt(g, t) { return g.moving ? lerp(g.x0, g.x1, travel(g, t)) : g.x1; }
function simulate() {
  SC.forEach((S, si) => {
    S.chars = {}; S.setSeq = [{ t: S.start, set: S.set }]; let cur = S.set;
    // add a segment; anything that starts later is dropped, and a walk in progress is cut where the character is at that moment
    const seg = (id, o) => { const a = S.chars[id]; while (a.length && a[a.length - 1].t0 >= o.t0 && a.length > 1) a.pop();
      const l = a[a.length - 1]; if (l) { if (l.moving && o.t0 < l.t1) { l.x1 = posAt(l, o.t0); l.t1 = o.t0; } else l.t1 = Math.min(l.t1, o.t0); } a.push(Object.assign({ t1: 1e9 }, o)); };
    for (const id in S.cast) { const [x, pose, fl] = S.cast[id]; S.chars[id] = []; seg(id, { t0: S.start - 1, x0: x, x1: x, pose, flip: fl || 1, turn: true }); }
    const last = id => S.chars[id][S.chars[id].length - 1];
    S.lines.forEach(L => {
      if (L.set2 && L.set2 !== cur) { cur = L.set2; S.setSeq.push({ t: L.start - .06, set: cur });
        const hide = (L.hide || '').split(/[ ,]+/).filter(Boolean);
        for (const id in S.chars) { const f = FORM[cur] && FORM[cur][id]; if (f && !hide.includes(id)) seg(id, { t0: L.start - .06, x0: f[0], x1: f[0], pose: f[1], flip: f[2] || (id === 'P' ? -1 : 1), turn: true }); else seg(id, { t0: L.start - .06, x0: last(id).x1, x1: last(id).x1, pose: 'off', flip: 1 }); } }
      else if (L.hide) for (const id of L.hide.split(/[ ,]+/)) if (S.chars[id]) { const l = last(id), hx = posAt(l, L.start); seg(id, { t0: L === S.lines[0] ? S.start - .5 : L.start - .06, x0: hx, x1: hx, pose: 'off', flip: 1 }); }
      if (L.place) for (const tok of L.place.split(';')) { const m = tok.trim().match(/^(\w):(-?\d+)$/); if (m && S.chars[m[1]]) seg(m[1], { t0: L.start - .06, x0: +m[2], x1: +m[2], pose: 'stand', flip: 1, turn: true }); }
      L.set = cur;
      if (L.act) L.act.split(';').forEach(tok => {
        const m = tok.trim().match(/^(\w):(\w+)(?:\s+(-?\d+))?(?:\s+@(\d+))?(?:\s+\+([\d.]+))?$/); if (!m) return; const [, id, pose, tx, at, dl] = m; if (!S.chars[id]) return;
        const l = last(id), t0 = L.start - .1 + (dl ? +dl : 0), nowX = posAt(l, t0), sz = id === 'B' ? SZ.B : SZ[id];
        if (pose === 'face') { seg(id, { t0: t0 - .05, x0: nowX, x1: nowX, pose: (l.moving && t0 < l.t1) || l.pose === 'push' ? 'stand' : l.pose, flip: +tx < 0 ? -1 : 1, turn: true }); return; }
        if (tx != null && (pose === 'walk' || pose === 'run' || pose === 'push')) {
          const x1 = +tx, dist = Math.abs(x1 - nowX); let dur = Math.max(.5, dist / (SPEED[pose] * sz * (id === 'B' ? (pose === 'run' ? 2.3 : 1.6) : 1)));
          if (at) { const Lt = S.lines[L.idx + +at]; if (Lt) dur = Math.max(.5, Lt.start - .15 - t0); }
          const f = x1 >= nowX ? 1 : -1; seg(id, { t0, t1: t0 + dur, x0: nowX, x1, pose, flip: f, moving: true, turn: true });
          seg(id, { t0: t0 + dur, x0: x1, x1, pose: pose === 'push' ? 'push' : 'stand', flip: f, still: pose === 'push', turn: true });
        } else { seg(id, { t0, x0: nowX, x1: nowX, pose, flip: l.flip }); if (pose === 'cough') seg(id, { t0: t0 + 1.8, x0: nowX, x1: nowX, pose: 'stand', flip: l.flip }); }
      });
      if (S.chars.B && /growl/i.test(L.t) && !/(^|;)\s*B:/.test(L.act || '')) { const b = last('B'), bx = posAt(b, L.start); seg('B', { t0: L.start, x0: bx, x1: bx, pose: 'growl', flip: b.flip }); seg('B', { t0: L.end + .4, x0: bx, x1: bx, pose: 'stand', flip: b.flip }); }
    });
  });
  // facing: a character only turns when it walks, when a shot places it, or to face the person it is talking with
  SC.forEach((S, si) => {
    S.face = {}; for (const id in S.chars) S.face[id] = S.chars[id].filter(g => g.turn).map(g => ({ t: g.t0, f: g.flip }));
    for (const id in S.chars) for (const g of S.chars[id]) if (g.moving) S.face[id].push({ t: g.t1, f: g.flip });
    S.lines.forEach(L => { const sp = SPEAKER[L.w]; if (!sp || !S.chars[sp]) return;
      const lis = listenerOf(si, L, L.start + .05); if (!lis) return;
      const turnTo = (id, other) => { const a = S.chars[id]; let g = a[0]; for (const q of a) if (L.start >= q.t0) g = q; else break;
        const so = SETS[setAt(S, L.start)] || {}, gx = posAt(g, L.start); if (g.pose === 'off' || g.pose === 'lie' || (g.pose === 'sit' && ((so.seat && so.seat(gx) > 0) || (so.bed && so.bed(gx))))) return;
        let te = L.start - .3; if (g.moving && g.t1 > te) { if (g.t1 > L.end) return; te = g.t1 + .02; }
        const me = charStateRaw(si, id, te), o = charStateRaw(si, other, te); if (!me || !o || Math.abs(o.x - me.x) < 20 || Math.abs(o.x - me.x) > 1700) return;
        S.face[id].push({ t: te, f: o.x > me.x ? 1 : -1 }); };
      turnTo(sp, lis); turnTo(lis, sp); });
    for (const id in S.face) S.face[id].sort((a, b) => a.t - b.t);
  });
}
function faceAt(S, id, t, def) { const ev = S.face && S.face[id]; let f = def; if (ev) for (const e of ev) { if (e.t <= t) f = e.f; else break; } return f; }
simulate();
function sceneAt(t) { let i = 0; for (; i < SC.length - 1; i++) if (t < SC[i + 1].start) break; return i; }
function setAt(S, t) { let s = S.setSeq[0].set; for (const q of S.setSeq) if (t >= q.t) s = q.set; return s; }
function lineAt(S, t) { for (const L of S.lines) if (t >= L.start - .02 && t <= L.end + .05) return L; return null; }
function mark(S, re) { const L = S.lines.find(l => re.test(l.t)); return L ? L.start : 1e9; }
function charState(si, id, t) {
  const S = SC[si], a = S.chars[id]; if (!a) return null; let g = a[0];
  for (const q of a) if (t >= q.t0) g = q; else break;
  const moving = !!g.moving && t < g.t1, k = moving ? travel(g, t) : 1, x = lerp(g.x0, g.x1, k);
  let pose = moving ? g.pose : (g.pose === 'walk' || g.pose === 'run' ? 'stand' : g.pose), flip = moving || g.pose === 'push' ? g.flip : faceAt(S, id, t, g.flip);
  const set = setAt(S, t), sz = id === 'B' ? SZ.B : SZ[id], dist = Math.abs(x - g.x0), stride = (pose === 'run' ? 1.4 : id === 'B' ? .55 : .8) * sz;
  let ph = 0.3 + (moving ? dist / stride * Math.PI * 2 : 0); if (g.still || pose === 'push') ph = moving ? ph : 0.5;
  const so = SETS[set] || SETS.street, y = so.ground(x, pose);
  const seat = pose === 'sit' && so.seat ? so.seat(x) / sz : 0, bed = pose === 'sit' && so.bed ? so.bed(x) : false;
  // blend from the previous pose for 0.4 s (sit <-> stand, walk -> stop, crouch, point...)
  let from = null, blend = 1, fromPh = null, fromSeat = null; const gi = a.indexOf(g), pg = gi > 0 ? a[gi - 1] : null;
  if (pg && t - g.t0 < .4 && pg.pose !== 'off' && g.pose !== 'off') {
    const pp = pg.moving ? pg.pose : (pg.pose === 'walk' || pg.pose === 'run' ? 'stand' : pg.pose), np = moving ? g.pose : pose;
    if (pp !== np && pp !== 'lie' && np !== 'lie') { from = pp; blend = clamp((t - g.t0) / .4);
      if (pg.moving) { const st = (pp === 'run' ? 1.4 : id === 'B' ? .55 : .8) * sz; fromPh = .3 + Math.abs(pg.x1 - pg.x0) / st * Math.PI * 2; }
      const pso = SETS[set] || SETS.street; fromSeat = pp === 'sit' && pso.seat ? pso.seat(pg.x1) / sz : 0; } }
  // turning takes 0.2 s
  let turn = null; if (g.pose !== 'off') for (let d = 1; d <= 6; d++) { const tp = t - d / 30; if (tp < S.start) break; const gp = (() => { let q = a[0]; for (const z of a) if (tp >= z.t0) q = z; else break; return q; })();
    const fp = (!!gp.moving && tp < gp.t1) || gp.pose === 'push' ? gp.flip : faceAt(S, id, tp, gp.flip); if (fp !== flip) { turn = (d - 1) / 6; break; } }
  return { id, x, y, pose, flip, ph, moving, set, s: sz, seat, bed, from, blend, fromPh, fromSeat, turn };
}
function charStateRaw(si, id, t) { const S = SC[si], a = S.chars[id]; if (!a) return null; let g = a[0]; for (const q of a) if (t >= q.t0) g = q; else break; const moving = !!g.moving && t < g.t1; return { x: lerp(g.x0, g.x1, moving ? travel(g, t) : 1), off: g.pose === 'off' && !moving }; }
// who the speaker of line L is talking to: whoever spoke the line before or after (if present), else the nearest person (never the dog)
function listenerOf(si, L, t) {
  const S = SC[si], sp = SPEAKER[L.w]; if (!sp) return null; const me = charStateRaw(si, sp, t); if (!me) return null;
  const ok = id => id && id !== sp && id !== 'B' && S.chars[id] && !charStateRaw(si, id, t).off;
  for (let d = 1; d < 4; d++) for (const j of [L.idx - d, L.idx + d]) { const q = S.lines[j]; if (q && ok(SPEAKER[q.w])) return SPEAKER[q.w]; }
  let best = null; for (const id in S.chars) if (ok(id)) { const o = charStateRaw(si, id, t); if (!best || Math.abs(o.x - me.x) < Math.abs(charStateRaw(si, best, t).x - me.x)) best = id; } return best;
}
// ---------- 2. shots ----------
const SHOTS = [], EV = [];
const ALT = { wide: ['wide', 'med', 'wide'], med: ['med', 'close', 'two'], two: ['two', 'close', 'wide'], close: ['close', 'two', 'med'], follow: ['follow', 'med', 'follow'], shadows: ['shadows', 'shadows', 'wide'], reveal: ['reveal', 'reveal', 'wide'], low: ['low', 'med', 'wide'], insert: ['insert', 'insert', 'insert'] };
function buildShots() {
  let n = 0;
  SC.forEach((S, si) => {
    if (['title', 'end'].includes(S.id)) { SHOTS.push({ si, t0: S.start, t1: S.start + S.dur, special: S.id, trans: ENTER[S.id] }); EV.push({ t: S.start, type: 'trans', name: ENTER[S.id] }); return; }
    S.lines.forEach((L, li) => {
      const next = S.lines[li + 1], T1 = next ? next.start - .06 : S.start + S.dur, T0 = li === 0 ? S.start : L.start - .06;
      const segs = [[T0, L.cam || 'wide']]; if (L.cut) for (const tok of L.cut.split(';')) { const m = tok.trim().match(/^([\d.]+)(s?):(.*)$/); if (m) segs.push([m[2] ? L.start + +m[1] : L.start + (L.end - L.start) * +m[1], m[3].trim()]); }
      segs.sort((a, b) => a[0] - b[0]);
      segs.forEach(([t0, camStr], si2) => { const t1 = si2 < segs.length - 1 ? segs[si2 + 1][0] : T1;
      if (/^(ride|ridecam|garage) /.test(camStr)) camStr = 'insert ' + camStr.split(' ').join(':'); let parts = camStr.split(' '), base = parts[0], who = parts[1] || (SPEAKER[L.w] || null);
      const dlg = !!SPEAKER[L.w] && (base === 'close' || base === 'two' || base === 'med') && (!parts[1] || parts[1] === SPEAKER[L.w]);
      if (dlg) { base = 'talk'; who = SPEAKER[L.w]; }
      // chunk by punctuation / length so the picture changes about every 2-4 s
      const cuts = [t0]; const ws = (L.words || []).filter(w => w.s > t0 + .2 && w.s < t1 - .2);
      for (let i = 1; i < ws.length; i++) { const prev = ws[i - 1].w, since = ws[i].s - cuts[cuts.length - 1]; if ((/[,.;:!?—-]$/.test(prev) && since > 1.5) || since > 2.9) cuts.push(ws[i].s - .06); }
      if (L.hold || dlg || base === 'at' || base === 'insert' || base === 'busint') { cuts.length = 1; }
      cuts.forEach((c0, k) => {
        const c1 = k < cuts.length - 1 ? cuts[k + 1] : t1; if (c1 - c0 < .25) return;
        const kind = base === 'talk' || base === 'at' ? base : ALT[base] ? ALT[base][k % 3] : 'wide', first = k === 0 && li === 0 && si2 === 0;
        let trans = first ? ENTER[S.id] : 'cut';
        SHOTS.push({ si, li, k, t0: c0, t1: c1, cam: base === 'busint' ? 'busint' : kind, who: base === 'busint' ? (parts[1] || null) : (who || null), base, trans, insert: base === 'insert' ? (parts[1] || 'radio') : null, at: base === 'at' ? parts.slice(1).map(Number) : null, dlg, set: L.set, mood: L.mood });
        if (trans !== 'cut') EV.push({ t: c0, type: 'trans', name: trans });
      }); });
      if (L.card) EV.push({ t: L.start, type: 'card', name: L.card });
      if (L.fx) EV.push({ t: L.start, type: 'fx', name: L.fx });
    });
    // footsteps from walking/running segments
    for (const id in S.chars) for (const g of S.chars[id]) if (g.moving) { const run = g.pose === 'run', sz = id === 'B' ? SZ.B : SZ[id], dt = (run ? .7 : id === 'B' ? .28 : .4) * sz / (SPEED[g.pose] * sz); for (let t = g.t0 + .2; t < Math.min(g.t1, S.start + S.dur); t += dt) EV.push({ t, type: 'step', who: id, run: run ? 1 : 0, set: setAt(S, t) }); }
  });
  SHOTS.sort((a, b) => a.t0 - b.t0);
  // make the shot list contiguous
  for (let i = 0; i < SHOTS.length - 1; i++) SHOTS[i].t1 = SHOTS[i + 1].t0; SHOTS[SHOTS.length - 1].t1 = DUR;
}
buildShots();
window.EVENTS = EV; window.SHOTS = SHOTS;
// ---------- 3. camera ----------
function camFor(sh, t) {
  const S = SC[sh.si], set = setAt(S, t), so = SETS[set] || SETS.street, chars = {}; for (const id in S.chars) chars[id] = charState(sh.si, id, t);
  let ids = Object.keys(chars); const G = so.ground(960, 'stand'); const u = clamp((t - sh.t0) / Math.max(.1, sh.t1 - sh.t0));
  const meanAt = tt => { let m = 0, n = 0; for (const id in S.chars) { const q = charStateRaw(sh.si, id, tt); if (q && !q.off) { m += q.x; n++; } } return n ? m / n : 960; };
  for (const id of Object.keys(chars)) if (chars[id].pose === 'off') delete chars[id];
  const smooth = () => { let m = 0; for (let i = -2; i <= 2; i++) m += meanAt(t + i * .3); return m / 5; };
  let cam = { x: 960, y: 540, z: 1 };
  const who = sh.who && chars[sh.who] ? chars[sh.who] : null;
  ids = Object.keys(chars); const pick = () => who || chars[ids.find(i => i !== 'B')] || chars[ids[0]] || { x: 960, y: G, s: 500, flip: 1, pose: 'stand', id: '-' };
  const camKind = (!ids.length && !['at', 'reveal', 'shadows', 'insert'].includes(sh.cam)) ? 'wide' : sh.cam;   // nobody on screen (driving shots): stay wide
  switch (camKind) {
    case 'wide': cam = { x: so.wideX || (so.follow ? Math.max(so.minX != null ? so.minX : 960, smooth() + 260) : 960), y: so.wideY || 580, z: so.wideZ || .86 }; break;
    case 'follow': { const f = who || pick(); cam = { x: f.x + 230, y: G - 300, z: 1.28 }; break; }
    case 'med': { const f = pick(); cam = { x: f.x + 60 * f.flip, y: G - 300, z: 1.75 }; break; }
    case 'two': { const f = pick(); let best = null; for (const id of ids) if (chars[id] !== f && id !== 'B' && (!best || Math.abs(chars[id].x - f.x) < Math.abs(best.x - f.x))) best = chars[id]; const mx = best && Math.abs(best.x - f.x) < 800 ? (f.x + best.x) / 2 : f.x; cam = { x: mx, y: G - 290, z: best ? Math.min(2.0, 1500 / Math.max(500, Math.abs(best.x - f.x) + 480)) : 2.0 }; break; }
    case 'close': { const f = pick(); const hs = f.pose === 'sit' || f.pose === 'lie' ? .38 : f.pose === 'crouch' ? .62 : .8; cam = { x: f.x + 50 * f.flip, y: f.y - f.s * hs, z: f.id === 'B' ? 3.2 : 2.35 }; if (f.pose === 'lie') cam.y = f.y - f.s * .15; break; }
    case 'shadows': { const sp = so.spots && so.spots.shadows && so.spots.shadows.length ? so.spots.shadows : null; if (!sp) { cam = { x: 960, y: 540, z: 1 }; break; } const q = sp[(sh.li + sh.k) % sp.length]; cam = { x: q[0], y: q[1] - 120, z: 1.5 }; break; }
    case 'reveal': { const rv = REVEAL[SC[sh.si].id + ':' + set] || (so.spots && so.spots.reveal) || [960, 640]; cam = { x: rv[0], y: rv[1], z: rv[2] || 1.25 }; break; }
    case 'at': cam = { x: sh.at[0], y: sh.at[1], z: sh.at[2] || 1.4 }; break;
    case 'talk': { // a steady two-shot: the speaker and the person they talk to, facing each other; a single close-up if alone
      const f = pick(), L = SC[sh.si].lines[sh.li], lid = listenerOf(sh.si, L, t), l = lid && chars[lid];
      const hy = q => q.y - q.s * (q.pose === 'sit' ? .62 : q.pose === 'lie' ? .2 : .95);
      if (l && Math.abs(l.x - f.x) < 1300) { const lo = Math.min(f.x, l.x), hi = Math.max(f.x, l.x), z = clamp(1600 / (hi - lo + 640), 1.05, 2.0); cam = { x: lerp(l.x, f.x, .55), y: (hy(f) + hy(l)) / 2 + 150 / z, z }; }
      else { const hs = f.pose === 'sit' ? .45 : f.pose === 'lie' ? .15 : .8; cam = { x: f.x + 40 * f.flip, y: f.y - f.s * hs, z: 2.2 }; }
      break; }
    case 'low': { const f = who && who.id !== 'B' ? who : chars.M || pick(); cam = { x: f.x + 90, y: f.y - 150, z: 2.3 }; break; }
  }
  return cam;
}
// ---------- 4. per-set options (time-driven) ----------
function setOpts(sh, set, t) {
  const S = SC[sh.si], o = { t };
  const L = lineAt(S, t) || S.lines[sh.li] || {}, tx = L.t || '';
  if (set === 'street') { o.variant = S.id === 'rest' ? 'school' : null; if (S.id === 'rest') o.ruinX = 2400; o.tod = S.id === 'hook' ? 'dawn' : 'day'; o.arrow = S.id === 'sun'; }
  if (set === 'underpass') { const tD = mark(S, /cloud slides/), tH = mark(S, /Every pale head turns/); o.dark = clamp((t - tD) / .5); o.alert = clamp((t - tH) / 1.4); }
  if (set === 'depot') { o.sun = eio(clamp((t - S.start) / S.dur)) * .9 + .05; const m = charState(sh.si, 'M', t); o.crank = m && m.pose === 'pump' ? t * 5.5 : .5; o.clang = t - mark(S, /hammers the side/);
    o.oil = clamp((t - mark(S, /She drips it/)) / 1); const tq = mark(S, /wheel squeals/); o.wake = clamp((t - tq) / 6); o.turn = t > mark(S, /pale head turns toward/); }
  if (set === 'stadium') { const id = S.id, tB = mark(S, /blaze on/); o.gate = id === 'haven' ? eio(clamp((t - mark(S, /Chains rattle/) + 1.5) / 2.5)) : 1;
    if (id === 'haven') o.tod = 'day';
    else if (id === 'dusk') { o.tod = t > tB ? 'night' : 'dusk'; o.lights = t > tB + .3 ? 1 : 0; o.horde = t > tB; }
    else { o.tod = 'night'; o.horde = true; }
    if (id === 'flash') { const tH = mark(S, /pale heads lift/); o.lightsOut = t < tH + 8 ? clamp((t - S.start) / 2.6) : 1; o.heads = clamp((t - tH - 1.2) / 1.2); }
    if (id === 'signal') { const tD = mark(S, /floodlights begin to die/); o.lightsOut = clamp((t - tD - .6) / 4); o.heads = clamp((t - mark(S, /pale heads lift/)) / 1.5); o.lone = t < tD ? 1 : 0; }
    if (id === 'end') { o.lightsOut = 1; o.heads = 1; } }
  if (set === 'field') { o.night = ['night', 'signal', 'dusk'].includes(S.id) ? 1 : 0; o.edge = S.id === 'signal' || S.id === 'dusk';
    o.camp = S.id === 'night'; o.crowd = /people|four hundred|kids|everyone|tour/i.test(tx) && ['wide', 'at', 'reveal'].includes(sh.cam); o.paint = S.id === 'tour' && t >= mark(S, /painting a number/);
    const lg = S.lines.find(l => /little girl runs past/.test(l.t)); if (lg && S.id === 'tour') o.girl = (t - lg.start - .3) / 4.2;
    const lk = S.lines.find(l => /Kids chasing/.test(l.t)); if (lk) o.kids = (t - lk.start - 2.2) / 5;
    if (S.id === 'signal') { o.lightsOut = clamp((t - mark(S, /floodlights begin to die/) - .6) / 4); o.heads = clamp((t - mark(S, /pale heads lift/)) / 1.5); if (t >= mark(S, /floodlights begin to die/)) o.edge = true; } }
  if (set === 'infirmary') o.night = S.id === 'night' ? .6 : 0;
  if (set === 'gen') { o.low = 1; }
  if (set === 'basement') o.dawn = S.id === 'wake' ? clamp(.5 + (t - S.start) / 20) : .8;
  if (set === 'radioroom' && S.id === 'flash') { o.citydark = 1; o.blackout = .5; return o; }
  if (set === 'radioroom') { o.cough = t - mark(S, /generator coughs/); o.blackout = clamp((t - mark(S, /last light in Haven/) - .8) / 1.6); o.citydark = clamp((t - mark(S, /floodlights begin to die/)) / 4); }
  return o;
}
// ---------- 5. drawing a shot ----------
const MOODC = { ominous: '#e8483f', panic: '#e8483f', tense: '#e8483f', calm: '#f2b14a', warm: '#f2b14a', glad: '#f2b14a', whisper: '#5fd4c8', weak: '#5fd4c8' };
function drawChars(c, sh, t, cam) {
  const S = SC[sh.si], set = setAt(S, t), L = lineAt(S, t); const list = [];
  for (const id in S.chars) { const q = charState(sh.si, id, t); if (q.pose !== 'off') list.push(q); }
  list.sort((a, b) => a.y - b.y || (a.id === 'M') - (b.id === 'M') || a.x - b.x);
  layer(c, cam, 1, () => {
    const extras = extrasFor(sh, S, set, t);
    for (const e of extras.behind) paleFig(c, e);
    carryFix(S, list, t); beforeChars(c, S, set, t, list);
    for (const q of list) { if (q.hidden) continue;
      const talk = L && SPEAKER[L.w] === q.id ? talkAt(L, t) : 0;
      const face = faceFor(S, L, q, t);
      if (q.id === 'B') { biscuit(c, { crown: crownAt(S, t), turn: q.turn, x: q.x, y: q.y, s: q.s, t, pose: q.pose === 'push' ? 'walk' : q.pose, flip: q.flip, wag: q.pose === 'stand' || q.pose === 'sit' ? 8 : 14, eye: L && L.mood === 'panic' ? 'wide' : '', alpha: q.alpha, ears: q.ears, tailDown: q.tailDown, crownSlip: q.crownSlip }); afterChar(c, S, set, q, t); continue; }
      const sick = q.id === 'T' && sickAt(S);
      const pose = q.pose === 'push' ? 'push' : q.pose;
      const reach = reachFor(S, set, q, t);
      if (q.face) Object.assign(face, q.face);
      human(c, { from: q.from, blend: q.blend, fromPh: q.fromPh, fromSeat: q.fromSeat, turn: q.turn, reach, reachB: q.reachB, lean2: q.lean2, kind: KIND[q.id], id: q.id, x: q.x, y: q.y, s: q.s, t, pose, flip: q.flip, ph: q.ph, talk, face, sick, sleep: q.pose === 'lie' && q.id === 'T', pack: q.id === 'M' && packAt(S, t), torn: q.id === 'O' && tornAt(sh.si, t), slump: q.pose === 'sit' && q.id === 'T' && sick && !q.bed, seat: q.seat, bed: q.bed,
        cloth: q.id === 'T' && set === 'infirmary' && ['gen', 'dusk'].includes(S.id), prop: q.prop || null, vest: q.vest, top: q.top, apron: q.apron, alpha: q.alpha, lean: q.lean, headTilt: q.headTilt, handB: q.handB, cane: q.cane != null ? q.cane : q.id === 'O', scarf: q.scarf });
      afterChar(c, S, set, q, t);
      if (q.pose === 'push' && !q.nocart) cartW(c, q.x, q.y, q.s, q.flip, cartCans(S, t), q.ph);
      else if (q.id === 'O' && (set === 'depot' || set === 'stadium')) { const pk = parkedCart(sh.si, t); if (pk) cartW(c, pk.x, q.y, q.s, pk.flip, cartCans(S, t), .5); }
    }
    for (const e of extras.front) paleFig(c, e); afterChars(c, S, set, t, list);
    if (set === 'street' && S.id === 'rest') { const mx = 2400 + 160, y0 = 880 - 800 + 150, g = c.createLinearGradient(mx, 0, mx + 520, 0); g.addColorStop(0, 'rgba(10,12,14,0)'); g.addColorStop(1, 'rgba(10,12,14,.96)'); c.fillStyle = g; c.fillRect(mx, y0, 520, 884 - y0); c.fillStyle = 'rgba(10,12,14,.96)'; c.fillRect(mx + 520, y0, 2400, 884 - y0); }
  });
}
// every character on screen shows a feeling: the speaker plays the line's mood, everyone else reacts to it (a little softer)
const MOODFACE = {
  panic: { eye: 'wide', raise: .7, tilt: -.6, mouth: 'open' }, tense: { raise: .1, tilt: .45, mouth: 'frown' }, ominous: { raise: .3, tilt: -.45, mouth: 'frown' },
  whisper: { raise: .2, tilt: -.35, mouth: 'flat', eye: 'wide' }, weak: { tilt: -.7, eye: 'half', mouth: 'frown' }, warm: { tilt: -.15, mouth: 'smile' },
  glad: { raise: .25, mouth: 'grin' }, calm: { mouth: 'smile' },
};
function faceFor(S, L, q, t) {
  const sp = L && SPEAKER[L.w] === q.id, m = L ? L.mood : S.mood; let f = Object.assign({ eye: 'normal', raise: 0, tilt: 0, mouth: 'flat', look: [.6, 0] }, MOODFACE[m] || {});
  if (S.id === 'flash') Object.assign(f, { eye: 'wide', raise: .75, tilt: -.6, mouth: sp ? 'open' : 'frown' });
  if (!sp) { f.raise *= .7; f.tilt *= .8; if (f.mouth === 'open') f.mouth = 'o'; if (f.mouth === 'grin') f.mouth = 'smile'; if (m === 'calm') f.mouth = q.id === 'O' ? 'flat' : 'smile'; }
  if (q.id === 'O' && (m === 'tense' || m === 'calm') && sp) { f.tilt = .5; f.mouth = 'flat'; }               // Okafor: stern
  if (q.id === 'P' && !['panic', 'weak', 'tense'].includes(m)) { f.mouth = 'smile'; f.tilt = 0; }             // Pell: always that smile
  if (q.id === 'T' && sickAt(S) && !['glad', 'panic'].includes(m)) { f.tilt = Math.min(f.tilt, -.5); if (f.eye === 'normal') f.eye = 'half'; if (f.mouth === 'smile' && !sp) f.mouth = 'flat'; }
  if (q.pose === 'cough') { f.eye = 'shut'; f.mouth = 'open'; }
  return f;
}
function reachFor(S, set, q, t) {  // hands that hold something in the set: the pump crank, the oil bottle over the crank
  if (set !== 'depot') return null; const G = 880;
  if (q.id === 'M' && q.pose === 'pump') { const a = t * 5.5; return [DEPOT_CRANK[0] + Math.cos(a) * DEPOT_CRANK[2], DEPOT_CRANK[1] + Math.sin(a) * DEPOT_CRANK[2]]; }
  if (q.id === 'O' && q.pose === 'pour') return [DEPOT_CRANK[0] + 50, DEPOT_CRANK[1] - 95];
  return null;
}
function parkedCart(si, t) { const a = SC[si].chars.O; if (!a) return null; let pk = null; for (const g of a) { if (g.t0 > t) break; if (g.pose === 'push') pk = { x: posAt(g, Math.min(t, g.t1)), flip: g.flip }; } return pk; }
function bottle(c, h) { c.save(); c.translate(h[0], h[1]); c.rotate(2.2); rr(c, -.03, -.022, .1, .046, .012); fl(c, '#e9c95a'); rr(c, .065, -.012, .035, .026, .006); fl(c, '#b89a3a'); c.restore();
  const tt = (window.__T || 0); for (let i = 0; i < 2; i++) { const d = ((tt * 1.6 + i * .5) % 1); circ(c, h[0] - .05, h[1] + .06 + d * .12, .009); fl(c, `rgba(233,201,90,${1 - d})`); } }
function sickAt(S) { return !['night', 'signal'].includes(S.id); }
function wrench(c, h) { c.save(); c.translate(h[0], h[1]); c.rotate(-.9); cap(c, 0, 0, .2, 0, .03, '#8a9096'); c.beginPath(); c.arc(.22, 0, .035, .6, 5.7); c.lineWidth = .025; c.strokeStyle = '#8a9096'; c.stroke(); c.restore(); }
function soup(c, h) { c.save(); c.translate(h[0] + .02, h[1] + .01); c.beginPath(); c.moveTo(-.07, -.02); c.quadraticCurveTo(0, .08, .07, -.02); c.closePath(); fl(c, '#e9e3d6'); ell(c, 0, -.02, .07, .015); fl(c, '#d9a24a'); c.restore(); }
function packAt(S, t) { return !(S.id === 'wake') && !(S.id === 'radio' && t < mark(S, /packs the bag/)); }
function tornAt(si, t) { const ui = SC.findIndex(s => s.id === 'under'); if (si > ui) return true; if (si < ui) return false; return t > mark(SC[ui], /Not the cardigan/); }
function cartCans(S, t) { if (S.id === 'dusk') return 6; if (S.id !== 'depot') return 0; const tt = mark(S, /Six cans/); const n = Math.floor((t - mark(S, /One can/)) / 1.6) + 1; return t > mark(S, /One can/) ? clamp(n, 0, 6) : 0; }
function cartW(c, x, y, s, flip, n, ph) {
  c.save(); c.translate(x, y); c.scale(s * flip, s);
  cap(c, .33, -.36, .5, -.2, .022, '#5a5e64'); rr(c, .46, -.2, .64, .04, .012); fl(c, '#6a5a4a'); rr(c, .46, -.2, .02, .1, .005); fl(c, '#4a4a50'); rr(c, 1.08, -.26, .02, .1, .005); fl(c, '#4a4a50');
  for (const wx of [.6, .96]) { circ(c, wx, -.066, .066); fl(c, '#2b2b32'); circ(c, wx, -.066, .028); fl(c, '#8a8e94'); }
  for (let i = 0; i < n; i++) { const jx = .5 + (i % 3) * .19, jy = -.2 - Math.floor(i / 3) * .16; rr(c, jx, jy - .16, .15, .16, .02); fl(c, '#c8412d'); rr(c, jx + .035, jy - .2, .07, .04, .01); fl(c, '#8a2a1e'); }
  c.restore();
}
function extrasFor(sh, S, set, t) {
  const R = { behind: [], front: [] }, id = S.id;
  if (id === 'hook') { // dawn: the sunlight sweeps the street, the Pale back away from it into the dark doorways
    const k = clamp((t - S.start - .4) / 4.6); [[700, 575, 1], [1080, 1215, 2], [1560, 1215, 3], [1980, 1775, 4], [2260, 2415, 5]].forEach(([x0, x1, sd], i) => { const kk = clamp(k * 1.25 - i * .06), ex = lerp(x0, x1, eio(kk)); if (kk < 1) R.behind.push({ x: ex, y: 884, s: 500, pose: kk > 0 && kk < 1 ? 'walk' : 'stand', ph: Math.abs(ex - x0) / 340 * 6.28, shade: false, seed: sd, flip: x1 > x0 ? 1 : -1, t, alpha: 1 - clamp((kk - .8) / .2), headTilt: .25 }); });
  }
  if (id === 'under' && t > mark(S, /Every pale head turns/)) { // the horde: rises, then chases at the party's speed, and stops dead at the sunlit mouth
    const tR = mark(S, /Pale rise from the dark/), lead = charStateRaw(sh.si, 'M', t); if (t > tR - .3 && lead) for (let i = 0; i < 14; i++) { const k = clamp((t - tR + .3) / 1.0); const edge = UP_OUT - 110 - 75 * (i % 5) - Math.floor(i / 5) * 25, ex = Math.min(lead.x - 380 - i * 70 - (i % 3) * 40, edge); R.behind.push({ x: ex, y: 868 + (i % 3) * 8, s: 500, pose: ex >= edge - 1 ? 'cover' : 'run', shade: true, seed: i, flip: 1, t, alpha: k }); }
  }
  if (id === 'depot') { // one Pale stands up behind them; the squeal wakes the rest, who follow; the clang pulls them all to the ringing tank
    const tUp = mark(S, /pale figure stands up/), tSq = mark(S, /wheel squeals/), tHam = mark(S, /hammers the side/), tLeap = mark(S, /drops the wrench/);
    if (t > tUp - .2) { const n = t < tSq ? 1 : 5; for (let i = 0; i < n; i++) { let ex, pose = 'walk', d = 1; const x0 = 1180 + i * 64;
      if (t < tSq) { ex = x0; pose = 'stand'; d = 0; }
      else if (t < tHam) { const k = clamp((t - tSq) / Math.max(1, tHam - tSq)); ex = lerp(x0, 1650 + i * 50, k); d = clamp(k * 1.6); }
      else if (t < tLeap) { ex = lerp(1650 + i * 50, 1900 + i * 40, clamp((t - tHam) / Math.max(1, tLeap - tHam))); pose = 'run'; }
      else { const k = clamp((t - tLeap) / 2.4); ex = lerp(1900 + i * 40, 2130 + i * 55, k); pose = k < 1 ? 'run' : 'stand'; }
      R.behind.push({ x: ex, y: lerp(828, 892, d), s: lerp(330, 500, d), pose, ph: ex / 50, shade: true, seed: i + 3, flip: 1, t, id: 'chaser' }); } }
  }
  return R;
}
function drawShot(c, sh, t) {
  c.setTransform(SS, 0, 0, SS, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.shadowColor = 'transparent'; c.filter = 'none';
  const S = SC[sh.si];
  if (sh.special) return drawSpecial(c, sh, t);
  if (sh.insert) { const L = lineAt(S, t) || S.lines[sh.li]; drawInsert(c, sh.insert, t - sh.t0, t, { active: true, top: S.set === 'basement' ? '#3a3026' : '#2a2f3e' }); return; }
  const set = setAt(S, t), so = SETS[set] || SETS.street, cam = camFor(sh, t); window.CURCAM = { x: cam.x, y: cam.y, z: cam.z, cam: sh.cam, set };
  if (sh.cam === 'busint') { drawBusInt(c, sh, t); return; }
  const so2 = setOpts(sh, set, t); so.draw(c, t, cam, so2); drawCharsLit(c, sh, t, cam, set); atmosphere(c, sh, t, cam, set, so2); torchOverlay(c, sh, t, cam, set);
  if (S.id === 'under' || set === 'gen' || set === 'radioroom') { /* ambient darkening handled by sets */ }
  if (set === 'basement' || set === 'infirmary' || set === 'gen' || set === 'radioroom') glow(c, 960, 540, 1500, 'rgba(255,200,120,A)', 0);
  const ph = sceneMood(S); if (ph) { c.fillStyle = ph; c.fillRect(0, 0, W, H); }
  if (S.id === 'signal') { const k = clamp((t - mark(S, /last light in Haven/) - .8) / 1.6); if (k > 0) { c.fillStyle = `rgba(0,0,0,${k})`; c.fillRect(0, 0, W, H); } }
}
function sceneMood(S) { return S.mood === 'ominous' ? 'rgba(20,10,30,.12)' : null; }
// ---------- special scenes: hook, title, end ----------
function drawSpecial(c, sh, t) {
  const S = SC[sh.si], lt = t - S.start, p = lt / S.dur;

  if (sh.special === 'title') {
    SETS.street.draw(c, t, { x: 1300 + lt * 40, y: 560, z: .9 }, { tod: 'dawn', t }); c.fillStyle = 'rgba(8,10,22,.62)'; c.fillRect(0, 0, W, H); glow(c, 960, 640, 900, GL_AMBER, .3 * Math.min(1, lt / .5));
    c.save(); c.globalAlpha = clamp(lt / .3); label(c, 'MITTS SURVIVES', 960, 370, 54, '#e8483f', 'center'); c.restore();
    const k = bo((lt - .15) / .4); c.save(); c.translate(960, 560); c.scale(k, k); label(c, 'THE HAVEN', 0, 0, 230, '#fff', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - .7) / .4); rr(c, 740, 700, 440, 100, 50); fl(c, 'rgba(10,12,24,.8)'); label(c, 'DAY TWO', 960, 752, 62, '#f2b14a', 'center'); c.restore(); return;
  }
  if (sh.special === 'end') { // night stadium, a lone pale figure watching the mast, then the sign-off
    const cam = { x: 1500, y: 560, z: .8 }; SETS.stadium.draw(c, t, cam, { tod: 'night', lightsOut: 1, horde: true, heads: 1, gate: 1 });

    c.fillStyle = `rgba(0,0,0,${1 - clamp(lt / 2.5) * .4})`; c.fillRect(0, 0, W, H);
    const a = clamp((lt - .3) / .5); c.save(); c.globalAlpha = a; label(c, 'TO BE CONTINUED', 960, 300, 110, '#e8483f', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - 1.4) / .6); label(c, 'WHO TURNED OFF THE LIGHTS?', 960, 430, 64, '#fff', 'center'); label(c, 'NEXT: THE ROAD TO THE SEA', 960, 520, 46, '#f2b14a', 'center'); c.restore();
    const k2 = bo((lt - 2.6) / .5); c.save(); c.translate(960, 640); c.scale(k2, k2); rr(c, -420, -60, 840, 120, 60); fl(c, '#e8483f'); label(c, 'SUBSCRIBE  ·  @mitts_survives', 0, 4, 46, '#fff', 'center'); c.restore();
    c.save(); c.globalAlpha = clamp((lt - 3.6) / .6); label(c, 'NEW MITTS SURVIVES EVERY WEEK', 960, 780, 40, '#cfd6ec', 'center'); c.restore();
  }
}
function skyBuildingsSil(c) { const R = rng(31); let x = -40; while (x < W) { const bw = 80 + R() * 120, bh = 160 + R() * 300; c.fillStyle = '#0a0c18'; c.fillRect(x, 900 - bh, bw, bh + 200); for (let wy = 900 - bh + 20; wy < 880; wy += 36) for (let wx = x + 12; wx < x + bw - 16; wx += 28) if (R() < .22) { c.fillStyle = '#e9a95a'; c.fillRect(wx, wy, 12, 18); } x += bw + 4; } }
function drawHook(c, p, lt, S) { // dusk skyline: tilt up the burning tower, find one lit window, zoom through it
  const tilt = eio(p / .76), oy = lerp(520, 0, tilt), z = Math.exp(Math.log(34) * ei((p - .78) / .22));
  vgrad(c, 0, 0, W, H, [[0, '#12183a'], [.5, '#44304f'], [.82, '#c2693c'], [1, '#e8994e']]); const R0 = rng(5); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.15 + R0() * .35})`; c.fillRect(R0() * W, R0() * 600, 3, 3); }
  const L = (d, fn) => { c.save(); c.translate(960, 540 + oy * d); const sc = 1 + (z - 1) * d; c.scale(sc, sc); c.translate(-960, 0); fn(); c.restore(); };
  L(.25, () => { const R = rng(11); for (let i = 0; i < 26; i++) { const bx = -300 + i * 120, bh = 400 + R() * 800; c.fillStyle = mix('#4b4670', '#c2693c', .25); c.fillRect(bx, 350 - bh, 105, bh + 500); } });
  L(.55, () => { const R = rng(21); for (let i = 0; i < 14; i++) { const bx = -300 + i * 170 + R() * 40, bw = 140 + R() * 50, bh = 600 + R() * 900; c.fillStyle = '#242a47'; c.fillRect(bx, 330 - bh, bw, bh + 700); for (let wy = 330 - bh + 30; wy < 330; wy += 44) for (let wx = bx + 14; wx < bx + bw - 20; wx += 34) if (R() < .38) { c.fillStyle = R() < .8 ? '#e9a95a' : '#f6d089'; c.fillRect(wx, wy, 16, 22); } } });
  L(1, () => { c.fillStyle = '#161a31'; c.fillRect(786, -2600, 348, 3000); c.fillStyle = '#1d2240'; c.fillRect(786, -2600, 34, 3000); const R = rng(77);
    for (let j = -30; j <= 6; j++) for (let k = -3; k <= 3; k++) { if (j === 0 && k === 0) continue; const wx = 942 + k * 48, wy = -24 + j * 64, r = R(); if (r < .46) { c.fillStyle = r < .38 ? '#e7a758' : '#f6d089'; c.fillRect(wx, wy, 36, 48); } else if (r < .52) { c.fillStyle = 'rgba(255,170,90,.35)'; c.fillRect(wx, wy, 36, 48); } }
    c.fillStyle = '#f4b860'; c.fillRect(942, -24, 36, 48); glow(c, 960, 0, 120, GL_AMBER, .5); c.fillStyle = '#6b3a22'; c.fillRect(942, 20, 36, 4); c.fillStyle = '#2a1914'; circ(c, 957, -4, 7); c.fill(); c.fillRect(950, 3, 14, 18); c.fillStyle = '#d6403f'; c.fillRect(950, -8, 14, 3); });
  c.save(); c.globalAlpha = 1 - clamp((p - .62) / .1); L(1.25, () => { const R = rng(3); c.fillStyle = '#0c0d1c'; for (let i = 0; i < 18; i++) { const bx = -400 + i * 150, bh = 80 + R() * 210; c.fillRect(bx, 130 - bh + 40, 130, bh + 400); } for (const fx of [700, 960, 1300, 420, 1500]) { const f2 = Math.sin(lt * 9 + fx) * .08; c.save(); c.translate(fx, 110); c.scale(1 + f2, 1 - f2); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-80, -40, -40, -130, 0, -190); c.bezierCurveTo(30, -120, 85, -60, 0, 0); fl(c, '#f08a2c'); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-42, -20, -20, -75, 0, -105); c.bezierCurveTo(16, -66, 46, -30, 0, 0); fl(c, '#ffd166'); c.restore(); glow(c, fx, 30, 420, GL_AMBER, .28); } }); c.restore();
  if (z > 6) { c.fillStyle = '#f4b860'; c.globalAlpha = clamp((z - 6) / 24); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}
// ---------- 6. transitions ----------
function tunnel(c, p, dt) { c.fillStyle = '#0a1224'; c.fillRect(0, 0, W, H); const spin = dt * 5, zin = 1 + ei((dt - .1) / .3) * 2.2;
  for (let i = 14; i >= 0; i--) { const u = ((i / 15) + dt * 1.6) % 1, sz = (60 + Math.pow(u, 2.3) * 2500) * zin, a = .5 + .5 * u; c.save(); c.translate(960, 540); c.rotate(spin + i * .32 - u * 1.4); rr(c, -sz / 2, -sz / 2, sz, sz, sz * .16); c.lineWidth = Math.max(3, sz * .05); c.strokeStyle = i % 2 ? `rgba(232,72,63,${a})` : `rgba(80,120,190,${a * .8})`; c.stroke(); c.restore(); } }
function composeTransition(sh, t, i) {
  const dt = t - sh.t0, tr = sh.trans; let img = A; // A holds the new shot
  const out = X; out.setTransform(SS, 0, 0, SS, 0, 0);
  const D = { iris: .75, blackiris: .85, tunnel: .85, slam: .3, white: .8, black: .9, amber: .6, fade: .8, zoomout: .9, whip: .22, punch: .16, cut: 0 }[tr] || 0;
  if (!D || dt >= D) { out.drawImage(A.canvas, 0, 0, W, H); return; }
  if (tr === 'iris' || tr === 'blackiris') { const t0 = tr === 'blackiris' ? .2 : 0, k = eo((dt - t0) / .5); out.fillStyle = '#000'; out.fillRect(0, 0, W, H); if (k > 0) { out.save(); out.beginPath(); out.arc(960, 540, k * 1250, 0, 7); out.clip(); out.drawImage(A.canvas, 0, 0, W, H); out.restore(); } }
  else if (tr === 'tunnel') { out.save(); tunnel(out, 0, dt); out.restore(); const k = eo((dt - .38) / .4); if (k > 0) { out.save(); out.beginPath(); out.arc(960, 540, k * 1250, 0, 7); out.clip(); out.drawImage(A.canvas, 0, 0, W, H); out.restore(); } }
  else if (tr === 'slam') { const k = 1 + (1 - clamp(dt / .18)) * .3; out.save(); out.translate(960, 540); out.scale(k, k); out.translate(-960, -540); out.drawImage(A.canvas, 0, 0, W, H); out.restore(); out.fillStyle = `rgba(255,255,255,${.7 * (1 - clamp(dt / .14))})`; out.fillRect(0, 0, W, H); }
  else if (tr === 'punch') { const k = 1 + (1 - clamp(dt / .14)) * .1; out.save(); out.translate(960, 540); out.scale(k, k); out.translate(-960, -540); out.drawImage(A.canvas, 0, 0, W, H); out.restore(); }
  else if (tr === 'white' || tr === 'amber' || tr === 'black' || tr === 'fade') { out.drawImage(A.canvas, 0, 0, W, H); const a = 1 - clamp(dt / D); out.fillStyle = tr === 'white' ? `rgba(255,252,236,${a})` : tr === 'amber' ? `rgba(244,184,96,${a})` : `rgba(0,0,0,${a})`; out.fillRect(0, 0, W, H); }
  else if (tr === 'zoomout') { const k = 1 + (1 - eo(dt / D)) * .35; out.save(); out.translate(960, 540); out.scale(k, k); out.translate(-960, -540); out.drawImage(A.canvas, 0, 0, W, H); out.restore(); out.fillStyle = `rgba(0,0,0,${1 - clamp(dt / .6)})`; out.fillRect(0, 0, W, H); }
  else if (tr === 'whip') { // previous shot slides out to the left with motion blur, new one comes in from the right
    const prev = SHOTS[i - 1]; if (!prev) { out.drawImage(A.canvas, 0, 0, W, H); return; } drawShot(B2, prev, prev.t1 - 1e-3); const p = eio(dt / D); out.fillStyle = '#000'; out.fillRect(0, 0, W, H);
    for (let k = 0; k < 6; k++) { out.globalAlpha = 1 / (k + 1); const off = (k - 2.5) * 26 * p; out.drawImage(bufB, -p * W + off, 0, W, H); out.drawImage(A.canvas, (1 - p) * W + off, 0, W, H); } out.globalAlpha = 1; }
}
// ---------- 7. captions + HUD ----------
const CHUNKS = (() => { const ch = []; SC.forEach(S => S.lines.forEach(L => { let cur = null; (L.words || []).forEach((w, i) => { const prev = L.words[i - 1];
  const brk = !cur || cur.words.length >= 4 || (cur.text + ' ' + w.w).length > 26 || (prev && /[,.;:!?—-]$/.test(prev.w)); if (brk) { cur = { words: [w], text: w.w, s: w.s, e: w.e, who: L.w, mood: L.mood, line: L }; ch.push(cur); } else { cur.words.push(w); cur.text += ' ' + w.w; cur.e = w.e; } }); })); ch.forEach((c, i) => { const n = ch[i + 1]; c.e = n && n.s - c.e < .7 ? n.s : Math.min(c.e + .35, n ? n.s : 1e9); }); return ch; })();
const capText = s => s.toLowerCase().replace(/[-–—]/g, ' ').replace(/[^\p{L}\p{N}%' ?]/gu, '').replace(/\s+/g, ' ').trim();
const KEYS = new Set('mitten thread box tick clock grandma drain trap promise ting bell run stop left ramp juniper snowman blinks yellow mittens knitting late radio voice static breath tea snowmobile ice crack gate nine button stops leaving handwriting waves wags bus sea ships brake bridge diesel bleed lanterns beacon dock road sun sunrise shadows shadow dark light lights names fuel generator pale radio haven infected medicine alive run now silence silent harbor sea listening names flare noise cloud gone'.split(' '));
const WHO = { M: '#fff4d6', T: '#cfe3f5', O: '#ffd0da', P: '#bff0ea', R: '#bff0ea', H: '#bff0ea', K: '#f2e2a8', X: '#d8f0e8', G: '#ffd9f0', Y: '#c8fff2' };
function drawCaption(c, t) {
  c.save(); c.setTransform(SS, 0, 0, SS, 0, 0); const gg = c.createLinearGradient(0, 780, 0, 1080); gg.addColorStop(0, 'rgba(6,8,18,0)'); gg.addColorStop(1, 'rgba(6,8,18,.5)'); c.fillStyle = gg; c.fillRect(0, 780, W, 300); c.restore();
  const ck = CHUNKS.find(q => t >= q.s - .03 && t < q.e); if (!ck) return; if (ck.line.card && false) return;
  const k = bo((t - ck.s) / .14), dlg = ck.who !== 'N', words = capText(ck.text).split(' '), col = MOODC[ck.mood] || '#f2b14a';
  let keyI = words.findIndex(w => KEYS.has(w)); if (keyI < 0 && !dlg && words.length > 1) keyI = -1;
  c.save(); c.translate(960, 950 + (1 - clamp(k)) * 14); c.scale(.85 + .15 * clamp(k), .85 + .15 * clamp(k)); c.font = '700 72px Poppins'; c.textBaseline = 'middle'; c.textAlign = 'left';
  const ws = words.map((w, i) => (dlg && i === 0 ? '“' : '') + w + (dlg && i === words.length - 1 ? '”' : '')), widths = ws.map(w => c.measureText(w + ' ').width), tot = widths.reduce((a, b) => a + b, 0) + (keyI >= 0 ? 36 : 0);
  let x = -tot / 2; ws.forEach((w, i) => { const wd = c.measureText(w).width, key = i === keyI; if (key) { x += 18; rr(c, x - 18, -54, wd + 36, 108, 30); fl(c, col); }
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = key ? 0 : 20; c.shadowOffsetY = key ? 0 : 5; c.fillStyle = key ? (col === '#f2b14a' ? '#1b1b24' : col === '#5fd4c8' ? '#0f2a2a' : '#fff') : (dlg ? WHO[ck.who] || '#fff' : '#fff'); c.font = `${dlg ? 'italic ' : ''}700 72px Poppins`; c.fillText(w, x, 4); c.shadowColor = 'transparent'; x += widths[i] + (key ? 18 : 0); });
  c.restore();
}
function clockText(S, t) { const a = clockMin(S.clock[0]), b = clockMin(S.clock[1]), m = Math.round(lerp(a, b, clamp((t - S.start) / S.dur))); const h = Math.floor(m / 60) % 24, mm = m % 60, ap = h >= 12 ? 'PM' : 'AM'; return `DAY ${S.day || 2} · ${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${ap}`; }
function drawHUD(c, t, S) { if (S.id === 'title' || S.id === 'end') return; c.save(); c.setTransform(SS, 0, 0, SS, 0, 0);
  rr(c, 56, 44, 600, 56, 28); fl(c, '#e8483f'); c.fillStyle = '#fff'; c.font = '700 26px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MITTS SURVIVES · THE RIVER', 356, 74);
  rr(c, 56, 112, 340, 50, 25); fl(c, 'rgba(14,16,28,.8)'); circ(c, 92, 137, 9); fl(c, (Math.floor(t * 2) % 2) ? '#ff5a4a' : '#7a2a24'); c.fillStyle = '#fff'; c.font = '700 24px Poppins'; c.textAlign = 'left'; c.fillText(clockText(S, t), 114, 139); c.restore(); }
// ---------- 8. frame ----------
const grain = document.createElement('canvas'); grain.width = grain.height = 256; (() => { const g = grain.getContext('2d'), id = g.createImageData(256, 256), R = rng(5); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (R() - .5) * 150; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); })();
function renderFrame(f) {
  const t = Math.min(f / FPS, DUR - 1e-3); window.__T = t; let i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1); if (i < 0) i = SHOTS.length - 1; const sh = SHOTS[i], S = SC[sh.si];
  drawShot(A, sh, t);
  // info card over the shot
  { for (const L of S.lines) if (L.card) { const nxt = S.lines[L.idx + 1], end = Math.min(L.end + .85, nxt ? nxt.start - .05 : S.start + S.dur); if (t >= L.start && t < end) { A.setTransform(SS, 0, 0, SS, 0, 0); if (L.card === 'haven') drawSplash(A, t - L.start, 'HAVEN', end - L.start); else drawCard(A, L.card, t - L.start, end - L.start); } } }
  composeTransition(sh, t, i); filmFinish(X, sh, t); X.setTransform(SS, 0, 0, SS, 0, 0);
  const v = X.createRadialGradient(960, 540, 560, 960, 540, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,6,16,.4)'); X.fillStyle = v; X.fillRect(0, 0, W, H);
  X.save(); X.globalCompositeOperation = 'overlay'; X.globalAlpha = .045; X.translate((f * 37) % 256, (f * 91) % 256); X.fillStyle = X.createPattern(grain, 'repeat'); X.fillRect(-256, -256, W + 512, H + 512); X.restore();
  drawHUD(X, t, S); drawCaption(X, t);
}
function drawSplash(c, p, name, dur) { const k = bo(p / .4), out = clamp((dur - p) / .3); c.save(); c.setTransform(SS, 0, 0, SS, 0, 0); c.fillStyle = `rgba(6,8,18,${.55 * Math.min(clamp(p / .3), out)})`; c.fillRect(0, 0, W, H); c.translate(960, 480); c.rotate(-.04); c.scale(k, k); c.globalAlpha = out; label(c, name, 0, 0, 260, '#fff', 'center'); label(c, 'POPULATION 400', 0, 150, 60, '#f2b14a', 'center'); c.restore(); }
window.renderFrame = renderFrame; window.TOTAL_FRAMES = TOTAL_FRAMES; window.grab = (q = .93) => cv.toDataURL('image/jpeg', q);
window.READY = Promise.all(['400 40px Anton', '400 40px "Permanent Marker"'].map(f => document.fonts.load(f))).then(() => document.fonts.load('700 40px Poppins')).then(() => document.fonts.load('italic 700 40px Poppins'));

// mouth opening while speaking: each word is split into syllables (~1 per 3 letters), each syllable opens and closes smoothly;
// louder words (longer, or ending a phrase) open wider; between close words the mouth stays slightly parted
function talkAt(L, t) { const ws = L.words || []; for (let i = 0; i < ws.length; i++) { const w = ws[i]; if (t < w.s - .02 || t > w.e + .04) continue;
    const syl = Math.max(1, Math.round(w.w.replace(/[^a-z]/gi, '').length / 3)), p = clamp((t - w.s) / Math.max(.05, w.e - w.s)) * syl, f = p - Math.floor(Math.min(p, syl - 1e-6));
    const amp = .55 + .3 * clamp((w.e - w.s) / .45) + (/[.!?,]$/.test(w.w) ? .15 : 0); return Math.max(.12, Math.pow(Math.sin(f * Math.PI), .8) * amp); }
  for (let i = 1; i < ws.length; i++) if (t > ws[i - 1].e && t < ws[i].s && ws[i].s - ws[i - 1].e < .15) return .1; return 0; }
