// ---------- THE ROAD TO THE SEA v2: choreography, props and set reworks after the user's notes ----------
// Loaded after road.js. Hooks used by director.drawChars: beforeChars / afterChar / afterChars; charState is wrapped so a scene can
// move, hide, fade or re-pose characters (climbing in and out of the bus, pushing the cabinet, carrying, whispering...).
const SI = S => SC.indexOf(S);
const wordT = (S, re, w, d = 0) => { const L = S.lines.find(l => re.test(l.t)); if (!L) return 1e9; const x = (L.words || []).find(q => q.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return (x ? x.s : L.start) + d; };
const lineIdx = (S, i) => S.lines[i] || { start: 1e9, end: 1e9 };
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
function beforeChars(c, S, set, t, list) { const f = BEFORE[S.id]; if (f) f(c, S, set, t, list); }
function afterChars(c, S, set, t, list) { const f = AFTER[S.id]; if (f) f(c, S, set, t, list); }
function afterChar(c, S, set, q, t) { const tr = torchOf(S, t); if (tr && tr.who === q.id && q.pose !== 'off') drawTorch(c, q, tr, t); if (q.after) q.after(c, q, t); }
const BEFORE = {}, AFTER = {}, CHOREO = {};

// ---- charState wrapper: per-scene choreography + the torch holder faces where the beam goes
const _charState = charState;
charState = function (si, id, t) {
  const q = _charState(si, id, t); if (!q) return q; const S = SC[si];
  const tr = torchOf(S, t); if (tr && tr.who === id && q.pose !== 'off') { const want = tt => { const r = torchOf(S, tt); if (!r || r.who !== id) return q.flip; const a = _charState(si, id, tt); return Math.abs(r.x - a.x) < 40 ? a.flip : r.x > a.x ? 1 : -1; };
    const f = want(t); if (!q.moving) { q.turn = null; for (let d = 1; d <= 6; d++) if (want(t - d / 30) !== f) { q.turn = (d - 1) / 6; break; } q.flip = f; } }
  const ch = CHOREO[S.id]; if (ch) ch(q, S, si, t);
  doorFx(q, S, t);
  return q;
};
// ---- getting in / out of a vehicle: DOORS[scene] = { x: door x (or fn of t), rise: px, ev: { id: [[t, 'in'|'out'], ...] } }
const DOORS = {};
function doorFx(q, S, t) {
  if (q.pose === 'off') return; const D = DOORS[S.id] && DOORS[S.id](S); if (!D || !D.ev[q.id]) return; const ev = D.ev[q.id], rise = D.rise || 70, dur = .5;
  let last = null; for (const e of ev) if (t >= e[0]) last = e;
  if (!last) { if (ev[0][1] === 'out') q.pose = 'off'; return; }
  const k = clamp((t - last[0]) / dur), dx = typeof D.x === 'function' ? D.x(t) : D.x;
  if (last[1] === 'in') { if (k >= 1) { q.pose = 'off'; return; } q.x = lerp(q.x, dx, eio(clamp(k * 2))); q.y -= eio(k) * rise; q.alpha = 1 - clamp((k - .45) / .55); q.pose = k < .5 ? 'walk' : 'stand'; q.ph = (q.ph || 0) + k * 3; }
  else if (last[1] === 'out' && k < 1) { q.y -= (1 - eio(k)) * rise; q.alpha = clamp(k / .45); if (q.x === undefined) q.x = dx; }
}
function insideAt(S, id, t) { const D = DOORS[S.id] && DOORS[S.id](S); if (!D || !D.ev[id]) return null; let last = null; for (const e of D.ev[id]) if (t >= e[0]) last = e; if (!last) return D.ev[id][0][1] === 'out'; return last[1] === 'in' ? t > last[0] + .35 : t < last[0] + .15; }

// ===================================================================== FLASHLIGHT
const GEN_VALVE = [800, 880 - 280], GEN_BLEED = [1318, 880 - 175], GEN_START = [1460, 880 - 330];
function torchOf(S, t) { // smoothed: the beam glides between targets instead of jumping
  const r0 = torchRaw(S, t); if (!r0 || !(S && (S.id === 'dark' || S.id === 'cold'))) return r0; let n = 1, x = r0.x, y = r0.y;
  for (let k = 1; k <= 7; k++) { const r = torchRaw(S, t - k * .09); if (r && r.who === r0.who) { const w = 1 - k / 9; x += r.x * w; y += r.y * w; n += w; } } return { who: r0.who, x: x / n, y: y / n, shake: r0.shake };
}
function torchRaw(S, t) {
  if (!S) return null; const set = setAt(S, t), si = SI(S);
  if (S.id === 'cold' && set === 'radioroom') { if (t < after(S, /flashlight clicks on/, .6)) return null;
    const L = lineAt(S, t); let tid = L && SPEAKER[L.w] && SPEAKER[L.w] !== 'P' ? SPEAKER[L.w] : (L && L.w === 'P' ? 'M' : 'M'); if (L && /east stand/.test(L.t)) return { who: 'P', x: 1880, y: 400, shake: 1 };
    const q = charStateRaw(si, tid, t); if (!q) return null; const sz = tid === 'B' ? SZ.B : SZ[tid]; return { who: 'P', x: q.x, y: 880 - sz * .82, shake: 1 }; }
  if (S.id === 'dark' && set === 'gen' && t < after(S, /And roars/, .15)) {
    if (t >= after(S, /forces the broken valve/, .4)) { const k = t < wordT(S, /forces the broken valve/, 'mitts') ? 0 : 1; return { who: 'O', x: k ? GEN_BLEED[0] : GEN_VALVE[0], y: k ? GEN_BLEED[1] : GEN_VALVE[1], shake: .1 }; }
    const P = charStateRaw(si, 'P', t), a = SC[si].chars.P, g = a.find(g => g.moving && t >= g.t0 && t < g.t1);
    if (g) return { who: 'P', x: P.x + 700, y: 880 - 330 + Math.sin(t * 2.6) * 14, shake: .15 };
    const L = lineAt(S, t); if (L && /valve is shut/.test(L.t)) return { who: 'P', x: GEN_VALVE[0], y: GEN_VALVE[1], shake: .1 };
    if (t > lineIdx(S, 4).start - .3 && t < lineIdx(S, 6).start) return { who: 'P', x: cabX(S, t), y: 880 - 300, shake: .1 };
    return { who: 'P', x: 1500 + Math.sin(t * .21) * 60, y: 600 + Math.sin(t * .37) * 18, shake: .1 }; }
  return null;
}
function torchHand(q, tr, t) { // where the hand holding the light goes: arm raised toward the target, a little sway (and a tremble for Pell in the dark)
  const sx = q.x + .03 * q.s * q.flip, sy = q.y - .76 * q.s; let a = Math.atan2(tr.y - sy, tr.x - sx);
  a += (Math.sin(t * 23) * .035 + Math.sin(t * 37.7) * .025 + Math.sin(t * 5.3) * .04) * (tr.shake || 0);
  if (q.flip > 0) a = clamp(a, -1.2, .9); else { let b = Math.PI - (a < 0 ? a + Math.PI * 2 : a); b = clamp(b, -1.2, .9); a = Math.PI - b; }
  return [sx + Math.cos(a) * .27 * q.s, sy + Math.sin(a) * .27 * q.s, a];
}
const TORCHW = {};
function drawTorch(c, q, tr, t) {
  const h = HANDW[q.id]; if (!h) return; const a = torchHand(q, tr, t)[2], ca = Math.cos(a), sa = Math.sin(a);
  const bx = h.x - ca * 26, by = h.y - sa * 26, fx = h.x + ca * 44, fy = h.y + sa * 44;
  cap(c, bx, by, fx, fy, 20, '#2b2e34'); cap(c, fx - ca * 6, fy - sa * 6, fx + ca * 12, fy + sa * 12, 30, '#3a3e46'); cap(c, bx, by, bx + ca * 10, by + sa * 10, 20, '#1c1e22');
  c.save(); c.translate(fx + ca * 14, fy + sa * 14); c.rotate(a); ell(c, 0, 0, 5, 14); fl(c, '#fff6d2'); c.restore();
  c.fillStyle = (LOOKS[KIND[q.id]] || LOOKS.pell).hand; circ(c, h.x, h.y, .036 * q.s); c.fill();
  TORCHW.x = fx + ca * 16; TORCHW.y = fy + sa * 16; TORCHW.a = a; TORCHW.t = t; TORCHW.who = q.id;
}
function reachFor(S, set, q, t) {
  const tr = torchOf(S, t); if (tr && tr.who === q.id) { const h = torchHand(q, tr, t); return [h[0], h[1]]; }
  if (q.reachTo) return q.reachTo;
  if (set === 'rail' && (q.id === 'M' || q.id === 'T') && !q.noPump) { const a = Math.sin(railPump(S, t)) * .28, hx = RAIL_X + 560 + (q.id === 'M' ? -330 : 330) * Math.cos(a), hy = 880 - 340 + (q.id === 'M' ? -330 : 330) * Math.sin(a) + 40; return [hx, hy]; }
  if (set === 'bridge' && S.id === 'bridge' && q.id === 'O' && t > after(S, /drips the last/) && t < after(S, /drips the last/, 4)) return [RC0 + 560, 880 - 470];
  return null;
}
// the dark: everything black except the beam from the lens (and moonlight / the window)
function torchOverlay(c, sh, t, cam, set) {
  const S = SC[sh.si]; let dark = 0;
  if (S.id === 'cold' && set === 'radioroom') dark = t < after(S, /flashlight clicks on/, .6) ? .93 : .9;
  if (S.id === 'dark' && set === 'gen') dark = t < after(S, /And roars/, .2) ? .86 : 0;
  if (!dark) return;
  const tr = torchOf(S, t), scr = (x, y) => [(x - cam.x) * cam.z + 960, (y - cam.y) * cam.z + 540];
  DKx.setTransform(1, 0, 0, 1, 0, 0); DKx.globalCompositeOperation = 'source-over'; DKx.clearRect(0, 0, DKv.width, DKv.height); DKx.fillStyle = `rgba(3,4,12,${dark})`; DKx.fillRect(0, 0, DKv.width, DKv.height);
  DKx.setTransform(SS, 0, 0, SS, 0, 0); DKx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => { const g = DKx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); DKx.fillStyle = g; DKx.fillRect(x - r, y - r, r * 2, r * 2); };
  if (set === 'radioroom') { const [wx, wy] = scr(1880, 380); hole(wx, wy, 560 * cam.z, .5); if (S.id === 'cold' && !tr) { for (const id of ['M', 'B']) { const q = charStateRaw(sh.si, id, t); if (q && !q.off) { const [mx, my] = scr(q.x, 880 - (id === 'B' ? 170 : 420)); hole(mx, my, 300 * cam.z, .42); } } } }
  if (set === 'gen') { for (const lx of [220, 2720]) { const [gx, gy] = scr(lx, 880 - 330); hole(gx, gy, 380 * cam.z, .35); } }
  if (tr && TORCHW.who === tr.who && Math.abs(TORCHW.t - t) < .1) {
    const [sx, sy] = scr(TORCHW.x, TORCHW.y), [tx, ty] = scr(tr.x, tr.y), a = Math.atan2(ty - sy, tx - sx), d = Math.hypot(tx - sx, ty - sy) + 520 * cam.z, sp = set === 'gen' ? .36 : .3;
    const g = DKx.createRadialGradient(sx, sy, 10, sx, sy, d); g.addColorStop(0, 'rgba(0,0,0,.97)'); g.addColorStop(.7, 'rgba(0,0,0,.82)'); g.addColorStop(1, 'rgba(0,0,0,0)'); DKx.fillStyle = g;
    DKx.beginPath(); DKx.moveTo(sx, sy); DKx.arc(sx, sy, d, a - sp, a + sp); DKx.closePath(); DKx.fill();
    hole(tx, ty, 380 * cam.z, 1); hole(sx, sy, 260 * cam.z, .65);
    if (set === 'gen') hole(sx + Math.cos(a) * d * .45, sy + Math.sin(a) * d * .45, 700 * cam.z, .35);   // the spill fills the room a little
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(DKv, 0, 0); c.restore();
    c.save(); c.setTransform(SS, 0, 0, SS, 0, 0); glow(c, sx, sy, 70 * cam.z, GL_WHITE, .85); c.globalCompositeOperation = 'screen'; const g2 = c.createRadialGradient(sx, sy, 0, sx, sy, d * .8); g2.addColorStop(0, 'rgba(255,248,220,.22)'); g2.addColorStop(1, 'rgba(255,248,220,0)'); c.fillStyle = g2; c.beginPath(); c.moveTo(sx, sy); c.arc(sx, sy, d * .8, a - sp * .8, a + sp * .8); c.closePath(); c.fill(); c.restore();
    return; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(DKv, 0, 0); c.restore();
}

// ===================================================================== COLD OPEN: the dark city from above the rooftops, eyes opening in a ring
SETS.nightcity = { cx: 960, ground: () => 880, spots: { reveal: [960, 540], shadows: [] },
  draw(c, t, cam, o) { const S = SC[sceneAt(t)], tM = wordT(S, /Total, perfect darkness/, 'four'), tE = wordT(S, /Total, perfect darkness/, 'ten'), moon = sstep(tM - .3, tM + 1.6, t), eyes = clamp((t - tE + .2) / 3.2);
    layer(c, cam, 0, () => {
      vgrad(c, 0, 0, W, H, [[0, mix('#020309', '#0a1030', moon)], [.6, mix('#03040a', '#141a3c', moon)], [1, mix('#040408', '#1c1c34', moon)]]);
      const R = rng(2); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${(.1 + R() * .5) * (.3 + .7 * moon)})`; c.fillRect(R() * W, R() * 560, R() < .1 ? 3 : 2, R() < .1 ? 3 : 2); }
      const mx = 1480, my = 210; glow(c, mx, my, 520, 'rgba(190,205,255,A)', .3 * moon); circ(c, mx, my, 62); fl(c, mix('#20222e', '#e8ecf6', moon)); c.fillStyle = `rgba(150,160,190,${.35 * moon})`; circ(c, mx - 18, my - 10, 12); c.fill(); circ(c, mx + 20, my + 16, 9); c.fill();
      for (let i = 0; i < 5; i++) { const cx = ((i * 520 + t * 14) % 2600) - 300, cy = 150 + i * 46; ell(c, cx, cy, 260, 34); c.fillStyle = `rgba(30,34,60,${.75 - moon * .35})`; c.fill(); }
      // far skyline (dead, no lights), the stadium bowl, nearer blocks
      const skl = (seed, base, hmin, hv, col) => { const R2 = rng(seed); let x = -60; while (x < W + 60) { const bw = 60 + R2() * 130, bh = hmin + R2() * hv; c.fillStyle = col; c.fillRect(x, base - bh, bw, bh + 400); if (R2() < .3) { c.fillRect(x + bw * .4, base - bh - 40, 6, 40); } x += bw + 6; } };
      skl(5, 640, 120, 240, mix('#06070e', '#1a1e38', moon)); skl(9, 700, 60, 180, mix('#05060c', '#141830', moon));
      c.fillStyle = mix('#07080f', '#262a48', moon); c.beginPath(); c.moveTo(560, 760); c.lineTo(600, 600); c.quadraticCurveTo(960, 540, 1320, 600); c.lineTo(1360, 760); c.closePath(); c.fill();
      c.fillStyle = mix('#090a12', '#30345a', moon); c.beginPath(); c.ellipse(960, 600, 380, 52, 0, 0, 7); c.fill(); c.fillStyle = mix('#030308', '#0c0e1c', moon); c.beginPath(); c.ellipse(960, 606, 330, 36, 0, 0, 7); c.fill();
      for (const fx of [630, 800, 1120, 1290]) { cap(c, fx, 600, fx, 470, 6, mix('#07080f', '#2a2e4e', moon)); rr(c, fx - 26, 452, 52, 20, 3); fl(c, mix('#07080f', '#3a3e5e', moon)); }
      c.fillStyle = mix('#05060a', '#161a2e', moon); c.fillRect(0, 760, W, 400);
      // ten thousand eyes: a ring that opens outward from the stadium wall
      const R3 = rng(77); for (let i = 0; i < 1100; i++) { const a = R3() * Math.PI * 2, rr0 = .25 + R3() * .9, ex = 960 + Math.cos(a) * (430 + rr0 * 520), ey = 690 + Math.sin(a) * (70 + rr0 * 110) + rr0 * 40;
        if (ey < 640 && Math.abs(ex - 960) < 380) continue; const on = clamp((eyes - R3() * .85) * 6); if (on <= 0) continue; const bl = blinkAt(t, i * .37); const s2 = 1.3 + rr0 * 2.2; if (moon > .3 && i % 3 === 0) { c.fillStyle = `rgba(4,4,10,${on * .85})`; ell(c, ex + 1, ey + 6 * s2, 6 * s2, 7 * s2); c.fill(); c.fillRect(ex - 5 * s2, ey + 11 * s2, 12 * s2, 22 * s2); c.fillStyle = `rgba(255,236,214,${on * .9})`; }
        c.fillStyle = `rgba(255,236,214,${on * .9})`; c.fillRect(ex - 3 * s2, ey, 2.4 * s2, 2.4 * s2 * bl); c.fillRect(ex + 1.2 * s2, ey, 2.4 * s2, 2.4 * s2 * bl); }
      if (eyes > 0) glow(c, 960, 700, 900, 'rgba(255,220,200,A)', .08 * eyes);
      c.fillStyle = mix('#020205', '#0a0b16', moon); c.beginPath(); c.moveTo(0, 1080); c.lineTo(0, 900); for (let x = 0; x <= W; x += 80) c.lineTo(x, 900 - (x % 240 === 0 ? 120 : 60) - (Math.sin(x * .013) * 30)); c.lineTo(W, 1080); c.closePath(); c.fill();   // rooftop edge in the foreground
    }); } };

// ===================================================================== GENERATOR ROOM: the door + cabinet barricade, valve, bleed screw, starter
const GEN_DOOR = -600, CAB_W = 250, CAB_H = 430;
function cabX(S, t) { const T = _charState(SI(S), 'T', t); const t0 = lineIdx(S, 4).start; if (!T || t < t0 - .1) return -230; return Math.min(-230, T.x - .31 * SZ.T - CAB_W / 2 + 10); }
const _genDraw = SETS.gen.draw;
SETS.gen.draw = function (c, t, cam, o) { _genDraw.call(this, c, t, cam, o); const S = SC[sceneAt(t)], G = 880;
  layer(c, cam, 1, () => {
    // steel door in a concrete frame, with the stairwell behind it
    rr(c, GEN_DOOR - 150, G - 520, 300, 520, 6); fl(c, '#2a2d31'); rr(c, GEN_DOOR - 126, G - 496, 252, 496, 4); fl(c, '#0d0e10'); for (let k = 0; k < 6; k++) { c.fillStyle = '#16181b'; c.fillRect(GEN_DOOR - 126, G - 70 - k * 70, 252 - k * 30, 14); }
    c.save(); c.translate(GEN_DOOR + 126, G - 496); c.scale(-.35, 1); rr(c, 0, 0, 252, 496, 4); fl(c, '#4a5058'); c.fillStyle = '#3a3f46'; c.fillRect(30, 40, 192, 160); c.fillRect(30, 260, 192, 200); c.restore();
    rr(c, GEN_DOOR - 70, G - 600, 140, 50, 6); fl(c, '#3a7a4a'); label(c, 'EXIT', GEN_DOOR, G - 573, 30, '#e9ffe9', 'center');
    // the valve on the fuel line (handle snapped off; after the wrench it's open) and the bleed screw on the generator
    const tw = after(S, /forces the broken valve/), open = S.id === 'dark' ? clamp((t - tw - 1.2) / 1.2) : 1;
    circ(c, GEN_VALVE[0], GEN_VALVE[1], 26); fl(c, '#b43a2a'); c.save(); c.translate(GEN_VALVE[0], GEN_VALVE[1]); c.rotate(open * Math.PI / 2); cap(c, 0, 0, 0, -30, 12, '#8a8e94'); c.restore();
    circ(c, GEN_BLEED[0], GEN_BLEED[1], 13); fl(c, '#c8ccd0'); c.save(); c.translate(GEN_BLEED[0], GEN_BLEED[1]); poly(c, [[-8, -5], [0, -9], [8, -5], [8, 5], [0, 9], [-8, 5]], '#8a8e94'); c.restore();
    const tb = lineIdx(S, 16).start, tz = after(S, /He tightens the screw/); if (S.id === 'dark' && t > tb - .3 && t < tz + .8) { for (let i = 0; i < 10; i++) { const d = (t * 1.7 + i / 10) % 1; circ(c, GEN_BLEED[0] + 6 + d * 30, GEN_BLEED[1] + 12 + d * d * 170, 5); fl(c, `rgba(217,169,42,${.8 * (1 - d)})`); } }
    rr(c, GEN_START[0] - 40, GEN_START[1] - 46, 80, 92, 8); fl(c, '#2b2f34'); circ(c, GEN_START[0], GEN_START[1] - 12, 18); fl(c, t > after(S, /Pell hits the starter/) ? '#5be89a' : '#2f8a4a'); rr(c, GEN_START[0] - 22, GEN_START[1] + 14, 44, 18, 4); fl(c, '#d6403f');
    // the cabinet: dragged across the doorway
    const cx = S.id === 'dark' ? cabX(S, t) : GEN_DOOR; rr(c, cx - CAB_W / 2, G - CAB_H, CAB_W, CAB_H, 8); fl(c, '#5a646e'); c.fillStyle = '#4a535c'; c.fillRect(cx - CAB_W / 2 + 14, G - CAB_H + 20, CAB_W - 28, 190); c.fillRect(cx - CAB_W / 2 + 14, G - CAB_H + 224, CAB_W - 28, 190);
    for (const yy of [G - CAB_H + 110, G - CAB_H + 320]) { rr(c, cx - 30, yy, 60, 12, 6); fl(c, '#c0c4c8'); } c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(cx - CAB_W / 2 + 4, G - CAB_H + 4, 10, CAB_H - 8);
  }); };
CHOREO.dark = (q, S, si, t) => {
  if (setAt(S, t) !== 'gen') return; const t4 = lineIdx(S, 4).start, t5 = lineIdx(S, 5).start;
  if ((q.id === 'T' || q.id === 'O') && t > t4 - .1 && t < t5 + .3) { q.nocart = true; if (q.id === 'O') q.y += 24; }
  if (q.id === 'O' && t >= t4 - .1 && t < lineIdx(S, 6).start + .2) q.y += 24;
  // Pell: the wrench on the valve (two hands, levering), then the starter button
  const tw = after(S, /forces the broken valve/), tS = after(S, /Pell hits the starter/);
  if (q.id === 'P' && t > tw + .3 && t < lineIdx(S, 16).start) { const k = clamp((t - tw - .6) / 2.2), w = Math.sin(clamp(k) * Math.PI * 2.5) * .5 * (1 - k * .3);
    q.reachTo = [GEN_VALVE[0] + 30 + Math.cos(-1.2 + w) * 110, GEN_VALVE[1] + Math.sin(-1.2 + w) * 110]; q.reachB = [GEN_VALVE[0] + 30 + Math.cos(-1.2 + w) * 170, GEN_VALVE[1] + Math.sin(-1.2 + w) * 170]; q.lean2 = .1;
    q.after = (c, q2) => { const a = -1.2 + w; cap(c, GEN_VALVE[0] + 8, GEN_VALVE[1], GEN_VALVE[0] + 30 + Math.cos(a) * 200, GEN_VALVE[1] + Math.sin(a) * 200, 16, '#8a9096'); c.lineWidth = 12; c.strokeStyle = '#8a9096'; c.beginPath(); c.arc(GEN_VALVE[0], GEN_VALVE[1], 30, a + .6, a + 5.6); c.stroke(); circ(c, GEN_VALVE[0] + 30 + Math.cos(a) * 110, GEN_VALVE[1] + Math.sin(a) * 110, .034 * q2.s); fl(c, LOOKS.pell.hand); circ(c, GEN_VALVE[0] + 30 + Math.cos(a) * 170, GEN_VALVE[1] + Math.sin(a) * 170, .034 * q2.s); fl(c, LOOKS.pell.hand); }; }
  if (q.id === 'P' && t > tS - .2 && t < tS + 2.2) q.reachTo = [GEN_START[0], GEN_START[1] - 12 + (t > tS + .2 && t < tS + .5 ? 6 : 0)];
  // Mitts at the bleed screw: crouched, fingers on the screw (turning it), until he stands
  if (q.id === 'M' && q.pose === 'crouch') { q.reachTo = [GEN_BLEED[0] - 4 + Math.sin(t * 4) * 3, GEN_BLEED[1] + 4]; q.reachB = [GEN_BLEED[0] - 30, GEN_BLEED[1] + 40]; }
};
DOORS.dark = null;

// ===================================================================== STADIUM: the Pale on top of the bus wall, hands over their faces, then backing into the dark
const _stadDraw2 = SETS.stadium.draw;
SETS.stadium.draw = function (c, t, cam, o) { _stadDraw2.call(this, c, t, cam, o); if (!o.climb) return; const k = o.climb, back = o.back || 0;
  layer(c, cam, 1, () => { const R = rng(41); for (let i = 0; i < 16; i++) { const x0 = 1010 + i * 100 + R() * 40, y0 = 880 - 262, s0 = 330 + R() * 40, d = clamp(back * 1.4 - R() * .4);
    const x = x0 + (R() - .5) * 120 * d, y = lerp(y0, 880 + 120 + R() * 80, eio(d)), s = lerp(s0, 520, eio(d)), dropping = d > 0 && d < .35;
    c.save(); c.globalAlpha = clamp(k * 3 - i * .1) * (1 - clamp((d - .55) / .45)); paleFig(c, { x, y: dropping ? y - Math.sin(d / .35 * Math.PI) * 60 : y, s, pose: d > .35 ? 'walk' : 'cover', ph: -t * 5 + i, shade: true, seed: i + 30, t, flip: i % 2 ? 1 : -1, headTilt: .1 }); c.restore(); } }); };

// ===================================================================== MARLOW: the paintbrush, the drop, the whisper
CHOREO.who = (q, S, si, t) => {
  if (q.id === 'K') { const td = wordT(S, /drops the paintbrush/, 'drops', .25); if (t < td) q.after = (c, q2) => brush(c, HANDW.K, q2.s, 0);
    const tw0 = lineIdx(S, 16).start - .2, tw1 = lineIdx(S, 16).end + .1; if (t > tw0 && t < tw1) { const k = sstep(tw0, tw0 + .5, t) * (1 - sstep(tw1 - .4, tw1, t)); q.lean2 = .2 * k; q.headTilt = .18 * k; q.reachTo = [q.x + .21 * q.s * q.flip, q.y - .87 * q.s]; } }
  if (q.id === 'M') { const tw0 = lineIdx(S, 16).start, tw1 = lineIdx(S, 16).end; if (t > tw0 && t < tw1 + .5) { q.face = { eye: 'wide', raise: .5, mouth: 'o' }; } }
};
AFTER.who = (c, S, set, t) => { const td = wordT(S, /drops the paintbrush/, 'drops', .25); if (t < td) return; const K = charState(SI(S), 'K', td), k = clamp((t - td) / .45);
  const x0 = K.x + .06 * 548 * K.flip, y0 = K.y - .43 * 548, bx = x0 + k * 30, by = lerp(y0, 878, k * k); brush(c, { x: bx, y: by }, 548, k < 1 ? k * 3 : Math.PI / 2 + .1, k >= 1); };
const BRUSHAT = {};
function brush(c, h, s, rot, lying) { if (!h) return; if (!lying && rot === 0) { BRUSHAT.x = h.x; BRUSHAT.y = h.y; } c.save(); c.translate(h.x, h.y); c.rotate(lying ? Math.PI / 2 : .5 + rot); cap(c, 0, -.12 * s, 0, .05 * s, .018 * s, '#8a5a34'); rr(c, -.016 * s, .05 * s, .032 * s, .03 * s, 3); fl(c, '#a8acb2'); rr(c, -.02 * s, .08 * s, .04 * s, .06 * s, [2, 2, 8, 8]); fl(c, '#f4f2ea'); c.restore();
  if (!lying && rot === 0) { c.fillStyle = LOOKS.marlow.hand; circ(c, h.x, h.y, .034 * s); c.fill(); } }

// ===================================================================== CLOCK: anchored to what the narrator says
const CLOCKS = {
  ring: [[0, '19:41'], [1, '19:58'], [5, '20:35'], [12, '22:40'], [14, '23:59'], [14, '0:00', 'midnight'], [27, '0:12'], [30, '0:20'], [33, '0:31'], [39, '0:45'], [40, '5:43'], [40, '5:47', 'five'], [41, '6:04'], [44, '6:14']],
  road: [[0, '9:10'], [8, '9:55'], [13, '10:40'], [22, '11:52'], [25, '12:04']],
};
function clockText(S, t) {
  let m, day = S.day || 2; const A = CLOCKS[S.id];
  if (A) { const pts = A.map(([i, s, w]) => [i < S.lines.length ? (w ? ((S.lines[i].words || []).find(q => q.w.toLowerCase().startsWith(w)) || S.lines[i]).s || S.lines[i].start : S.lines[i].start) : S.start + S.dur, clockMin(s)]); for (let i = 1; i < pts.length; i++) if (pts[i][1] < pts[i - 1][1] - 600) pts[i][1] += 1440;
    let j = 0; while (j < pts.length - 1 && t >= pts[j + 1][0]) j++; const a = pts[j], b = pts[Math.min(j + 1, pts.length - 1)]; m = Math.round(b[0] > a[0] ? lerp(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0]))) : a[1]); }
  else { const a = clockMin(S.clock[0]), b = clockMin(S.clock[1]); m = Math.round(lerp(a, b, clamp((t - S.start) / S.dur))); }
  if (m >= 1440) { m -= 1440; day += 1; } const h = Math.floor(m / 60) % 24, mm = m % 60, ap = h >= 12 ? 'PM' : 'AM'; return `DAY ${day} · ${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${ap}`; }

// ===================================================================== per-set options added on top of road.js
const SETX = {};
const _setOpts1 = setOpts;
setOpts = function (sh, set, t) { const o = _setOpts1(sh, set, t), S = SC[sh.si], f = SETX[S.id]; if (f) f(o, S, set, t, sh); return o; };
SETX.dark = (o, S, set, t) => { if (set === 'stadium') { const a = after(S, /already over the buses/), b = after(S, /slowly, they back away/); o.climb = clamp((t - a + .2) / 1.2); o.back = clamp((t - b) / 4.2); if (t > a) o.heads = 1; } };
