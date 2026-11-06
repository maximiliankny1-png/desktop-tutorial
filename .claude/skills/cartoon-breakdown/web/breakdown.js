// /cartoon-breakdown: a flat, layered object pops apart in a tilted 2D view.
// Every shape is rounded (round joins and caps, rounded corners), thick ink outlines, flat bright colours.
// Uses lib.js (easing, shapes, text) and chars.js (the stick-figure rig and faces) from /stick-figure.
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const ANG = 30 * Math.PI / 180, ca = Math.cos(ANG), sa = Math.sin(ANG), SQ = .5;   // the tilt of the view
const SHAPES = { phone: [230, 480, 50], tablet: [340, 460, 34], watch: [250, 290, 80], card: [400, 250, 30], laptop: [470, 320, 26] };
const KINDS = {        // th: side thickness (px); size/off: footprint as a share of the outline; top/side colours
  glass:   { th: 8,  size: [1, 1],     top: 'rgba(214,240,255,.55)', side: 'rgba(150,205,235,.95)' },
  screen:  { th: 10, size: [.97, .98], top: '#2b2633', side: '#1c1822' },
  frame:   { th: 22, size: [1.03, 1.02], top: '#d3d8e1', side: '#9ca3b0' },
  board:   { th: 8,  size: [.86, .44], off: [0, -.25], top: '#43b56f', side: '#2c8a52' },
  battery: { th: 24, size: [.74, .46], off: [0, .22], top: '#ffd23a', side: '#e2a92a', face: true },
  back:    { th: 12, size: [1, 1],     top: '#ff8b7a', side: '#de6657' },
  plain:   { th: 14, size: [1, 1],     top: '#8fd3ff', side: '#5fb0e2' },
};
let SPEC, OBJ, LAYERS, LABELS, DUR, EVENTS, T;
let G = { kx: 1, ky: 1, px: 540, py: 960 };     // whole-object squash and stretch about a pivot

// ---------- colour
function hex(c) { const m = /^#([0-9a-f]{6})$/i.exec(c); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function shade(c, k) { const v = hex(c); if (!v) return c; return '#' + v.map(x => Math.round(clamp(x * k, 0, 255)).toString(16).padStart(2, '0')).join(''); }

// ---------- projection: local (u, v) on a layer's top face -> screen; v < 0 is the object's top end
function setP(cx, cy) { const { kx, ky, px, py } = G; ctx.setTransform(kx * ca, ky * sa * SQ, -kx * sa, ky * ca * SQ, px + kx * (cx - px), py + ky * (cy - py)); }
function scr(cx, cy, u, v) { const { kx, ky, px, py } = G; const x = cx + u * ca - v * sa, y = cy + (u * sa + v * ca) * SQ; return [px + kx * (x - px), py + ky * (y - py)]; }
const reset = () => ctx.setTransform(1, 0, 0, 1, 0, 0);
const K = () => Math.sqrt(Math.abs(G.kx * G.ky));
const LW = () => 7 * K();
function ink(fill, lw = LW(), col = INK, rule) {      // fill and stroke the path just built, with screen-space line widths
  reset(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (fill) { ctx.fillStyle = fill; ctx.fill(rule || 'nonzero'); }
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(); }
}
const rr = (w, l, r, u = 0, v = 0) => (keep) => { if (!keep) ctx.beginPath(); ctx.roundRect(u - w / 2, v - l / 2, w, l, Math.min(r, w / 2, l / 2)); };
// a rounded slab: ink silhouette, side wall, top face. `hole` (a shape) cuts through it, like a frame.
function slab(cx, cy, th, outer, top, side, hole) {
  const lw = LW(), st = 2.5;
  for (let s = th; s > 0; s -= st) { setP(cx, cy + s); outer(); ink(null, lw * 2); }
  for (let s = th; s > 0; s -= st) { setP(cx, cy + s); outer(); if (hole) hole(true); ink(side, 0, INK, 'evenodd'); }
  setP(cx, cy + th); outer(); ink(null, lw);                                         // the bottom edge line
  setP(cx, cy); outer(); if (hole) hole(true); ink(top, 0, INK, 'evenodd');
  if (hole) {                                                                        // inner wall seen through the hole
    ctx.save(); setP(cx, cy); hole(); reset(); ctx.clip();
    ctx.beginPath(); ctx.rect(0, 0, W, H); setP(cx, cy + th); hole(true); reset(); ctx.fillStyle = shade(side, .82); ctx.fill('evenodd');
    setP(cx, cy + th); hole(); ink(null, lw * .8);
    ctx.restore();
    setP(cx, cy); hole(); ink(null, lw);
  }
  setP(cx, cy); outer(); ink(null, lw);
}
function shine(cx, cy, shape, w, l, u = 0, v = 0, a = .45) {     // a soft highlight stroke inside the top-left edge
  ctx.save(); setP(cx, cy); shape(); reset(); ctx.clip();
  const x = u - w / 2 + Math.max(16, w * .09);
  setP(cx, cy); ctx.beginPath(); ctx.moveTo(x, v - l * .22); ctx.lineTo(x, v + l * .02);
  ink(null, LW() * 1.1, `rgba(255,255,255,${a})`);
  ctx.restore();
}

// ---------- layer details (drawn on the top face, in local units)
const DETAIL = {
  glass(L, cx, cy) {
    const { w, l, r } = L;
    ctx.save(); setP(cx, cy); rr(w, l, r)(); reset(); ctx.clip();
    setP(cx, cy); ctx.beginPath(); ctx.moveTo(-w * .45, l * .05); ctx.lineTo(w * .2, -l * .5); ink(null, LW() * 2.6, 'rgba(255,255,255,.6)');
    setP(cx, cy); ctx.beginPath(); ctx.moveTo(-w * .2, l * .2); ctx.lineTo(w * .45, -l * .32); ink(null, LW() * 1.1, 'rgba(255,255,255,.5)');
    ctx.restore();
  },
  screen(L, cx, cy) {
    const { w, l, r } = L, iw = w - 18, il = l - 18, ir = Math.max(6, r - 9);
    const [x0, y0] = scr(cx, cy, 0, -il / 2), [x1, y1] = scr(cx, cy, 0, il / 2);
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    const pal = SPEC.screen; g.addColorStop(0, pal[0]); g.addColorStop(.55, pal[1]); g.addColorStop(1, pal[2]);
    setP(cx, cy); rr(iw, il, ir)(); ink(g, 0);
    ctx.save(); setP(cx, cy); rr(iw, il, ir)(); reset(); ctx.clip();
    setP(cx, cy); ctx.beginPath(); ctx.arc(-iw * .3, il * .62, iw * .55, 0, TAU); ink('#ffb36b', LW() * .7);
    setP(cx, cy); ctx.beginPath(); ctx.arc(iw * .42, il * .66, iw * .6, 0, TAU); ink('#ff7f6b', LW() * .7);
    ctx.restore();
    setP(cx, cy); rr(iw, il, ir)(); ink(null, LW() * .8);
    if (SPEC.time) {
      setP(cx, cy); ctx.font = `700 ${Math.round(iw * .3)}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff'; ctx.fillText(SPEC.time, 0, -il * .22);
      if (SPEC.date) { ctx.font = `700 ${Math.round(iw * .06)}px Poppins`; ctx.globalAlpha = .85; ctx.fillText(SPEC.date, 0, -il * .34); ctx.globalAlpha = 1; }
      reset();
    }
    setP(cx, cy); rr(iw * .3, 22, 11, 0, -il / 2 + 26)(); ink(INK, 0);
  },
  frame(L, cx, cy) { /* buttons are drawn before the slab (see drawLayer) */ },
  board(L, cx, cy) {
    const { w, l, u, v } = L, gold = '#ffd862';
    const tr = [[[-.45, -.3], [-.1, -.3], [.02, -.12], [.4, -.12]], [[-.45, .05], [-.2, .05], [-.05, .3], [.4, .3]],
                [[-.3, -.45], [-.3, .45]], [[.3, -.45], [.3, -.32], [.45, -.2]], [[-.45, .35], [-.15, .35]]];
    tr.forEach(p => { setP(cx, cy); ctx.beginPath(); p.forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](u + a * w, v + b * l)); ink(null, LW() * .75, gold); });
    [[-.38, -.38], [.38, .4], [-.4, .42], [.15, -.42], [.42, .02]].forEach(([a, b]) => { setP(cx, cy); ctx.beginPath(); ctx.arc(u + a * w, v + b * l, 7, 0, TAU); ink(gold, LW() * .6); });
    const chip = (cw, cl, a, b, col, th) => {
      slab(cx, cy - th, th, rr(cw, cl, Math.min(cw, cl) * .22, u + a * w, v + b * l), col, shade(col, .7));
    };
    chip(w * .3, w * .3, .12, .02, '#3a3346', 7);
    setP(cx, cy - 7); rr(w * .16, w * .16, w * .04, u + .12 * w, v + .02 * l)(); ink('#5d5470', LW() * .6);
    chip(w * .22, l * .32, -.28, .12, '#dfe3ea', 6);
    chip(w * .14, l * .2, .36, -.22, '#3a3346', 5);
  },
  battery(L, cx, cy) {
    const { w, l, u, v } = L;
    setP(cx, cy); rr(w * .3, 18, 9, u, v - l / 2 - 4)(); ink('#f5f1e8', LW() * .8);      // terminal nub
    setP(cx, cy); const bx = u - w * .28, by = v + l * .22, s = Math.min(w, l) * .16;
    ctx.beginPath(); ctx.moveTo(bx + s * .2, by - s); ctx.lineTo(bx - s * .45, by + s * .1); ctx.lineTo(bx + s * .05, by + s * .1);
    ctx.lineTo(bx - s * .2, by + s); ctx.lineTo(bx + s * .45, by - s * .1); ctx.lineTo(bx - s * .05, by - s * .1); ctx.closePath();
    ink('#fff', LW() * .7);
  },
  back(L, cx, cy) {
    const { w, l } = L, cw = w * .44, cu = -w * .22, cv = -l * .3;
    setP(cx, cy); ctx.beginPath(); ctx.arc(0, l * .1, w * .24, 0, TAU); ink(null, LW() * 1.3, 'rgba(255,255,255,.7)');
    slab(cx, cy - 10, 10, rr(cw, cw, cw * .32, cu, cv), shade(L.top, .86), shade(L.top, .66));
    [[-.22, -.22], [-.22, .22], [.22, -.22]].forEach(([a, b]) => {
      const lu = cu + a * cw, lv = cv + b * cw;
      setP(cx, cy - 10); ctx.beginPath(); ctx.arc(lu, lv, cw * .17, 0, TAU); ink('#2b2633', LW() * .8);
      setP(cx, cy - 10); ctx.beginPath(); ctx.arc(lu - cw * .04, lv - cw * .04, cw * .05, 0, TAU); ink('#fff', 0);
    });
    setP(cx, cy - 10); ctx.beginPath(); ctx.arc(cu + .22 * cw, cv + .22 * cw, cw * .08, 0, TAU); ink('#fff3a8', LW() * .6);
  },
  plain() {},
};

function drawFaceOn(L, cx, cy, t) {
  const [x, y] = scr(cx, cy, L.u + L.w * .1, L.v - L.l * .02);
  const hr = Math.min(L.w, L.l) * .3 * K(), S = hr / .19;
  const e = L.e, lab = smooth(T.lab0, T.lab0 + .3, t);
  const f = e < .05 ? { eyes: 'happy', mouth: 'smile', brow: false }
    : lab < .5 ? { eyes: 'wide', mouth: 'o', browUp: 1, look: [0, -.4] }
    : { eyes: 'normal', mouth: 'grin', look: [.5, -.2], blink: blinkAt(t, 2.9 + L.i * .4) };
  ctx.save(); ctx.translate(x, y); ctx.scale(S, S);
  ellipse(ctx, -.115, .07, .04, .022); ellipse(ctx, .115, .07, .04, .022); ctx.fillStyle = 'rgba(240,110,110,.45)'; ctx.fill();
  drawFace(ctx, 0, 0, .19, f, { t });
  ctx.restore();
}
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
function blinkAt(t, t0) { const d = Math.abs(((t - t0) % 2.6 + 2.6) % 2.6); return d < .14 ? Math.sin(d / .14 * Math.PI) : 0; }

// ---------- one layer
function drawLayer(L, t) {
  const cx = L.x, cy = L.y;
  if (L.kind === 'frame') {          // side buttons peek out of the left edge
    [[-.26, .1], [-.12, .1]].forEach(([b, len]) => { setP(cx, cy + 6); rr(16, L.l * len, 8, -L.w / 2 - 4, b * L.l)(); ink(shade(L.top, .9), LW()); });
    setP(cx, cy + 6); rr(16, L.l * .14, 8, L.w / 2 + 4, -.2 * L.l)(); ink(shade(L.top, .9), LW());
  }
  const outer = rr(L.w, L.l, L.r, L.u, L.v);
  const hole = L.kind === 'frame' ? rr(L.w - 32, L.l - 32, Math.max(8, L.r - 16), L.u, L.v) : null;
  slab(cx, cy, L.th, outer, L.top, L.side, hole);
  (DETAIL[L.kind] || DETAIL.plain)(L, cx, cy, t);
  if (L.kind !== 'glass' && L.kind !== 'screen') shine(cx, cy, hole ? rr(L.w, L.l, L.r, L.u, L.v) : outer, L.w, L.l, L.u, L.v, hole ? .6 : .4);
  if (L.face && SPEC.faces !== false) drawFaceOn(L, cx, cy, t);
}

// ---------- background, header, labels, presenter
function background(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, SPEC.bg[0]); g.addColorStop(1, SPEC.bg[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const R = rng(7);
  for (let i = 0; i < 9; i++) {            // soft round blobs drifting
    const x = R() * W, y = R() * H, r = 60 + R() * 140;
    circle(ctx, x + Math.sin(t * .5 + i) * 18, y + Math.cos(t * .4 + i) * 14, r); ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fill();
  }
  [[150, 520, 1.0, 1], [930, 1560, .8, 2], [880, 470, .55, 3]].forEach(([x, y, s, k]) => cloud(x + Math.sin(t * .6 + k) * 14 + t * 8 * (k % 2 ? 1 : -1), y, s));
}
function cloud(x, y, s) {               // a rounded cloud: circles on a pill, no corners
  const sh = () => { ctx.beginPath(); [[-70, 0, 46], [-20, -28, 62], [45, -14, 52], [85, 6, 36]].forEach(([a, b, r]) => { ctx.moveTo(x + (a + r) * s, y + b * s); ctx.arc(x + a * s, y + b * s, r * s, 0, TAU); }); ctx.roundRect(x - 115 * s, y - 10 * s, 235 * s, 52 * s, 26 * s); };
  sh(); ctx.lineWidth = 12 * s; ctx.strokeStyle = 'rgba(60,110,160,.35)'; ctx.lineJoin = 'round'; ctx.stroke();
  sh(); ctx.fillStyle = '#fff'; ctx.fill();
}
function header(t) {
  const k = backOut(clamp((t - .05) / .45)); if (k <= .01) return;
  ctx.save(); ctx.translate(540, 300); ctx.scale(k, k);
  let size = 88; ctx.font = `700 ${size}px Poppins`; while (ctx.measureText(SPEC.title).width > 860 && size > 40) { size -= 4; ctx.font = `700 ${size}px Poppins`; }
  text(ctx, SPEC.title, 0, 0, size, '#fff', INK, 16);
  if (SPEC.subtitle) {
    ctx.font = '700 32px Poppins'; const tw = ctx.measureText(SPEC.subtitle).width + 56;
    rrect(ctx, -tw / 2, 54, tw, 60, 30); ctx.fillStyle = 'rgba(34,28,34,.22)'; ctx.fill();
    rrect(ctx, -tw / 2, 48, tw, 60, 30); fillStroke(ctx, SPEC.accent, 6);
    text(ctx, SPEC.subtitle, 0, 79, 32, '#fff', INK, 8);
  }
  ctx.restore();
}
const LX = 615, CW = 348;
function labels(t) {
  LABELS.forEach((B, i) => {
    const L = LAYERS[B.layer];
    const a = easeOut(clamp((t - B.t0) / .35)); if (a <= 0) return;
    const [ax, ay] = scr(L.x, L.y, L.u + L.w / 2 - 8, L.v - L.l * .08);
    const bx = LX, by = B.y;
    const pts = []; const n = 28;
    for (let j = 0; j <= n * a; j++) {      // a soft S-curve from the layer to the badge
      const s = j / n, m = 1 - s;
      const c1 = [ax + 70, ay], c2 = [bx - 70, by];
      pts.push([m * m * m * ax + 3 * m * m * s * c1[0] + 3 * m * s * s * c2[0] + s * s * s * bx, m * m * m * ay + 3 * m * m * s * c1[1] + 3 * m * s * s * c2[1] + s * s * s * by]);
    }
    if (pts.length > 1) {
      ctx.beginPath(); pts.forEach((p, j) => ctx[j ? 'lineTo' : 'moveTo'](...p));
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke();
      ctx.lineWidth = 4.5; ctx.strokeStyle = '#fff'; ctx.stroke();
    }
    circle(ctx, ax, ay, 11); fillStroke(ctx, SPEC.accent, 5);
    const c = backOut(clamp((t - B.t0 - .22) / .4)); if (c <= .01) return;
    ctx.save(); ctx.translate(bx + 20 + CW / 2, by); ctx.scale(c, c); ctx.translate(-(bx + 20 + CW / 2), -by);
    rrect(ctx, bx + 20, by - 50, CW, 100, 36); ctx.fillStyle = 'rgba(34,28,34,.2)'; ctx.fill();
    ctx.translate(0, -7);
    rrect(ctx, bx + 20, by - 50, CW, 100, 36); fillStroke(ctx, '#fffdf8', 6);
    circle(ctx, bx + 20, by, 31); fillStroke(ctx, SPEC.accent, 6);
    text(ctx, String(i + 1), bx + 20, by + 2, 32, '#fff', INK, 7);
    const fit = (s, size, max) => { ctx.font = `700 ${size}px Poppins`; while (ctx.measureText(s).width > max && size > 16) { size -= 1; ctx.font = `700 ${size}px Poppins`; } return size; };
    const tx = bx + 66, max = CW - 66;
    if (B.note) {
      text(ctx, B.name, tx, by - 16, fit(B.name, 34, max), INK, INK, 0, 'Poppins', 700, 'left');
      text(ctx, B.note, tx, by + 22, fit(B.note, 24, max), '#7a7183', INK, 0, 'Poppins', 700, 'left');
    } else text(ctx, B.name, tx, by + 2, fit(B.name, 36, max), INK, INK, 0, 'Poppins', 700, 'left');
    ctx.restore();
  });
}
function presenter(t) {
  if (!SPEC.presenter) return;
  const k = backOut(clamp((t - T.pres) / .45)); if (k <= .01) return;
  const ex = smooth(T.ex, T.ex + .3, t), lab = smooth(T.lab0, T.lab0 + .4, t);
  const face = t < T.ex ? { eyes: 'normal', mouth: 'smile', look: [-.7, -.6], blink: blinkAt(t, .9) }
    : lab < .5 ? { eyes: 'wide', mouth: 'o', browUp: 1, look: [-.8, -.7] }
    : { eyes: 'normal', mouth: 'grin', look: [-.8, -.6], blink: blinkAt(t, 3.3) };
  const hop = Math.abs(Math.sin(clamp((t - T.ex) / .45) * Math.PI)) * .05;
  drawStick(ctx, {
    x: SPEC.presenterX, y: 1660, s: 400 * k, t, cols: PAL[SPEC.shirt] || PAL.blue, hat: SPEC.hat, blush: true,
    bob: -hop, headTilt: -.12 * lab + .03 * Math.sin(t * 2),
    arms: { L: [lerp(.3, 2.0, ex), lerp(-.1, .1, ex)], R: [lerp(.3, .9, lab), lerp(-.1, -2.2, lab)] },
    legs: { L: [.12, -.05], R: [.12, -.05] }, face,
  });
}
function puffs(t) {          // a ring of dust puffs when the object pops apart
  const p = clamp((t - T.ex) / .55); if (p <= 0 || p >= 1) return;
  const r0 = 46 * Math.sin(Math.PI * Math.min(1, p * 1.6)) * (1 - p * .5);   // grow, then shrink away (no fading bits)
  if (r0 < 2) return;
  for (let j = 0; j < 8; j++) {
    const a = j / 8 * TAU + .3, d = 150 + 190 * easeOut(p);
    const x = OBJ.cx + Math.cos(a) * d * 1.15, y = OBJ.base + Math.sin(a) * d * .5;
    const blobs = [[0, 0, 1], [-.75, .25, .7], [.7, .3, .65]];
    const sh = () => { ctx.beginPath(); blobs.forEach(([bx, by, br]) => { ctx.moveTo(x + bx * r0 + br * r0, y + by * r0); ctx.arc(x + bx * r0, y + by * r0, br * r0, 0, TAU); }); };
    sh(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
    sh(); ctx.fillStyle = '#fffaf0'; ctx.fill();
  }
}
function sparkles(t) {
  const a = smooth(T.end - .3, T.end + .2, t); if (a <= 0) return;
  [[120, 640], [560, 520], [90, 1080], [575, 1240], [300, 1380]].forEach(([x, y], i) => {
    const tw = .5 + .5 * Math.sin(t * 6 + i * 1.7); sparkle(ctx, x, y, 20 + 10 * tw, a * (.4 + .6 * tw));
  });
}

// ---------- timing
function layout() {
  const sh = Array.isArray(SPEC.shape) ? SPEC.shape : (SHAPES[SPEC.shape] || SHAPES.phone);
  let [w, l, r] = sh;
  const hw = w / 2 * ca + l / 2 * sa, hh = (w / 2 * sa + l / 2 * ca) * SQ;
  const F = Math.min(200 / hw, 98 / hh); w *= F; l *= F; r *= F;
  const n = LAYERS.length;
  const span = Math.min(175 * (n - 1), 740), top = 915 - span / 2;
  OBJ = { w, l, r, cx: 300 };
  // assembled: a stack of slabs, bottom layer last in the list
  let y = 0; const stackY = [];
  for (let i = n - 1; i >= 0; i--) { const k = LAYERS[i]; y -= k.th; stackY[i] = y; }
  const mid = 880 - y / 2;
  LAYERS.forEach((L, i) => {
    L.i = i; L.w = w * L.size[0]; L.l = l * L.size[1]; L.r = Math.min(r * Math.min(L.size[0], L.size[1]) * 1.1, L.w / 2, L.l / 2);
    L.u = w * L.off[0]; L.v = l * L.off[1];
    const slot = n > 1 ? top + i * span / (n - 1) : 915;
    const dx = L.u * ca - L.v * sa, dy = (L.u * sa + L.v * ca) * SQ;   // centre partial parts (board, battery) in their slot
    L.x0 = OBJ.cx; L.x1 = OBJ.cx - dx; L.y0 = mid + stackY[i]; L.y1 = slot - dy;
  });
  OBJ.base = mid;
  T = { pres: .35, sq: .8, ex: 1.1, step: .13 };
  T.lab0 = T.ex + (n - 1) * T.step + .35;
  LABELS = [];
  LAYERS.forEach((L, i) => { if (L.name) LABELS.push({ layer: i, name: L.name, note: L.note, t0: T.lab0 + LABELS.length * (SPEC.labelStep || .17) }); });
  T.end = (LABELS.length ? LABELS[LABELS.length - 1].t0 + .6 : T.lab0) + .1;
  DUR = Math.max(4.8, T.end + 1.6);
  // label rows: level with each layer's anchor, pushed apart so cards never touch
  LAYERS.forEach(L => { L.e = 1; L.y = L.y1; L.x = L.x1; });
  let prev = -1e9; LABELS.forEach(B => { const L = LAYERS[B.layer]; const ay = scr(L.x1, L.y1, L.u + L.w / 2 - 8, L.v - L.l * .08)[1]; B.y = Math.max(ay, prev + 122); prev = B.y; });
  const over = Math.max(0, prev - 1240); LABELS.forEach(B => { B.y = Math.max(470, B.y - over); });
  EVENTS = [{ t: .12, type: 'whoosh' }, { t: T.pres + .08, type: 'pop', p: 1.3 }, { t: T.sq, type: 'squeak' }, { t: T.ex, type: 'boing' }];
  LAYERS.forEach((L, i) => EVENTS.push({ t: T.ex + i * T.step, type: 'pop', p: 1 + i * .09 }));
  LABELS.forEach((B, i) => EVENTS.push({ t: B.t0 + .24, type: 'blip', p: 1 + i * .06 }));
  EVENTS.push({ t: T.end, type: 'chime' });
}
function renderAt(t) {
  reset(); ctx.globalAlpha = 1;
  background(t);
  // whole-object pop in, then a squash before it bursts apart, then a stretch
  const kin = backOut(clamp((t - .15) / .5));
  const sq = -.1 * Math.sin(clamp((t - T.sq) / (T.ex - T.sq)) * Math.PI / 2) * (t < T.ex ? 1 : 0)
    + (t >= T.ex ? .08 * Math.sin(clamp((t - T.ex) / .3) * Math.PI) : 0);
  G = { kx: kin * (1 - sq * .6), ky: kin * (1 + sq), px: OBJ.cx, py: OBJ.base + 40 };
  LAYERS.forEach((L, i) => {
    const s0 = T.ex + i * T.step, e = backOut(clamp((t - s0) / .6));
    L.e = clamp((t - s0) / .6);
    L.x = lerp(L.x0, L.x1, e);
    L.y = lerp(L.y0, L.y1, e) + Math.sin((t - s0) * 2.4 + i * .9) * 6 * smooth(s0 + .4, s0 + 1.2, t);
  });
  // contact shadow under the lowest part
  const low = Math.max(...LAYERS.map(L => L.y)), spread = smooth(T.ex, T.ex + .8, t);
  ellipse(ctx, OBJ.cx, low + 190, (230 - 30 * spread) * kin, 44 * kin);
  ctx.fillStyle = 'rgba(34,28,60,.16)'; ctx.fill();
  presenter(t);
  if (kin > .01) {
    for (let i = LAYERS.length - 1; i >= 0; i--) drawLayer(LAYERS[i], t);
  }
  reset();
  puffs(t);
  labels(t);
  header(t);
  sparkles(t);
}

window.setup = async function (spec) {
  SPEC = spec;
  await document.fonts.load('700 40px Poppins');
  LAYERS = spec.parts.map(p => {
    const k = KINDS[p.kind] || KINDS.plain;
    const top = p.color || k.top;
    return { name: p.name || '', note: p.note || '', kind: KINDS[p.kind] ? p.kind : 'plain', th: p.thick || k.th,
      size: p.size || k.size, off: p.offset || k.off || [0, 0], top, side: p.color ? shade(p.color, .74) : k.side, face: p.face != null ? p.face : !!k.face };
  });
  layout();
  renderAt(0);
  return { duration: DUR, events: EVENTS };
};
window.renderAt = renderAt;
